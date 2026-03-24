"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  FolderUp,
  Folder,
  File,
  RefreshCw,
  Home,
  ArrowLeft,
  ArrowRight,
  Upload,
  Download,
  Trash2,
  Edit,
  Copy,
  Scissors,
  Clipboard,
  Plus,
  FolderPlus,
  FileText,
  ChevronRight,
  Server,
  HardDrive,
  Eye,
} from "lucide-react";
import { useTerminalStore } from "@/store/terminal-store";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { DraggableFileRow } from "./DraggableFileRow";

interface FileItem {
  name: string;
  type: "file" | "directory" | "symlink";
  size: number;
  modified: Date;
  permissions: string;
  owner: string;
  group: string;
}

// Mock file system for demo
const mockFileSystem: Record<string, FileItem[]> = {
  "/": [
    { name: "bin", type: "directory", size: 4096, modified: new Date("2024-01-15"), permissions: "drwxr-xr-x", owner: "root", group: "root" },
    { name: "etc", type: "directory", size: 4096, modified: new Date("2024-03-10"), permissions: "drwxr-xr-x", owner: "root", group: "root" },
    { name: "home", type: "directory", size: 4096, modified: new Date("2024-02-20"), permissions: "drwxr-xr-x", owner: "root", group: "root" },
    { name: "var", type: "directory", size: 4096, modified: new Date("2024-03-15"), permissions: "drwxr-xr-x", owner: "root", group: "root" },
    { name: "usr", type: "directory", size: 4096, modified: new Date("2024-01-10"), permissions: "drwxr-xr-x", owner: "root", group: "root" },
    { name: "tmp", type: "directory", size: 4096, modified: new Date("2024-03-20"), permissions: "drwxrwxrwt", owner: "root", group: "root" },
    { name: "root", type: "directory", size: 4096, modified: new Date("2024-03-18"), permissions: "drwx------", owner: "root", group: "root" },
  ],
  "/home": [
    { name: "user", type: "directory", size: 4096, modified: new Date("2024-02-20"), permissions: "drwxr-xr-x", owner: "user", group: "user" },
    { name: "admin", type: "directory", size: 4096, modified: new Date("2024-03-01"), permissions: "drwxr-xr-x", owner: "admin", group: "admin" },
  ],
  "/home/user": [
    { name: ".bashrc", type: "file", size: 3526, modified: new Date("2024-01-15"), permissions: "-rw-r--r--", owner: "user", group: "user" },
    { name: ".profile", type: "file", size: 807, modified: new Date("2024-01-15"), permissions: "-rw-r--r--", owner: "user", group: "user" },
    { name: "Documents", type: "directory", size: 4096, modified: new Date("2024-03-10"), permissions: "drwxr-xr-x", owner: "user", group: "user" },
    { name: "Downloads", type: "directory", size: 4096, modified: new Date("2024-03-19"), permissions: "drwxr-xr-x", owner: "user", group: "user" },
    { name: "projects", type: "directory", size: 4096, modified: new Date("2024-03-18"), permissions: "drwxr-xr-x", owner: "user", group: "user" },
    { name: "notes.txt", type: "file", size: 1024, modified: new Date("2024-03-15"), permissions: "-rw-r--r--", owner: "user", group: "user" },
  ],
  "/home/user/projects": [
    { name: "webapp", type: "directory", size: 4096, modified: new Date("2024-03-18"), permissions: "drwxr-xr-x", owner: "user", group: "user" },
    { name: "api-server", type: "directory", size: 4096, modified: new Date("2024-03-17"), permissions: "drwxr-xr-x", owner: "user", group: "user" },
    { name: "README.md", type: "file", size: 2048, modified: new Date("2024-03-18"), permissions: "-rw-r--r--", owner: "user", group: "user" },
  ],
};

