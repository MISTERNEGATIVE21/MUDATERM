import { create } from "zustand";

type ThemePreference = "system" | "light" | "dark";
type ResolvedTheme = "light" | "dark";

const THEME_PREFERENCE_KEY = "mudaterm-theme-preference";

function getInitialThemePreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(THEME_PREFERENCE_KEY);
    if (raw === "system" || raw === "light" || raw === "dark") return raw;
  } catch {
    // localStorage may be unavailable in some environments
  }
  return "system";
}

function getResolvedTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === "dark") return "dark";
  if (preference === "light") return "light";

  // system
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  // SSR fallback
  return "dark";
}

export interface TerminalTab {
  id: string;
  name: string;
  type: "local" | "ssh" | "sftp" | "network" | "editor";
  sessionId?: string;
  host?: string;
  port?: number;
  username?: string;
  isActive: boolean;
  color?: string;
  sshConfigId?: string;
  splitWith?: string;
  splitDirection?: "horizontal" | "vertical";
}

export interface FileItem {
  name: string;
  type: "file" | "directory" | "symlink";
  size: number;
  modified: Date;
  permissions: string;
  owner: string;
  group: string;
}

export interface SSHSession {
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
}

export interface SSHConnection {
  id: string;
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKey?: string;
  connected: boolean;
  currentPath: string;
  remoteFileSystem?: Record<string, FileItem[]>;
  connectionInfo?: {
    uptime?: string;
    loadAverage?: number[];
    diskUsage?: number;
    memoryUsage?: number;
  };
}

export interface SessionGroup {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  sessions: SSHSession[];
}

export interface NetworkToolResult {
  tool: string;
  host: string;
  output: string;
  timestamp: Date;
  exitCode?: number;
}

interface TerminalState {
  // Tabs
  tabs: TerminalTab[];
  activeTabId: string | null;
  
  // Sessions
  sessions: SSHSession[];
  sessionGroups: SessionGroup[];
  sshConnections: SSHConnection[];
  activeSSHConnection?: SSHConnection;
  
  // UI State
  sidebarOpen: boolean;
  sidebarWidth: number;
  networkToolsOpen: boolean;
  sftpPanelOpen: boolean;
  systemInfoOpen: boolean;
  
  // Network tools
  networkToolResults: NetworkToolResult[];
  
  // Terminal profiles
  fontSize: number;
  fontFamily: string;
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  
  // Actions
  addTab: (tab: Omit<TerminalTab, "id" | "isActive">) => string;
  removeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTab: (id: string, updates: Partial<TerminalTab>) => void;
  renameTab: (id: string, name: string) => void;
  
  // Session actions
  setSessions: (sessions: SSHSession[]) => void;
  addSession: (session: SSHSession) => void;
  updateSession: (id: string, updates: Partial<SSHSession>) => void;
  removeSession: (id: string) => void;
  
  // SSH Connection actions
  setSSHConnections: (connections: SSHConnection[]) => void;
  addSSHConnection: (connection: SSHConnection) => void;
  updateSSHConnection: (id: string, updates: Partial<SSHConnection>) => void;
  removeSSHConnection: (id: string) => void;
  setActiveSSHConnection: (connection: SSHConnection | undefined) => void;
  connectSSH: (connection: SSHConnection) => void;
  disconnectSSH: (id: string) => void;
  
  // Session groups
  setSessionGroups: (groups: SessionGroup[]) => void;
  addSessionGroup: (group: SessionGroup) => void;
  
  // UI Actions
  toggleSidebar: () => void;
  setSidebarWidth: (width: number) => void;
  toggleNetworkTools: () => void;
  toggleSftpPanel: () => void;
  toggleSystemInfo: () => void;
  
  // Network tools
  addNetworkToolResult: (result: NetworkToolResult) => void;
  clearNetworkToolResults: () => void;
  
  // Settings
  setFontSize: (size: number) => void;
  setFontFamily: (font: string) => void;
  setTheme: (theme: ThemePreference) => void;
  setResolvedTheme: (theme: ResolvedTheme) => void;
  
  // Split view
  splitTab: (tabId: string, direction: "horizontal" | "vertical") => void;
  unsplitTab: (tabId: string) => void;
}

let tabIdCounter = 0;

