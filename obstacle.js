export class Obstacle {
    constructor(x, y, width, height, velX, velY, image) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.velX = velX;
        this.velY = velY;
        this.image = image;
        this.opacity = 1;
        this.hitPlayer = false;
    }
    
    update() {
        this.x += this.velX;
        this.y += this.velY;
        
        // Add slight oscillation for more natural movement
        if (!this.hitPlayer) {
            this.y += Math.sin(this.x * 0.01) * 0.5;
        } else {
            // Fade out when hit
            this.opacity -= 0.1;
        }
    }
    
    draw(ctx) {
        ctx.globalAlpha = this.opacity;
        if (this.image) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        } else {
            // Fallback if image is not loaded
            ctx.fillStyle = 'red';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
        ctx.globalAlpha = 1;
    }
}