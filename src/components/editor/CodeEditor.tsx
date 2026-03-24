"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Save,
  FileText,
  X,
  Search,
  Replace,
  Undo,
  Redo,
  FormatCode,
  Settings,
  ChevronDown,
  Terminal,
} from "lucide-react";
import { useTerminalStore } from "@/store/terminal-store";

interface EditorTab {
  id: string;
  name: string;
  content: string;
  language: string;
  modified: boolean;
  path?: string;
}

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "bash", label: "Bash" },
  { value: "json", label: "JSON" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "sql", label: "SQL" },
  { value: "yaml", label: "YAML" },
  { value: "markdown", label: "Markdown" },
  { value: "xml", label: "XML" },
  { value: "plaintext", label: "Plain Text" },
];

const SAMPLE_FILES: EditorTab[] = [
  {
    id: "file-1",
    name: "config.json",
    content: `{
  "name": "terminal-app",
  "version": "1.0.0",
  "description": "A MobaXterm-like terminal application",
  "features": [
    "SSH Sessions",
    "SFTP Browser",
    "Network Tools",
    "Split Terminal",
    "Session Management"
  ],
  "settings": {
    "fontSize": 14,
    "theme": "dark",
    "terminal": "xterm-256color"
  }
}`,
    language: "json",
    modified: false,
    path: "/home/user/projects/config.json",
  },
  {
    id: "file-2",
    name: "script.sh",
    content: `#!/bin/bash

# System monitoring script
# Author: Terminal App

echo "=== System Monitor ==="
echo "Date: $(date)"
echo ""

# CPU usage
echo "CPU Usage:"
top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1
echo ""

# Memory usage
echo "Memory Usage:"
free -h | grep Mem | awk '{print $3 "/" $2}'
echo ""

# Disk usage
echo "Disk Usage:"
df -h | grep -E '^/dev'
echo ""

# Network connections
echo "Active Connections:"
ss -tuln | head -10

echo ""
echo "=== End of Report ==="`,
    language: "bash",
    modified: false,
    path: "/home/user/scripts/monitor.sh",
  },
];

