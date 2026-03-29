import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export const initDB = () => {
  if (!db) {
    db = SQLite.openDatabaseSync('obsidian.db');
  }
  db.execSync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    );
  `);
};

export const registerOrLoginUser = (username: string, password: string): boolean => {
  if (!db) initDB();
  try {
    const existingUser = db!.getFirstSync<{id: number, username: string}>(
      'SELECT * FROM users WHERE username = ? AND password = ?',
      [username, password]
    );

    if (existingUser) {
      return true; // Successfully logged in
    }

    // Check if user exists but wrong password
    const userCheck = db!.getFirstSync('SELECT * FROM users WHERE username = ?', [username]);
    if (userCheck) {
      return false; // Wrong password
    }

    // Create new user (simplified register)
    db!.runSync('INSERT INTO users (username, password) VALUES (?, ?)', [username, password]);
    return true; 
  } catch(e) {
    console.error("Database error:", e);
    return false;
  }
};

export const hasLoggedInUser = (): boolean => {
  if (!db) {
    try {
      initDB();
    } catch(e) {
      return false;
    }
  }
  try {
    const user = db!.getFirstSync<{id: number}>('SELECT id FROM users LIMIT 1');
    return !!user;
  } catch(e) {
    return false;
  }
};
