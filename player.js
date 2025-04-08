export class Player {
    constructor(x, y, width, height, image) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.image = image;
        
        this.velX = 0;
        this.velY = 0;
        this.speed = 4;
        this.jumpStrength = -10;
        this.gravity = 0.4;
        this.canJump = false;
        this.friction = 0.85;
        
        this.facingRight = true;
        this.isJumping = false;
        this.jumpTime = 0;
        this.maxJumpTime = 15; // Max frames for variable jump height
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
            this.isJumping = true;
            this.jumpTime = 0;
        }
    }
    
    update(canvas) {
        // Apply gravity
        this.velY += this.gravity;
        
        // Variable jump height - hold button for higher jumps
        if (this.isJumping) {
            this.jumpTime++;
            if (this.jumpTime > this.maxJumpTime) {
                this.isJumping = false;
            }
        }
        
        // Apply friction
        this.velX *= this.friction;
        
        // Cap falling speed
        if (this.velY > 12) {
            this.velY = 12;
        }
        
        // Update position
        this.x += this.velX;
        this.y += this.velY;
        
        // Constrain position within the canvas
        if (this.x < 0) {
            this.x = 0;
            this.velX = 0; // Stop momentum when hitting wall
        } else if (this.x + this.width > canvas.width) {
            this.x = canvas.width - this.width;
            this.velX = 0; // Stop momentum when hitting wall
        }
    }
    
    isColliding(object) {
        return this.x < object.x + object.width &&
               this.x + this.width > object.x &&
               this.y < object.y + object.height &&
               this.y + this.height > object.y;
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