export function CodeEditor() {
  const { fontSize, fontFamily } = useTerminalStore();
  const [tabs, setTabs] = useState<EditorTab[]>(SAMPLE_FILES);
  const [activeTabId, setActiveTabId] = useState<string>(SAMPLE_FILES[0].id);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeTab = tabs.find((t) => t.id === activeTabId);

  const updateContent = (content: string) => {
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTabId ? { ...t, content, modified: true } : t
      )
    );
  };

  const handleSave = () => {
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTabId ? { ...t, modified: false } : t))
    );
    // In real implementation, save to file system or remote server
  };

  const closeTab = (tabId: string) => {
    const newTabs = tabs.filter((t) => t.id !== tabId);
    setTabs(newTabs);
    if (activeTabId === tabId && newTabs.length > 0) {
      setActiveTabId(newTabs[0].id);
    }
  };

  const changeLanguage = (language: string) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTabId ? { ...t, language } : t))
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle Tab key for indentation
    if (e.key === "Tab") {
      e.preventDefault();
      const start = textareaRef.current?.selectionStart || 0;
      const end = textareaRef.current?.selectionEnd || 0;
      const content = activeTab?.content || "";
      const newContent =
        content.substring(0, start) + "  " + content.substring(end);
      updateContent(newContent);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd =
            start + 2;
        }
      }, 0);
    }

    // Ctrl+S to save
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      handleSave();
    }

    // Ctrl+F for search
    if ((e.ctrlKey || e.metaKey) && e.key === "f") {
      e.preventDefault();
      setShowSearch(true);
    }
  };

  const handleTextSelection = () => {
    if (textareaRef.current) {
      const content = activeTab?.content || "";
      const pos = textareaRef.current.selectionStart;
      const lines = content.substring(0, pos).split("\n");
      setCursorPosition({
        line: lines.length,
        column: lines[lines.length - 1].length + 1,
      });
    }
  };

  const handleSearch = () => {
    if (!searchTerm || !textareaRef.current) return;
    const content = activeTab?.content || "";
    const index = content.indexOf(searchTerm);
    if (index !== -1) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(
        index,
        index + searchTerm.length
      );
    }
  };

  const handleReplace = () => {
    if (!searchTerm || !textareaRef.current) return;
    const content = activeTab?.content || "";
    const newContent = content.replace(searchTerm, replaceTerm);
    updateContent(newContent);
  };

  const handleReplaceAll = () => {
    if (!searchTerm) return;
    const content = activeTab?.content || "";
    const newContent = content.replaceAll(searchTerm, replaceTerm);
    updateContent(newContent);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Tab Bar */}
      <div className="flex items-center bg-card border-b border-border">
        <ScrollArea className="flex-1">
          <div className="flex items-center">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className={`group flex items-center gap-1 px-3 py-2 border-r border-border cursor-pointer min-w-[120px] max-w-[180px] ${
                  tab.id === activeTabId
                    ? "bg-background text-foreground"
                    : "bg-card text-muted-foreground hover:bg-muted"
                }`}
                onClick={() => setActiveTabId(tab.id)}
              >
                <FileText className="h-3.5 w-3.5 mr-1" />
                <span className="text-xs truncate flex-1">{tab.name}</span>
                {tab.modified && (
                  <span className="w-2 h-2 rounded-full bg-foreground mr-1" />
                )}
                <button
                  className="p-0.5 hover:bg-muted rounded opacity-0 group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.id);
                  }}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 p-2 bg-card border-b border-border">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-muted-foreground hover:text-foreground"
          onClick={handleSave}
        >
          <Save className="h-4 w-4 mr-1" />
          Save
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-muted-foreground hover:text-foreground"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-muted-foreground hover:text-foreground"
        >
          <Redo className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border" />
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-muted-foreground hover:text-foreground"
          onClick={() => setShowSearch(!showSearch)}
        >
          <Search className="h-4 w-4 mr-1" />
          Find
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-muted-foreground hover:text-foreground"
        >
          <Replace className="h-4 w-4 mr-1" />
          Replace
        </Button>
        <div className="w-px h-5 bg-border" />
        <Select
          value={activeTab?.language || "plaintext"}
          onValueChange={changeLanguage}
        >
          <SelectTrigger className="h-7 w-28 bg-background border-border text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex-1" />
        <span className="text-xs text-muted-foreground">{activeTab?.path}</span>
      </div>

      {/* Search/Replace Bar */}
      {showSearch && (
        <div className="flex items-center gap-2 p-2 bg-card border-b border-border">
          <Input
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-7 w-48 bg-background border-border text-sm"
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Input
            placeholder="Replace..."
            value={replaceTerm}
            onChange={(e) => setReplaceTerm(e.target.value)}
            className="h-7 w-48 bg-background border-border text-sm"
          />
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-muted-foreground"
            onClick={handleSearch}
          >
            Find
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-muted-foreground"
            onClick={handleReplace}
          >
            Replace
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-muted-foreground"
            onClick={handleReplaceAll}
          >
            Replace All
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-muted-foreground"
            onClick={() => setShowSearch(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Editor Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Line Numbers */}
        <div className="w-12 bg-background text-right pr-3 pt-2 text-muted-foreground font-mono text-sm select-none border-r border-border overflow-hidden">
          {(activeTab?.content || "").split("\n").map((_, i) => (
            <div key={i} className="leading-6">
              {i + 1}
            </div>
          ))}
        </div>

        {/* Text Area */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={activeTab?.content || ""}
            onChange={(e) => updateContent(e.target.value)}
            onKeyDown={handleKeyDown}
            onSelect={handleTextSelection}
            onClick={handleTextSelection}
            onKeyUp={handleTextSelection}
            className="w-full h-full p-2 bg-transparent text-foreground font-mono resize-none outline-none leading-6"
            style={{ fontSize: `${fontSize}px`, fontFamily }}
            spellCheck={false}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-3 py-1 text-xs text-muted-foreground border-t border-border bg-card">
        <div className="flex items-center gap-4">
          <span>
            Ln {cursorPosition.line}, Col {cursorPosition.column}
          </span>
          <span>{(activeTab?.content || "").length} characters</span>
          <span>{(activeTab?.content || "").split("\n").length} lines</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="capitalize">{activeTab?.language}</span>
          <span>UTF-8</span>
          {activeTab?.modified && (
            <span className="text-yellow-500">Modified</span>
          )}
        </div>
      </div>
    </div>
  );
}
