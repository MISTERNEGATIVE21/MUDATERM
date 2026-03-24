"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Server,
  Cpu,
  HardDrive,
  MemoryStick,
  User,
  Activity,
  Clock,
  Zap,
  Thermometer,
  Wifi,
  Shield,
} from "lucide-react";

interface SystemInfo {
  hostname: string;
  os: string;
  kernel: string;
  uptime: string;
  cpu: {
    model: string;
    cores: number;
    usage: number;
    temperature?: number;
  };
  memory: {
    total: number;
    used: number;
    available: number;
    usage: number;
  };
  disk: {
    total: number;
    used: number;
    available: number;
    usage: number;
  };
  network: {
    interface: string;
    ip: string;
    status: "connected" | "disconnected";
  };
  processes: {
    total: number;
    running: number;
    sleeping: number;
  };
  user: {
    name: string;
    uid: number;
    shell: string;
    loginTime: string;
  };
  load: {
    "1min": number;
    "5min": number;
    "15min": number;
  };
}

// Mock system data for demonstration
const mockSystemInfo: SystemInfo = {
  hostname: "server-01",
  os: "Ubuntu 22.04.3 LTS",
  kernel: "5.15.0-91-generic",
  uptime: "15 days, 7 hours, 32 minutes",
  cpu: {
    model: "Intel(R) Xeon(R) CPU E5-2686 v4 @ 2.30GHz",
    cores: 8,
    usage: 45,
    temperature: 62,
  },
  memory: {
    total: 16384,
    used: 8192,
    available: 8192,
    usage: 50,
  },
  disk: {
    total: 512000,
    used: 256000,
    available: 256000,
    usage: 50,
  },
  network: {
    interface: "eth0",
    ip: "192.168.1.100",
    status: "connected",
  },
  processes: {
    total: 245,
    running: 3,
    sleeping: 242,
  },
  user: {
    name: "admin",
    uid: 1000,
    shell: "/bin/bash",
    loginTime: "2024-03-20 09:15:30",
  },
  load: {
    "1min": 0.45,
    "5min": 0.67,
    "15min": 0.78,
  },
};

