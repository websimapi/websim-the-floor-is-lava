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
        
        // Loop through pixels and make white/near-white pixels transparent
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Check if the pixel is white or near white
            if (r > 240 && g > 240 && b > 240) {
                data[i + 3] = 0; // Set alpha to 0 (transparent)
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
        
        // Generate pixel map for collision detection
        const pixelMap = this.generatePixelMap(canvas, imageData);
        
        // Create a new image from the processed canvas
        const processedImg = new Image();
        processedImg.src = canvas.toDataURL();
        processedImg.pixelMap = pixelMap;
        
        return processedImg;
    }
    
    generatePixelMap(canvas, imageData) {
        const data = imageData.data;
        const width = canvas.width;
        const height = canvas.height;
        const pixelMap = [];
        
        // Create a 2D array representing which pixels are visible
        for (let y = 0; y < height; y++) {
            pixelMap[y] = [];
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;
                // If alpha > 0, pixel is visible
                pixelMap[y][x] = data[index + 3] > 0;
            }
        }
        
        return pixelMap;
    }
}