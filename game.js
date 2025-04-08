import { AssetGenerator } from './assetGenerator.js';
import { Player } from './player.js';
import { Platform } from './platform.js';
import { Obstacle } from './obstacle.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();

        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.gameOver = false;
        this.gameStarted = false;
        
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.livesElement = document.getElementById('lives');
        this.finalScoreElement = document.getElementById('final-score');
        
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        
        this.platforms = [];
        this.obstacles = [];
        this.lavaLevel = this.canvas.height - 20;
        
        // Game speed and difficulty settings
        this.scrollSpeed = 1;
        this.platformSpawnRate = 100;
        this.obstacleSpawnRate = 150;
        this.frameCount = 0;
        
        // Disable start button until assets are loaded
        document.getElementById('start-button').disabled = true;
        
        // Initialize assets and player
        this.initializeGame();
        
        // Event listeners
        window.addEventListener('resize', () => this.resizeCanvas());
        document.getElementById('start-button').addEventListener('click', () => this.startGame());
        document.getElementById('restart-button').addEventListener('click', () => this.restartGame());
        
        // Controls
        this.keys = {};
        this.prevJumpKeyPressed = false;
        window.addEventListener('keydown', (e) => this.keys[e.code] = true);
        window.addEventListener('keyup', (e) => this.keys[e.code] = false);
    }
    
    async initializeGame() {
        // Generate assets
        this.assetGenerator = new AssetGenerator();
        await this.assetGenerator.initialize();
        
        // Create player with image
        this.player = new Player(
            100, 
            this.canvas.height - 150, 
            50, 
            80, 
            this.assetGenerator.playerImage
        );
        
        // Create initial platforms
        this.createInitialPlatforms();
        
        // Enable start button only after assets are loaded
        document.getElementById('start-button').disabled = false;
    }
    
    resizeCanvas() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight - 45;
    }
    
    createInitialPlatforms() {
        // Create ground platform
        const groundImage = this.assetGenerator.platformImages?.ground;
        const ground = new Platform(
            0, 
            this.canvas.height - 40, 
            this.canvas.width, 
            40, 
            groundImage
        );
        this.platforms.push(ground);
        
        // Add a platform directly under the player spawn position
        const spawnPlatform = new Platform(
            50, 
            this.canvas.height - 150 + 80, // Player spawn y + player height
            150, 
            40, 
            this.assetGenerator.platformImages?.couch
        );
        this.platforms.push(spawnPlatform);
        
        // Add some initial platforms
        for (let i = 0; i < 5; i++) {
            this.addRandomPlatform();
        }
    }
    
    addRandomPlatform() {
        const platformTypes = ['couch', 'table', 'chair', 'bookshelf'];
        const type = platformTypes[Math.floor(Math.random() * platformTypes.length)];
        const image = this.assetGenerator.platformImages?.[type];
        
        let width = 100 + Math.random() * 150;
        let height = 30 + Math.random() * 40;
        
        if (type === 'couch') {
            width = 200;
            height = 50;
        } else if (type === 'table') {
            width = 150;
            height = 40;
        } else if (type === 'chair') {
            width = 80;
            height = 60;
        } else if (type === 'bookshelf') {
            width = 100;
            height = 150;
        }
        
        const x = this.canvas.width + Math.random() * 200;
        const y = 100 + Math.random() * (this.lavaLevel - 250);
        
        const platform = new Platform(x, y, width, height, image);
        this.platforms.push(platform);
    }
    
    addRandomObstacle() {
        const obstacleTypes = ['fireball', 'lavadrip'];
        const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
        const image = this.assetGenerator.obstacleImages?.[type];
        
        let width = 40;
        let height = 40;
        let velX = -2 - Math.random() * 3;
        let velY = 0;
        
        if (type === 'fireball') {
            width = 50;
            height = 50;
            velY = Math.random() * 2 - 1;
        } else if (type === 'lavadrip') {
            width = 30;
            height = 60;
            velY = 2 + Math.random() * 2;
            velX = -1;
        }
        
        let x = this.canvas.width;
        let y = 50 + Math.random() * (this.lavaLevel - 150);
        
        if (type === 'lavadrip') {
            y = 0;
        }
        
        const obstacle = new Obstacle(x, y, width, height, velX, velY, image);
        this.obstacles.push(obstacle);
    }
    
    startGame() {
        this.gameStarted = true;
        this.startScreen.classList.add('hidden');
        this.gameLoop();
    }
    
    restartGame() {
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.gameOver = false;
        this.scrollSpeed = 1;
        this.platformSpawnRate = 100;
        this.obstacleSpawnRate = 150;
        
        this.updateUI();
        
        this.platforms = [];
        this.obstacles = [];
        this.createInitialPlatforms();
        
        this.player.x = 100;
        this.player.y = this.canvas.height - 150;
        this.player.velY = 0;
        
        this.gameOverScreen.classList.add('hidden');
        this.gameLoop();
    }
    
    updateUI() {
        this.scoreElement.textContent = this.score;
        this.levelElement.textContent = this.level;
        this.livesElement.textContent = this.lives;
        this.finalScoreElement.textContent = this.score;
    }
    
    handleInput() {
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            this.player.moveLeft();
        }
        
        if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            this.player.moveRight();
        }
        
        // Check for jump keys being pressed
        const jumpKeyPressed = this.keys['ArrowUp'] || this.keys['KeyW'] || this.keys['Space'];
        
        // Store previous jump state to detect new key presses
        if (this.prevJumpKeyPressed !== jumpKeyPressed) {
            if (jumpKeyPressed) {
                this.player.jump();
            }
            this.prevJumpKeyPressed = jumpKeyPressed;
        }
        
        // Handle rocket flight with Shift key
        if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) {
            this.player.startFlying();
        } else {
            this.player.stopFlying();
        }
    }
    
    update() {
        this.frameCount++;
        
        // Handle player input
        this.handleInput();
        
        // Update player
        this.player.update(this.canvas);
        
        // Check if player is on platform or falling
        let onPlatform = false;
        
        for (let i = 0; i < this.platforms.length; i++) {
            const platform = this.platforms[i];
            
            // Skip if platform is undefined
            if (!platform) continue;
            
            platform.x -= this.scrollSpeed;
            
            // Update collision polygon position when platform moves
            if (platform.collisionPolygon && platform.collisionPolygon.length > 0) {
                platform.updateCollisionPolygon();
            }
            
            // Check collision with platform from above
            const playerBottom = this.player.y + this.player.height;
            const playerNextBottom = playerBottom + this.player.velY;
            
            if (this.player.velY >= 0 && 
                playerBottom <= platform.y + 10 &&
                playerNextBottom >= platform.y) {
                
                // Check if horizontally within platform bounds
                // For polygon collision, we check multiple points along the bottom of the player
                let onThisPlatform = false;
                
                if (platform.collisionPolygon && platform.collisionPolygon.length > 0) {
                    // Check multiple points along player's bottom
                    const numPoints = 5;  // Number of points to check
                    for (let j = 0; j <= numPoints; j++) {
                        const testX = this.player.x + (this.player.width * j / numPoints);
                        if (platform.isPointInside(testX, playerNextBottom)) {
                            onThisPlatform = true;
                            break;
                        }
                    }
                } else {
                    // Fallback to rectangle collision
                    onThisPlatform = this.player.x + this.player.width > platform.x + 5 &&
                                      this.player.x < platform.x + platform.width - 5;
                }
                
                if (onThisPlatform) {
                    this.player.y = platform.y - this.player.height;
                    this.player.velY = 0;
                    this.player.canJump = true;
                    this.player.doubleJumpAvailable = false;
                    onPlatform = true;
                }
            }
            
            // Remove platforms that are offscreen
            if (platform.x + platform.width < 0) {
                this.platforms.splice(i, 1);
                i--;
                this.score += 10;
            }
        }
        
        // Reset double jump if not on a platform and falling
        if (!onPlatform && !this.player.canJump) {
            this.player.doubleJumpAvailable = this.player.doubleJumpAvailable;
        }
        
        // Update obstacles
        for (let i = 0; i < this.obstacles.length; i++) {
            const obstacle = this.obstacles[i];
            
            // Skip if obstacle is undefined
            if (!obstacle) continue;
            
            obstacle.update();
            
            // Check collision with player
            if (obstacle.collisionPolygon && obstacle.collisionPolygon.length > 0) {
                // Multiple points collision detection
                const playerCorners = [
                    { x: this.player.x, y: this.player.y },
                    { x: this.player.x + this.player.width, y: this.player.y },
                    { x: this.player.x, y: this.player.y + this.player.height },
                    { x: this.player.x + this.player.width, y: this.player.y + this.player.height }
                ];
                
                let collision = false;
                for (const corner of playerCorners) {
                    if (obstacle.isPointInside(corner.x, corner.y)) {
                        collision = true;
                        break;
                    }
                }
                
                if (collision) {
                    this.lives--;
                    this.obstacles.splice(i, 1);
                    i--;
                    
                    if (this.lives <= 0) {
                        this.gameOver = true;
                    }
                }
            } else if (this.player.isColliding(obstacle)) {
                this.lives--;
                this.obstacles.splice(i, 1);
                i--;
                
                if (this.lives <= 0) {
                    this.gameOver = true;
                }
            }
            
            // Remove obstacles that are offscreen
            if (obstacle.x + obstacle.width < 0 || 
                obstacle.y > this.canvas.height) {
                this.obstacles.splice(i, 1);
                i--;
            }
        }
        
        // Check if player fell into lava
        if (this.player.y + this.player.height > this.lavaLevel) {
            this.lives--;
            this.player.y = 100;
            
            if (this.lives <= 0) {
                this.gameOver = true;
            }
        }
        
        // Spawn new platforms
        if (this.frameCount % this.platformSpawnRate === 0) {
            this.addRandomPlatform();
        }
        
        // Spawn new obstacles
        if (this.frameCount % this.obstacleSpawnRate === 0) {
            this.addRandomObstacle();
        }
        
        // Increase level and difficulty
        if (this.score > 0 && this.score % 100 === 0) {
            this.level++;
            this.scrollSpeed += 0.2;
            this.platformSpawnRate = Math.max(50, this.platformSpawnRate - 5);
            this.obstacleSpawnRate = Math.max(80, this.obstacleSpawnRate - 10);
        }
        
        // Update UI
        this.updateUI();
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background
        this.ctx.fillStyle = '#663300'; // Brown wall color
        this.ctx.fillRect(0, 0, this.canvas.width, this.lavaLevel);
        
        // Draw lava
        this.ctx.fillStyle = '#ff4500';
        this.ctx.fillRect(0, this.lavaLevel, this.canvas.width, this.canvas.height - this.lavaLevel);
        
        // Lava bubbles/texture
        this.ctx.fillStyle = '#ff7f50';
        for (let i = 0; i < this.canvas.width; i += 20) {
            const bubbleHeight = 5 + Math.sin(i * 0.1 + this.frameCount * 0.05) * 5;
            this.ctx.fillRect(i, this.lavaLevel - bubbleHeight, 10, bubbleHeight);
        }
        
        // Draw platforms
        for (const platform of this.platforms) {
            platform.draw(this.ctx);
        }
        
        // Draw obstacles
        for (const obstacle of this.obstacles) {
            obstacle.draw(this.ctx);
        }
        
        // Draw player
        this.player.draw(this.ctx);
    }
    
    gameLoop() {
        if (!this.gameStarted) return;
        
        if (this.gameOver) {
            this.gameOverScreen.classList.remove('hidden');
            return;
        }
        
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
});