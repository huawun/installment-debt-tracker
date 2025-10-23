const Database = require('better-sqlite3');
const path = require('path');

// Initialize database
const dbPath = path.join(__dirname, '..', 'debt.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
function initializeDatabase() {
  // Create credit_cards table
  db.exec(`
    CREATE TABLE IF NOT EXISTS credit_cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      card_name TEXT NOT NULL,
      card_last_four TEXT,
      bank_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create installment_loans table with flexible fields
  db.exec(`
    CREATE TABLE IF NOT EXISTS installment_loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      credit_card_id INTEGER NOT NULL,
      loan_name TEXT NOT NULL,
      original_amount REAL NOT NULL,
      current_outstanding REAL NOT NULL,
      monthly_payment REAL,
      number_of_months INTEGER,
      start_month INTEGER NOT NULL,
      start_year INTEGER NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (credit_card_id) REFERENCES credit_cards(id) ON DELETE CASCADE
    )
  `);

  // Create payment_history table for tracking all payments
  db.exec(`
    CREATE TABLE IF NOT EXISTS payment_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      loan_id INTEGER NOT NULL,
      payment_amount REAL NOT NULL,
      payment_date DATE NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (loan_id) REFERENCES installment_loans(id) ON DELETE CASCADE
    )
  `);

  console.log('✓ Database tables initialized');
}

// Initialize database on module load
initializeDatabase();

module.exports = db;