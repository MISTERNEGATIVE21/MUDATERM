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
  
  const { fontSize, fontFamily, theme } = useTerminalStore();

  const initTerminal = useCallback(() => {
    if (!terminalRef.current || xtermRef.current) return;

    // Create terminal instance
    const xterm = new XTerm({
      fontSize,
      fontFamily,
      theme: theme === "dark" ? darkTheme : lightTheme,
      cursorStyle: "block",
      cursorBlink: true,
      scrollback: 10000,
      allowTransparency: true,
      convertEol: true,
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
  }, [fontSize, fontFamily, theme]);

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

      if (type === "ssh" && sshConfig?.password) {
         setTimeout(() => {
           if (sessionIdRef.current) {
              invoke("write_pty", { sessionId, input: sshConfig.password + "\r" }).catch(console.error);
           }
         }, 2000);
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
      className="h-full w-full bg-[#1e1e1e] p-2"
      style={{ minHeight: "200px" }}
    />
  );
}

// Terminal themes
const darkTheme = {
  background: "#1e1e1e",
  foreground: "#d4d4d4",
  cursor: "#d4d4d4",
  cursorAccent: "#1e1e1e",
  selectionBackground: "#264f78",
  selectionForeground: "#d4d4d4",
  black: "#000000",
  red: "#cd3131",
  green: "#0dbc79",
  yellow: "#e5e510",
  blue: "#2472c8",
  magenta: "#bc3fbc",
  cyan: "#11a8cd",
  white: "#e5e5e5",
  brightBlack: "#666666",
  brightRed: "#f14c4c",
  brightGreen: "#23d18b",
  brightYellow: "#f5f543",
  brightBlue: "#3b8eea",
  brightMagenta: "#d670d6",
  brightCyan: "#29b8db",
  brightWhite: "#e5e5e5",
};

const lightTheme = {
  background: "#ffffff",
  foreground: "#333333",
  cursor: "#333333",
  cursorAccent: "#ffffff",
  selectionBackground: "#add6ff",
  selectionForeground: "#333333",
  black: "#000000",
  red: "#cd3131",
  green: "#00bc00",
  yellow: "#949800",
  blue: "#0451a5",
  magenta: "#bc05bc",
  cyan: "#0598bc",
  white: "#555555",
  brightBlack: "#666666",
  brightRed: "#cd3131",
  brightGreen: "#14ce14",
  brightYellow: "#b5ba00",
  brightBlue: "#0451a5",
  brightMagenta: "#bc05bc",
  brightCyan: "#0598bc",
  brightWhite: "#a5a5a5",
};
