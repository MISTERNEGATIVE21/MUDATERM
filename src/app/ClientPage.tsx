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
import { SSHSessionDialog } from "@/components/sessions/SSHSessionDialog";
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
} from "lucide-react";

function HomeContent() {
  const {
    sidebarOpen,
    toggleSidebar,
    networkToolsOpen,
    toggleNetworkTools,
    sftpPanelOpen,
    toggleSftpPanel,
    addTab,
    theme,
    setTheme,
  } = useTerminalStore();

  const [showSSHDialog, setShowSSHDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showAboutDialog, setShowAboutDialog] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [editorMode, setEditorMode] = useState(false);
  const [fontSize, setFontSize] = useState(14);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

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
    <div className="h-screen flex flex-col bg-[#1e1e1e] text-white overflow-hidden">
      {/* Menu Bar */}
      <div className="flex items-center justify-between bg-[#323233] border-b border-[#3c3c3c] px-2">
        <div className="flex items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 px-3 py-1">
            <Terminal className="h-5 w-5 text-green-500" />
            <span className="font-semibold text-sm">ZTerm</span>
          </div>

          {/* Menu */}
          <Menubar className="bg-transparent border-none">
            <MenubarMenu>
              <MenubarTrigger className="text-sm text-gray-300 hover:bg-[#3c3c3c]">
                Session
              </MenubarTrigger>
              <MenubarContent className="bg-[#252526] border-[#3c3c3c] text-gray-200">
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
              <MenubarTrigger className="text-sm text-gray-300 hover:bg-[#3c3c3c]">
                Edit
              </MenubarTrigger>
              <MenubarContent className="bg-[#252526] border-[#3c3c3c] text-gray-200">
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
              <MenubarTrigger className="text-sm text-gray-300 hover:bg-[#3c3c3c]">
                View
              </MenubarTrigger>
              <MenubarContent className="bg-[#252526] border-[#3c3c3c] text-gray-200">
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
              <MenubarTrigger className="text-sm text-gray-300 hover:bg-[#3c3c3c]">
                Tools
              </MenubarTrigger>
              <MenubarContent className="bg-[#252526] border-[#3c3c3c] text-gray-200">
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
              <MenubarTrigger className="text-sm text-gray-300 hover:bg-[#3c3c3c]">
                Help
              </MenubarTrigger>
              <MenubarContent className="bg-[#252526] border-[#3c3c3c] text-gray-200">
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
            className="h-7 px-2 text-gray-400 hover:text-white"
            onClick={handleNewTerminal}
          >
            <Plus className="h-4 w-4 mr-1" />
            Terminal
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-gray-400 hover:text-white"
            onClick={handleNewSSH}
          >
            <Server className="h-4 w-4 mr-1" />
            SSH
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-gray-400 hover:text-white"
            onClick={handleNewEditor}
          >
            <Code className="h-4 w-4 mr-1" />
            Editor
          </Button>
          <div className="w-px h-5 bg-[#3c3c3c] mx-1" />
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-gray-400 hover:text-white"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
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
              <PanelResizeHandle className="w-1 bg-[#3c3c3c] hover:bg-blue-500 transition-colors" />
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
                  {(networkToolsOpen || sftpPanelOpen) && (
                    <div className="h-64 border-t border-[#3c3c3c]">
                      <PanelGroup direction="horizontal">
                        {networkToolsOpen && (
                          <>
                            <Panel defaultSize={50}>
                              <NetworkToolsPanel />
                            </Panel>
                            {sftpPanelOpen && (
                              <PanelResizeHandle className="w-1 bg-[#3c3c3c] hover:bg-blue-500 transition-colors" />
                            )}
                          </>
                        )}
                        {sftpPanelOpen && (
                          <Panel defaultSize={50}>
                            <SFTPPanel />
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
      <div className="flex items-center justify-between px-3 py-0.5 text-xs bg-[#007acc] text-white">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            Ready
          </span>
          <span>xterm-256color</span>
        </div>
        <div className="flex items-center gap-4">
          <span>UTF-8</span>
          <span>LF</span>
          <span>TypeScript</span>
          <span>Spaces: 2</span>
        </div>
      </div>

      {/* Dialogs */}
      <SSHSessionDialog
        open={showSSHDialog}
        onOpenChange={setShowSSHDialog}
      />

      {/* Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent className="sm:max-w-[600px] bg-[#252526] border-[#3c3c3c] text-white">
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
                  className="border-[#3c3c3c]"
                >
                  -
                </Button>
                <span className="w-12 text-center">{fontSize}px</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={increaseFontSize}
                  className="border-[#3c3c3c]"
                >
                  +
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Theme</label>
              <div className="flex gap-2">
                <Button
                  variant={theme === "dark" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("dark")}
                  className="border-[#3c3c3c]"
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </Button>
                <Button
                  variant={theme === "light" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("light")}
                  className="border-[#3c3c3c]"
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
        <DialogContent className="sm:max-w-[500px] bg-[#252526] border-[#3c3c3c] text-white">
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
                className="flex items-center justify-between py-1 border-b border-[#3c3c3c]"
              >
                <span className="text-gray-400">{shortcut.action}</span>
                <kbd className="px-2 py-0.5 bg-[#3c3c3c] rounded text-xs">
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
        <DialogContent className="sm:max-w-[400px] bg-[#252526] border-[#3c3c3c] text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-green-500" />
              About ZTerm
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center">
            <Terminal className="h-16 w-16 mx-auto mb-4 text-green-500" />
            <h2 className="text-xl font-bold mb-2">ZTerm</h2>
            <p className="text-gray-400 text-sm mb-4">
              A powerful terminal manager for Linux
            </p>
            <p className="text-gray-500 text-xs">Version 1.0.0</p>
            <div className="mt-4 pt-4 border-t border-[#3c3c3c]">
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
