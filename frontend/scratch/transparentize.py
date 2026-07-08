# Python script to remove background and make images transparent
import os
from PIL import Image

def transparentize(image_path, output_path):
    print(f"Processing: {image_path}")
    img = Image.open(image_path).convert("RGBA")
    width, height = img.size
    
    # We will do a flood fill (BFS) starting from all boundary pixels
    # Queue for BFS
    queue = []
    visited = set()
    
    # Add all borders to queue
    for x in range(width):
        queue.append((x, 0))
        queue.append((x, height - 1))
        visited.add((x, 0))
        visited.add((x, height - 1))
    for y in range(1, height - 1):
        queue.append((0, y))
        queue.append((width - 1, y))
        visited.add((0, y))
        visited.add((width - 1, y))
        
    pixels = img.load()
    
    # Helper to check if color is background
    def is_background_color(color):
        r, g, b, a = color
        # White/off-white background
        if r > 238 and g > 238 and b > 238:
            return True
        # Checkerboard grey background
        if 150 <= r <= 190 and 150 <= g <= 190 and 150 <= b <= 190:
            return True
        # Very light pastel colors close to white
        if r > 225 and g > 225 and b > 225 and abs(r - g) < 10 and abs(g - b) < 10:
            return True
        return False

    # BFS to find contiguous background
    to_transparent = []
    
    while queue:
        cx, cy = queue.pop(0)
        color = pixels[cx, cy]
        
        if is_background_color(color):
            to_transparent.append((cx, cy))
            
            # Check 4 neighbors
            for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                nx, ny = cx + dx, cy + dy
                if 0 <= nx < width and 0 <= ny < height:
                    if (nx, ny) not in visited:
                        visited.add((nx, ny))
                        queue.append((nx, ny))
                        
    # Set all background pixels to transparent
    for x, y in to_transparent:
        pixels[x, y] = (0, 0, 0, 0)
        
    img.save(output_path, "PNG")
    print(f"Saved: {output_path} (transparentized {len(to_transparent)} pixels)")

# Process the three images
base_dir = "assets/images"
images_to_process = [
    "marai-alerta.png",
    "marai-estres.png",
    "marai-critico.png"
]

for filename in images_to_process:
    full_path = os.path.join(base_dir, filename)
    if os.path.exists(full_path):
        transparentize(full_path, full_path)
    else:
        print(f"File not found: {full_path}")
