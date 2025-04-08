export class Obstacle {
    constructor(x, y, width, height, velX, velY, image) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.velX = velX;
        this.velY = velY;
        this.image = image;
        
        // Create collision polygon if the image has one
        this.collisionPolygon = this.image && this.image.collisionPolygon ? 
            this.transformPolygon(this.image.collisionPolygon) : null;
    }
    
    transformPolygon(sourcePolygon) {
        if (!sourcePolygon || sourcePolygon.length === 0) return null;
        
        // Scale and position the polygon points based on current size and position
        const xScale = this.width / this.image.width;
        const yScale = this.height / this.image.height;
        
        return sourcePolygon.map(point => {
            return {
                x: this.x + point.x * xScale,
                y: this.y + point.y * yScale
            };
        });
    }
    
    update() {
        this.x += this.velX;
        this.y += this.velY;
        
        // Update collision polygon position
        if (this.collisionPolygon) {
            this.collisionPolygon = this.transformPolygon(this.image.collisionPolygon);
        }
    }
    
    draw(ctx) {
        if (this.image) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            
            // Debug: Draw collision polygon
            /*if (this.collisionPolygon && this.collisionPolygon.length > 0) {
                ctx.beginPath();
                ctx.moveTo(this.collisionPolygon[0].x, this.collisionPolygon[0].y);
                for (let i = 1; i < this.collisionPolygon.length; i++) {
                    ctx.lineTo(this.collisionPolygon[i].x, this.collisionPolygon[i].y);
                }
                ctx.closePath();
                ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
                ctx.stroke();
            }*/
        } else {
            // Fallback if image is not loaded
            ctx.fillStyle = 'red';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}