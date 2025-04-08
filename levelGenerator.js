import { Platform } from './platform.js';
import { Obstacle } from './obstacle.js';

export class LevelGenerator {
    constructor(game) {
        this.game = game;
        this.difficultyLevel = 1;
        this.obstacleIntroLevel = 3; // Only introduce obstacles after level 3
    }
    
    generateObstacle() {
        // Only generate obstacles after a certain level
        if (this.game.level < this.obstacleIntroLevel) {
            return null;
        }
        
        const obstacleTypes = ['fireball', 'lavadrip'];
        const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
        const image = this.game.assetGenerator.obstacleImages?.[type];
        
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
        
        let x = this.game.canvas.width;
        let y = 50 + Math.random() * (this.game.lavaLevel - 150);
        
        if (type === 'lavadrip') {
            y = 0;
        }
        
        return new Obstacle(x, y, width, height, velX, velY, image);
    }
    
    generatePlatform(isInitialPlatform = false) {
        const platformTypes = ['couch', 'table', 'chair', 'bookshelf'];
        const type = platformTypes[Math.floor(Math.random() * platformTypes.length)];
        const image = this.game.assetGenerator.platformImages?.[type];
        
        let width = 150 + Math.random() * 200;
        let height = 40 + Math.random() * 50;
        
        if (type === 'couch') {
            width = 250;
            height = 60;
        } else if (type === 'table') {
            width = 200;
            height = 50;
        } else if (type === 'chair') {
            width = 120;
            height = 70;
        } else if (type === 'bookshelf') {
            width = 150;
            height = 180;
        }
        
        let x = this.game.canvas.width + Math.random() * 200;
        
        // For initial platforms, place them at safer heights
        let y;
        if (isInitialPlatform) {
            // Place initial platforms at better heights (upper half of screen)
            y = 100 + Math.random() * (this.game.lavaLevel / 2 - 200);
        } else {
            // Regular platforms can be more varied in height
            y = 100 + Math.random() * (this.game.lavaLevel - 300);
        }
        
        return new Platform(x, y, width, height, image);
    }
    
    updateDifficulty(level) {
        this.difficultyLevel = level;
    }
}