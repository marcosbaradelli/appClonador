const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.resolve(__dirname, "database.sqlite");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Erro ao conectar ao banco SQLite:", err.message);
  } else {
    console.log("Banco SQLite conectado.");
  }
});

db.serialize(async () => {
  await new Promise((resolve) => {
    db.get(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='users'",
      (err, row) => {
        if (err) {
          console.error(err.message);
          return resolve();
        }

        if (!row) {
          db.run(
            `CREATE TABLE users (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              username VARCHAR(255) UNIQUE NOT NULL,
              password VARCHAR(255) NOT NULL,
              status CHAR(1) DEFAULT 'A' CHECK(status IN ('A', 'I')) NOT NULL,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`,
            (err) => {
              if (err) {
                console.error(err.message);
                return resolve();
              }
              const stmt = db.prepare(
                "INSERT INTO users (username, password) VALUES (?, ?)"
              );
              stmt.run("Teste", "123");
              stmt.finalize();

              resolve();
            }
          );
        } else {
          resolve();
        }
      }
    );
  });

  db.each("SELECT id, username, password FROM users", (err, row) => {
    if (err) {
      console.error(err.message);
    }

    console.log("ROW", row);

    console.log(`${row.id}: ${row.username}`);
  });
});

module.exports = db;
