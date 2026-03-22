import Database from "@tauri-apps/plugin-sql";

class DbService {
  private _db: Database | null = null;
  
  async init() {
    if (!this._db) {
      this._db = await Database.load("sqlite:rterm.db");
      
      await this._db.execute(`
        CREATE TABLE IF NOT EXISTS SSHSession (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          host TEXT NOT NULL,
          port INTEGER DEFAULT 22,
          username TEXT NOT NULL,
          password TEXT,
          privateKey TEXT,
          passphrase TEXT,
          description TEXT,
          color TEXT DEFAULT '#10B981',
          groupId TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          lastConnected DATETIME
        );
      `);
      
      await this._db.execute(`
        CREATE TABLE IF NOT EXISTS SessionGroup (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          color TEXT DEFAULT '#6366F1',
          icon TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);
    }
    return this._db;
  }
}

export const dbService = new DbService();