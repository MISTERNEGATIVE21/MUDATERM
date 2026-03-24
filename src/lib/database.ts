import { open } from '@tauri-apps/plugin-sql';
import type { SSHSession } from '@/store/terminal-store';

export interface StoredCredentials {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKey?: string;
  description?: string;
  color?: string;
  groupId?: string;
  lastConnected?: Date;
  autoLogin: boolean;
}

class DatabaseService {
  private db: any;

  async init() {
    try {
      this.db = await open('mudaterm.db');
      
      // Create tables if they don't exist
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS ssh_credentials (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          host TEXT NOT NULL,
          port INTEGER NOT NULL DEFAULT 22,
          username TEXT NOT NULL,
          password TEXT,
          private_key TEXT,
          description TEXT,
          color TEXT,
          group_id TEXT,
          last_connected DATETIME,
          auto_login BOOLEAN DEFAULT FALSE
        )
      `);

      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  async saveCredentials(credentials: Omit<StoredCredentials, 'id'>): Promise<StoredCredentials> {
    try {
      const id = `ssh-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const storedCredentials: StoredCredentials = {
        ...credentials,
        id,
        lastConnected: new Date(),
        autoLogin: true,
      };

      await this.db.execute(
        'INSERT INTO ssh_credentials (id, name, host, port, username, password, private_key, description, color, group_id, last_connected, auto_login) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [id, credentials.name, credentials.host, credentials.port, credentials.username, credentials.password, credentials.privateKey, credentials.description, credentials.color, credentials.groupId, storedCredentials.lastConnected, storedCredentials.autoLogin]
      );

      console.log('Credentials saved:', { name: credentials.name, host: credentials.host });
      return storedCredentials;
    } catch (error) {
      console.error('Failed to save credentials:', error);
      throw error;
    }
  }

  async getCredentials(): Promise<StoredCredentials[]> {
    try {
      const result = await this.db.select('SELECT * FROM ssh_credentials ORDER BY last_connected DESC');
      return result as StoredCredentials[];
    } catch (error) {
      console.error('Failed to get credentials:', error);
      return [];
    }
  }

  async getCredentialsById(id: string): Promise<StoredCredentials | null> {
    try {
      const result = await this.db.select('SELECT * FROM ssh_credentials WHERE id = ?', [id]);
      return result.length > 0 ? result[0] as StoredCredentials : null;
    } catch (error) {
      console.error('Failed to get credentials by id:', error);
      return null;
    }
  }

  async updateCredentials(id: string, updates: Partial<StoredCredentials>): Promise<void> {
    try {
      const fields = Object.keys(updates).filter(key => key !== 'id');
      const values = Object.values(updates).filter((_, index) => fields[index] !== 'id');
      
      if (fields.length === 0) return;

      const setClause = fields.map(field => `${field} = ?`).join(', ');
      await this.db.execute(
        `UPDATE ssh_credentials SET ${setClause} WHERE id = ?`,
        [...values, id]
      );

      console.log('Credentials updated:', { id, fields });
    } catch (error) {
      console.error('Failed to update credentials:', error);
      throw error;
    }
  }

  async deleteCredentials(id: string): Promise<void> {
    try {
      await this.db.execute('DELETE FROM ssh_credentials WHERE id = ?', [id]);
      console.log('Credentials deleted:', id);
    } catch (error) {
      console.error('Failed to delete credentials:', error);
      throw error;
    }
  }

  async updateLastConnected(id: string): Promise<void> {
    try {
      await this.db.execute(
        'UPDATE ssh_credentials SET last_connected = ? WHERE id = ?',
        [new Date(), id]
      );
    } catch (error) {
      console.error('Failed to update last connected:', error);
      throw error;
    }
  }

  async getAutoLoginCredentials(): Promise<StoredCredentials[]> {
    try {
      const result = await this.db.select('SELECT * FROM ssh_credentials WHERE auto_login = TRUE ORDER BY last_connected DESC');
      return result as StoredCredentials[];
    } catch (error) {
      console.error('Failed to get auto-login credentials:', error);
      return [];
    }
  }

  async toggleAutoLogin(id: string, autoLogin: boolean): Promise<void> {
    try {
      await this.db.execute(
        'UPDATE ssh_credentials SET auto_login = ? WHERE id = ?',
        [autoLogin, id]
      );
    } catch (error) {
      console.error('Failed to toggle auto-login:', error);
      throw error;
    }
  }

  // Convert StoredCredentials to SSHSession
  static toSSHSession(stored: StoredCredentials): SSHSession {
    return {
      id: stored.id,
      name: stored.name,
      host: stored.host,
      port: stored.port,
      username: stored.username,
      password: stored.password,
      privateKey: stored.privateKey,
      description: stored.description,
      color: stored.color,
      groupId: stored.groupId,
      lastConnected: stored.lastConnected,
    };
  }
}

export const databaseService = new DatabaseService();