export const useTerminalStore = create<TerminalState>((set, get) => ({
  // Initial state
  tabs: [],
  activeTabId: null,
  sessions: [],
  sessionGroups: [],
  sshConnections: [],
  activeSSHConnection: undefined,
  sidebarOpen: true,
  sidebarWidth: 280,
  networkToolsOpen: false,
  sftpPanelOpen: false,
  systemInfoOpen: false,
  networkToolResults: [],
  fontSize: 14,
  fontFamily: "JetBrains Mono, Fira Code, monospace",
  themePreference: getInitialThemePreference(),
  resolvedTheme: getResolvedTheme(getInitialThemePreference()),
  
  // Tab actions
  addTab: (tab) => {
    const id = `tab-${++tabIdCounter}-${Date.now()}`;
    const newTab: TerminalTab = {
      ...tab,
      id,
      isActive: true,
    };
    set((state) => ({
      tabs: [...state.tabs.map((t) => ({ ...t, isActive: false })), newTab],
      activeTabId: id,
    }));
    return id;
  },
  
  removeTab: (id) => {
    set((state) => {
      const newTabs = state.tabs.filter((t) => t.id !== id);
      const activeTabId = state.activeTabId === id
        ? newTabs[newTabs.length - 1]?.id || null
        : state.activeTabId;
      return {
        tabs: newTabs,
        activeTabId,
      };
    });
  },
  
  setActiveTab: (id) => {
    set((state) => ({
      tabs: state.tabs.map((t) => ({ ...t, isActive: t.id === id })),
      activeTabId: id,
    }));
  },
  
  updateTab: (id, updates) => {
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  },
  
  renameTab: (id, name) => {
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, name } : t)),
    }));
  },
  
  // Session actions
  setSessions: (sessions) => set({ sessions }),
  
  addSession: (session) => {
    set((state) => ({ sessions: [...state.sessions, session] }));
  },
  
  updateSession: (id, updates) => {
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
    }));
  },
  
  removeSession: (id) => {
    set((state) => ({
      sessions: state.sessions.filter((s) => s.id !== id),
    }));
  },
  
  // Session groups
  setSessionGroups: (groups) => set({ sessionGroups: groups }),
  
  addSessionGroup: (group) => {
    set((state) => ({ sessionGroups: [...state.sessionGroups, group] }));
  },
  
  // SSH Connection actions
  setSSHConnections: (connections) => set({ sshConnections: connections }),
  addSSHConnection: (connection) => {
    set((state) => ({ sshConnections: [...state.sshConnections, connection] }));
  },
  updateSSHConnection: (id, updates) => {
    set((state) => ({
      sshConnections: state.sshConnections.map((conn) =>
        conn.id === id ? { ...conn, ...updates } : conn
      ),
    }));
  },
  removeSSHConnection: (id) => {
    set((state) => ({
      sshConnections: state.sshConnections.filter((conn) => conn.id !== id),
    }));
  },
  setActiveSSHConnection: (connection) => set({ activeSSHConnection: connection }),
  connectSSH: (connection) => {
    const connectedConnection = {
      ...connection,
      connected: true,
      currentPath: "/home/" + connection.username,
      connectionInfo: {
        uptime: "2 days, 14:32",
        loadAverage: [0.5, 0.8, 1.2],
        diskUsage: 65,
        memoryUsage: 72,
      },
    };
    
    set((state) => ({
      sshConnections: state.sshConnections.map((conn) =>
        conn.id === connection.id ? connectedConnection : conn
      ),
      activeSSHConnection: connectedConnection,
    }));
  },
  disconnectSSH: (id) => {
    set((state) => ({
      sshConnections: state.sshConnections.map((conn) =>
        conn.id === id ? { ...conn, connected: false } : conn
      ),
      activeSSHConnection: state.activeSSHConnection?.id === id ? undefined : state.activeSSHConnection,
    }));
  },
  
  // UI Actions
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarWidth: (width) => set({ sidebarWidth: width }),
  toggleNetworkTools: () => set((state) => ({ networkToolsOpen: !state.networkToolsOpen })),
  toggleSftpPanel: () => set((state) => ({ sftpPanelOpen: !state.sftpPanelOpen })),
  toggleSystemInfo: () => set((state) => ({ systemInfoOpen: !state.systemInfoOpen })),
  
  // Network tools
  addNetworkToolResult: (result) => {
    set((state) => ({
      networkToolResults: [...state.networkToolResults, result],
    }));
  },
  
  clearNetworkToolResults: () => set({ networkToolResults: [] }),
  
  // Settings
  setFontSize: (size) => set({ fontSize: size }),
  setFontFamily: (font) => set({ fontFamily: font }),
  setTheme: (themePreference) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(THEME_PREFERENCE_KEY, themePreference);
      } catch {
        // Ignore persistence failures
      }
    }

    set({
      themePreference,
      resolvedTheme: getResolvedTheme(themePreference),
    });
  },
  setResolvedTheme: (resolvedTheme) => set({ resolvedTheme }),
  
  // Split view
  splitTab: (tabId, direction) => {
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.id === tabId ? { ...t, splitDirection: direction } : t
      ),
    }));
  },
  
  unsplitTab: (tabId) => {
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.id === tabId ? { ...t, splitDirection: undefined, splitWith: undefined } : t
      ),
    }));
  },
}));
