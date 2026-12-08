const canvas = document.getElementById("simulationCanvas");
const ctx = canvas.getContext("2d");

const ROWS = 200;
const COLS = 200;
const CELL_SIZE = 8;

const GRID_WIDTH = COLS * CELL_SIZE;
const GRID_HEIGHT = ROWS * CELL_SIZE;

// Ant starts in the middle of the grid
const START_ROW = Math.floor(ROWS / 2);
const START_COL = Math.floor(COLS / 2);

canvas.width = GRID_WIDTH;
canvas.height = GRID_HEIGHT;

// ---------- Drawing the grid ----------

function drawGridLines() {
    ctx.beginPath();

    // The +0.5 puts each 1px line on a pixel centre, so lines are crisp
    // instead of blurry 2px smears.
    for (let x = 0; x <= GRID_WIDTH; x += CELL_SIZE) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, GRID_HEIGHT);
    }

    for (let y = 0; y <= GRID_HEIGHT; y += CELL_SIZE) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(GRID_WIDTH, y + 0.5);
    }

    ctx.strokeStyle = "#241820";
    ctx.lineWidth = 1;
    ctx.stroke();
}

function drawGrid() {
    ctx.fillStyle = "#0a0a0c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawGridLines();
}

// ---------- Grid state ----------

let grid = [];

function initializeGrid() {
    grid = [];

    for (let row = 0; row < ROWS; row++) {
        grid.push(new Array(COLS).fill(0));
    }
}

function isValidCell(row, col) {
    return row >= 0 && row < ROWS &&
           col >= 0 && col < COLS;
}

function isLit(row, col) {
    if (!isValidCell(row, col)) return false;
    return grid[row][col] === 1;
}

function turnOn(row, col) {
    if (!isValidCell(row, col)) return;
    grid[row][col] = 1;
}

function turnOff(row, col) {
    if (!isValidCell(row, col)) return;
    grid[row][col] = 0;
}

// ---------- Ant ----------

// direction: 0 = up, 1 = right, 2 = down, 3 = left
const ant = {
    row: START_ROW,
    col: START_COL,
    direction: 0
};

function turnRight() {
    ant.direction = (ant.direction + 1) % 4;
}

function turnLeft() {
    ant.direction = (ant.direction + 3) % 4;
}

function moveForward() {
    switch (ant.direction) {
        case 0: ant.row--; break; // Up
        case 1: ant.col++; break; // Right
        case 2: ant.row++; break; // Down
        case 3: ant.col--; break; // Left
    }
}

let stepCount = 0;

// Langton's rules:
//   unlit cell -> turn right, light it, move forward
//   lit cell   -> turn left, unlight it, move forward
// Returns false if the ant has left the grid and can't move.
function simulateStep() {
    const { row, col } = ant;

    if (!isValidCell(row, col)) {
        return false;
    }

    if (isLit(row, col)) {
        turnLeft();
        turnOff(row, col);
    } else {
        turnRight();
        turnOn(row, col);
    }

    moveForward();
    stepCount++;

    return true;
}

// ---------- Rendering ----------

function drawLitCells() {
    ctx.fillStyle = "#ff4fa3";

    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (grid[row][col] === 1) {
                ctx.fillRect(
                    col * CELL_SIZE + 1,
                    row * CELL_SIZE + 1,
                    CELL_SIZE - 1,
                    CELL_SIZE - 1
                );
            }
        }
    }
}

function drawAnt() {
    // Don't draw the ant once it has walked off the edge
    if (!isValidCell(ant.row, ant.col)) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(
        ant.col * CELL_SIZE + 1,
        ant.row * CELL_SIZE + 1,
        CELL_SIZE - 1,
        CELL_SIZE - 1
    );
}

function render() {
    drawGrid();
    drawLitCells();
    drawAnt();
}

// ---------- Controls ----------

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stepBtn = document.getElementById("stepBtn");
const resetBtn = document.getElementById("resetBtn");

const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");

let running = false;
let stepsPerSecond = Number(speedSlider.value);

let lastTime = null;
let accumulator = 0;

function antIsOnGrid() {
    return isValidCell(ant.row, ant.col);
}

// Keep the buttons in sync with what's actually possible
function updateButtons() {
    const canMove = antIsOnGrid();
    startBtn.disabled = running || !canMove;
    pauseBtn.disabled = !running;
    stepBtn.disabled = !canMove;
}

function startSimulation() {
    if (running || !antIsOnGrid()) return;

    running = true;
    lastTime = null;     // first frame sets the baseline
    accumulator = 0;     // don't carry leftover time from a previous run
    updateButtons();
    requestAnimationFrame(animate);
}

function pauseSimulation() {
    running = false;
    updateButtons();
}

function animate(timestamp) {
    if (!running) return;

    if (lastTime === null) {
        lastTime = timestamp;
    }

    // Cap delta so a backgrounded tab doesn't cause a huge burst of steps
    const deltaTime = Math.min(timestamp - lastTime, 100);
    lastTime = timestamp;
    accumulator += deltaTime;

    const interval = 1000 / stepsPerSecond;
    let updated = false;

    while (accumulator >= interval) {
        if (!simulateStep()) {
            pauseSimulation();
            break;
        }
        accumulator -= interval;
        updated = true;
    }

    if (updated) {
        render();
    }

    // The ant may have just stepped off the grid: stop now rather than
    // waiting for the next frame to discover it.
    if (!antIsOnGrid()) {
        pauseSimulation();
        return;
    }

    if (running) {
        requestAnimationFrame(animate);
    }
}

function stepOnce() {
    pauseSimulation();

    if (simulateStep()) {
        render();
    }

    updateButtons();
}

function resetSimulation() {
    pauseSimulation();

    initializeGrid();

    ant.row = START_ROW;
    ant.col = START_COL;
    ant.direction = 0;

    stepCount = 0;
    accumulator = 0;

    render();
    updateButtons();
}

speedSlider.addEventListener("input", () => {
    stepsPerSecond = Number(speedSlider.value);
    speedValue.textContent = stepsPerSecond;
});

startBtn.addEventListener("click", startSimulation);
pauseBtn.addEventListener("click", pauseSimulation);
stepBtn.addEventListener("click", stepOnce);
resetBtn.addEventListener("click", resetSimulation);

// ---------- Initial setup ----------

initializeGrid();
render();
updateButtons();