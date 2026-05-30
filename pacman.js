//board
let board;

const rowCount = 21;
const columnCount = 19;

const tileSize = 26;

const boardWidth = columnCount * tileSize;
const boardHeight = rowCount * tileSize;

let context;

//images
let blueGhostImage;
let orangeGhostImage;
let pinkGhostImage;
let redGhostImage;

let pacmanUpImage;
let pacmanDownImage;
let pacmanLeftImage;
let pacmanRightImage;

let wallImage;

//X = wall, O = skip, P = pac man, ' ' = food
//Ghosts: b = blue, o = orange, p = pink, r = red

const tileMap = [
    "XXXXXXXXXXXXXXXXXXX",
    "X        X        X",
    "X XX XXX X XXX XX X",
    "X                 X",
    "X XX X XXXXX X XX X",
    "X    X       X    X",
    "XXXX XXXX XXXX XXXX",
    "OOOX X       X XOOO",
    "XXXX X XXrXX X XXXX",
    "O       bpo       O",
    "XXXX X XXXXX X XXXX",
    "OOOX X       X XOOO",
    "XXXX X XXXXX X XXXX",
    "X        X        X",
    "X XX XXX X XXX XX X",
    "X  X     P     X  X",
    "XX X X XXXXX X X XX",
    "X    X   X   X    X",
    "X XXXXXX X XXXXXX X",
    "X                 X",
    "XXXXXXXXXXXXXXXXXXX"
];

const walls = new Set();
const foods = new Set();
const ghosts = new Set();

let pacman;

const directions = ['U', 'D', 'L', 'R'];

let score = 0;
let lives = 3;

let gameOver = false;
let gameStarted = false;
let paused = false;
let gameWon = false;

window.onload = function () {

    board = document.getElementById("board");

    board.height = boardHeight;
    board.width = boardWidth;

    context = board.getContext("2d");

    loadImages();
    loadMap();

    spawnGhosts();

    requestAnimationFrame(update);

    document.addEventListener("keydown", movePacman);
};

function loadImages() {

    wallImage = new Image();
    wallImage.src = "./wall.png";

    blueGhostImage = new Image();
    blueGhostImage.src = "./blueGhost.png";

    orangeGhostImage = new Image();
    orangeGhostImage.src = "./orangeGhost.png";

    pinkGhostImage = new Image();
    pinkGhostImage.src = "./pinkGhost.png";

    redGhostImage = new Image();
    redGhostImage.src = "./redGhost.png";

    pacmanUpImage = new Image();
    pacmanUpImage.src = "./pacmanUp.png";

    pacmanDownImage = new Image();
    pacmanDownImage.src = "./pacmanDown.png";

    pacmanLeftImage = new Image();
    pacmanLeftImage.src = "./pacmanLeft.png";

    pacmanRightImage = new Image();
    pacmanRightImage.src = "./pacmanRight.png";
}

function loadMap() {

    walls.clear();
    foods.clear();
    ghosts.clear();

    for (let r = 0; r < rowCount; r++) {

        for (let c = 0; c < columnCount; c++) {

            const row = tileMap[r];
            const tileMapChar = row[c];

            const x = c * tileSize;
            const y = r * tileSize;

            if (tileMapChar == 'X') {
                walls.add(new Block(wallImage, x, y, tileSize, tileSize));
            }
            else if (tileMapChar == 'b') {
                ghosts.add(new Block(blueGhostImage, x, y, tileSize, tileSize));
            }
            else if (tileMapChar == 'o') {
                ghosts.add(new Block(orangeGhostImage, x, y, tileSize, tileSize));
            }
            else if (tileMapChar == 'p') {
                ghosts.add(new Block(pinkGhostImage, x, y, tileSize, tileSize));
            }
            else if (tileMapChar == 'r') {
                ghosts.add(new Block(redGhostImage, x, y, tileSize, tileSize));
            }
            else if (tileMapChar == 'P') {
                pacman = new Block(pacmanRightImage, x, y, tileSize, tileSize);
            }
            else if (tileMapChar == ' ') {
                foods.add(new Block(null, x + 11, y + 11, 4, 4));
            }
        }
    }
}

