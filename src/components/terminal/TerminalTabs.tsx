"use client";

import { useTerminalStore, TerminalTab } from "@/store/terminal-store";
import { TerminalEmulator } from "./TerminalEmulator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  X,
  Terminal,
  Server,
  FolderOpen,
  Globe,
  FileText,
  MoreVertical,
  SplitSquareHorizontal,
  SplitSquareVertical,
} from "lucide-react";
import { useState } from "react";
import { SSHSessionDialog } from "@/components/sessions/SSHSessionDialog";

function getTabIcon(type: TerminalTab["type"]) {
  switch (type) {
    case "local":
      return <Terminal className="h-3.5 w-3.5" />;
    case "ssh":
      return <Server className="h-3.5 w-3.5" />;
    case "sftp":
      return <FolderOpen className="h-3.5 w-3.5" />;
    case "network":
      return <Globe className="h-3.5 w-3.5" />;
    case "editor":
      return <FileText className="h-3.5 w-3.5" />;
    default:
      return <Terminal className="h-3.5 w-3.5" />;
  }
}

export function TerminalTabs() {
  const {
    tabs,
    activeTabId,
    addTab,
    removeTab,
    setActiveTab,
    renameTab,
    updateTab,
  } = useTerminalStore();
  
  const [showSSHDialog, setShowSSHDialog] = useState(false);
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleNewTerminal = () => {
    addTab({
      name: "Terminal",
      type: "local",
    });
  };

  const handleNewSSH = () => {
    setShowSSHDialog(true);
  };

  const handleDoubleClick = (tabId: string, currentName: string) => {
    setEditingTabId(tabId);
    setEditName(currentName);
  };

  const handleRename = (tabId: string) => {
    if (editName.trim()) {
      renameTab(tabId, editName.trim());
    }
    setEditingTabId(null);
  };

  const handleSplitHorizontal = (tabId: string) => {
    updateTab(tabId, { splitDirection: "horizontal" });
  };

  const handleSplitVertical = (tabId: string) => {
    updateTab(tabId, { splitDirection: "vertical" });
  };

  if (tabs.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-background text-muted-foreground">
        <Terminal className="h-16 w-16 mb-4 opacity-50" />
        <h2 className="text-xl font-semibold mb-2">No Terminal Sessions</h2>
        <p className="text-sm mb-6">Create a new session to get started</p>
        <div className="flex gap-2">
          <Button onClick={handleNewTerminal} variant="default">
            <Plus className="h-4 w-4 mr-2" />
            New Terminal
          </Button>
          <Button onClick={handleNewSSH} variant="outline">
            <Server className="h-4 w-4 mr-2" />
            New SSH Session
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Tab Bar */}
      <div className="flex items-center bg-card border-b border-border">
        <ScrollArea className="flex-1">
          <div className="flex items-center">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className={`group flex items-center gap-1 px-3 py-2 border-r border-border cursor-pointer min-w-[120px] max-w-[200px] ${
                  tab.id === activeTabId
                    ? "bg-background text-foreground"
                    : "bg-card text-muted-foreground hover:bg-muted"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <div className="flex items-center gap-1.5 flex-1 overflow-hidden">
                  <span style={{ color: tab.color || "currentColor" }}>
                    {getTabIcon(tab.type)}
                  </span>
                  {editingTabId === tab.id ? (
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={() => handleRename(tab.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRename(tab.id);
                        if (e.key === "Escape") setEditingTabId(null);
                      }}
                      className="bg-input text-foreground text-xs px-1 rounded w-full outline-none"
                      autoFocus
                    />
                  ) : (
                    <span
                      className="text-xs truncate"
                      onDoubleClick={() => handleDoubleClick(tab.id, tab.name)}
                    >
                      {tab.name}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="p-0.5 hover:bg-muted rounded"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="h-3 w-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleSplitHorizontal(tab.id)}>
                        <SplitSquareHorizontal className="h-4 w-4 mr-2" />
                        Split Horizontal
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSplitVertical(tab.id)}>
                        <SplitSquareVertical className="h-4 w-4 mr-2" />
                        Split Vertical
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleDoubleClick(tab.id, tab.name)}>
                        Rename
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <button
                    className="p-0.5 hover:bg-muted rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTab(tab.id);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="h-1" />
        </ScrollArea>
        
        {/* New tab buttons */}
        <div className="flex items-center border-l border-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleNewTerminal}>
                <Terminal className="h-4 w-4 mr-2" />
                New Terminal
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleNewSSH}>
                <Server className="h-4 w-4 mr-2" />
                New SSH Session
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Terminal Content */}
      <div className="flex-1 overflow-hidden">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`h-full ${tab.id === activeTabId ? "block" : "hidden"}`}
          >
            {tab.splitDirection ? (
              <div
                className={`h-full flex ${
                  tab.splitDirection === "horizontal" ? "flex-row" : "flex-col"
                }`}
              >
                <div className="flex-1 border-r border-border">
                  <TerminalEmulator
                    tabId={tab.id}
                    sessionId={tab.sessionId}
                    type={tab.type}
                    sshConfig={
                      tab.type === "ssh"
                        ? {
                            host: tab.host || "localhost",
                            port: tab.port || 22,
                            username: tab.username || "root",
                          }
                        : undefined
                    }
                  />
                </div>
                <div className="flex-1">
                  <TerminalEmulator
                    tabId={`${tab.id}-split`}
                    type="local"
                  />
                </div>
              </div>
            ) : (
              <TerminalEmulator
                tabId={tab.id}
                sessionId={tab.sessionId}
                type={tab.type}
                sshConfig={
                  tab.type === "ssh"
                    ? {
                        host: tab.host || "localhost",
                        port: tab.port || 22,
                        username: tab.username || "root",
                      }
                    : undefined
                }
              />
            )}
          </div>
        ))}
      </div>

      {/* SSH Session Dialog */}
      <SSHSessionDialog
        open={showSSHDialog}
        onOpenChange={setShowSSHDialog}
      />
    </div>
  );
}
