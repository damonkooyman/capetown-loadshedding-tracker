/**
 * db/setup.js
 * Gets a database ready to use: creates the tables, then adds the sample data
 * if the database is brand new.
 */

const { createTables } = require('./schema');
const { seedDatabase } = require('./seed');

/**
 * Prepares a database. It is safe to run every time the app starts.
 *
 * @param {Database} db - an open better-sqlite3 connection
 */
function setUpDatabase(db) {
  createTables(db);

  // Only add the sample data if the database is brand new (no areas yet). This
  // means restarting the app never overwrites the data that is already there.
  const areaCount = db.prepare('SELECT COUNT(*) AS count FROM areas').get().count;
  if (areaCount === 0) {
    seedDatabase(db);
  }
}

module.exports = { setUpDatabase };