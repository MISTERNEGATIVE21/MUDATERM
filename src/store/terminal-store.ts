import { create } from "zustand";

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
  
  // UI State
  sidebarOpen: boolean;
  sidebarWidth: number;
  networkToolsOpen: boolean;
  sftpPanelOpen: boolean;
  
  // Network tools
  networkToolResults: NetworkToolResult[];
  
  // Terminal profiles
  fontSize: number;
  fontFamily: string;
  theme: string;
  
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
  
  // Session groups
  setSessionGroups: (groups: SessionGroup[]) => void;
  addSessionGroup: (group: SessionGroup) => void;
  
  // UI Actions
  toggleSidebar: () => void;
  setSidebarWidth: (width: number) => void;
  toggleNetworkTools: () => void;
  toggleSftpPanel: () => void;
  
  // Network tools
  addNetworkToolResult: (result: NetworkToolResult) => void;
  clearNetworkToolResults: () => void;
  
  // Settings
  setFontSize: (size: number) => void;
  setFontFamily: (font: string) => void;
  setTheme: (theme: string) => void;
  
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
  sidebarOpen: true,
  sidebarWidth: 280,
  networkToolsOpen: false,
  sftpPanelOpen: false,
  networkToolResults: [],
  fontSize: 14,
  fontFamily: "JetBrains Mono, Fira Code, monospace",
  theme: "dark",
  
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
  
  // UI Actions
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarWidth: (width) => set({ sidebarWidth: width }),
  toggleNetworkTools: () => set((state) => ({ networkToolsOpen: !state.networkToolsOpen })),
  toggleSftpPanel: () => set((state) => ({ sftpPanelOpen: !state.sftpPanelOpen })),
  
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
  setTheme: (theme) => set({ theme }),
  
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
