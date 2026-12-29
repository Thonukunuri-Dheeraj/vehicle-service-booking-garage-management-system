
async function initializeDatabase(db) {
    await db.exec(`

        -- 1. Users Table
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'customer'
                CHECK(role IN ('customer', 'admin', 'mechanic')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- 2. Vehicles Table
        CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            vehicle_number TEXT UNIQUE NOT NULL,
            brand TEXT NOT NULL,
            model TEXT NOT NULL,
            vehicle_type TEXT NOT NULL,
            fuel_type TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
                ON DELETE CASCADE
        );

        -- 3. Mechanics Table
        CREATE TABLE IF NOT EXISTS mechanics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER UNIQUE NOT NULL,
            specialization TEXT NOT NULL,
            experience INTEGER DEFAULT 0,
            availability TEXT DEFAULT 'available'
                CHECK(availability IN ('available', 'busy', 'inactive')),
            FOREIGN KEY (user_id) REFERENCES users(id)
                ON DELETE CASCADE
        );

        -- 4. Services Table
        CREATE TABLE IF NOT EXISTS services (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            service_name TEXT UNIQUE NOT NULL,
            description TEXT,
            price REAL NOT NULL CHECK(price >= 0),
            estimated_duration INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- 5. Service Bays Table
        CREATE TABLE IF NOT EXISTS service_bays (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bay_number TEXT UNIQUE NOT NULL,
            bay_type TEXT NOT NULL,
            status TEXT DEFAULT 'available'
                CHECK(status IN ('available', 'occupied', 'maintenance'))
        );

        -- 6. Bookings Table
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            vehicle_id INTEGER NOT NULL,
            service_id INTEGER NOT NULL,
            booking_date TEXT NOT NULL,
            booking_time TEXT NOT NULL,
            problem_description TEXT,
            status TEXT DEFAULT 'pending'
                CHECK(status IN (
                    'pending', 'approved', 'in_progress',
                    'completed', 'cancelled', 'rejected'
                )),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
            FOREIGN KEY (service_id) REFERENCES services(id)
        );

        -- 7. Assignments Table
        CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id INTEGER UNIQUE NOT NULL,
            mechanic_id INTEGER NOT NULL,
            bay_id INTEGER NOT NULL,
            assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (booking_id) REFERENCES bookings(id),
            FOREIGN KEY (mechanic_id) REFERENCES mechanics(id),
            FOREIGN KEY (bay_id) REFERENCES service_bays(id)
        );

        -- 8. Payments Table
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id INTEGER NOT NULL,
            amount REAL NOT NULL CHECK(amount >= 0),
            payment_method TEXT NOT NULL,
            payment_status TEXT DEFAULT 'pending'
                CHECK(payment_status IN ('pending', 'paid', 'failed', 'refunded')),
            transaction_id TEXT UNIQUE,
            payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (booking_id) REFERENCES bookings(id)
        );

        -- 9. Service Records Table
        CREATE TABLE IF NOT EXISTS service_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id INTEGER NOT NULL,
            mechanic_id INTEGER NOT NULL,
            work_description TEXT NOT NULL,
            parts_used TEXT,
            service_notes TEXT,
            recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (booking_id) REFERENCES bookings(id),
            FOREIGN KEY (mechanic_id) REFERENCES mechanics(id)
        );

        -- 10. Invoices Table
        CREATE TABLE IF NOT EXISTS invoices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id INTEGER UNIQUE NOT NULL,
            invoice_number TEXT UNIQUE NOT NULL,
            total_amount REAL NOT NULL CHECK(total_amount >= 0),
            tax_amount REAL DEFAULT 0,
            invoice_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (booking_id) REFERENCES bookings(id)
        );

        -- Indexes for faster database searches
        CREATE INDEX IF NOT EXISTS idx_vehicles_user
        ON vehicles(user_id);

        CREATE INDEX IF NOT EXISTS idx_bookings_user
        ON bookings(user_id);

        CREATE INDEX IF NOT EXISTS idx_bookings_status
        ON bookings(status);

        CREATE INDEX IF NOT EXISTS idx_assignments_mechanic
        ON assignments(mechanic_id);

    `);

    console.log("All 10 database tables created successfully!");
}

module.exports = initializeDatabase;