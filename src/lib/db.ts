import Database from "@tauri-apps/plugin-sql";

class DbService {
  private _db: Database | null = null;
  
  async init() {
    if (!this._db) {
      this._db = await Database.load("sqlite:mudaterm.db");
      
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
          lastConnected DATETIME,
          autoLogin BOOLEAN DEFAULT FALSE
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

  async saveSession(session: any) {
    if (!this._db) await this.init();
    
    const id = session.id || `ssh-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    if (this._db) {
      await this._db.execute(`
        INSERT OR REPLACE INTO SSHSession 
        (id, name, host, port, username, password, privateKey, passphrase, description, color, groupId, lastConnected, autoLogin)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        id,
        session.name,
        session.host,
        session.port || 22,
        session.username,
        session.password,
        session.privateKey,
        session.passphrase,
        session.description,
        session.color || '#10B981',
        session.groupId,
        session.lastConnected || new Date(),
        session.autoLogin !== undefined ? session.autoLogin : true
      ]);
    }
    
    return { ...session, id };
  }

  async getSessions() {
    if (!this._db) await this.init();
    return this._db ? await this._db.select("SELECT * FROM SSHSession ORDER BY lastConnected DESC") : [];
  }

  async getAutoLoginSessions() {
    if (!this._db) await this.init();
    return this._db ? await this._db.select("SELECT * FROM SSHSession WHERE autoLogin = TRUE ORDER BY lastConnected DESC") : [];
  }

  async updateLastConnected(id: string) {
    if (!this._db) await this.init();
    if (this._db) {
      await this._db.execute("UPDATE SSHSession SET lastConnected = ? WHERE id = ?", [new Date(), id]);
    }
  }

  async deleteSession(id: string) {
    if (!this._db) await this.init();
    if (this._db) {
      await this._db.execute("DELETE FROM SSHSession WHERE id = ?", [id]);
    }
  }
}

export const dbService = new DbService();