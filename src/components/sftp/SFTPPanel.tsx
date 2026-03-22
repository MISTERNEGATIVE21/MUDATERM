"use client";

import { useState } from "react";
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
  const { sftpPanelOpen, toggleSftpPanel } = useTerminalStore();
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

  // Mock connection status
  const [isConnected] = useState(true);

  const files = mockFileSystem[currentPath] || [];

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
    <div className="flex flex-col h-full bg-[#1e1e1e] border-t border-[#3c3c3c]">
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b border-[#3c3c3c] bg-[#252526]">
        <HardDrive className="h-4 w-4 text-gray-400" />
        <span className="text-sm font-medium text-gray-200">SFTP Browser</span>
        <div className="flex-1" />
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-gray-400 hover:text-white"
          onClick={toggleSftpPanel}
        >
          ×
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-1 p-2 border-b border-[#3c3c3c] bg-[#252526]">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-gray-400"
          onClick={goBack}
          disabled={historyIndex === 0}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-gray-400"
          onClick={goForward}
          disabled={historyIndex === history.length - 1}
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-gray-400"
          onClick={goUp}
        >
          <FolderUp className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-gray-400"
          onClick={goHome}
        >
          <Home className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-gray-400"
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
            className="h-7 bg-[#1e1e1e] border-[#3c3c3c] text-sm"
          />
        </div>

        <div className="flex items-center gap-1 ml-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-gray-400"
            onClick={() => setShowNewFolderDialog(true)}
          >
            <FolderPlus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-gray-400"
            onClick={() => setShowNewFileDialog(true)}
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 text-gray-400">
            <Upload className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-gray-400"
            disabled={selectedItems.length === 0}
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 border-b border-[#3c3c3c] bg-[#252526]">
        {currentPath.split("/").filter(Boolean).map((part, index, arr) => (
          <span key={index} className="flex items-center">
            <ChevronRight className="h-3 w-3 mx-1" />
            <button
              className="hover:text-white"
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
        <Table>
          <TableHeader>
            <TableRow className="border-[#3c3c3c] hover:bg-transparent">
              <TableHead className="w-8 px-2">
                <input type="checkbox" className="rounded" />
              </TableHead>
              <TableHead className="text-gray-400">Name</TableHead>
              <TableHead className="text-gray-400 w-24">Size</TableHead>
              <TableHead className="text-gray-400 w-32">Modified</TableHead>
              <TableHead className="text-gray-400 w-28">Permissions</TableHead>
              <TableHead className="text-gray-400 w-20">Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((file) => (
              <ContextMenu key={file.name}>
                <ContextMenuTrigger>
                  <TableRow
                    className={`border-[#3c3c3c] cursor-pointer ${
                      selectedItems.includes(file.name)
                        ? "bg-[#094771]"
                        : "hover:bg-[#2a2d2e]"
                    }`}
                    onClick={(e) => toggleSelect(file.name, e)}
                    onDoubleClick={() => handleDoubleClick(file)}
                  >
                    <TableCell className="px-2">
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={selectedItems.includes(file.name)}
                        onChange={() => {}}
                      />
                    </TableCell>
                    <TableCell className="flex items-center gap-2">
                      {file.type === "directory" ? (
                        <Folder className="h-4 w-4 text-yellow-500" />
                      ) : (
                        <File className="h-4 w-4 text-gray-400" />
                      )}
                      <span className="truncate">{file.name}</span>
                    </TableCell>
                    <TableCell className="text-gray-400 text-sm">
                      {file.type === "directory" ? "-" : formatSize(file.size)}
                    </TableCell>
                    <TableCell className="text-gray-400 text-sm">
                      {formatDate(file.modified)}
                    </TableCell>
                    <TableCell className="text-gray-400 text-sm font-mono">
                      {file.permissions}
                    </TableCell>
                    <TableCell className="text-gray-400 text-sm">
                      {file.owner}
                    </TableCell>
                  </TableRow>
                </ContextMenuTrigger>
                <ContextMenuContent className="bg-[#252526] border-[#3c3c3c]">
                  <ContextMenuItem>
                    <Eye className="h-4 w-4 mr-2" />
                    View/Edit
                  </ContextMenuItem>
                  <ContextMenuItem>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </ContextMenuItem>
                  <ContextMenuItem>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </ContextMenuItem>
                  <ContextMenuItem>
                    <Scissors className="h-4 w-4 mr-2" />
                    Cut
                  </ContextMenuItem>
                  <ContextMenuItem>
                    <Edit className="h-4 w-4 mr-2" />
                    Rename
                  </ContextMenuItem>
                  <ContextMenuItem className="text-red-400">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            ))}
          </TableBody>
        </Table>

        {files.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-gray-500">
            <Folder className="h-10 w-10 mb-2 opacity-50" />
            <p>Empty folder</p>
          </div>
        )}
      </ScrollArea>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-3 py-1 text-xs text-gray-400 border-t border-[#3c3c3c] bg-[#252526]">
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
        <DialogContent className="sm:max-w-[400px] bg-[#252526] border-[#3c3c3c] text-white">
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
              className="bg-[#1e1e1e] border-[#3c3c3c]"
              onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewFolderDialog(false)}
              className="border-[#3c3c3c]"
            >
              Cancel
            </Button>
            <Button onClick={handleCreateFolder}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New File Dialog */}
      <Dialog open={showNewFileDialog} onOpenChange={setShowNewFileDialog}>
        <DialogContent className="sm:max-w-[400px] bg-[#252526] border-[#3c3c3c] text-white">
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
              className="bg-[#1e1e1e] border-[#3c3c3c]"
              onKeyDown={(e) => e.key === "Enter" && handleCreateFile()}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewFileDialog(false)}
              className="border-[#3c3c3c]"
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
