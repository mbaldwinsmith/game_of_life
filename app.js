import { canvas, context } from "./JavaScript/canvas.js";
import { Cell } from "./JavaScript/cell.js";
import { Matrix } from "./JavaScript/matrix.js";

let width = 64;
let height = 64;
const seedFoodChance = 0.2;
const seedForagerChance = 0.3;
const foodReseedChance = 0.01;
const foodReseedMinFrames = 180;
const foodReseedMaxFrames = 300;
const foragerStagnantThreshold = 30;
const foodReseedEnabled = true;
const foodCooldownAfterStagnation = 60;
const foodMaxAge = 600;
const foodMaxAgeJitter = 120;
let foodReseedCountdown = getRandomFoodReseedFrames();
let generations = 0;
let foodCellsEaten = 0;

const generationsCountEl = document.getElementById("generations-count");
const foodEatenCountEl = document.getElementById("food-eaten-count");

const cellMatrix = new Matrix(width, height);

window.onload = init;

canvas.addEventListener('click', onClickCanvas)
canvas.addEventListener('dblclick', onDoubleClickCanvas)

function onClickCanvas(e) {
    const cell = getCellFromEvent(e);
    if (cell) {
        cell.isAlive = true;
        cell.isFood = false;
        cell.foodCooldownFrames = 0;
        cell.age = 1;
        cell.justDied = false;
    }
}

function onDoubleClickCanvas(e) {
    const cell = getCellFromEvent(e);
    if (cell) {
        cell.isAlive = false;
        cell.isFood = false;
        cell.foodCooldownFrames = 0;
        cell.age = 0;
        cell.justDied = true;
    }
}

function getCellFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * height);
    if (x < 0 || y < 0 || x >= width || y >= height) {
        return null;
    }
    return cellMatrix[y][x];
}

function init() {
    canvas.width = width;
    canvas.height = height;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const cell = new Cell(x, y, width, height);
            cell.isAlive = false;
            cell.isFood = Math.random() < seedFoodChance;
            cell.foodCooldownFrames = 0;
            cell.foragerStagnantFrames = 0;
            cell.foragerOscillationFrames = 0;
            cell.foragerHistoryMask = 0;
            cell.foragerHistoryCount = 0;
            if (Math.random() < seedForagerChance) {
                cell.isAlive = true;
                cell.isFood = false;
            }
            cell.justDied = false;
            cellMatrix[y][x] = cell;
        }
    }

    window.requestAnimationFrame(gameLoop);
}

function gameLoop(){
    draw();

    window.requestAnimationFrame(gameLoop);
}

