"use client";

import { useState, useEffect } from "react";
import { useTerminalStore } from "@/store/terminal-store";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { SSHSessionDialog } from "./SSHSessionDialog";
import {
  Server,
  Plus,
  FolderPlus,
  ChevronRight,
  ChevronDown,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Terminal,
  Folder,
  Search,
  Star,
  Clock,
  Settings,
} from "lucide-react";
import { dbService } from "@/lib/db";

export function SessionSidebar() {
  const {
    sidebarOpen,
    sessions,
    sessionGroups,
    addTab,
    setSessions,
    addSessionGroup,
    updateSession,
    removeSession,
  } = useTerminalStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [showSSHDialog, setShowSSHDialog] = useState(false);
  const [showGroupDialog, setShowGroupDialog] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [editSessionData, setEditSessionData] = useState<any>(null);

  // Load sessions from database
  useEffect(() => {
    const loadSessions = async () => {
      try {
        const db = await dbService.init();
        const savedSessions = await db.select<any[]>(
          "SELECT * FROM SSHSession ORDER BY lastConnected DESC"
        );
        const groups = await db.select<any[]>("SELECT * FROM SessionGroup");

        setSessions(
          savedSessions.map((s) => ({
            id: s.id,
            name: s.name,
            host: s.host,
            port: s.port,
            username: s.username,
            password: s.password || undefined,
            privateKey: s.privateKey || undefined,
            description: s.description || undefined,
            color: s.color || undefined,
            groupId: s.groupId || undefined,
            lastConnected: s.lastConnected || undefined,
            group: groups.find((g) => g.id === s.groupId) || null,
          }))
        );
      } catch (error) {
        console.error("Failed to load sessions:", error);
      }
    };
    loadSessions();
  }, [setSessions]);

  const handleConnectSession = (session: any) => {
    addTab({
      name: session.name,
      type: "ssh",
      host: session.host,
      port: session.port,
      username: session.username,
      color: session.color,
      sessionId: session.id,
    });
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    
    const group = {
      id: `group-${Date.now()}`,
      name: newGroupName,
      color: "#6366F1",
      sessions: [],
    };
    addSessionGroup(group);
    setNewGroupName("");
    setShowGroupDialog(false);
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      const db = await dbService.init();
      await db.execute("DELETE FROM SSHSession WHERE id = $1", [sessionId]);
      removeSession(sessionId);
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    setExpandedGroups(newExpanded);
  };

  const filteredSessions = sessions.filter(
    (session) =>
      session.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.host.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const recentSessions = [...sessions]
    .sort((a, b) => {
      const aTime = a.lastConnected ? new Date(a.lastConnected).getTime() : 0;
      const bTime = b.lastConnected ? new Date(b.lastConnected).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, 5);

  const groupedSessions = sessionGroups.map((group) => ({
    ...group,
    sessions: filteredSessions.filter((s) => s.groupId === group.id),
  }));

  const ungroupedSessions = filteredSessions.filter(
    (s) => !s.groupId || !sessionGroups.find((g) => g.id === s.groupId)
  );

  if (!sidebarOpen) return null;

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">Sessions</h2>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
            onClick={() => setShowSSHDialog(true)}
          >
            <Plus className="h-4 w-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover border-border">
              <DropdownMenuItem onClick={() => setShowGroupDialog(true)}>
                <FolderPlus className="h-4 w-4 mr-2" />
                New Group
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setShowSSHDialog(true)}>
                <Server className="h-4 w-4 mr-2" />
                New SSH Session
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Search */}
      <div className="p-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
          <Input
            placeholder="Search sessions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 bg-background border-border text-sm"
          />
        </div>
      </div>

      {/* Session List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {/* Quick Actions */}
          <div className="mb-4">
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted"
              onClick={() =>
                addTab({
                  name: "Terminal",
                  type: "local",
                })
              }
            >
              <Terminal className="h-4 w-4 mr-2" />
              New Local Terminal
            </Button>
          </div>

          {/* Recent Sessions */}
          {recentSessions.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <Clock className="h-3 w-3" />
                Recent
              </div>
              {recentSessions.map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  onConnect={() => handleConnectSession(session)}
                  onEdit={() => {
                    setEditSessionData(session);
                    setShowSSHDialog(true);
                  }}
                  onDelete={() => handleDeleteSession(session.id)}
                />
              ))}
            </div>
          )}

          {/* Saved Sessions */}
          {ungroupedSessions.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <Star className="h-3 w-3" />
                Saved Sessions
              </div>
              {ungroupedSessions.map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  onConnect={() => handleConnectSession(session)}
                  onEdit={() => {
                    setEditSessionData(session);
                    setShowSSHDialog(true);
                  }}
                  onDelete={() => handleDeleteSession(session.id)}
                />
              ))}
            </div>
          )}

          {/* Grouped Sessions */}
          {groupedSessions.map((group) => (
            <Collapsible
              key={group.id}
              open={expandedGroups.has(group.id)}
              onOpenChange={() => toggleGroup(group.id)}
            >
              <CollapsibleTrigger className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider w-full hover:bg-muted rounded">
                {expandedGroups.has(group.id) ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
                )}
                <Folder
                  className="h-3 w-3"
                  style={{ color: group.color }}
                />
                {group.name}
                <span className="ml-auto text-muted-foreground">
                  {group.sessions.length}
                </span>
              </CollapsibleTrigger>
              <CollapsibleContent>
                {group.sessions.map((session) => (
                  <SessionItem
                    key={session.id}
                    session={session}
                    onConnect={() => handleConnectSession(session)}
                    onEdit={() => {
                      setEditSessionData(session);
                      setShowSSHDialog(true);
                    }}
                    onDelete={() => handleDeleteSession(session.id)}
                  />
                ))}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </ScrollArea>

      {/* SSH Session Dialog */}
      <SSHSessionDialog
        open={showSSHDialog}
        onOpenChange={(open) => {
          setShowSSHDialog(open);
          if (!open) setEditSessionData(null);
        }}
        editSession={editSessionData}
      />

      {/* New Group Dialog */}
      <Dialog open={showGroupDialog} onOpenChange={setShowGroupDialog}>
        <DialogContent className="sm:max-w-[400px] bg-popover border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderPlus className="h-5 w-5" />
              New Session Group
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm">Group Name</label>
              <Input
                placeholder="Production Servers"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="bg-background border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowGroupDialog(false)}
              className="border-border hover:bg-muted"
            >
              Cancel
            </Button>
            <Button onClick={handleCreateGroup}>Create Group</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Session Item Component
function SessionItem({
  session,
  onConnect,
  onEdit,
  onDelete,
}: {
  session: any;
  onConnect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer">
      <div
        className="w-2 h-2 rounded-full"
        style={{ backgroundColor: session.color || "#10B981" }}
      />
      <div className="flex-1 min-w-0" onClick={onConnect}>
        <div className="text-sm text-foreground truncate">{session.name}</div>
        <div className="text-xs text-muted-foreground truncate">
          {session.username}@{session.host}:{session.port}
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-muted rounded"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-popover border-border">
          <DropdownMenuItem onClick={onConnect}>
            <Terminal className="h-4 w-4 mr-2" />
            Connect
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Copy className="h-4 w-4 mr-2" />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={onDelete}
            className="text-red-400 focus:text-red-400"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
