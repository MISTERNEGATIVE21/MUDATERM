"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTerminalStore } from "@/store/terminal-store";
import { Server, Key, Settings, Save } from "lucide-react";
import { dbService } from "@/lib/db";

interface SSHSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editSession?: {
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
  };
}

const COLORS = [
  { name: "Green", value: "#10B981" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Purple", value: "#8B5CF6" },
  { name: "Orange", value: "#F59E0B" },
  { name: "Red", value: "#EF4444" },
  { name: "Pink", value: "#EC4899" },
  { name: "Cyan", value: "#06B6D4" },
  { name: "Yellow", value: "#EAB308" },
];

export function SSHSessionDialog({
  open,
  onOpenChange,
  editSession,
}: SSHSessionDialogProps) {
  const { addTab, addSession, sessionGroups } = useTerminalStore();
  
  const [formData, setFormData] = useState({
    name: editSession?.name || "",
    host: editSession?.host || "",
    port: editSession?.port || 22,
    username: editSession?.username || "",
    password: editSession?.password || "",
    privateKey: editSession?.privateKey || "",
    passphrase: "",
    description: editSession?.description || "",
    color: editSession?.color || "#10B981",
    groupId: editSession?.groupId || "",
    saveSession: true,
    autoLogin: editSession ? true : false,
  });

  const [activeTab, setActiveTab] = useState("basic");

  const handleSubmit = async () => {
    // Create terminal tab
    const tabId = addTab({
      name: formData.name || formData.host,
      type: "ssh",
      host: formData.host,
      port: formData.port,
      username: formData.username,
      color: formData.color,
    });

    // Save session if requested
    if (formData.saveSession && !editSession) {
      await dbService.saveSession({
        name: formData.name || formData.host,
        host: formData.host,
        port: formData.port,
        username: formData.username,
        password: formData.password,
        privateKey: formData.privateKey,
        description: formData.description,
        color: formData.color,
        groupId: formData.groupId || undefined,
        autoLogin: formData.autoLogin,
      });
    }

    // Update existing session
    if (editSession) {
      await dbService.saveSession({
        ...formData,
        id: editSession.id,
      });
    }

    // Reset form and close dialog
    setFormData({
      name: "",
      host: "",
      port: 22,
      username: "",
      password: "",
      privateKey: "",
      passphrase: "",
      description: "",
      color: "#10B981",
      groupId: "",
      saveSession: true,
      autoLogin: false,
    });
    onOpenChange(false);
  };

  const isValid = formData.host && formData.username;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] bg-popover border-border text-foreground">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            {editSession ? "Edit SSH Session" : "New SSH Session"}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 bg-background">
            <TabsTrigger value="basic" className="data-[state=active]:bg-muted">
              <Server className="h-4 w-4 mr-2" />
              Basic
            </TabsTrigger>
            <TabsTrigger value="auth" className="data-[state=active]:bg-muted">
              <Key className="h-4 w-4 mr-2" />
              Authentication
            </TabsTrigger>
            <TabsTrigger value="advanced" className="data-[state=active]:bg-muted">
              <Settings className="h-4 w-4 mr-2" />
              Advanced
            </TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Session Name</Label>
                <Input
                  id="name"
                  placeholder="My Server"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="bg-background border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Select
                  value={formData.color}
                  onValueChange={(value) =>
                    setFormData({ ...formData, color: value })
                  }
                >
                  <SelectTrigger className="bg-background border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {COLORS.map((color) => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: color.value }}
                          />
                          {color.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="host">Host *</Label>
                <Input
                  id="host"
                  placeholder="192.168.1.100 or server.example.com"
                  value={formData.host}
                  onChange={(e) =>
                    setFormData({ ...formData, host: e.target.value })
                  }
                  className="bg-background border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={formData.port}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      port: parseInt(e.target.value) || 22,
                    })
                  }
                  className="bg-background border-border"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                placeholder="root"
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
                className="bg-background border-border"
              />
            </div>

            {sessionGroups.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="group">Group</Label>
                <Select
                  value={formData.groupId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, groupId: value })
                  }
                >
                    <SelectTrigger className="bg-background border-border">
                    <SelectValue placeholder="No group" />
                  </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                    <SelectItem value="">No group</SelectItem>
                    {sessionGroups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </TabsContent>

          <TabsContent value="auth" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="bg-background border-border"
              />
              <p className="text-xs text-muted-foreground">
                Password will be sent automatically when prompted
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="privateKey">Private Key</Label>
              <Textarea
                id="privateKey"
                placeholder="Paste your private key here or provide path to key file"
                value={formData.privateKey}
                onChange={(e) =>
                  setFormData({ ...formData, privateKey: e.target.value })
                }
                className="bg-background border-border min-h-[120px] font-mono text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="passphrase">Key Passphrase</Label>
              <Input
                id="passphrase"
                type="password"
                placeholder="Passphrase for encrypted private key"
                value={formData.passphrase}
                onChange={(e) =>
                  setFormData({ ...formData, passphrase: e.target.value })
                }
                className="bg-background border-border"
              />
            </div>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Session description or notes"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="bg-background border-border"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="saveSession"
                checked={formData.saveSession}
                onChange={(e) =>
                  setFormData({ ...formData, saveSession: e.target.checked })
                }
                className="rounded border-border bg-background"
              />
              <Label htmlFor="saveSession" className="text-sm">
                Save session for quick access later
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="autoLogin"
                checked={formData.autoLogin}
                onChange={(e) =>
                  setFormData({ ...formData, autoLogin: e.target.checked })
                }
                className="rounded border-border bg-background"
              />
              <Label htmlFor="autoLogin" className="text-sm">
                Auto-login on startup
              </Label>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-border hover:bg-muted"
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid}>
            <Server className="h-4 w-4 mr-2" />
            Connect
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