function draw() {
    const aliveSnapshot = [];
    const foragerSnapshot = [];
    for (let y = 0; y < height; y++) {
        const row = [];
        const foragerRow = [];
        for (let x = 0; x < width; x++) {
            const cell = cellMatrix[y][x];
            row.push(Boolean(cell.isAlive || cell.isFood));
            foragerRow.push(Boolean(cell.isAlive));
        }
        aliveSnapshot.push(row);
        foragerSnapshot.push(foragerRow);
    }

    let foragerCount = 0;
    let foodEatenThisFrame = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const cell = cellMatrix[y][x];
            const wasForagerAlive = cell.isAlive;
            const aliveNeighbours = countNeighbours(x, y, aliveSnapshot);
            const foragerNeighbours = countNeighbours(x, y, foragerSnapshot);
            let nextForagerAlive = cell.isAlive;
            let nextFoodAlive = cell.isFood;
            let convertedByStagnation = false;
            const historyMask = cell.foragerHistoryMask || 0;
            const historyCount = cell.foragerHistoryCount || 0;
            let nextFoodCooldownFrames = cell.foodCooldownFrames || 0;

            if (cell.isAlive) {
                if (foragerNeighbours < 2 || foragerNeighbours > 3) {
                    nextForagerAlive = false;
                }
            } else if (aliveNeighbours === 3 && foragerNeighbours > 0 && !(cell.isFood && nextFoodCooldownFrames > 0)) {
                nextForagerAlive = true;
                nextFoodAlive = false;
                nextFoodCooldownFrames = 0;
                if (cell.isFood) {
                    foodEatenThisFrame++;
                }
            }

            let nextForagerStagnantFrames = cell.foragerStagnantFrames || 0;
            let nextForagerOscillationFrames = cell.foragerOscillationFrames || 0;
            if (nextForagerAlive && wasForagerAlive) {
                nextForagerStagnantFrames++;
            } else {
                nextForagerStagnantFrames = 0;
            }

            const nextHistoryMask = ((historyMask << 1) | (nextForagerAlive ? 1 : 0)) & 0xff;
            const nextHistoryCount = Math.min(historyCount + 1, 8);
            const isOscillating = isRepeatingPattern(nextHistoryMask, nextHistoryCount);
            if (isOscillating) {
                nextForagerOscillationFrames++;
            } else {
                nextForagerOscillationFrames = 0;
            }

            if (nextForagerAlive && (nextForagerStagnantFrames >= foragerStagnantThreshold || nextForagerOscillationFrames >= foragerStagnantThreshold)) {
                nextForagerAlive = false;
                nextFoodAlive = true;
                nextForagerStagnantFrames = 0;
                nextForagerOscillationFrames = 0;
                nextFoodCooldownFrames = foodCooldownAfterStagnation;
                convertedByStagnation = true;
            }

            let justDied = cell.isAlive && !nextForagerAlive;
            if (convertedByStagnation) {
                justDied = false;
            }
            let nextAge = 0;
            if (nextForagerAlive) {
                foragerCount++;
                nextAge = wasForagerAlive ? (cell.age + 1) : 1;
            } else if (nextFoodAlive) {
                nextAge = cell.isFood ? (cell.age + 1) : 1;
            }

            if (!nextForagerAlive && nextFoodAlive) {
                const ageLimit = foodMaxAge + Math.floor((Math.random() * 2 - 1) * foodMaxAgeJitter);
                if (nextAge >= ageLimit) {
                    nextFoodAlive = false;
                    nextAge = 0;
                    nextFoodCooldownFrames = 0;
                }
            }
            cell.isAlive = nextForagerAlive;
            cell.isFood = nextFoodAlive;
            cell.justDied = justDied;
            cell.age = nextAge;
            cell.foragerStagnantFrames = nextForagerStagnantFrames;
            cell.foragerOscillationFrames = nextForagerOscillationFrames;
            cell.foragerHistoryMask = nextHistoryMask;
            cell.foragerHistoryCount = nextHistoryCount;
            if (nextFoodAlive && nextFoodCooldownFrames > 0) {
                nextFoodCooldownFrames--;
            }
            if (!nextFoodAlive) {
                nextFoodCooldownFrames = 0;
            }
            cell.foodCooldownFrames = nextFoodCooldownFrames;

            if (cell.isFood) {
                context.drawPoint(x, y, COLORS.food);
            } else if (cell.isAlive) {
                context.drawPoint(x, y, COLORS.forager);
            } else if (justDied) {
                context.drawPoint(x, y, COLORS.recentlyDead);
            } else {
                context.drawPoint(x, y, COLORS.dead);
            }
        }
    }

    if (foragerCount > 0) {
        generations++;
        foodCellsEaten += foodEatenThisFrame;
        updateHud();
    }

    if (foodReseedEnabled) {
        foodReseedCountdown--;
        if (foodReseedCountdown <= 0) {
            reseedFoodCells();
            foodReseedCountdown = getRandomFoodReseedFrames();
        }
    }
}

function countNeighbours(x, y, snapshot) {
    let count = 0;
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) {
                continue;
            }
            const nx = (x + dx + width) % width;
            const ny = (y + dy + height) % height;
            if (snapshot[ny][nx]) {
                count++;
            }
        }
    }
    return count;
}

const COLORS = {
    dead: "#0b1f3b",
    recentlyDead: "#6ea6d9",
    forager: "#e53935",
    food: "#3bb54a",
};

function getRandomFoodReseedFrames() {
    const range = foodReseedMaxFrames - foodReseedMinFrames + 1;
    return foodReseedMinFrames + Math.floor(Math.random() * range);
}

function reseedFoodCells() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const cell = cellMatrix[y][x];
            if (cell.isAlive || cell.isFood) {
                continue;
            }
            cell.isFood = Math.random() < foodReseedChance;
            cell.foodCooldownFrames = 0;
            if (!cell.isFood) {
                cell.justDied = false;
                cell.age = 0;
            }
            cell.foragerStagnantFrames = 0;
            cell.foragerOscillationFrames = 0;
            cell.foragerHistoryMask = 0;
            cell.foragerHistoryCount = 0;
        }
    }
}

function isRepeatingPattern(mask, count) {
    const maxPeriod = 4;
    for (let period = 1; period <= maxPeriod; period++) {
        if (count < period * 2) {
            continue;
        }
        const periodMask = (1 << period) - 1;
        const last = mask & periodMask;
        const prev = (mask >> period) & periodMask;
        if (last === prev) {
            return true;
        }
    }
    return false;
}

function updateHud() {
    if (generationsCountEl) {
        generationsCountEl.textContent = String(generations);
    }
    if (foodEatenCountEl) {
        foodEatenCountEl.textContent = String(foodCellsEaten);
    }
}
