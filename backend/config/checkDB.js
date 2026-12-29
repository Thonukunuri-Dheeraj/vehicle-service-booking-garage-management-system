
const connectDB = require("./db");

async function checkDatabase() {
    try {
        const db = await connectDB();

        const tables = await db.all(`
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            AND name NOT LIKE 'sqlite_%'
            ORDER BY name;
        `);

        console.log("\nDatabase Tables:");

        tables.forEach((table, index) => {
            console.log(`${index + 1}. ${table.name}`);
        });

        console.log(`\nTotal Tables: ${tables.length}`);

        await db.close();

    } catch (error) {
        console.error("Database verification failed:", error.message);
    }
}

checkDatabase();
