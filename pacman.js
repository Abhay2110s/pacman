let board;
const rowcount = 21;
const colcount = 19;
const titlesize = 26;
const boardwidth = colcount * titlesize;
const boardheight = rowcount * titlesize;
let context;

//images

let blueghost;
let orangeghost;
let pinkghost;
let redghost;
let pup;
let pdown;
let pleft;
let pright;
let wall;

window.onload = function(){
    board = document.getElementById("board");
    board.height = boardheight;
    board.width = boardwidth;
    context = board.getContext("2d"); // used for drawing on the board
    loadimages();
    loadmap();

    // console.log(walls.size);
    // console.log(foods.size);
    // console.log(ghosts.size);

    update();
}


//X = wall, O = skip, P = pac man, ' ' = food
//Ghosts: b = blue, o = orange, p = pink, r = red
const tilemap = [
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


function loadimages(){
    wall = new Image();
    wall.src="./wall.png";

    blueghost = new Image();
    blueghost.src = "./blueGhost.png";

    orangeghost = new Image();
    orangeghost.src = "./orangeGhost.png";

    pinkghost = new Image();
    pinkghost.src = "./pinkGhost.png";

    redghost = new Image();
    redghost.src = "./redGhost.png";

    pup = new Image();
    pup.src = "./pacmanUp.png";

    pdown = new Image();
    pdown.src = "./pacmanDown.png";

    pleft = new Image();
    pleft.src = "./pacmanLeft.png";

    pright = new Image();
    pright.src = "./pacmanRight.png";

}


function loadmap(){
    walls.clear();
    foods.clear();
    ghosts.clear();

    for(let r = 0; r < rowcount ; r++)
    {
        for(let c = 0 ; c < colcount ; c++){

            const row = tilemap[r];
            const tilemapchar = row[c];

            const x = c * titlesize;
            const y = r * titlesize;

            if(tilemapchar == 'X'){

                const wallBlock = new Block(wall, x, y, titlesize, titlesize);
                walls.add(wallBlock);
            }

            else if(tilemapchar == 'b'){

                const ghost = new Block(blueghost, x, y, titlesize, titlesize);
                ghosts.add(ghost);
            }

            else if(tilemapchar == 'o'){

                const ghost = new Block(orangeghost, x, y, titlesize, titlesize);
                ghosts.add(ghost);
            }

            else if(tilemapchar == 'p'){

                const ghost = new Block(pinkghost, x, y, titlesize, titlesize);
                ghosts.add(ghost);
            }

            else if(tilemapchar == 'r'){

                const ghost = new Block(redghost, x, y, titlesize, titlesize);
                ghosts.add(ghost);
            }

            else if(tilemapchar == 'P'){

                pacman = new Block(pright, x, y, titlesize, titlesize);
            }

            else if(tilemapchar == ' '){

                const food = new Block(null, x + 11, y + 11, 4, 4);
                foods.add(food);
            }
        }
    }
} 

function update()
{
    draw();
    setTimeout(update,50);
    
}

function draw(){

}

class Block{

    constructor(image, x, y, width, height){

        this.image = image;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.startX = x;
        this.startY = y;
    }
}