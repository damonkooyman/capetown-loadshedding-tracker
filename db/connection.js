/**
 * db/connection.js
 * Opens the SQLite database file and applies the connection settings.
 *
 * This file only opens the connection. Creating the tables and adding the
 * sample data are done by db/schema.js, db/seed.js and db/setup.js.
 */

const Database = require('better-sqlite3');
const path = require('path');

// The database lives in a single file next to this one
const DEFAULT_DATABASE_PATH = path.join(__dirname, 'loadshedding.db');

/**
 * Opens a connection to the SQLite database.
 *
 * Tests can use a different location (for example ':memory:', a temporary
 * database that disappears when the test ends) so they never touch the real
 * data. The location is chosen in this order: the path passed in, then the
 * DB_PATH environment setting, then db/loadshedding.db.
 *
 * @param {string} [databasePath] - where the database is
 * @returns {Database} an open better-sqlite3 connection
 */
function openConnection(databasePath = process.env.DB_PATH || DEFAULT_DATABASE_PATH) {
  const db = new Database(databasePath);

  // Make sure foreign keys are enforced (better-sqlite3 enables this by default;
  // setting it explicitly makes the behaviour clear to anyone reading the code)
  db.pragma('foreign_keys = ON');

  return db;
}

module.exports = { openConnection };