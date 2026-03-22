"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen, UnlistenFn } from "@tauri-apps/api/event";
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
  Globe,
  Play,
  StopCircle,
  Trash2,
  Activity,
  Route,
  Search,
  Network,
  FileSearch,
} from "lucide-react";
import { useTerminalStore } from "@/store/terminal-store";

interface ToolOutput {
  id: string;
  tool: string;
  host: string;
  output: string;
  timestamp: Date;
  isRunning: boolean;
  exitCode?: number;
}

export function NetworkToolsPanel() {
  const { networkToolsOpen, toggleNetworkTools } = useTerminalStore();
  const [activeTool, setActiveTool] = useState("ping");
  const [host, setHost] = useState("google.com");
  const [pingCount, setPingCount] = useState("4");
  const [digType, setDigType] = useState("ANY");
  const [netstatOptions, setNetstatOptions] = useState("-tuln");
  const [outputs, setOutputs] = useState<ToolOutput[]>([]);
  const [currentOutput, setCurrentOutput] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const unlistenRef = useRef<UnlistenFn | null>(null);
  const outputRef = useRef<HTMLPreElement>(null);
  const currentOutputRef = useRef<string>("");
  const hostRef = useRef<string>(host);

  // Keep refs in sync
  useEffect(() => {
    currentOutputRef.current = currentOutput;
  }, [currentOutput]);

  useEffect(() => {
    hostRef.current = host;
  }, [host]);

  const saveOutput = useCallback(
    (tool: string, outputHost: string, output: string, exitCode?: number) => {
      const newOutput: ToolOutput = {
        id: `output-${Date.now()}`,
        tool,
        host: outputHost,
        output,
        timestamp: new Date(),
        isRunning: false,
        exitCode,
      };
      setOutputs((prev) => [newOutput, ...prev]);
    },
    []
  );

  useEffect(() => {
    let unlistener: UnlistenFn | null = null;
    
    const setupListener = async () => {
      unlistener = await listen("pty-data", (event: any) => {
        if (event.payload.session_id === sessionIdRef.current) {
          setCurrentOutput((prev) => prev + event.payload.payload);
        }
      });
      unlistenRef.current = unlistener;
    };
    
    setupListener();

    return () => {
      if (unlistener) unlistener();
      if (sessionIdRef.current) {
         invoke("close_pty", { sessionId: sessionIdRef.current }).catch(console.error);
      }
    };
  }, []);

  const runTool = async () => {
    if (!host) return;

    if (sessionIdRef.current) {
       await invoke("close_pty", { sessionId: sessionIdRef.current }).catch(console.error);
    }

    setCurrentOutput("");
    setIsRunning(true);
    
    const sessionId = `nettool-${Date.now()}`;
    sessionIdRef.current = sessionId;

    let cmd = "";
    let args: string[] = [];

    switch (activeTool) {
      case "ping":
        cmd = "ping";
        args = ["-c", String(parseInt(pingCount) || 4), host];
        break;
      case "traceroute":
        cmd = "traceroute";
        args = [host];
        break;
      case "nslookup":
        cmd = "nslookup";
        args = [host];
        break;
      case "dig":
        cmd = "dig";
        args = digType === "ANY" ? [host] : [host, digType];
        break;
      case "netstat":
        cmd = "netstat";
        args = netstatOptions ? netstatOptions.split(" ") : ["-tuln"];
        break;
      case "whois":
        cmd = "whois";
        args = [host];
        break;
    }
    
    try {
      await invoke("create_pty", {
        sessionId,
        cols: 120,
        rows: 40,
        command: cmd,
        args
      });
      // Ping doesn't normally exit on its own through PTY very cleanly on all platforms when wait is over,
      // but wait, portable-pty handles exit.
      // Since we don't have an exit event from the backend yet, we'll just stop when the user clicks 'Stop'
      // or we can just leave it as is.
    } catch(e) {
      setCurrentOutput("Error executing command: " + e);
      setIsRunning(false);
    }
  };

  const stopTool = () => {
    setIsRunning(false);
    if (sessionIdRef.current) {
       invoke("close_pty", { sessionId: sessionIdRef.current }).catch(console.error);
       sessionIdRef.current = null;
    }
    if (currentOutput) {
      saveOutput(activeTool, host, currentOutput, -1);
    }
  };

  const clearOutput = () => {
    setCurrentOutput("");
    setOutputs([]);
  };

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [currentOutput]);

  if (!networkToolsOpen) return null;

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] border-t border-[#3c3c3c]">
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-2 border-b border-[#3c3c3c] bg-[#252526]">
        <Globe className="h-4 w-4 text-gray-400" />
        <span className="text-sm font-medium text-gray-200">Network Tools</span>
        <div className="flex-1" />
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-gray-400 hover:text-white"
          onClick={toggleNetworkTools}
        >
          ×
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Tool Selection */}
        <div className="w-64 border-r border-[#3c3c3c] p-2">
          <Tabs
            value={activeTool}
            onValueChange={setActiveTool}
            orientation="vertical"
            className="h-full"
          >
            <TabsList className="flex flex-col h-auto bg-transparent gap-1">
              <TabsTrigger
                value="ping"
                className="w-full justify-start data-[state=active]:bg-[#3c3c3c]"
              >
                <Activity className="h-4 w-4 mr-2" />
                Ping
              </TabsTrigger>
              <TabsTrigger
                value="traceroute"
                className="w-full justify-start data-[state=active]:bg-[#3c3c3c]"
              >
                <Route className="h-4 w-4 mr-2" />
                Traceroute
              </TabsTrigger>
              <TabsTrigger
                value="nslookup"
                className="w-full justify-start data-[state=active]:bg-[#3c3c3c]"
              >
                <Search className="h-4 w-4 mr-2" />
                NS Lookup
              </TabsTrigger>
              <TabsTrigger
                value="dig"
                className="w-full justify-start data-[state=active]:bg-[#3c3c3c]"
              >
                <FileSearch className="h-4 w-4 mr-2" />
                Dig
              </TabsTrigger>
              <TabsTrigger
                value="netstat"
                className="w-full justify-start data-[state=active]:bg-[#3c3c3c]"
              >
                <Network className="h-4 w-4 mr-2" />
                Netstat
              </TabsTrigger>
              <TabsTrigger
                value="whois"
                className="w-full justify-start data-[state=active]:bg-[#3c3c3c]"
              >
                <Globe className="h-4 w-4 mr-2" />
                Whois
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Tool Configuration & Output */}
        <div className="flex-1 flex flex-col">
          {/* Configuration */}
          <div className="p-3 border-b border-[#3c3c3c] bg-[#252526]">
            <div className="flex items-end gap-2">
              {activeTool !== "netstat" && (
                <div className="flex-1 space-y-1">
                  <Label className="text-xs text-gray-400">Host</Label>
                  <Input
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    placeholder="Enter hostname or IP"
                    className="bg-[#1e1e1e] border-[#3c3c3c] h-8"
                  />
                </div>
              )}

              {activeTool === "ping" && (
                <div className="w-24 space-y-1">
                  <Label className="text-xs text-gray-400">Count</Label>
                  <Input
                    type="number"
                    value={pingCount}
                    onChange={(e) => setPingCount(e.target.value)}
                    className="bg-[#1e1e1e] border-[#3c3c3c] h-8"
                  />
                </div>
              )}

              {activeTool === "dig" && (
                <div className="w-32 space-y-1">
                  <Label className="text-xs text-gray-400">Type</Label>
                  <Select value={digType} onValueChange={setDigType}>
                    <SelectTrigger className="bg-[#1e1e1e] border-[#3c3c3c] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#252526] border-[#3c3c3c]">
                      <SelectItem value="ANY">ANY</SelectItem>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="AAAA">AAAA</SelectItem>
                      <SelectItem value="MX">MX</SelectItem>
                      <SelectItem value="NS">NS</SelectItem>
                      <SelectItem value="TXT">TXT</SelectItem>
                      <SelectItem value="CNAME">CNAME</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {activeTool === "netstat" && (
                <div className="flex-1 space-y-1">
                  <Label className="text-xs text-gray-400">Options</Label>
                  <Input
                    value={netstatOptions}
                    onChange={(e) => setNetstatOptions(e.target.value)}
                    placeholder="-tuln"
                    className="bg-[#1e1e1e] border-[#3c3c3c] h-8"
                  />
                </div>
              )}

              <div className="flex gap-1">
                {isRunning ? (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={stopTool}
                    className="h-8"
                  >
                    <StopCircle className="h-4 w-4 mr-1" />
                    Stop
                  </Button>
                ) : (
                  <Button size="sm" onClick={runTool} className="h-8">
                    <Play className="h-4 w-4 mr-1" />
                    Run
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearOutput}
                  className="h-8 border-[#3c3c3c]"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Output */}
          <div className="flex-1 overflow-hidden">
            <Tabs defaultValue="current" className="h-full flex flex-col">
              <TabsList className="bg-[#252526] border-b border-[#3c3c3c] px-2">
                <TabsTrigger value="current" className="text-xs">
                  Current Output
                </TabsTrigger>
                <TabsTrigger value="history" className="text-xs">
                  History ({outputs.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="current" className="flex-1 overflow-hidden m-0">
                <ScrollArea className="h-full">
                  <pre
                    ref={outputRef}
                    className="p-3 text-sm font-mono text-gray-300 whitespace-pre-wrap"
                  >
                    {currentOutput || (
                      <span className="text-gray-500">
                        Run a tool to see output...
                      </span>
                    )}
                    {isRunning && (
                      <span className="inline-block animate-pulse">▌</span>
                    )}
                  </pre>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="history" className="flex-1 overflow-hidden m-0">
                <ScrollArea className="h-full">
                  <div className="p-2 space-y-2">
                    {outputs.length === 0 ? (
                      <p className="text-gray-500 text-sm p-2">
                        No history yet
                      </p>
                    ) : (
                      outputs.map((output) => (
                        <div
                          key={output.id}
                          className="bg-[#252526] rounded border border-[#3c3c3c] overflow-hidden"
                        >
                          <div className="flex items-center justify-between px-2 py-1 bg-[#3c3c3c]">
                            <span className="text-xs font-medium">
                              {output.tool.toUpperCase()} {output.host}
                            </span>
                            <span className="text-xs text-gray-400">
                              {output.timestamp.toLocaleTimeString()}
                            </span>
                          </div>
                          <pre className="p-2 text-xs font-mono text-gray-300 overflow-x-auto max-h-32">
                            {output.output.slice(0, 500)}
                            {output.output.length > 500 && "..."}
                          </pre>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
