const path = require("path");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");

require("dotenv").config({ path: path.join(__dirname, "../.env") });

const connectDB = require("./db");
const initializeDatabase = require("./initDB");

// Verified foreign-key dependency order from initDB.js
const TABLES_IN_ORDER = [
    "users",
    "services",
    "service_bays",
    "vehicles",
    "mechanics",
    "bookings",
    "assignments",
    "payments",
    "service_records",
    "invoices"
];

// Compare SQLite and Turso values safely (handles null vs undefined and numeric types)
function valuesMatch(a, b) {
    const valA = a === undefined ? null : a;
    const valB = b === undefined ? null : b;
    return valA === valB;
}

async function migrateToTurso() {
    const tursoUrl = process.env.TURSO_DATABASE_URL;
    const tursoToken = process.env.TURSO_AUTH_TOKEN;

    if (!tursoUrl || !tursoToken) {
        console.error(
            "Migration aborted: TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must both be set in backend/.env."
        );
        process.exit(1);
    }

    let localDb;
    let tursoDb;

    try {
        // Open local SQLite database in READ-ONLY mode to preserve backup
        localDb = await open({
            filename: path.join(__dirname, "../database/garage.db"),
            driver: sqlite3.Database,
            mode: sqlite3.OPEN_READONLY
        });

        tursoDb = await connectDB();

        // Ensure all 10 tables and 4 indexes exist in Turso
        await initializeDatabase(tursoDb);

        const summary = [];
        const conflicts = [];

        for (const table of TABLES_IN_ORDER) {
            const localRows = await localDb.all(`SELECT * FROM ${table} ORDER BY id ASC`);
            const existingRows = await tursoDb.all(`SELECT * FROM ${table} ORDER BY id ASC`);
            const existingById = new Map(existingRows.map((r) => [r.id, r]));

            let inserted = 0;
            let skipped = 0;
            let tableConflicts = 0;

            await tursoDb.exec("BEGIN TRANSACTION");
            try {
                for (const row of localRows) {
                    const existing = existingById.get(row.id);

                    if (!existing) {
                        const columns = Object.keys(row);
                        const placeholders = columns.map(() => "?").join(", ");
                        const values = columns.map((col) => row[col]);

                        await tursoDb.run(
                            `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders})`,
                            values
                        );
                        inserted++;
                    } else {
                        // Compare every column value; report mismatches instead of ignoring or overwriting
                        const diffs = [];
                        for (const col of Object.keys(row)) {
                            if (!valuesMatch(row[col], existing[col])) {
                                diffs.push({
                                    column: col,
                                    sqliteValue: row[col],
                                    tursoValue: existing[col]
                                });
                            }
                        }

                        if (diffs.length === 0) {
                            skipped++;
                        } else {
                            tableConflicts++;
                            conflicts.push({ table, id: row.id, diffs });
                        }
                    }
                }

                await tursoDb.exec("COMMIT");
            } catch (tableErr) {
                await tursoDb.exec("ROLLBACK");
                throw new Error(`Migration failed on table '${table}': ${tableErr.message}`);
            }

            summary.push({
                table,
                sqliteRows: localRows.length,
                inserted,
                skipped,
                conflicts: tableConflicts
            });
        }

        console.log("\n=== Turso Migration Summary ===");
        console.table(summary);

        if (conflicts.length > 0) {
            console.error(`\nWARNING: ${conflicts.length} conflicting record(s) found (not overwritten):`);
            for (const c of conflicts) {
                console.error(`- Table '${c.table}' id=${c.id}:`, JSON.stringify(c.diffs));
            }
            process.exitCode = 1;
        } else {
            console.log("\nMigration completed cleanly with 0 conflicts!");
        }
    } catch (error) {
        console.error("Migration Error:", error.message);
        process.exitCode = 1;
    } finally {
        if (localDb) await localDb.close();
        if (tursoDb) await tursoDb.close();
        await connectDB.closeTursoClient();
    }
}

migrateToTurso();
