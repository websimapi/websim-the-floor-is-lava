export class AssetGenerator {
    constructor() {
        this.playerImage = null;
        this.platformImages = {
            ground: null,
            couch: null,
            table: null,
            chair: null,
            bookshelf: null
        };
        this.obstacleImages = {
            fireball: null,
            lavadrip: null
        };
    }
    
    async initialize() {
        // Generate all assets using AI
        await Promise.all([
            this.generatePlayerImage(),
            this.generatePlatformImages(),
            this.generateObstacleImages()
        ]);
    }
    
    async generatePlayerImage() {
        const prompt = "A cartoon child jumping, white background, simple design";
        const imageUrl = await this.generateImage(prompt);
        this.playerImage = await this.loadAndProcessImage(imageUrl);
    }
    
    async generatePlatformImages() {
        const prompts = {
            ground: "A wooden floor with a rug, white background, top-down view",
            couch: "A cartoon couch or sofa, white background, simple design, top-down view",
            table: "A cartoon coffee table, white background, simple design, top-down view",
            chair: "A cartoon armchair, white background, simple design, top-down view",
            bookshelf: "A cartoon bookshelf, white background, simple design, side view"
        };
        
        for (const [key, prompt] of Object.entries(prompts)) {
            const imageUrl = await this.generateImage(prompt);
            this.platformImages[key] = await this.loadAndProcessImage(imageUrl);
        }
    }
    
    async generateObstacleImages() {
        const prompts = {
            fireball: "A cartoon fireball, white background, simple design",
            lavadrip: "A cartoon drip of lava, white background, simple design"
        };
        
        for (const [key, prompt] of Object.entries(prompts)) {
            const imageUrl = await this.generateImage(prompt);
            this.obstacleImages[key] = await this.loadAndProcessImage(imageUrl);
        }
    }
    
    async generateImage(prompt) {
        try {
            const result = await websim.imageGen({
                prompt: prompt,
                aspect_ratio: "1:1",
            });
            return result.url;
        } catch (error) {
            console.error("Error generating image:", error);
            return null;
        }
    }
    
    async loadAndProcessImage(url) {
        if (!url) return null;
        
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            
            img.onload = () => {
                // Process the image to make white background transparent
                const processedImage = this.makeBackgroundTransparent(img);
                resolve(processedImage);
            };
            
            img.onerror = () => {
                console.error("Failed to load image:", url);
                resolve(null);
            };
            
            img.src = url;
        });
    }
    
    makeBackgroundTransparent(img) {
        // Create canvas and draw the image
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        // Get image data for processing
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Store non-transparent pixels for collision detection
        const nonTransparentPixels = [];
        
        // Loop through pixels and make white/near-white pixels transparent
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            const x = (i / 4) % canvas.width;
            const y = Math.floor((i / 4) / canvas.width);
            
            // Check if the pixel is white or near white
            if (r > 240 && g > 240 && b > 240) {
                data[i + 3] = 0; // Set alpha to 0 (transparent)
            } else {
                nonTransparentPixels.push({x, y});
            }
            
            // Edge detection - if this pixel is not white but neighbors are, it's an edge
            if (i > 0 && i < data.length - 4) {
                // Check if this is a non-white pixel next to a white one
                const isEdge = (r < 240 || g < 240 || b < 240) && 
                               ((data[i - 4] > 240 && data[i - 3] > 240 && data[i - 2] > 240) || 
                                (data[i + 4] > 240 && data[i + 5] > 240 && data[i + 6] > 240));
                
                if (isEdge) {
                    // Smooth edge by making it slightly transparent
                    data[i + 3] = Math.max(data[i + 3] - 40, 180);
                }
            }
        }
        
        // Put the processed data back on the canvas
        ctx.putImageData(imageData, 0, 0);
        
        // Create a new image from the processed canvas
        const processedImg = new Image();
        processedImg.src = canvas.toDataURL();
        
        // Generate simplified collision polygon from non-transparent pixels
        processedImg.collisionPolygon = this.generateCollisionPolygon(nonTransparentPixels, canvas.width, canvas.height);
        
        return processedImg;
    }
    
    generateCollisionPolygon(pixels, width, height) {
        if (pixels.length === 0) return [];
        
        // Simplification: Sample the outline at regular intervals
        // For complex shapes, a convex hull or marching squares would be better
        const sampleRate = Math.max(width, height) / 20; // Adjust sample rate based on image size
        const edgePoints = [];
        
        // Find edge points by sampling the perimeter
        // Top edge
        for (let x = 0; x < width; x += sampleRate) {
            for (let y = 0; y < height; y++) {
                if (this.hasPixelAt(pixels, x, y)) {
                    edgePoints.push({x, y});
                    break;
                }
            }
        }
        
        // Right edge
        for (let y = 0; y < height; y += sampleRate) {
            for (let x = width - 1; x >= 0; x--) {
                if (this.hasPixelAt(pixels, x, y)) {
                    edgePoints.push({x, y});
                    break;
                }
            }
        }
        
        // Bottom edge
        for (let x = width - 1; x >= 0; x -= sampleRate) {
            for (let y = height - 1; y >= 0; y--) {
                if (this.hasPixelAt(pixels, x, y)) {
                    edgePoints.push({x, y});
                    break;
                }
            }
        }
        
        // Left edge
        for (let y = height - 1; y >= 0; y -= sampleRate) {
            for (let x = 0; x < width; x++) {
                if (this.hasPixelAt(pixels, x, y)) {
                    edgePoints.push({x, y});
                    break;
                }
            }
        }
        
        // Reduce the number of points if there are too many
        if (edgePoints.length > 12) {
            const simplifiedPoints = [];
            const step = Math.floor(edgePoints.length / 12);
            for (let i = 0; i < edgePoints.length; i += step) {
                simplifiedPoints.push(edgePoints[i]);
            }
            return simplifiedPoints;
        }
        
        return edgePoints;
    }
    
    hasPixelAt(pixels, x, y) {
        return pixels.some(p => Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2);
    }
}