// Spawn ghosts with forced vertical start direction so they leave the middle row immediately
function spawnGhosts() {

    for (let ghost of ghosts.values()) {

        let newDirection = directions[Math.floor(Math.random() * 4)];

        if (newDirection == 'L' || newDirection == 'R') {

            const first  = Math.random() < 0.5 ? 'U' : 'D';
            const second = first == 'U' ? 'D' : 'U';

            ghost.updateDirection(first);

            if (ghost.direction != first) {
                ghost.updateDirection(second);
            }

            if (ghost.direction != first && ghost.direction != second) {
                ghost.updateDirection(newDirection);
            }

        } else {
            ghost.updateDirection(newDirection);
        }
    }
}

function update() {

    if (!gameStarted) {
        drawStartScreen();
        requestAnimationFrame(update);
        return;
    }

    if (!paused && !gameOver && !gameWon) {
        move();
    }

    draw();

    requestAnimationFrame(update);
}

function draw() {

    context.clearRect(0, 0, boardWidth, boardHeight);

    //background
    context.fillStyle = "black";
    context.fillRect(0, 0, boardWidth, boardHeight);

    //walls
    for (let wall of walls.values()) {
        context.drawImage(wall.image, wall.x, wall.y, wall.width, wall.height);
    }

    //foods
    context.fillStyle = "#ffd700";
    for (let food of foods.values()) {
        context.fillRect(food.x, food.y, food.width, food.height);
    }

    //ghosts
    for (let ghost of ghosts.values()) {
        context.drawImage(ghost.image, ghost.x, ghost.y, ghost.width, ghost.height);
    }

    //pacman
    context.drawImage(pacman.image, pacman.x, pacman.y, pacman.width, pacman.height);

    //score
    context.fillStyle = "yellow";
    context.font = "20px Arial";
    context.fillText("Lives: " + lives, 20, 25);
    context.fillText("Score: " + score, 150, 25);

    //pause screen
    if (paused && !gameOver) {

        context.fillStyle = "rgba(0,0,0,0.7)";
        context.fillRect(0, 0, boardWidth, boardHeight);

        context.fillStyle = "white";
        context.font = "45px Arial";
        context.fillText("PAUSED", boardWidth / 2 - 100, boardHeight / 2);
    }

    //game over screen
    if (gameOver) {

        context.fillStyle = "rgba(255,0,0,0.85)";
        context.fillRect(0, 0, boardWidth, boardHeight);

        context.fillStyle = "white";
        context.font = "50px Arial";
        context.fillText("GAME OVER", boardWidth / 2 - 130, boardHeight / 2);

        context.font = "25px Arial";
        context.fillText("Final Score : " + score, boardWidth / 2 - 90, boardHeight / 2 + 50);
    }

    //win screen
    if (gameWon) {

        context.fillStyle = "rgba(0,180,0,0.9)";
        context.fillRect(0, 0, boardWidth, boardHeight);

        context.fillStyle = "white";
        context.font = "50px Arial";
        context.fillText("YOU WIN!", boardWidth / 2 - 100, boardHeight / 2);

        context.font = "25px Arial";
        context.fillText("Final Score : " + score, boardWidth / 2 - 90, boardHeight / 2 + 50);

        context.font = "18px Arial";
        context.fillText("Press Start to Play Again", boardWidth / 2 - 105, boardHeight / 2 + 90);
    }
}

