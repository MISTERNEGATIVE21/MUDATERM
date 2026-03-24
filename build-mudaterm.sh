#!/bin/bash

# MUDATERM Build Script
# This script builds MUDATERM and creates distributable packages

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "🚀 Building MUDATERM - Advanced Terminal Manager for Linux..."
echo ""

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf src-tauri/target/release/bundle
rm -f MUDATERM-x86_64.AppImage
rm -rf MUDATERM.AppDir

# Install dependencies
echo "📦 Installing dependencies..."
bun install

# Build frontend
echo "🔨 Building frontend..."
bun run build

# Build Rust binary
echo "🦀 Building Rust binary..."
cd src-tauri
cargo build --release
cd ..

# Check if binary exists
if [ ! -f "src-tauri/target/release/mudaterm" ]; then
    echo "❌ Binary not found. Trying alternative name..."
    if [ -f "src-tauri/target/release/rterm-manager" ]; then
        mv src-tauri/target/release/rterm-manager src-tauri/target/release/mudaterm
        echo "✅ Renamed binary to mudaterm"
    else
        echo "❌ No binary found. Build failed."
        exit 1
    fi
fi

# Create AppImage structure
echo "📱 Creating AppImage structure..."
mkdir -p MUDATERM.AppDir/usr/bin
mkdir -p MUDATERM.AppDir/usr/share/applications
mkdir -p MUDATERM.AppDir/usr/share/icons/hicolor/256x256/apps

# Copy files
cp src-tauri/target/release/mudaterm MUDATERM.AppDir/usr/bin/
cp MUDATERM.AppDir/usr/share/applications/mudaterm.desktop MUDATERM.AppDir/ 2>/dev/null || true
cp src-tauri/icons/256x256.png MUDATERM.AppDir/usr/share/icons/hicolor/256x256/apps/mudaterm.png

# Create AppRun
cat > MUDATERM.AppDir/AppRun << 'EOF'
#!/bin/bash
HERE="$(dirname "$(readlink -f "${0}")")"
export PATH="${HERE}/usr/bin/:${PATH}"
export LD_LIBRARY_PATH="${HERE}/usr/lib/:${LD_LIBRARY_PATH}"
exec "${HERE}/usr/bin/mudaterm" "$@"
EOF
chmod +x MUDATERM.AppDir/AppRun

# Create desktop file
cat > MUDATERM.AppDir/mudaterm.desktop << EOF
[Desktop Entry]
Type=Application
Name=MUDATERM
Comment=Advanced Terminal Manager for Linux
Exec=mudaterm
Icon=mudaterm
Categories=Development;System;TerminalEmulator;
Terminal=false
StartupNotify=true
MimeType=text/plain;
EOF

# Try to create AppImage
echo "🔧 Creating AppImage..."
if command -v appimagetool &> /dev/null; then
    appimagetool MUDATERM.AppDir MUDATERM-x86_64.AppImage 2>/dev/null || echo "⚠️  AppImage creation failed, but binary is ready"
elif [ -f "/tmp/appimagetool" ]; then
    /tmp/appimagetool MUDATERM.AppDir MUDATERM-x86_64.AppImage 2>/dev/null || echo "⚠️  AppImage creation failed, but binary is ready"
else
    echo "⚠️  appimagetool not found, skipping AppImage creation"
fi

# Create portable package
echo "📦 Creating portable package..."
TAR_NAME="MUDATERM-$(date +%Y%m%d)-x86_64.tar.gz"
tar -czf "$TAR_NAME" \
    src-tauri/target/release/mudaterm \
    src-tauri/icons/256x256.png \
    MUDATERM.AppDir/mudaterm.desktop \
    mudaterm-portable.sh \
    install-mudaterm.sh \
    README.md 2>/dev/null || echo "README.md not found, skipping"

echo ""
echo "✅ Build completed successfully!"
echo ""
echo "📁 Generated files:"
echo "   • Binary: src-tauri/target/release/mudaterm"
echo "   • Portable script: mudaterm-portable.sh"
echo "   • Install script: install-mudaterm.sh"
if [ -f "MUDATERM-x86_64.AppImage" ]; then
    echo "   • AppImage: MUDATERM-x86_64.AppImage"
fi
echo "   • Portable package: $TAR_NAME"
echo ""
echo "🚀 To run MUDATERM:"
echo "   • Portable: ./mudaterm-portable.sh"
echo "   • Direct: ./src-tauri/target/release/mudaterm"
echo "   • Install: ./install-mudaterm.sh"
if [ -f "MUDATERM-x86_64.AppImage" ]; then
    echo "   • AppImage: ./MUDATERM-x86_64.AppImage"
fi
