export class Matrix extends Array {
    constructor(width, height) {
        super();
        this.init(width, height);
    }

    init(width, height) {
        for (let y = 0; y < height; y++) {
            const row = [];
            for (let x = 0; x < width; x++) {
                row.push(undefined);
            }
            this.push(row);
        }
    }

    get height() {
        return this.length;
    }

    get width() {
        return this[0].length;
    }
}