function move() {

    // Queued turning system for pacman
    if (pacman.nextDirection) {

        const oldDirection = pacman.direction;
        const oldVX = pacman.velocityX;
        const oldVY = pacman.velocityY;

        pacman.direction = pacman.nextDirection;
        pacman.updateVelocity();

        pacman.x += pacman.velocityX;
        pacman.y += pacman.velocityY;

        let blocked = false;

        for (let wall of walls.values()) {
            if (collision(pacman, wall)) {
                blocked = true;
                break;
            }
        }

        pacman.x -= pacman.velocityX;
        pacman.y -= pacman.velocityY;

        if (blocked) {
            pacman.direction = oldDirection;
            pacman.velocityX = oldVX;
            pacman.velocityY = oldVY;
        }
    }

    //update pacman image
    if (pacman.direction == 'U')      pacman.image = pacmanUpImage;
    else if (pacman.direction == 'D') pacman.image = pacmanDownImage;
    else if (pacman.direction == 'L') pacman.image = pacmanLeftImage;
    else if (pacman.direction == 'R') pacman.image = pacmanRightImage;

    //move pacman
    pacman.x += pacman.velocityX;
    pacman.y += pacman.velocityY;

    //pacman wall collision
    for (let wall of walls.values()) {
        if (collision(pacman, wall)) {
            pacman.x -= pacman.velocityX;
            pacman.y -= pacman.velocityY;
            break;
        }
    }

    //pacman board boundary
    if (pacman.x < 0) pacman.x = 0;
    if (pacman.x + pacman.width > boardWidth) pacman.x = boardWidth - pacman.width;
    if (pacman.y < 0) pacman.y = 0;
    if (pacman.y + pacman.height > boardHeight) pacman.y = boardHeight - pacman.height;

    //ghost movement
    for (let ghost of ghosts.values()) {

        //pacman collision check
        if (collision(ghost, pacman)) {
            lives--;
            if (lives <= 0) {
                gameOver = true;
                return;
            }
            resetPositions();
            break;
        }

        // Helper: test if ghost would be blocked in a given direction WITHOUT moving it
        function canMove(dir) {
            const speed = 2;
            const vx = (dir === 'L') ? -speed : (dir === 'R') ? speed : 0;
            const vy = (dir === 'U') ? -speed : (dir === 'D') ? speed : 0;
            const nx = ghost.x + vx;
            const ny = ghost.y + vy;
            if (nx <= 0 || nx + ghost.width >= boardWidth) return false;
            for (let wall of walls.values()) {
                if (nx < wall.x + wall.width && nx + ghost.width > wall.x &&
                    ny < wall.y + wall.height && ny + ghost.height > wall.y) {
                    return false;
                }
            }
            return true;
        }

        // Move ghost one step
        ghost.x += ghost.velocityX;
        ghost.y += ghost.velocityY;

        // Check wall collision
        let hitWall = false;
        for (let wall of walls.values()) {
            if (collision(ghost, wall) || ghost.x <= 0 || ghost.x + ghost.width >= boardWidth) {
                ghost.x -= ghost.velocityX;
                ghost.y -= ghost.velocityY;
                hitWall = true;
                break;
            }
        }

        if (hitWall) {

            // Shuffle directions, pick first unblocked one
            const shuffled = [...directions].sort(() => Math.random() - 0.5);
            for (const dir of shuffled) {
                if (canMove(dir)) {
                    ghost.updateDirection(dir);
                    // updateDirection moves ghost one step internally — undo that
                    ghost.x -= ghost.velocityX;
                    ghost.y -= ghost.velocityY;
                    break;
                }
            }

        } else {

            // At an intersection: find all open non-reverse directions
            const opposite = { 'U': 'D', 'D': 'U', 'L': 'R', 'R': 'L' };
            const openDirs = directions.filter(d => d !== opposite[ghost.direction] && canMove(d));

            // Turn 30% of the time at intersections, preferring perpendicular dirs for board coverage
            if (openDirs.length >= 2 && Math.random() < 0.3) {

                const perpendicular = openDirs.filter(d => d !== ghost.direction);
                const chosen = perpendicular.length > 0
                    ? perpendicular[Math.floor(Math.random() * perpendicular.length)]
                    : openDirs[Math.floor(Math.random() * openDirs.length)];

                ghost.updateDirection(chosen);
                // updateDirection moves ghost one step internally — undo that
                ghost.x -= ghost.velocityX;
                ghost.y -= ghost.velocityY;
            }
        }
    }

    //food collision
    let foodEaten = null;

    for (let food of foods.values()) {
        if (collision(pacman, food)) {
            foodEaten = food;
            score += 10;
            break;
        }
    }

    if (foodEaten) {
        foods.delete(foodEaten);
    }

    //win condition
    if (foods.size == 0) {
        gameWon = true;
    }
}

