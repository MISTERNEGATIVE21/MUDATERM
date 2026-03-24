"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Plus, X, Settings, Terminal, FolderOpen } from "lucide-react";

interface ModernTabsProps {
  className?: string;
  children: React.ReactNode;
}

export function ModernTabs({ className, children }: ModernTabsProps) {
  return (
    <div className={cn(
      "flex items-center gap-1 bg-background/80 backdrop-blur-sm border border-border/50 rounded-lg p-1",
      className
    )}>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 text-sm font-medium text-foreground">
          <Terminal className="h-4 w-4 text-blue-500" />
          <span className="font-['--font-inter']">MUDATERM</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground bg-background/50 hover:bg-background/80 rounded-md transition-all duration-200">
            <Plus className="h-4 w-4" />
            <span>New Terminal</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground bg-background/50 hover:bg-background/80 rounded-md transition-all duration-200">
            <FolderOpen className="h-4 w-4" />
            <span>Browse Files</span>
            <ChevronDown className="h-4 w-4" />
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground bg-background/50 hover:bg-background/80 rounded-md transition-all duration-200">
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-border/30 rounded-full" />
        <button className="p-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-background/80 rounded-md transition-all duration-200">
          <X className="h-3 w-3" />
        </button>
      </div>
      {children}
    </div>
  );
}
