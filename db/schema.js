/**
 * db/schema.js
 * Describes the database tables and creates them.
 *
 * This file only knows about the structure of the database. It does not add
 * any data (that is db/seed.js).
 */

/**
 * Creates the tables if they do not exist yet. "IF NOT EXISTS" means this is
 * safe to run every time the app starts.
 *
 * @param {Database} db - an open better-sqlite3 connection
 */
function createTables(db) {
  db.exec(`
    -- The Cape Town areas a user can choose from
    CREATE TABLE IF NOT EXISTS areas (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    -- Sample load shedding times for each area. A slot applies when the current
    -- stage is greater than or equal to its min_stage.
    CREATE TABLE IF NOT EXISTS schedule_slots (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      area_id    INTEGER NOT NULL,
      day        TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time   TEXT NOT NULL,
      min_stage  INTEGER NOT NULL,
      FOREIGN KEY (area_id) REFERENCES areas(id)
    );

    -- Community reports of power or water problems. created_at is set
    -- automatically and is stored in UTC.
    CREATE TABLE IF NOT EXISTS reports (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      area_id     INTEGER NOT NULL,
      type        TEXT NOT NULL CHECK (type IN ('power', 'water')),
      description TEXT,
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (area_id) REFERENCES areas(id)
    );

    -- Simple settings. At the moment this only holds 'current_stage'
    -- (0 means no load shedding).
    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

module.exports = { createTables };