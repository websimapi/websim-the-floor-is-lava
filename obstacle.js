export class Obstacle {
    constructor(x, y, width, height, velX, velY, image) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.velX = velX;
        this.velY = velY;
        this.image = image;
        
        // Create collision polygon from outline points if available
        this.collisionPolygon = [];
        if (image && image.outlinePoints) {
            this.updateCollisionPolygon();
        }
    }
    
    updateCollisionPolygon() {
        this.collisionPolygon = [];
        if (this.image && this.image.outlinePoints) {
            // Scale and position the outline points based on actual size and position
            const scaleX = this.width / this.image.width;
            const scaleY = this.height / this.image.height;
            
            for (const point of this.image.outlinePoints) {
                this.collisionPolygon.push({
                    x: this.x + point.x * scaleX,
                    y: this.y + point.y * scaleY
                });
            }
        }
    }
    
    update() {
        this.x += this.velX;
        this.y += this.velY;
        
        // Update collision polygon position
        if (this.collisionPolygon.length > 0) {
            this.updateCollisionPolygon();
        }
    }
    
    draw(ctx) {
        if (this.image) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            
            // Draw the outline - removed for cleaner visuals
            // if (this.collisionPolygon.length > 0) {
            //     ctx.beginPath();
            //     ctx.moveTo(this.collisionPolygon[0].x, this.collisionPolygon[0].y);
            //     
            //     for (let i = 1; i < this.collisionPolygon.length; i++) {
            //         ctx.lineTo(this.collisionPolygon[i].x, this.collisionPolygon[i].y);
            //     }
            //     
            //     ctx.closePath();
            //     ctx.strokeStyle = 'red';
            //     ctx.lineWidth = 2;
            //     ctx.stroke();
            // }
        } else {
            // Fallback if image is not loaded
            ctx.fillStyle = 'red';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
    
    // Check if a point is inside the collision polygon
    isPointInside(px, py) {
        if (this.collisionPolygon.length === 0) {
            // Fallback to rectangle collision if no polygon
            return px >= this.x && px <= this.x + this.width &&
                   py >= this.y && py <= this.y + this.height;
        }
        
        let inside = false;
        for (let i = 0, j = this.collisionPolygon.length - 1; i < this.collisionPolygon.length; j = i++) {
            const xi = this.collisionPolygon[i].x, yi = this.collisionPolygon[i].y;
            const xj = this.collisionPolygon[j].x, yj = this.collisionPolygon[j].y;
            
            const intersect = ((yi > py) !== (yj > py)) &&
                (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        
        return inside;
    }
}