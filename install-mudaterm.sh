#!/bin/bash

# MUDATERM Installation Script
# This script installs MUDATERM system-wide

set -e

echo "Installing MUDATERM - Advanced Terminal Manager for Linux..."

# Check if running as root for system-wide installation
if [[ $EUID -eq 0 ]]; then
    INSTALL_DIR="/usr/local/bin"
    ICON_DIR="/usr/share/icons/hicolor/256x256/apps"
    DESKTOP_DIR="/usr/share/applications"
    echo "Installing system-wide..."
else
    INSTALL_DIR="$HOME/.local/bin"
    ICON_DIR="$HOME/.local/share/icons/hicolor/256x256/apps"
    DESKTOP_DIR="$HOME/.local/share/applications"
    echo "Installing for current user..."
fi

# Create directories
mkdir -p "$INSTALL_DIR"
mkdir -p "$ICON_DIR"
mkdir -p "$DESKTOP_DIR"

# Copy binary
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cp "$SCRIPT_DIR/src-tauri/target/release/mudaterm" "$INSTALL_DIR/"
chmod +x "$INSTALL_DIR/mudaterm"

# Copy icon
cp "$SCRIPT_DIR/src-tauri/icons/256x256.png" "$ICON_DIR/mudaterm.png"

# Copy desktop file
cp "$SCRIPT_DIR/MUDATERM.AppDir/mudaterm.desktop" "$DESKTOP_DIR/"

# Update desktop database
if command -v update-desktop-database &> /dev/null; then
    update-desktop-database "$DESKTOP_DIR" 2>/dev/null || true
fi

echo "Installation complete!"
echo "You can now run MUDATERM from your applications menu or by typing 'mudaterm' in terminal."
echo ""
echo "If installed for current user, make sure ~/.local/bin is in your PATH:"
echo "export PATH=\"\$HOME/.local/bin:\$PATH\""