function movePacman(e) {

    if (e.code == "ArrowUp"    || e.code == "KeyW") setDirection('U');
    else if (e.code == "ArrowDown"  || e.code == "KeyS") setDirection('D');
    else if (e.code == "ArrowLeft"  || e.code == "KeyA") setDirection('L');
    else if (e.code == "ArrowRight" || e.code == "KeyD") setDirection('R');
}

function setDirection(dir) {

    pacman.nextDirection = dir;

    if (dir == 'U')      pacman.image = pacmanUpImage;
    else if (dir == 'D') pacman.image = pacmanDownImage;
    else if (dir == 'L') pacman.image = pacmanLeftImage;
    else if (dir == 'R') pacman.image = pacmanRightImage;
}

function startGame() {

    if (gameOver) {
        loadMap();
        resetPositions();
        score = 0;
        lives = 3;
        gameOver = false;
    }

    if (gameWon) {
        loadMap();
        resetPositions();
        score = 0;
        lives = 3;
        gameWon = false;
    }

    gameStarted = true;
    paused = false;
}

function pauseGame() {
    paused = !paused;
}

function drawStartScreen() {

    context.fillStyle = "black";
    context.fillRect(0, 0, boardWidth, boardHeight);

    // Title
    context.fillStyle = "#00ffff";
    context.font = "bold 45px Arial";
    context.textAlign = "center";
    context.fillText("PACMAN", boardWidth / 2, boardHeight / 2 - 60);

    // Press Start
    context.font = "22px Arial";
    context.fillStyle = "white";
    context.fillText("Press Start to Play", boardWidth / 2, boardHeight / 2 - 15);

    // Divider line
    context.strokeStyle = "#00ffff";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(boardWidth / 2 - 110, boardHeight / 2 + 5);
    context.lineTo(boardWidth / 2 + 110, boardHeight / 2 + 5);
    context.stroke();

    // Instructions heading
    context.fillStyle = "#00ffff";
    context.font = "bold 16px Arial";
    context.fillText("HOW TO PLAY", boardWidth / 2, boardHeight / 2 + 30);

    // Mobile instruction
    context.fillStyle = "#aaaaaa";
    context.font = "14px Arial";
    context.fillText("📱 Mobile: Use on-screen arrow buttons", boardWidth / 2, boardHeight / 2 + 58);

    // PC instruction
    context.fillText("💻 PC: W  A  S  D  or  Arrow Keys", boardWidth / 2, boardHeight / 2 + 82);

    context.textAlign = "left"; // reset to default
}

function collision(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function resetPositions() {

    pacman.reset();
    pacman.velocityX = 0;
    pacman.velocityY = 0;

    for (let ghost of ghosts.values()) {
        ghost.reset();
    }

    spawnGhosts();
}

class Block {

    constructor(image, x, y, width, height) {

        this.image = image;

        this.x = x;
        this.y = y;

        this.width = width;
        this.height = height;

        this.startX = x;
        this.startY = y;

        this.direction = 'R';
        this.nextDirection = 'R';

        this.velocityX = 0;
        this.velocityY = 0;
    }

    updateDirection(direction) {

        const prevDirection = this.direction;
        this.direction = direction;
        this.updateVelocity();

        this.x += this.velocityX;
        this.y += this.velocityY;

        for (let wall of walls.values()) {
            if (collision(this, wall)) {
                this.x -= this.velocityX;
                this.y -= this.velocityY;
                this.direction = prevDirection;
                this.updateVelocity();
                return;
            }
        }
    }

    updateVelocity() {

        const speed = 2;

        if (this.direction == 'U') {
            this.velocityX = 0;
            this.velocityY = -speed;
        }
        else if (this.direction == 'D') {
            this.velocityX = 0;
            this.velocityY = speed;
        }
        else if (this.direction == 'L') {
            this.velocityX = -speed;
            this.velocityY = 0;
        }
        else if (this.direction == 'R') {
            this.velocityX = speed;
            this.velocityY = 0;
        }
    }

    reset() {
        this.x = this.startX;
        this.y = this.startY;
    }
}