export function SFTPPanel() {
  const { sftpPanelOpen, toggleSftpPanel, activeSSHConnection } = useTerminalStore();
  const [currentPath, setCurrentPath] = useState("/home/user");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>(["/home/user"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [showConnectDialog, setShowConnectDialog] = useState(false);
  const [showNewFileDialog, setShowNewFileDialog] = useState(false);
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [clipboard, setClipboard] = useState<{ items: string[]; operation: "copy" | "cut" } | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Use SSH connection data if available, otherwise use mock data
  const isConnected = activeSSHConnection?.connected || false;
  const files = activeSSHConnection?.remoteFileSystem?.[currentPath] || mockFileSystem[currentPath] || [];
  
  // Update current path when SSH connection changes
  useEffect(() => {
    if (activeSSHConnection?.connected && activeSSHConnection.currentPath) {
      setCurrentPath(activeSSHConnection.currentPath);
    }
  }, [activeSSHConnection?.currentPath]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = files.findIndex((file) => file.name === active.id);
      const newIndex = files.findIndex((file) => file.name === over?.id);
      
      // In a real implementation, this would handle file operations
      console.log(`Moving ${files[oldIndex].name} to position ${newIndex}`);
    }

    setActiveId(null);
  };

  const navigateTo = (path: string) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(path);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentPath(path);
    setSelectedItems([]);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCurrentPath(history[historyIndex - 1]);
      setSelectedItems([]);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCurrentPath(history[historyIndex + 1]);
      setSelectedItems([]);
    }
  };

  const goUp = () => {
    const parts = currentPath.split("/").filter(Boolean);
    if (parts.length > 0) {
      parts.pop();
      navigateTo("/" + parts.join("/") || "/");
    }
  };

  const goHome = () => {
    navigateTo("/home/user");
  };

  const handleDoubleClick = (item: FileItem) => {
    if (item.type === "directory") {
      navigateTo(currentPath === "/" ? `/${item.name}` : `${currentPath}/${item.name}`);
    }
  };

  const toggleSelect = (name: string, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      setSelectedItems((prev) =>
        prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
      );
    } else if (e.shiftKey && selectedItems.length > 0) {
      const lastSelected = selectedItems[selectedItems.length - 1];
      const lastIndex = files.findIndex((f) => f.name === lastSelected);
      const currentIndex = files.findIndex((f) => f.name === name);
      const start = Math.min(lastIndex, currentIndex);
      const end = Math.max(lastIndex, currentIndex);
      const toSelect = files.slice(start, end + 1).map((f) => f.name);
      setSelectedItems([...new Set([...selectedItems, ...toSelect])]);
    } else {
      setSelectedItems([name]);
    }
  };

  const formatSize = (size: number) => {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleCreateFolder = () => {
    if (newItemName) {
      // In real implementation, this would create the folder via SFTP
      setShowNewFolderDialog(false);
      setNewItemName("");
    }
  };

  const handleCreateFile = () => {
    if (newItemName) {
      // In real implementation, this would create the file via SFTP
      setShowNewFileDialog(false);
      setNewItemName("");
    }
  };

  if (!sftpPanelOpen) return null;

  return (
    <div className="panel flex flex-col h-full bg-background border-t border-border">
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b border-border bg-card">
        <HardDrive className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">SFTP Browser</span>
        {activeSSHConnection && (
          <div className="flex items-center gap-2 ml-4">
            <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
            <span className="text-xs text-muted-foreground">
              {activeSSHConnection.username}@{activeSSHConnection.host}:{activeSSHConnection.port}
            </span>
            {activeSSHConnection.connectionInfo && (
              <span className="text-xs text-blue-500">
                {activeSSHConnection.connectionInfo.diskUsage}% disk
              </span>
            )}
          </div>
        )}
        <div className="flex-1" />
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-muted-foreground hover:text-foreground"
          onClick={toggleSftpPanel}
        >
          ×
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-1 p-2 border-b border-border bg-card">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground"
          onClick={goBack}
          disabled={historyIndex === 0}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground"
          onClick={goForward}
          disabled={historyIndex === history.length - 1}
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground"
          onClick={goUp}
        >
          <FolderUp className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground"
          onClick={goHome}
        >
          <Home className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>

        <div className="flex-1 flex items-center ml-2">
          <Input
            value={currentPath}
            onChange={(e) => setCurrentPath(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                navigateTo(currentPath);
              }
            }}
            className="h-7 bg-background border-border text-sm"
          />
        </div>

        <div className="flex items-center gap-1 ml-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-muted-foreground"
            onClick={() => setShowNewFolderDialog(true)}
          >
            <FolderPlus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-muted-foreground"
            onClick={() => setShowNewFileDialog(true)}
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 text-muted-foreground">
            <Upload className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-muted-foreground"
            disabled={selectedItems.length === 0}
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground border-b border-border bg-card">
        {currentPath.split("/").filter(Boolean).map((part, index, arr) => (
          <span key={index} className="flex items-center">
            <ChevronRight className="h-3 w-3 mx-1" />
            <button
              className="hover:text-foreground"
              onClick={() => {
                const path = "/" + arr.slice(0, index + 1).join("/");
                navigateTo(path);
              }}
            >
              {part}
            </button>
          </span>
        ))}
      </div>

      {/* File List */}
      <ScrollArea className="flex-1">
        <div className="rounded-lg border border-border bg-background">
          {/* Table Header */}
          <div className="flex items-center justify-between p-3 border-b border-border bg-muted/50">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground font-['--font-inter']">
                {files.length} {files.length === 1 ? 'item' : 'items'}
              </span>
              {isConnected && (
                <span className="text-xs text-green-600 font-['--font-inter']">
                  Connected to {activeSSHConnection?.username}@{activeSSHConnection?.host}
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground font-['--font-inter']">
              {currentPath}
            </div>
          </div>
          
          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="w-8 px-3 py-2">
                  <input type="checkbox" className="rounded border-border bg-background" />
                </TableHead>
                <TableHead className="text-muted-foreground font-['--font-inter']">Name</TableHead>
                <TableHead className="text-muted-foreground font-['--font-inter'] w-24">Size</TableHead>
                <TableHead className="text-muted-foreground font-['--font-inter'] w-28">Modified</TableHead>
                <TableHead className="text-muted-foreground font-['--font-inter'] w-20">Permissions</TableHead>
                <TableHead className="text-muted-foreground font-['--font-inter'] w-20">Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="font-['--font-inter']">
              {files.map((file) => (
                <DraggableFileRow
                  key={file.name}
                  file={file}
                  isSelected={selectedItems.includes(file.name)}
                  onSelect={toggleSelect}
                  onDoubleClick={handleDoubleClick}
                  formatSize={formatSize}
                  formatDate={formatDate}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      </ScrollArea>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-3 py-1 text-xs text-muted-foreground border-t border-border bg-card">
        <span>
          {selectedItems.length > 0
            ? `${selectedItems.length} item(s) selected`
            : `${files.length} items`}
        </span>
        <span className="flex items-center gap-1">
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-green-500" : "bg-red-500"
            }`}
          />
          {isConnected ? "Connected" : "Disconnected"}
        </span>
      </div>

      {/* New Folder Dialog */}
      <Dialog open={showNewFolderDialog} onOpenChange={setShowNewFolderDialog}>
        <DialogContent className="sm:max-w-[400px] bg-popover border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderPlus className="h-5 w-5" />
              New Folder
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input
              placeholder="Folder name"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="bg-background border-border"
              onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewFolderDialog(false)}
              className="border-border"
            >
              Cancel
            </Button>
            <Button onClick={handleCreateFolder}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New File Dialog */}
      <Dialog open={showNewFileDialog} onOpenChange={setShowNewFileDialog}>
        <DialogContent className="sm:max-w-[400px] bg-popover border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              New File
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input
              placeholder="File name"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="bg-background border-border"
              onKeyDown={(e) => e.key === "Enter" && handleCreateFile()}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewFileDialog(false)}
              className="border-border"
            >
              Cancel
            </Button>
            <Button onClick={handleCreateFile}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