export function SystemInfo({ sshConnection = false }: { sshConnection?: boolean }) {
  const [systemInfo, setSystemInfo] = useState<SystemInfo>(mockSystemInfo);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshSystemInfo = async () => {
    setIsRefreshing(true);
    // Simulate API call to refresh system info
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Update with slightly different values to simulate real-time data
    setSystemInfo(prev => ({
      ...prev,
      cpu: {
        ...prev.cpu,
        usage: Math.min(100, Math.max(0, prev.cpu.usage + (Math.random() - 0.5) * 20)),
        temperature: prev.cpu.temperature ? Math.min(90, Math.max(30, prev.cpu.temperature + (Math.random() - 0.5) * 5)) : undefined,
      },
      memory: {
        ...prev.memory,
        usage: Math.min(100, Math.max(0, prev.memory.usage + (Math.random() - 0.5) * 10)),
        used: Math.min(prev.memory.total, Math.max(0, prev.memory.used + (Math.random() - 0.5) * 1000)),
        available: prev.memory.total - Math.min(prev.memory.total, Math.max(0, prev.memory.used + (Math.random() - 0.5) * 1000)),
      },
      processes: {
        total: prev.processes.total + Math.floor((Math.random() - 0.5) * 10),
        running: Math.max(1, prev.processes.running + Math.floor((Math.random() - 0.5) * 3)),
        sleeping: (prev.processes.total + Math.floor((Math.random() - 0.5) * 10)) - Math.max(1, prev.processes.running + Math.floor((Math.random() - 0.5) * 3)),
      },
      load: {
        "1min": Math.min(2, Math.max(0, prev.load["1min"] + (Math.random() - 0.5) * 0.2)),
        "5min": Math.min(2, Math.max(0, prev.load["5min"] + (Math.random() - 0.5) * 0.2)),
        "15min": Math.min(2, Math.max(0, prev.load["15min"] + (Math.random() - 0.5) * 0.2)),
      },
    }));
    setIsRefreshing(false);
  };

  useEffect(() => {
    const interval = setInterval(refreshSystemInfo, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  const getStatusColor = (usage: number) => {
    if (usage < 50) return "text-green-500";
    if (usage < 80) return "text-yellow-500";
    return "text-red-500";
  };

  const getProgressColor = (usage: number) => {
    if (usage < 50) return "bg-green-500";
    if (usage < 80) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="panel p-4 space-y-4 bg-background text-foreground overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Server className="h-5 w-5 text-blue-500" />
          <h3 className="text-lg font-semibold">System Information</h3>
          {sshConnection && (
            <Badge variant="outline" className="text-green-500 border-green-500">
              SSH Connected
            </Badge>
          )}
        </div>
        <button
          onClick={refreshSystemInfo}
          className={`p-2 rounded hover:bg-muted transition-colors ${
            isRefreshing ? "animate-spin" : ""
          }`}
          disabled={isRefreshing}
        >
          <Activity className="h-4 w-4" />
        </button>
      </div>

      {/* System Overview */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Server className="h-4 w-4" />
            System Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Hostname:</span>
              <p className="font-medium">{systemInfo.hostname}</p>
            </div>
            <div>
              <span className="text-muted-foreground">OS:</span>
              <p className="font-medium">{systemInfo.os}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Kernel:</span>
              <p className="font-medium text-xs">{systemInfo.kernel}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Uptime:</span>
              <p className="font-medium">{systemInfo.uptime}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CPU Information */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Cpu className="h-4 w-4" />
            CPU Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm">
            <span className="text-muted-foreground">Model:</span>
            <p className="font-medium text-xs">{systemInfo.cpu.model}</p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Cores:</span>
              <p className="font-medium">{systemInfo.cpu.cores}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Usage:</span>
              <p className={`font-medium ${getStatusColor(systemInfo.cpu.usage)}`}>
                {systemInfo.cpu.usage.toFixed(1)}%
              </p>
            </div>
            {systemInfo.cpu.temperature && (
              <div>
                <span className="text-muted-foreground">Temp:</span>
                <p className={`font-medium flex items-center gap-1 ${
                  systemInfo.cpu.temperature > 80 ? "text-red-500" : 
                  systemInfo.cpu.temperature > 70 ? "text-yellow-500" : "text-green-500"
                }`}>
                  <Thermometer className="h-3 w-3" />
                  {systemInfo.cpu.temperature.toFixed(0)}°C
                </p>
              </div>
            )}
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>CPU Usage</span>
              <span className={getStatusColor(systemInfo.cpu.usage)}>
                {systemInfo.cpu.usage.toFixed(1)}%
              </span>
            </div>
            <Progress 
              value={systemInfo.cpu.usage} 
              className="h-2"
              // @ts-ignore
              indicatorClassName={getProgressColor(systemInfo.cpu.usage)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Memory Information */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MemoryStick className="h-4 w-4" />
            Memory Usage
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Total:</span>
              <p className="font-medium">{formatBytes(systemInfo.memory.total * 1024 * 1024)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Used:</span>
              <p className="font-medium">{formatBytes(systemInfo.memory.used * 1024 * 1024)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Available:</span>
              <p className="font-medium">{formatBytes(systemInfo.memory.available * 1024 * 1024)}</p>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Memory Usage</span>
              <span className={getStatusColor(systemInfo.memory.usage)}>
                {systemInfo.memory.usage.toFixed(1)}%
              </span>
            </div>
            <Progress 
              value={systemInfo.memory.usage} 
              className="h-2"
              // @ts-ignore
              indicatorClassName={getProgressColor(systemInfo.memory.usage)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Disk Information */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <HardDrive className="h-4 w-4" />
            Disk Usage
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Total:</span>
              <p className="font-medium">{formatBytes(systemInfo.disk.total * 1024 * 1024)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Used:</span>
              <p className="font-medium">{formatBytes(systemInfo.disk.used * 1024 * 1024)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Available:</span>
              <p className="font-medium">{formatBytes(systemInfo.disk.available * 1024 * 1024)}</p>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Disk Usage</span>
              <span className={getStatusColor(systemInfo.disk.usage)}>
                {systemInfo.disk.usage.toFixed(1)}%
              </span>
            </div>
            <Progress 
              value={systemInfo.disk.usage} 
              className="h-2"
              // @ts-ignore
              indicatorClassName={getProgressColor(systemInfo.disk.usage)}
            />
          </div>
        </CardContent>
      </Card>

      {/* User and Process Information */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4" />
              User Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Username:</span>
              <p className="font-medium">{systemInfo.user.name}</p>
            </div>
            <div>
              <span className="text-muted-foreground">UID:</span>
              <p className="font-medium">{systemInfo.user.uid}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Shell:</span>
              <p className="font-medium">{systemInfo.user.shell}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Login Time:</span>
              <p className="font-medium text-xs">{systemInfo.user.loginTime}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Processes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Total:</span>
              <p className="font-medium">{systemInfo.processes.total}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Running:</span>
              <p className="font-medium text-green-500">{systemInfo.processes.running}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Sleeping:</span>
              <p className="font-medium text-blue-500">{systemInfo.processes.sleeping}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Load Average:</span>
              <p className="font-medium text-xs">
                {systemInfo.load["1min"]}, {systemInfo.load["5min"]}, {systemInfo.load["15min"]}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Network Information */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Wifi className="h-4 w-4" />
            Network
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-muted-foreground">Interface:</span>
              <p className="font-medium">{systemInfo.network.interface}</p>
            </div>
            <div>
              <span className="text-muted-foreground">IP Address:</span>
              <p className="font-medium">{systemInfo.network.ip}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Status:</span>
            <Badge 
              variant={systemInfo.network.status === "connected" ? "default" : "destructive"}
              className="flex items-center gap-1"
            >
              <div className={`w-2 h-2 rounded-full ${
                systemInfo.network.status === "connected" ? "bg-green-500" : "bg-red-500"
              }`} />
              {systemInfo.network.status === "connected" ? "Connected" : "Disconnected"}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
