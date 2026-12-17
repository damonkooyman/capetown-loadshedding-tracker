/**
 * tests/dbSetup.test.js
 * Unit tests for the pieces that set the database up: opening the connection,
 * creating the tables and adding the sample data.
 *
 * Every test opens its own temporary in-memory database, so the real database
 * (db/loadshedding.db) is never touched.
 */

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { openConnection } = require('../db/connection');
const { createTables } = require('../db/schema');
const { setUpDatabase } = require('../db/setup');

/** Opens a brand-new temporary database with nothing in it. */
function openEmptyDatabase() {
  return openConnection(':memory:');
}

/** Counts the rows in one table. */
function countRows(db, table) {
  return db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count;
}

describe('opening the database (db/connection.js)', () => {
  test('opens a temporary in-memory database when asked to', () => {
    const db = openEmptyDatabase();

    assert.equal(db.memory, true);
  });

  test('enforces foreign keys, so a report needs a real area', () => {
    const db = openEmptyDatabase();
    setUpDatabase(db);

    assert.throws(() => {
      db.prepare("INSERT INTO reports (area_id, type) VALUES (999, 'power')").run();
    });
  });
});

describe('creating the tables (db/schema.js)', () => {
  test('creates the four tables the app needs', () => {
    const db = openEmptyDatabase();

    createTables(db);

    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all()
      .map((row) => row.name);
    assert.deepEqual(tables, ['areas', 'reports', 'schedule_slots', 'settings']);
  });

  test('can be run twice without an error', () => {
    const db = openEmptyDatabase();

    createTables(db);

    assert.doesNotThrow(() => createTables(db));
  });
});

describe('setting up a database (db/setup.js)', () => {
  test('fills a brand-new database with the sample data', () => {
    const db = openEmptyDatabase();

    setUpDatabase(db);

    assert.equal(countRows(db, 'areas'), 10);
    assert.equal(countRows(db, 'schedule_slots'), 40);
    assert.equal(
      db.prepare("SELECT value FROM settings WHERE key = 'current_stage'").get().value,
      '2'
    );
  });

  test('does not add the sample data a second time', () => {
    const db = openEmptyDatabase();
    setUpDatabase(db);

    setUpDatabase(db); // like starting the app again

    assert.equal(countRows(db, 'areas'), 10);
    assert.equal(countRows(db, 'schedule_slots'), 40);
  });

  test('keeps the data that is already there when the app starts again', () => {
    const db = openEmptyDatabase();
    setUpDatabase(db);
    db.prepare("UPDATE settings SET value = '4' WHERE key = 'current_stage'").run();
    db.prepare("INSERT INTO reports (area_id, type) VALUES (1, 'power')").run();

    setUpDatabase(db); // like starting the app again

    assert.equal(
      db.prepare("SELECT value FROM settings WHERE key = 'current_stage'").get().value,
      '4'
    );
    assert.equal(countRows(db, 'reports'), 1);
  });
});