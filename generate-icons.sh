#!/bin/bash

# Create a simple MUDATERM icon using ImageMagick
# This creates a terminal-style icon with the app name

cd "$(dirname "$0")"

# Check if ImageMagick is available
if ! command -v convert &> /dev/null; then
    echo "ImageMagick not found. Installing..."
    sudo apt-get update && sudo apt-get install -y imagemagick
fi

# Create icon sizes
ICON_SIZES=(32 64 128 256 512)

for size in "${ICON_SIZES[@]}"; do
    # Create a terminal-style icon
    convert -size "${size}x${size}" xc:'#1a1a1a' \
        -fill "#333333" -draw "rectangle 2,2 $((size-3)),$((size-3))" \
        -fill "#2a2a2a" -draw "rectangle 4,4 $((size-5)),$((size-5))" \
        -fill "#cccccc" -pointsize $((size/8)) -font "Courier-New" -gravity center \
        -annotate +0+$((size/8)) "MUDA" \
        -fill "#00ff41" -pointsize $((size/8)) -font "Courier-New" -gravity center \
        -annotate +0-$((size/8)) "TERM" \
        -fill "#007acc" -draw "rectangle $((size-8)),$((size/3)) $((size-4)),$((size*2/3))" \
        "src-tauri/icons/${size}x${size}.png"
    
    echo "Generated ${size}x${size} icon"
done

# Create the main icon.png (512x512)
cp src-tauri/icons/512x512.png src-tauri/icons/icon.png

# Create 128x128@2x (256x256)
cp src-tauri/icons/256x256.png src-tauri/icons/128x128@2x.png

echo "Icon generation complete!"
