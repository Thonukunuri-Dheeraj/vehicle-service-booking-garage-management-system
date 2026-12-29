const path = require("path");
const { createClient } = require("@libsql/client");

let tursoClient = null;
let hasLoggedTursoConnection = false;

// Convert @libsql/client Row into a plain JS object matching sqlite output
function toPlainObject(columns, row) {
    if (!row) return undefined;

    const obj = {};
    for (const col of columns) {
        const value = row[col];
        obj[col] = typeof value === "bigint" ? Number(value) : value;
    }
    return obj;
}

// Create or return the shared Turso client (kept open while server runs)
function getTursoClient() {
    if (tursoClient) {
        return tursoClient;
    }

    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    tursoClient = createClient({ url, authToken });

    if (!hasLoggedTursoConnection) {
        console.log("Turso database client initialized!");
        hasLoggedTursoConnection = true;
    }

    return tursoClient;
}

// Build a per-request wrapper around the shared Turso client
// Each connectDB() call gets its own independent activeTx state
function createTursoWrapper(client) {
    let activeTx = null;

    const getExecutor = () => (activeTx && !activeTx.closed ? activeTx : client);

    return {
        async get(sql, params = []) {
            const res = await getExecutor().execute({ sql, args: params });
            if (!res.rows || res.rows.length === 0) {
                return undefined;
            }
            return toPlainObject(res.columns, res.rows[0]);
        },

        async all(sql, params = []) {
            const res = await getExecutor().execute({ sql, args: params });
            return (res.rows || []).map((row) => toPlainObject(res.columns, row));
        },

        async run(sql, params = []) {
            const res = await getExecutor().execute({ sql, args: params });
            return {
                lastID: res.lastInsertRowid !== undefined ? Number(res.lastInsertRowid) : undefined,
                changes: Number(res.rowsAffected ?? 0)
            };
        },

        async exec(sql) {
            const normalized = String(sql).trim().replace(/;+$/, "").toUpperCase();

            if (normalized === "BEGIN" || normalized === "BEGIN TRANSACTION") {
                if (activeTx && !activeTx.closed) {
                    throw new Error("Transaction already active on this connection");
                }
                activeTx = await client.transaction("write");
                return;
            }

            if (normalized === "COMMIT") {
                if (!activeTx || activeTx.closed) {
                    throw new Error("No active transaction to commit");
                }
                const tx = activeTx;
                try {
                    await tx.commit();
                } catch (err) {
                    if (!tx.closed) {
                        try {
                            await tx.rollback();
                        } catch {}
                    }
                    throw err;
                } finally {
                    activeTx = null;
                }
                return;
            }

            if (normalized === "ROLLBACK") {
                if (activeTx && !activeTx.closed) {
                    const tx = activeTx;
                    try {
                        await tx.rollback();
                    } finally {
                        activeTx = null;
                    }
                } else {
                    activeTx = null;
                }
                return;
            }

            // Multi-statement DDL (e.g., initDB.js)
            await client.executeMultiple(sql);
        },

        async close() {
            // Roll back any uncommitted transaction on this request without closing shared client
            if (activeTx && !activeTx.closed) {
                try {
                    await activeTx.rollback();
                } catch {}
            }
            activeTx = null;
        }
    };
}

async function connectDB() {
    const tursoUrl = process.env.TURSO_DATABASE_URL;
    const tursoToken = process.env.TURSO_AUTH_TOKEN;

    // Fail clearly if only one Turso variable is configured
    if (Boolean(tursoUrl) !== Boolean(tursoToken)) {
        throw new Error(
            "Incomplete Turso configuration: both TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set."
        );
    }

    // Use Turso when both credentials are configured
    if (tursoUrl && tursoToken) {
        const client = getTursoClient();
        return createTursoWrapper(client);
    }

    // In production, never fall back silently to local SQLite
    if (process.env.NODE_ENV === "production") {
        throw new Error(
            "Missing Turso configuration: TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are required in production."
        );
    }

    // Local development fallback using existing SQLite database
    // Lazy-load sqlite3/sqlite only here so production (Turso) never loads native node_sqlite3.node
    const sqlite3 = require("sqlite3");
    const { open } = require("sqlite");

    const db = await open({
        filename: path.join(__dirname, "../database/garage.db"),
        driver: sqlite3.Database
    });

    await db.exec("PRAGMA foreign_keys = ON");

    console.log("SQLite database connected successfully!");

    return db;
}

// Safely close the shared Turso client (for CLI scripts like migrateToTurso.js)
async function closeTursoClient() {
    if (tursoClient) {
        try {
            tursoClient.close();
        } finally {
            tursoClient = null;
            hasLoggedTursoConnection = false;
        }
    }
}

connectDB.closeTursoClient = closeTursoClient;

module.exports = connectDB;
