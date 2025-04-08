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
        // Use polygon collision if available
        if (object.collisionPolygon && object.collisionPolygon.length > 0) {
            // Create a simple polygon for the player
            const playerPolygon = [
                { x: this.x, y: this.y },
                { x: this.x + this.width, y: this.y },
                { x: this.x + this.width, y: this.y + this.height },
                { x: this.x, y: this.y + this.height }
            ];
            
            return this.polygonsIntersect(playerPolygon, object.collisionPolygon);
        }
        
        // Fall back to rectangle collision
        return this.x < object.x + object.width &&
               this.x + this.width > object.x &&
               this.y < object.y + object.height &&
               this.y + this.height > object.y;
    }
    
    polygonsIntersect(poly1, poly2) {
        // Check if any line segment from poly1 intersects with any from poly2
        for (let i = 0; i < poly1.length; i++) {
            const i2 = (i + 1) % poly1.length;
            const p1 = poly1[i];
            const p2 = poly1[i2];
            
            for (let j = 0; j < poly2.length; j++) {
                const j2 = (j + 1) % poly2.length;
                const q1 = poly2[j];
                const q2 = poly2[j2];
                
                if (this.lineSegmentsIntersect(p1, p2, q1, q2)) {
                    return true;
                }
            }
        }
        
        // Check if one polygon is inside the other
        return this.isPointInPolygon(poly1[0], poly2) || this.isPointInPolygon(poly2[0], poly1);
    }
    
    lineSegmentsIntersect(p1, p2, q1, q2) {
        const d1 = this.direction(q1, q2, p1);
        const d2 = this.direction(q1, q2, p2);
        const d3 = this.direction(p1, p2, q1);
        const d4 = this.direction(p1, p2, q2);
        
        // Check if lines intersect
        return (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
                ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) ||
               (d1 === 0 && this.onSegment(q1, q2, p1)) ||
               (d2 === 0 && this.onSegment(q1, q2, p2)) ||
               (d3 === 0 && this.onSegment(p1, p2, q1)) ||
               (d4 === 0 && this.onSegment(p1, p2, q2));
    }
    
    direction(a, b, c) {
        return (c.x - a.x) * (b.y - a.y) - (b.x - a.x) * (c.y - a.y);
    }
    
    onSegment(p, q, r) {
        return r.x <= Math.max(p.x, q.x) && r.x >= Math.min(p.x, q.x) &&
               r.y <= Math.max(p.y, q.y) && r.y >= Math.min(p.y, q.y);
    }
    
    isPointInPolygon(point, polygon) {
        let isInside = false;
        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            if ((polygon[i].y > point.y) !== (polygon[j].y > point.y) &&
                point.x < ((polygon[j].x - polygon[i].x) * (point.y - polygon[i].y) / 
                           (polygon[j].y - polygon[i].y) + polygon[i].x)) {
                isInside = !isInside;
            }
        }
        return isInside;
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