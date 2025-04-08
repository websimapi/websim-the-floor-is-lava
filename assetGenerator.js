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
        
        // Track the outline points
        const outlinePoints = [];
        
        // Loop through pixels and make white/near-white pixels transparent
        for (let y = 0; y < canvas.height; y++) {
            for (let x = 0; x < canvas.width; x++) {
                const i = (y * canvas.width + x) * 4;
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                
                // Check if the pixel is white or near white
                if (r > 240 && g > 240 && b > 240) {
                    data[i + 3] = 0; // Set alpha to 0 (transparent)
                } else {
                    // Edge detection - check surrounding pixels
                    let isEdge = false;
                    
                    // Check if any surrounding pixel is transparent or outside the image
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            if (dx === 0 && dy === 0) continue;
                            
                            const nx = x + dx;
                            const ny = y + dy;
                            
                            if (nx < 0 || nx >= canvas.width || ny < 0 || ny >= canvas.height) {
                                isEdge = true;
                                continue;
                            }
                            
                            const ni = (ny * canvas.width + nx) * 4;
                            const nr = data[ni];
                            const ng = data[ni + 1];
                            const nb = data[ni + 2];
                            
                            if (nr > 240 && ng > 240 && nb > 240) {
                                isEdge = true;
                            }
                        }
                    }
                    
                    if (isEdge) {
                        // Store the edge point
                        outlinePoints.push({x, y});
                        
                        // We can highlight the edge for debugging by making it a distinct color
                        data[i] = 255;   // Red
                        data[i + 1] = 0; // Green
                        data[i + 2] = 0; // Blue
                    }
                }
            }
        }
        
        // Put the processed data back on the canvas
        ctx.putImageData(imageData, 0, 0);
        
        // Simplify the outline - take every Nth point to reduce complexity
        const simplifiedOutline = this.simplifyOutline(outlinePoints, 5);
        
        // Create a new image from the processed canvas
        const processedImg = new Image();
        processedImg.src = canvas.toDataURL();
        
        // Attach the outline points to the image for collision detection
        processedImg.outlinePoints = simplifiedOutline;
        
        return processedImg;
    }
    
    simplifyOutline(points, step) {
        const simplified = [];
        for (let i = 0; i < points.length; i += step) {
            simplified.push(points[i]);
        }
        return simplified;
    }
}