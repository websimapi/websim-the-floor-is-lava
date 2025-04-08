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
        
        // Create initial platforms first
        this.createInitialPlatforms();
        
        // Create player and position on top of the initial platform
        this.player = new Player(
            this.canvas.width / 2 - 25, // Center horizontally 
            this.canvas.height - 40 - 80, // Position on top of the ground platform
            50, 
            80, 
            this.assetGenerator.playerImage
        );
        
        // Enable start button only after assets are loaded
        document.getElementById('start-button').disabled = false;
    }
    
    resizeCanvas() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight - 45;
    }
    
    createInitialPlatforms() {
        // Create ground platform - now with double width
        const groundImage = this.assetGenerator.platformImages?.ground;
        
        // First part of the ground
        const ground1 = new Platform(
            this.canvas.width / 2 - 400, 
            this.canvas.height - 40, 
            400, 
            40, 
            groundImage
        );
        
        // Second part of the ground connecting to the first part
        const ground2 = new Platform(
            this.canvas.width / 2, 
            this.canvas.height - 40, 
            400, 
            40, 
            groundImage
        );
        
        // Add the joined ground platforms
        this.platforms.push(ground1);
        this.platforms.push(ground2);
        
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
        
        // Position player on top of the initial platform
        this.player.x = this.canvas.width / 2 - 25;
        this.player.y = this.canvas.height - 40 - 80;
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
            
            // Check if player's feet are near the platform's top surface
            const playerFeet = this.player.y + this.player.height;
            const platformTop = platform.y;
            
            // Modified platform collision with shape-based detection
            if (this.player.velY >= 0 && 
                playerFeet <= platformTop + 10 &&
                playerFeet + this.player.velY >= platformTop) {
                
                // Check horizontal alignment using pixel-perfect collision
                const tempPlayer = {
                    x: this.player.x,
                    y: platformTop - this.player.height,
                    width: this.player.width,
                    height: this.player.height,
                    image: this.player.image
                };
                
                if (platform.isColliding(tempPlayer)) {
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
            
            // Check collision with player using pixel-perfect collision
            if (obstacle.isColliding(this.player)) {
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
            
            // Draw platform collision box
            this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.7)';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
        }
        
        // Draw obstacles
        for (const obstacle of this.obstacles) {
            obstacle.draw(this.ctx);
            
            // Draw obstacle collision box
            this.ctx.strokeStyle = 'rgba(255, 0, 0, 0.7)';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        }
        
        // Draw player
        this.player.draw(this.ctx);
        
        // Draw player collision box
        this.ctx.strokeStyle = 'rgba(0, 0, 255, 0.7)';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Draw player feet detection line
        this.ctx.strokeStyle = 'rgba(255, 255, 0, 0.9)';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(this.player.x, this.player.y + this.player.height);
        this.ctx.lineTo(this.player.x + this.player.width, this.player.y + this.player.height);
        this.ctx.stroke();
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