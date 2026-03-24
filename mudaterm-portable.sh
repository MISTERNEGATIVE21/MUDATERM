#!/bin/bash

# MUDATERM Portable Launcher
# This script launches the MUDATERM terminal manager

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BINARY_PATH="$SCRIPT_DIR/src-tauri/target/release/mudaterm"

if [ ! -f "$BINARY_PATH" ]; then
    echo "MUDATERM binary not found at $BINARY_PATH"
    echo "Please build the application first with: bun run tauri:build"
    exit 1
fi

echo "Starting MUDATERM - Advanced Terminal Manager for Linux..."
exec "$BINARY_PATH" "$@"
