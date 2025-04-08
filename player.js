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
        // First do a quick bounding box check (optimization)
        if (!(this.x < object.x + object.width &&
               this.x + this.width > object.x &&
               this.y < object.y + object.height &&
               this.y + this.height > object.y)) {
            return false;
        }
        
        // If we have pixel maps available, do precise collision detection
        if (this.image?.pixelMap && object.image?.pixelMap) {
            return this.pixelPerfectCollision(object);
        }
        
        // Fallback to bounding box collision
        return true;
    }
    
    pixelPerfectCollision(object) {
        // Calculate the overlap region
        const overlapX = Math.max(this.x, object.x);
        const overlapY = Math.max(this.y, object.y);
        const overlapWidth = Math.min(this.x + this.width, object.x + object.width) - overlapX;
        const overlapHeight = Math.min(this.y + this.height, object.y + object.height) - overlapY;
        
        // Check each pixel in the overlap region
        for (let y = 0; y < overlapHeight; y++) {
            for (let x = 0; x < overlapWidth; x++) {
                // Get relative position in each object's coordinate system
                const thisX = Math.floor(overlapX + x - this.x);
                const thisY = Math.floor(overlapY + y - this.y);
                const objX = Math.floor(overlapX + x - object.x);
                const objY = Math.floor(overlapY + y - object.y);
                
                // Check if both objects have opaque pixels at this point
                // Adjust for image scaling by using proportion of actual size to image size
                const thisScaleX = this.image.width / this.width;
                const thisScaleY = this.image.height / this.height;
                const objScaleX = object.image.width / object.width;
                const objScaleY = object.image.height / object.height;
                
                const thisPixelX = Math.min(Math.floor(thisX * thisScaleX), this.image.width - 1);
                const thisPixelY = Math.min(Math.floor(thisY * thisScaleY), this.image.height - 1);
                const objPixelX = Math.min(Math.floor(objX * objScaleX), object.image.width - 1);
                const objPixelY = Math.min(Math.floor(objY * objScaleY), object.image.height - 1);
                
                // Check if both pixels are visible
                if (thisPixelX >= 0 && thisPixelY >= 0 && objPixelX >= 0 && objPixelY >= 0 &&
                    this.image.pixelMap[thisPixelY][thisPixelX] && 
                    object.image.pixelMap[objPixelY][objPixelX]) {
                    return true;
                }
            }
        }
        
        // No pixel overlap found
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
            
            // Debug: draw pixel map hitbox
            if (this.image.pixelMap) {
                const scaleX = this.width / this.image.width;
                const scaleY = this.height / this.image.height;
                
                ctx.fillStyle = 'rgba(0, 0, 255, 0.2)';
                for (let y = 0; y < this.image.height; y++) {
                    for (let x = 0; x < this.image.width; x++) {
                        if (this.image.pixelMap[y][x]) {
                            ctx.fillRect(
                                this.x + (x * scaleX),
                                this.y + (y * scaleY),
                                scaleX,
                                scaleY
                            );
                        }
                    }
                }
            }
        } else {
            // Fallback if image is not loaded
            ctx.fillStyle = 'blue';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}