
const path = require("path");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");

async function connectDB() {
    const db = await open({
        filename: path.join(__dirname, "../database/garage.db"),
        driver: sqlite3.Database
    });

    await db.exec("PRAGMA foreign_keys = ON");

    console.log("SQLite database connected successfully!");

    return db;
}

module.exports = connectDB;
