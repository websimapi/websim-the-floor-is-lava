export class Player {
    constructor(x, y, width, height, image) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.image = image;
        
        this.velX = 0;
        this.velY = 0;
        this.speed = 5;
        this.jumpStrength = -12;
        this.gravity = 0.5;
        this.canJump = false;
        this.doubleJumpAvailable = false;
        this.friction = 0.8;
        
        this.facingRight = true;
    }
    
    moveLeft() {
        this.velX = -this.speed;
        this.facingRight = false;
    }
    
    moveRight() {
        this.velX = this.speed;
        this.facingRight = true;
    }
    
    jump() {
        if (this.canJump) {
            this.velY = this.jumpStrength;
            this.canJump = false;
            this.doubleJumpAvailable = true;
        } else if (this.doubleJumpAvailable) {
            this.velY = this.jumpStrength * 0.8;
            this.doubleJumpAvailable = false;
        }
    }
    
    update(canvas) {
        // Apply gravity
        this.velY += this.gravity;
        
        // Apply friction only when on ground
        if (this.canJump) {
            this.velX *= this.friction;
        } else {
            // Less friction in air for better control
            this.velX *= 0.95;
        }
        
        // Update position
        this.x += this.velX;
        this.y += this.velY;
        
        // Prevent player from falling through the floor
        if (this.y > canvas.height - this.height) {
            this.y = canvas.height - this.height;
            this.velY = 0;
            this.canJump = true;
            this.doubleJumpAvailable = false;
        }
        
        // Constrain position within the canvas
        if (this.x < 0) {
            this.x = 0;
        } else if (this.x + this.width > canvas.width) {
            this.x = canvas.width - this.width;
        }
    }
    
    isColliding(object) {
        // For obstacles, use simple rectangle collision
        if (!object.collisionPolygon) {
            return this.x < object.x + object.width &&
                   this.x + this.width > object.x &&
                   this.y < object.y + object.height &&
                   this.y + this.height > object.y;
        }
        
        // For platforms with collision polygons, check corners of the player against the polygon
        const corners = [
            { x: this.x, y: this.y },                           // Top-left
            { x: this.x + this.width, y: this.y },              // Top-right
            { x: this.x, y: this.y + this.height },             // Bottom-left
            { x: this.x + this.width, y: this.y + this.height } // Bottom-right
        ];
        
        for (const corner of corners) {
            if (object.isPointInside(corner.x, corner.y)) {
                return true;
            }
        }
        
        return false;
    }
    
    draw(ctx) {
        if (this.image) {
            if (this.facingRight) {
                ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            } else {
                // Flip the image horizontally when facing left
                ctx.save();
                ctx.scale(-1, 1);
                ctx.drawImage(this.image, -this.x - this.width, this.y, this.width, this.height);
                ctx.restore();
            }
        } else {
            // Fallback if image is not loaded
            ctx.fillStyle = 'blue';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}