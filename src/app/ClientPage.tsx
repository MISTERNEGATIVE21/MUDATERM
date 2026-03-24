"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useTerminalStore } from "@/store/terminal-store";
import { SessionSidebar } from "@/components/sessions/SessionSidebar";
import { TerminalTabs } from "@/components/terminal/TerminalTabs";
import { NetworkToolsPanel } from "@/components/network-tools/NetworkToolsPanel";
import { SFTPPanel } from "@/components/sftp/SFTPPanel";
import { CodeEditor } from "@/components/editor/CodeEditor";
import { Button } from "@/components/ui/button";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ModernTabs } from "@/components/ui/modern-tabs";
import { SSHSessionDialog } from "@/components/sessions/SSHSessionDialog";
import { SystemInfo } from "@/components/system/SystemInfo";
import { Badge } from "@/components/ui/badge";
import {
  Terminal,
  Server,
  FolderOpen,
  Globe,
  FileText,
  Settings,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeft,
  Network,
  HardDrive,
  Code,
  Moon,
  Sun,
  Keyboard,
  HelpCircle,
  Info,
  Plus,
  SplitSquareHorizontal,
  ExternalLink,
  Shield,
  Zap,
  Monitor,
  User,
  Activity,
} from "lucide-react";

function HomeContent() {
  const {
    sidebarOpen,
    toggleSidebar,
    networkToolsOpen,
    toggleNetworkTools,
    sftpPanelOpen,
    toggleSftpPanel,
    systemInfoOpen,
    toggleSystemInfo,
    addTab,
    tabs,
    activeSSHConnection,
    themePreference,
    resolvedTheme,
    setTheme,
    setResolvedTheme,
  } = useTerminalStore();

  const [showSSHDialog, setShowSSHDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showAboutDialog, setShowAboutDialog] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [editorMode, setEditorMode] = useState(false);
  const [fontSize, setFontSize] = useState(14);

  // Apply resolved theme to the document
  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  // If the user chose "system", keep resolvedTheme in sync with OS changes.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (themePreference !== "system") return;

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      setResolvedTheme(mql.matches ? "dark" : "light");
    };

    apply();
    const onChange = () => apply();

    // Safari fallback
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }

    // eslint-disable-next-line deprecation/deprecation
    mql.addListener(onChange);
    // eslint-disable-next-line deprecation/deprecation
    return () => mql.removeListener(onChange);
  }, [themePreference, setResolvedTheme]);

  const handleNewTerminal = () => {
    addTab({
      name: "Terminal",
      type: "local",
    });
  };

  const handleNewSSH = () => {
    setShowSSHDialog(true);
  };

  const handleNewSFTP = () => {
    if (!sftpPanelOpen) {
      toggleSftpPanel();
    }
  };

  const handleNewNetworkTools = () => {
    if (!networkToolsOpen) {
      toggleNetworkTools();
    }
  };

  const handleNewSystemInfo = () => {
    toggleSystemInfo();
  };

  const handleNewEditor = () => {
    setEditorMode(true);
  };

  const increaseFontSize = () => {
    setFontSize((prev) => Math.min(prev + 1, 24));
  };

  const decreaseFontSize = () => {
    setFontSize((prev) => Math.max(prev - 1, 8));
  };

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Menu Bar */}
      <div className="flex items-center justify-between bg-card border-b border-border px-2 shadow-sm">
        <div className="flex items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 px-3 py-1 rounded hover:bg-muted transition-colors">
            <Terminal className="h-5 w-5 text-green-500" />
            <span className="font-semibold text-sm">MUDATERM</span>
          </div>

          {/* Menu */}
          <Menubar className="bg-transparent border-none">
            <MenubarMenu>
              <MenubarTrigger className="text-sm text-muted-foreground hover:bg-muted">
                Session
              </MenubarTrigger>
              <MenubarContent className="bg-popover border-border text-foreground">
                <MenubarItem onClick={handleNewTerminal}>
                  <Terminal className="h-4 w-4 mr-2" />
                  New Terminal
                  <MenubarShortcut>⌘T</MenubarShortcut>
                </MenubarItem>
                <MenubarItem onClick={handleNewSSH}>
                  <Server className="h-4 w-4 mr-2" />
                  New SSH Session...
                  <MenubarShortcut>⌘⇧S</MenubarShortcut>
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem onClick={handleNewSFTP}>
                  <FolderOpen className="h-4 w-4 mr-2" />
                  New SFTP Session...
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem>
                  Save Session
                  <MenubarShortcut>⌘S</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>Export Sessions...</MenubarItem>
                <MenubarItem>Import Sessions...</MenubarItem>
              </MenubarContent>
            </MenubarMenu>

            <MenubarMenu>
              <MenubarTrigger className="text-sm text-muted-foreground hover:bg-muted">
                Edit
              </MenubarTrigger>
              <MenubarContent className="bg-popover border-border text-foreground">
                <MenubarItem>
                  Copy
                  <MenubarShortcut>⌘C</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  Paste
                  <MenubarShortcut>⌘V</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  Select All
                  <MenubarShortcut>⌘A</MenubarShortcut>
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem>
                  Find
                  <MenubarShortcut>⌘F</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  Replace
                  <MenubarShortcut>⌘H</MenubarShortcut>
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem onClick={() => setShowSettingsDialog(true)}>
                  Preferences...
                  <MenubarShortcut>⌘,</MenubarShortcut>
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>

            <MenubarMenu>
              <MenubarTrigger className="text-sm text-muted-foreground hover:bg-muted">
                View
              </MenubarTrigger>
              <MenubarContent className="bg-popover border-border text-foreground">
                <MenubarItem onClick={toggleSidebar}>
                  {sidebarOpen ? (
                    <PanelLeftClose className="h-4 w-4 mr-2" />
                  ) : (
                    <PanelLeft className="h-4 w-4 mr-2" />
                  )}
                  {sidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
                  <MenubarShortcut>⌘B</MenubarShortcut>
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem onClick={increaseFontSize}>
                  Zoom In
                  <MenubarShortcut>⌘+</MenubarShortcut>
                </MenubarItem>
                <MenubarItem onClick={decreaseFontSize}>
                  Zoom Out
                  <MenubarShortcut>⌘-</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  Reset Zoom
                  <MenubarShortcut>⌘0</MenubarShortcut>
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem onClick={handleNewNetworkTools}>
                  <Network className="h-4 w-4 mr-2" />
                  Network Tools
                </MenubarItem>
                <MenubarItem onClick={handleNewSFTP}>
                  <HardDrive className="h-4 w-4 mr-2" />
                  SFTP Browser
                </MenubarItem>
                <MenubarItem onClick={handleNewSystemInfo}>
                  <Monitor className="h-4 w-4 mr-2" />
                  System Information
                </MenubarItem>
                <MenubarItem onClick={handleNewEditor}>
                  <Code className="h-4 w-4 mr-2" />
                  Code Editor
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem>
                  Split Horizontal
                  <MenubarShortcut>⌘D</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  Split Vertical
                  <MenubarShortcut>⌘⇧D</MenubarShortcut>
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>

            <MenubarMenu>
              <MenubarTrigger className="text-sm text-muted-foreground hover:bg-muted">
                Tools
              </MenubarTrigger>
              <MenubarContent className="bg-popover border-border text-foreground">
                <MenubarItem onClick={handleNewNetworkTools}>
                  <Globe className="h-4 w-4 mr-2" />
                  Network Tools
                </MenubarItem>
                <MenubarItem>
                  <Shield className="h-4 w-4 mr-2" />
                  Port Scanner
                </MenubarItem>
                <MenubarItem>
                  <Zap className="h-4 w-4 mr-2" />
                  Macro Recorder
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem>
                  <FileText className="h-4 w-4 mr-2" />
                  Text Editor
                </MenubarItem>
                <MenubarItem>
                  <FolderOpen className="h-4 w-4 mr-2" />
                  File Comparer
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>

            <MenubarMenu>
              <MenubarTrigger className="text-sm text-muted-foreground hover:bg-muted">
                Help
              </MenubarTrigger>
              <MenubarContent className="bg-popover border-border text-foreground">
                <MenubarItem onClick={() => setShowKeyboardShortcuts(true)}>
                  <Keyboard className="h-4 w-4 mr-2" />
                  Keyboard Shortcuts
                  <MenubarShortcut>⌘K</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  <HelpCircle className="h-4 w-4 mr-2" />
                  Documentation
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem onClick={() => setShowAboutDialog(true)}>
                  <Info className="h-4 w-4 mr-2" />
                  About ZTerm
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-muted-foreground hover:text-foreground"
            onClick={handleNewTerminal}
          >
            <Plus className="h-4 w-4 mr-1" />
            Terminal
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-muted-foreground hover:text-foreground"
            onClick={handleNewSSH}
          >
            <Server className="h-4 w-4 mr-1" />
            SSH
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-muted-foreground hover:text-foreground"
            onClick={handleNewEditor}
          >
            <Code className="h-4 w-4 mr-1" />
            Editor
          </Button>
          <div className="w-px h-5 bg-border mx-1" />
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
            onClick={() => {
              if (themePreference === "system") {
                setTheme(resolvedTheme === "dark" ? "light" : "dark");
                return;
              }
              setTheme(themePreference === "dark" ? "light" : "dark");
            }}
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* Sidebar */}
          {sidebarOpen && (
            <>
              <Panel defaultSize={20} minSize={15} maxSize={35}>
                <SessionSidebar />
              </Panel>
              <PanelResizeHandle className="w-1 bg-border hover:bg-blue-500 transition-colors" />
            </>
          )}

          {/* Main Panel */}
          <Panel defaultSize={80}>
            <div className="flex flex-col h-full">
              {editorMode ? (
                <div className="flex-1">
                  <CodeEditor />
                </div>
              ) : (
                <>
                  {/* Terminal Area */}
                  <div className="flex-1 overflow-hidden">
                    <TerminalTabs />
                  </div>

                  {/* Bottom Panels */}
                  {(networkToolsOpen || sftpPanelOpen || systemInfoOpen) && (
                    <div className="h-64 border-t border-border">
                      <PanelGroup direction="horizontal">
                        {networkToolsOpen && (
                          <>
                            <Panel defaultSize={33}>
                              <NetworkToolsPanel />
                            </Panel>
                            {(sftpPanelOpen || systemInfoOpen) && (
                              <PanelResizeHandle className="w-1 bg-border hover:bg-blue-500 transition-colors" />
                            )}
                          </>
                        )}
                        {sftpPanelOpen && (
                          <>
                            <Panel defaultSize={33}>
                              <SFTPPanel />
                            </Panel>
                            {systemInfoOpen && (
                              <PanelResizeHandle className="w-1 bg-border hover:bg-blue-500 transition-colors" />
                            )}
                          </>
                        )}
                        {systemInfoOpen && (
                          <Panel defaultSize={34}>
                            <SystemInfo sshConnection={tabs.some(tab => tab.type === 'ssh')} />
                          </Panel>
                        )}
                      </PanelGroup>
                    </div>
                  )}
                </>
              )}
            </div>
          </Panel>
        </PanelGroup>
      </div>

      {/* Status Bar */}
      <div className="status-bar flex items-center justify-between px-3 py-0.5 text-xs text-white">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Ready
          </span>
          <span className="font-mono">xterm-256color</span>
          {activeSSHConnection?.connected ? (
            <>
              <span className="flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded">
                <User className="h-3 w-3" />
                {activeSSHConnection.username}@{activeSSHConnection.host}
              </span>
              <span className="flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded">
                <Activity className="h-3 w-3" />
                {activeSSHConnection.connectionInfo?.diskUsage || 0}% disk
              </span>
              <span className="flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded">
                <Server className="h-3 w-3" />
                {activeSSHConnection.connectionInfo?.loadAverage?.[0]?.toFixed(2) || '0.00'} load
              </span>
            </>
          ) : (
            <span className="flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded">
              <User className="h-3 w-3" />
              admin@server-01
            </span>
          )}
          <span className="flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded">
            <Activity className="h-3 w-3" />
            245 processes (3 running)
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="px-2 py-0.5 bg-white/10 rounded">UTF-8</span>
          <span className="px-2 py-0.5 bg-white/10 rounded">LF</span>
          <span className="px-2 py-0.5 bg-white/10 rounded">TypeScript</span>
          <span className="px-2 py-0.5 bg-white/10 rounded">Spaces: 2</span>
        </div>
      </div>

      {/* Dialogs */}
      <SSHSessionDialog
        open={showSSHDialog}
        onOpenChange={setShowSSHDialog}
      />

      {/* Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent className="sm:max-w-[600px] bg-popover border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Settings
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Terminal Font Size</label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={decreaseFontSize}
                  className="border-border"
                >
                  -
                </Button>
                <span className="w-12 text-center">{fontSize}px</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={increaseFontSize}
                  className="border-border"
                >
                  +
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Theme</label>
              <div className="flex gap-2">
                <Button
                  variant={themePreference === "system" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("system")}
                  className="border-border"
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  System
                </Button>
                <Button
                  variant={themePreference === "dark" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("dark")}
                  className="border-border"
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </Button>
                <Button
                  variant={themePreference === "light" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("light")}
                  className="border-border"
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Light
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowSettingsDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Keyboard Shortcuts Dialog */}
      <Dialog
        open={showKeyboardShortcuts}
        onOpenChange={setShowKeyboardShortcuts}
      >
        <DialogContent className="sm:max-w-[500px] bg-popover border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="h-5 w-5" />
              Keyboard Shortcuts
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-2 py-4 text-sm">
            {[
              { key: "⌘T", action: "New Terminal" },
              { key: "⌘⇧S", action: "New SSH Session" },
              { key: "⌘S", action: "Save Session" },
              { key: "⌘B", action: "Toggle Sidebar" },
              { key: "⌘D", action: "Split Terminal Horizontal" },
              { key: "⌘⇧D", action: "Split Terminal Vertical" },
              { key: "⌘W", action: "Close Current Tab" },
              { key: "⌘F", action: "Find" },
              { key: "⌘H", action: "Replace" },
              { key: "⌘+", action: "Zoom In" },
              { key: "⌘-", action: "Zoom Out" },
              { key: "⌘0", action: "Reset Zoom" },
            ].map((shortcut, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-1 border-b border-border"
              >
                <span className="text-gray-400">{shortcut.action}</span>
                <kbd className="px-2 py-0.5 bg-input text-foreground rounded text-xs">
                  {shortcut.key}
                </kbd>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowKeyboardShortcuts(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* About Dialog */}
      <Dialog open={showAboutDialog} onOpenChange={setShowAboutDialog}>
        <DialogContent className="sm:max-w-[400px] bg-popover border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-green-500" />
              About MUDATERM
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center">
            <Terminal className="h-16 w-16 mx-auto mb-4 text-green-500" />
            <h2 className="text-xl font-bold mb-2">MUDATERM</h2>
            <p className="text-gray-400 text-sm mb-4">
              Advanced Terminal Manager for Linux
            </p>
            <p className="text-gray-500 text-xs">Version 1.0.0</p>
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-gray-400 text-sm">
                Features inspired by MobaXterm
              </p>
              <ul className="text-gray-500 text-xs mt-2 space-y-1">
                <li>• SSH Session Management</li>
                <li>• SFTP File Browser</li>
                <li>• Network Tools</li>
                <li>• Split Terminal View</li>
                <li>• Built-in Code Editor</li>
                <li>• Session Persistence</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowAboutDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default HomeContent;
