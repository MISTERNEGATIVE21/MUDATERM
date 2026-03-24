"use client";

import { useEffect, useRef, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen, UnlistenFn } from "@tauri-apps/api/event";
import { platform } from "@tauri-apps/plugin-os";
import { Terminal as XTerm } from "xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { SearchAddon } from "@xterm/addon-search";
import "xterm/css/xterm.css";
import { useTerminalStore } from "@/store/terminal-store";

interface TerminalEmulatorProps {
  tabId: string;
  sessionId?: string;
  type: "local" | "ssh";
  sshConfig?: {
    host: string;
    port: number;
    username: string;
    password?: string;
    privateKey?: string;
  };
}

export function TerminalEmulator({
  tabId,
  sessionId,
  type,
  sshConfig,
}: TerminalEmulatorProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const unlistenRef = useRef<UnlistenFn | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  
  const { fontSize, fontFamily, resolvedTheme } = useTerminalStore();

  const initTerminal = useCallback(() => {
    if (!terminalRef.current || xtermRef.current) return;

    // Create terminal instance with enhanced font configuration
    const xterm = new XTerm({
      fontSize,
      fontFamily: fontFamily || "var(--font-jetbrains-mono), var(--font-fira-code), var(--font-inter), 'JetBrains Mono', 'Fira Code', 'Inter', ui-monospace, monospace",
      theme: resolvedTheme === "dark" ? darkTheme : lightTheme,
      cursorStyle: "block",
      cursorBlink: true,
      scrollback: 10000,
      allowTransparency: true,
      convertEol: true,
      fastScrollModifier: "alt",
      rightClickSelectsWord: true,
      scrollSensitivity: 1,
      letterSpacing: 0,
      lineHeight: 1.2,
      fontWeight: "normal",
      fontWeightBold: "normal",
    });

    // Create addons
    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();
    const searchAddon = new SearchAddon();

    // Load addons
    xterm.loadAddon(fitAddon);
    xterm.loadAddon(webLinksAddon);
    xterm.loadAddon(searchAddon);

    // Open terminal
    xterm.open(terminalRef.current);
    fitAddon.fit();

    // Store references
    xtermRef.current = xterm;
    fitAddonRef.current = fitAddon;

    // Handle resize
    const handleResize = () => {
      if (fitAddonRef.current && xtermRef.current) {
        fitAddonRef.current.fit();
        const dims = fitAddonRef.current.proposeDimensions();
        if (dims && sessionIdRef.current) {
          invoke("resize_pty", {
            sessionId: sessionIdRef.current,
            cols: dims.cols,
            rows: dims.rows,
          }).catch(console.error);
        }
      }
    };

    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    if (terminalRef.current) {
      resizeObserver.observe(terminalRef.current);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
    };
  }, [fontSize, fontFamily, resolvedTheme]);

  const connectToServer = useCallback(async () => {
    try {
      const sessionId = `term-${Date.now()}`;
      sessionIdRef.current = sessionId;
      
      let cmd = "bash";
      let args: string[] = [];

      try {
        const osPlatform = await platform();
        if (type === "ssh" && sshConfig) {
           cmd = "ssh";
           args = ["-p", String(sshConfig.port), `${sshConfig.username}@${sshConfig.host}`];
        } else {
           if (osPlatform === "windows") cmd = "powershell.exe";
           else if (osPlatform === "android") cmd = "/system/bin/sh";
           else cmd = "/bin/bash";
        }
      } catch(e) { console.error("Platform detection err", e); }

      const unlistenData = await listen("pty-data", (event: any) => {
        if (event.payload.session_id === sessionIdRef.current) {
           xtermRef.current?.write(event.payload.payload);
        }
      });
      unlistenRef.current = unlistenData;

      await invoke("create_pty", {
        sessionId,
        cols: xtermRef.current?.cols || 80,
        rows: xtermRef.current?.rows || 24,
        command: cmd,
        args
      });

      if (xtermRef.current) {
         xtermRef.current.writeln(`\x1b[32mTerminal session created\x1b[0m\r\n`);
      }

      if (xtermRef.current) {
        xtermRef.current.onData((data) => {
          if (sessionIdRef.current) {
            invoke("write_pty", {
              sessionId: sessionIdRef.current,
              input: data,
            }).catch(console.error);
          }
        });
      }

    } catch (error) {
       console.error("Terminal error:", error);
       if (xtermRef.current) {
          xtermRef.current.writeln(`\x1b[31mError: ${String(error)}\x1b[0m\r\n`);
       }
    }
  }, [type, sshConfig]);

  useEffect(() => {
    const cleanup = initTerminal();
    connectToServer();

    return () => {
      cleanup?.();
      if (sessionIdRef.current) {
         invoke("close_pty", { sessionId: sessionIdRef.current }).catch(console.error);
         sessionIdRef.current = null;
      }
      if (unlistenRef.current) {
         unlistenRef.current();
         unlistenRef.current = null;
      }
      if (xtermRef.current) {
        xtermRef.current.dispose();
        xtermRef.current = null;
      }
    };
  }, [initTerminal, connectToServer]);

  return (
    <div
      ref={terminalRef}
      className="terminal-container h-full w-full p-4 bg-background rounded-lg border border-border"
      style={{ minHeight: "200px" }}
    />
  );
}

// Enhanced terminal themes with better font rendering
const darkTheme = {
  background: "#0d1117",
  foreground: "#ffffff",
  cursor: "#ffffff",
  cursorAccent: "#ffffff",
  selectionBackground: "rgba(255, 255, 255, 0.3)",
  selectionForeground: "#ffffff",
  black: "#000000",
  red: "#ff5555",
  green: "#50fa7b",
  yellow: "#f1fa8c",
  blue: "#61dafb",
  magenta: "#e91e63",
  cyan: "#00bcd4",
  white: "#ffffff",
  brightBlack: "#4a5568",
  brightRed: "#ff6b6b",
  brightGreen: "#69f050",
  brightYellow: "#f1c40f",
  brightBlue: "#4fc3f7",
  brightMagenta: "#ff79c6",
  brightCyan: "#22d3ee",
  brightWhite: "#f8f8ff",
  fontFamily: "var(--font-geist-mono), 'JetBrains Mono', 'Fira Code', 'Inter', ui-monospace, monospace",
};

const lightTheme = {
  background: "#ffffff",
  foreground: "#000000",
  cursor: "#000000",
  cursorAccent: "#000000",
  selectionBackground: "rgba(0, 0, 0, 0.3)",
  selectionForeground: "#000000",
  black: "#000000",
  red: "#dc3545",
  green: "#28a745",
  yellow: "#ffc107",
  blue: "#0969da",
  magenta: "#ad1457",
  cyan: "#17a2b8",
  white: "#ffffff",
  brightBlack: "#1a1a1a",
  brightRed: "#dc3545",
  brightGreen: "#28a745",
  brightYellow: "#ffc107",
  brightBlue: "#0969da",
  brightMagenta: "#ad1457",
  brightCyan: "#17a2b8",
  brightWhite: "#ffffff",
  fontFamily: "var(--font-geist-mono), 'JetBrains Mono', 'Fira Code', 'Inter', ui-monospace, monospace",
};
