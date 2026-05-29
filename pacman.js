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

window.onload = function () {

    board = document.getElementById("board");

    board.height = boardHeight;
    board.width = boardWidth;

    context = board.getContext("2d");

    loadImages();
    loadMap();

    for (let ghost of ghosts.values()) {

        const newDirection =
            directions[Math.floor(Math.random() * 4)];

        ghost.updateDirection(newDirection);
    }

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

                const wall =
                    new Block(wallImage, x, y, tileSize, tileSize);

                walls.add(wall);
            }

            else if (tileMapChar == 'b') {

                const ghost =
                    new Block(blueGhostImage, x, y, tileSize, tileSize);

                ghosts.add(ghost);
            }

            else if (tileMapChar == 'o') {

                const ghost =
                    new Block(orangeGhostImage, x, y, tileSize, tileSize);

                ghosts.add(ghost);
            }

            else if (tileMapChar == 'p') {

                const ghost =
                    new Block(pinkGhostImage, x, y, tileSize, tileSize);

                ghosts.add(ghost);
            }

            else if (tileMapChar == 'r') {

                const ghost =
                    new Block(redGhostImage, x, y, tileSize, tileSize);

                ghosts.add(ghost);
            }

            else if (tileMapChar == 'P') {

                pacman =
                    new Block(pacmanRightImage, x, y, tileSize, tileSize);
            }

            else if (tileMapChar == ' ') {

                const food =
                    new Block(null, x + 11, y + 11, 4, 4);

                foods.add(food);
            }
        }
    }
}

function update() {

    if (!gameStarted) {

        drawStartScreen();
        requestAnimationFrame(update);
        return;
    }

    if (!paused && !gameOver) {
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

        context.drawImage(
            wall.image,
            wall.x,
            wall.y,
            wall.width,
            wall.height
        );
    }

    //foods
    context.fillStyle = "#ffd700";

    for (let food of foods.values()) {

        context.fillRect(
            food.x,
            food.y,
            food.width,
            food.height
        );
    }

    //ghosts
    for (let ghost of ghosts.values()) {

        context.drawImage(
            ghost.image,
            ghost.x,
            ghost.y,
            ghost.width,
            ghost.height
        );
    }

    //pacman
    context.drawImage(
        pacman.image,
        pacman.x,
        pacman.y,
        pacman.width,
        pacman.height
    );

    //score
    context.fillStyle = "#00ffff";
    context.font = "18px Arial";

    context.fillText(
        "Lives : " + lives + "   Score : " + score,
        20,
        20
    );

    //pause screen
    if (paused && !gameOver) {

        context.fillStyle = "rgba(0,0,0,0.7)";
        context.fillRect(0, 0, boardWidth, boardHeight);

        context.fillStyle = "white";
        context.font = "45px Arial";

        context.fillText(
            "PAUSED",
            boardWidth / 2 - 100,
            boardHeight / 2
        );
    }

    //game over screen
    if (gameOver) {

        context.fillStyle = "rgba(255,0,0,0.85)";
        context.fillRect(0, 0, boardWidth, boardHeight);

        context.fillStyle = "white";

        context.font = "50px Arial";

        context.fillText(
            "GAME OVER",
            boardWidth / 2 - 170,
            boardHeight / 2
        );

        context.font = "25px Arial";

        context.fillText(
            "Final Score : " + score,
            boardWidth / 2 - 100,
            boardHeight / 2 + 50
        );
    }
}

function move() {

    //queued turning system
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

    //update image
    if (pacman.direction == 'U') {
        pacman.image = pacmanUpImage;
    }

    else if (pacman.direction == 'D') {
        pacman.image = pacmanDownImage;
    }

    else if (pacman.direction == 'L') {
        pacman.image = pacmanLeftImage;
    }

    else if (pacman.direction == 'R') {
        pacman.image = pacmanRightImage;
    }

    //move pacman
    pacman.x += pacman.velocityX;
    pacman.y += pacman.velocityY;

    //wall collision
    for (let wall of walls.values()) {

        if (collision(pacman, wall)) {

            pacman.x -= pacman.velocityX;
            pacman.y -= pacman.velocityY;

            break;
        }
    }

    //ghost movement
    for (let ghost of ghosts.values()) {

        ghost.x += ghost.velocityX;
        ghost.y += ghost.velocityY;

        let hitWall = false;

        for (let wall of walls.values()) {

            if (
                collision(ghost, wall) ||
                ghost.x <= 0 ||
                ghost.x + ghost.width >= boardWidth
            ) {

                hitWall = true;
                break;
            }
        }

        if (hitWall) {

            ghost.x -= ghost.velocityX;
            ghost.y -= ghost.velocityY;

            const newDirection =
                directions[Math.floor(Math.random() * 4)];

            ghost.updateDirection(newDirection);
        }

        //pacman collision
        if (collision(ghost, pacman)) {

            lives--;

            if (lives <= 0) {

                gameOver = true;
            }

            resetPositions();

            break;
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

    //next level
    if (foods.size == 0) {

        loadMap();
        resetPositions();
    }
}

function movePacman(e) {


    if (e.code == "ArrowUp" || e.code == "KeyW") {

        setDirection('U');
    }

    else if (e.code == "ArrowDown" || e.code == "KeyS") {

        setDirection('D');
    }

    else if (e.code == "ArrowLeft" || e.code == "KeyA") {

        setDirection('L');
    }

    else if (e.code == "ArrowRight" || e.code == "KeyD") {

        setDirection('R');
    }
}

function setDirection(dir) {

    pacman.nextDirection = dir;

    if (dir == 'U') {
        pacman.image = pacmanUpImage;
    }

    else if (dir == 'D') {
        pacman.image = pacmanDownImage;
    }

    else if (dir == 'L') {
        pacman.image = pacmanLeftImage;
    }

    else if (dir == 'R') {
        pacman.image = pacmanRightImage;
    }
}

function startGame() {

    //restart after game over
    if (gameOver) {

        loadMap();

        resetPositions();

        score = 0;
        lives = 3;

        gameOver = false;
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

    context.fillStyle = "#00ffff";

    context.font = "45px Arial";

    context.fillText(
        "PACMAN",
        boardWidth / 2 - 100,
        boardHeight / 2 - 20
    );

    context.font = "22px Arial";

    context.fillText(
        "Press Start Button",
        boardWidth / 2 - 100,
        boardHeight / 2 + 30
    );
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

        const newDirection =
            directions[Math.floor(Math.random() * 4)];

        ghost.updateDirection(newDirection);
    }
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

        this.direction = direction;

        this.updateVelocity();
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