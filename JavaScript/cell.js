//import { Point } from "./JavaScript/geometry.js";

export class Cell {
    constructor(x, y, width, height) {
        this.age = 0;
        this.isAlive = false;
        this.neighbours = 0;
        this.x = x;
        this.y = y;
        this.cellMatrixHeight = height;
        this.cellMatrixWidth = width;
    }

    get northNeighbour() {
        if (this.y === 0) {
            return false;
        } else {
            return {
                x: this.x,
                y: this.y - 1,
            }
        }
    }

    get northEastNeighbour() {
        if (this.y === 0 || this.x === this.cellMatrixWidth - 1) {
            return false;
        } else {
            return {
                x: this.x + 1,
                y: this.y - 1,
            }
        }
    }

    get eastNeighbour() {
        if (this.x === this.cellMatrixWidth - 1) {
            return false;
        } else {
            return {
                x: this.x + 1,
                y: this.y,
            }
        }
    }

    get southEastNeighbour() {
        if (this.y + 1 === this.cellMatrixHeight || this.x === this.cellMatrixWidth - 1) {
            return false;
        } else {
            return {
                x: this.x + 1,
                y: this.y + 1,
            }
        }
    }

    get southNeighbour() {
        if (this.y + 1 === this.cellMatrixHeight) {
            return false;
        } else {
            return {
                x: this.x,
                y: this.y + 1,
            }
        }
    }

    get southWestNeighbour() {
        if (this.y + 1 === this.cellMatrixHeight || this.x === 0) {
            return false;
        } else {
            return {
                x: this.x - 1,
                y: this.y + 1,
            }
        }
    }

    get westNeighbour() {
        if (this.x === 0) {
            return false;
        } else {
            return {
                x: this.x - 1,
                y: this.y,
            }
        }
    }

    get northWestNeighbour() {
        if (this.y === 0 || this.x === 0) {
            return false;
        } else {
            return {
                x: this.x - 1,
                y: this.y - 1,
            }
        }
    }

    checkIfAlive() {
        if (this.neighbours < 2) {
            this.isAlive = 0;
            this.age = 0;
        } else if (this.neighbours > 3) {
            this.isAlive = 0;
            this.age = 0;
        } else if (this.neighbours === 3) {
            this.isAlive = 1;
        }
        return this.isAlive;
    }
}
