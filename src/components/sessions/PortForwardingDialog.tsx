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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import {
  ArrowRightLeft,
  Plus,
  Trash2,
  Play,
  Square,
  Globe,
  Server,
  Shield,
} from "lucide-react";

interface PortForwardingRule {
  id: string;
  name: string;
  type: "local" | "remote" | "dynamic";
  localPort: number;
  remoteHost: string;
  remotePort: number;
  isActive: boolean;
}

interface PortForwardingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId?: string;
  sessionName?: string;
}

export function PortForwardingDialog({
  open,
  onOpenChange,
  sessionId,
  sessionName = "Session",
}: PortForwardingDialogProps) {
  const [rules, setRules] = useState<PortForwardingRule[]>([
    {
      id: "rule-1",
      name: "Local Web Server",
      type: "local",
      localPort: 8080,
      remoteHost: "localhost",
      remotePort: 80,
      isActive: true,
    },
    {
      id: "rule-2",
      name: "Database Access",
      type: "local",
      localPort: 3306,
      remoteHost: "localhost",
      remotePort: 3306,
      isActive: false,
    },
    {
      id: "rule-3",
      name: "SOCKS Proxy",
      type: "dynamic",
      localPort: 1080,
      remoteHost: "",
      remotePort: 0,
      isActive: true,
    },
  ]);

  const [newRule, setNewRule] = useState({
    name: "",
    type: "local" as "local" | "remote" | "dynamic",
    localPort: 0,
    remoteHost: "localhost",
    remotePort: 0,
  });

  const [activeTab, setActiveTab] = useState("active");

  const addRule = () => {
    if (!newRule.name || !newRule.localPort) return;

    const rule: PortForwardingRule = {
      id: `rule-${Date.now()}`,
      ...newRule,
      isActive: false,
    };
    setRules([...rules, rule]);
    setNewRule({
      name: "",
      type: "local",
      localPort: 0,
      remoteHost: "localhost",
      remotePort: 0,
    });
  };

  const removeRule = (id: string) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  const toggleRule = (id: string) => {
    setRules(
      rules.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r))
    );
  };

  const activeRules = rules.filter((r) => r.isActive);
  const inactiveRules = rules.filter((r) => !r.isActive);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] bg-popover border-border text-foreground">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5" />
            Port Forwarding - {sessionName}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-background">
            <TabsTrigger value="active" className="data-[state=active]:bg-muted">
              <Play className="h-4 w-4 mr-2" />
              Active ({activeRules.length})
            </TabsTrigger>
            <TabsTrigger value="all" className="data-[state=active]:bg-muted">
              <Shield className="h-4 w-4 mr-2" />
              All Rules ({rules.length})
            </TabsTrigger>
            <TabsTrigger value="add" className="data-[state=active]:bg-muted">
              <Plus className="h-4 w-4 mr-2" />
              Add New
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-4">
            <ScrollArea className="h-64">
              {activeRules.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                  <Shield className="h-10 w-10 mb-2 opacity-50" />
                  <p>No active tunnels</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-muted-foreground">Name</TableHead>
                      <TableHead className="text-muted-foreground">Type</TableHead>
                      <TableHead className="text-muted-foreground">Local</TableHead>
                      <TableHead className="text-muted-foreground">Remote</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground w-20">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeRules.map((rule) => (
                      <TableRow key={rule.id} className="border-border">
                        <TableCell className="font-medium">{rule.name}</TableCell>
                        <TableCell className="capitalize">{rule.type}</TableCell>
                        <TableCell>
                          <code className="text-green-400">:{rule.localPort}</code>
                        </TableCell>
                        <TableCell>
                          {rule.type !== "dynamic" ? (
                            <code className="text-blue-400">
                              {rule.remoteHost}:{rule.remotePort}
                            </code>
                          ) : (
                            <span className="text-muted-foreground">SOCKS</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1 text-green-400">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            Active
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                            onClick={() => toggleRule(rule.id)}
                          >
                            <Square className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="all" className="mt-4">
            <ScrollArea className="h-64">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-muted-foreground">Name</TableHead>
                    <TableHead className="text-muted-foreground">Type</TableHead>
                    <TableHead className="text-muted-foreground">Local</TableHead>
                    <TableHead className="text-muted-foreground">Remote</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rules.map((rule) => (
                    <TableRow key={rule.id} className="border-border">
                      <TableCell className="font-medium">{rule.name}</TableCell>
                      <TableCell className="capitalize">{rule.type}</TableCell>
                      <TableCell>
                        <code className="text-green-400">:{rule.localPort}</code>
                      </TableCell>
                      <TableCell>
                        {rule.type !== "dynamic" ? (
                          <code className="text-blue-400">
                            {rule.remoteHost}:{rule.remotePort}
                          </code>
                        ) : (
                          <span className="text-muted-foreground">SOCKS</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {rule.isActive ? (
                          <span className="flex items-center gap-1 text-green-400">
                            <span className="w-2 h-2 rounded-full bg-green-400" />
                            Active
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Inactive</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                            onClick={() => toggleRule(rule.id)}
                          >
                            {rule.isActive ? (
                              <Square className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-red-400 hover:text-red-300"
                            onClick={() => removeRule(rule.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="add" className="mt-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Rule Name</Label>
                  <Input
                    placeholder="My Tunnel"
                    value={newRule.name}
                    onChange={(e) =>
                      setNewRule({ ...newRule, name: e.target.value })
                    }
                        className="bg-background border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={newRule.type}
                    onValueChange={(value: any) =>
                      setNewRule({ ...newRule, type: value })
                    }
                  >
                        <SelectTrigger className="bg-background border-border">
                      <SelectValue />
                    </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                      <SelectItem value="local">
                        <div className="flex items-center gap-2">
                          <Server className="h-4 w-4" />
                          Local (-L)
                        </div>
                      </SelectItem>
                      <SelectItem value="remote">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          Remote (-R)
                        </div>
                      </SelectItem>
                      <SelectItem value="dynamic">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          Dynamic SOCKS (-D)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Local Port</Label>
                  <Input
                    type="number"
                    placeholder="8080"
                    value={newRule.localPort || ""}
                    onChange={(e) =>
                      setNewRule({
                        ...newRule,
                        localPort: parseInt(e.target.value) || 0,
                      })
                    }
                        className="bg-background border-border"
                  />
                </div>
                {newRule.type !== "dynamic" && (
                  <>
                    <div className="space-y-2">
                      <Label>Remote Host</Label>
                      <Input
                        placeholder="localhost"
                        value={newRule.remoteHost}
                        onChange={(e) =>
                          setNewRule({ ...newRule, remoteHost: e.target.value })
                        }
                            className="bg-background border-border"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Remote Port</Label>
                      <Input
                        type="number"
                        placeholder="80"
                        value={newRule.remotePort || ""}
                        onChange={(e) =>
                          setNewRule({
                            ...newRule,
                            remotePort: parseInt(e.target.value) || 0,
                          })
                        }
                            className="bg-background border-border"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="p-3 bg-background rounded border border-border text-sm text-muted-foreground">
                {newRule.type === "local" && (
                  <p>
                    <strong>Local Port Forwarding:</strong> Forwards connections
                    from local port {newRule.localPort || "XXXX"} to{" "}
                    {newRule.remoteHost}:{newRule.remotePort || "XXXX"} on the
                    remote server.
                  </p>
                )}
                {newRule.type === "remote" && (
                  <p>
                    <strong>Remote Port Forwarding:</strong> Forwards connections
                    from remote port {newRule.remotePort || "XXXX"} to{" "}
                    {newRule.remoteHost}:{newRule.localPort || "XXXX"} on your
                    local machine.
                  </p>
                )}
                {newRule.type === "dynamic" && (
                  <p>
                    <strong>Dynamic SOCKS Proxy:</strong> Creates a SOCKS proxy
                    on local port {newRule.localPort || "XXXX"} that tunnels
                    traffic through the remote server.
                  </p>
                )}
              </div>

              <Button onClick={addRule} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Port Forwarding Rule
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-border"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
