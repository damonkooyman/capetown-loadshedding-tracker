/**
 * db/database.js
 * Gives the rest of the app a database that is ready to use.
 *
 * This file only joins the pieces together:
 *   db/connection.js  opens the database
 *   db/setup.js       creates the tables and adds sample data on first run
 *
 * Other files use it with: const db = require('./db/database');
 */

const { openConnection } = require('./connection');
const { setUpDatabase } = require('./setup');

const db = openConnection();
setUpDatabase(db);

module.exports = db;