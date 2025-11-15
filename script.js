const col = 8;
const row = 16;
const gridBody = document.getElementById('grid-body');
const BRICK_COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'cyan'];

const bricks = [
    // I
    [
        [[1, 1, 1, 1]],
        [[1], [1], [1], [1]]
    ],
    // O
    [[[1, 1], [1, 1]]],
    // T
    [
        [[0, 1, 0], [1, 1, 1]],
        [[1, 0], [1, 1], [1, 0]],
        [[1, 1, 1], [0, 1, 0]],
        [[0, 1], [1, 1], [0, 1]]
    ],
    // L
    [
        [[1, 0, 0], [1, 1, 1]],
        [[1, 1], [1, 0], [1, 0]],
        [[1, 1, 1], [0, 0, 1]],
        [[0, 1], [0, 1], [1, 1]]
    ],
    // J
    [
        [[0, 0, 1], [1, 1, 1]],
        [[1, 0], [1, 0], [1, 1]],
        [[1, 1, 1], [1, 0, 0]],
        [[1, 1], [0, 1], [0, 1]]
    ],
    // S
    [
        [[0, 1, 1], [1, 1, 0]],
        [[1, 0], [1, 1], [0, 1]]
    ],
    // Z
    [
        [[1, 1, 0], [0, 1, 1]],
        [[0, 1], [1, 1], [1, 0]]
    ]
];

// create grid
function createGrid() {
    for (let r = 0; r < row; r++) {
        const tr = document.createElement('tr');
        for (let c = 0; c < col; c++) {
            const td = document.createElement('td');
            tr.appendChild(td);
        }
        gridBody.appendChild(tr);
    }
}
createGrid();

function clearGrid() {
    for (let r = 0; r < row; r++) {
        for (let c = 0; c < col; c++) {
            gridBody.rows[r].cells[c].style.backgroundColor = '';
        }
    }
}

function drawRect(x, y, color) {
    if (y >= 0 && y < row && x >= 0 && x < col) {
        gridBody.rows[y].cells[x].style.backgroundColor = color;
    }
}

function getPos(brick) {
    const pos = [];
    for (let r = 0; r < brick.length; r++) {
        for (let c = 0; c < brick[r].length; c++) {
            if (brick[r][c] === 1) pos.push([r, c]);
        }
    }
    return pos;
}

// game state
let brickIndex = Math.floor(Math.random() * bricks.length);
let rotationIndex = 0;
let currentBrick = bricks[brickIndex][rotationIndex];
let currentColor = BRICK_COLORS[brickIndex];
let x = Math.floor(Math.random() * bricks.length);
let y = 0;
let dropSpeed = 500;
let grid = Array.from({ length: row }, () => Array(col).fill(0));


function checkCollision(x, y, brick) {
    for (let r = 0; r < brick.length; r++) {
        for (let c = 0; c < brick[r].length; c++) {
            if (brick[r][c] === 1) {
                const newX = x + c;
                const newY = y + r;
                if (
                    newX < 0 ||
                    newX >= col ||
                    newY >= row ||
                    (newY >= 0 && grid[newY][newX] !== 0)
                ) {
                    return true;
                }
            }
        }
    }
    return false;
}

function mergeBrickToGrid(x, y, brick, color) {
    for (let r = 0; r < brick.length; r++) {
        for (let c = 0; c < brick[r].length; c++) {
            if (brick[r][c] === 1) {
                grid[y + r][x + c] = color;
            }
        }
    }
}

function checkFullRows() {
    for (let r = row - 1; r >= 0; r--) {
        if (grid[r].every(cell => cell !== 0)) {
            for (let rr = r; rr > 0; rr--) {
                grid[rr] = [...grid[rr - 1]];
            }
            grid[0] = Array(col).fill(0);
            r++;
        }
    }
}

function checkLose() {
    if (grid[0].some(cell => cell !== 0)) {
        alert("Game Over!");
        grid = Array.from({ length: row }, () => Array(col).fill(0));
    }
}

// draw all bricks
function render() {
    clearGrid();
    // vẽ gạch đã cố định
    for (let r = 0; r < row; r++) {
        for (let c = 0; c < col; c++) {
            if (grid[r][c] !== 0) {
                gridBody.rows[r].cells[c].style.backgroundColor = grid[r][c];
            }
        }
    }
    // vẽ gạch đang rơi
    const pos = getPos(currentBrick);
    pos.forEach(([r, c]) => drawRect(x + c, y + r, currentColor));
}

// new bricks
function spawnNewBrick() {
    brickIndex = Math.floor(Math.random() * bricks.length);
    rotationIndex = 0;
    currentBrick = bricks[brickIndex][rotationIndex];
    currentColor = BRICK_COLORS[brickIndex];
    x = 3;
    y = 0;
    if (checkCollision(x, y, currentBrick)) {
        checkLose();
    }
}

//lock brick
function lockBrick() {
    mergeBrickToGrid(x, y, currentBrick, currentColor);
    checkFullRows();
    spawnNewBrick();
}

//add event listener
document.addEventListener("keydown", (event) => {
    let newX = x, newY = y, newRot = rotationIndex;
    switch (event.key) {
        case "ArrowUp":
            newRot = (rotationIndex + 1) % bricks[brickIndex].length;
            break;
        case "ArrowDown":
            newY++;
            break;
        case "ArrowLeft":
            newX--; 
            break;
        case "ArrowRight":
            newX++;
            break;
        case " ":
            while (!checkCollision(newX, newY + 1, currentBrick)) newY++;
            break;
    }

    const nextBrick = bricks[brickIndex][newRot];
    if (!checkCollision(newX, newY, nextBrick)) {
        x = newX;
        y = newY;
        rotationIndex = newRot;
        currentBrick = nextBrick;
    }

    render();
});


setInterval(() => {
    if (!checkCollision(x, y + 1, currentBrick)) {
        y++;
    } else {
        lockBrick();
    }
    render();
}, dropSpeed);

render();
