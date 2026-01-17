export class Point {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    get magnitude() {
        return Math.sqrt(this.x * this.x + this.y * this.y)
    }

    addPoint(otherPoint) {
        this.x += otherPoint.x;
        this.y += otherPoint.y;
        return this;
    } 

    distanceToPoint(otherPoint) {
        const dx = this.x - otherPoint.x;
        const dy = this.y - otherPoint.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    equalsPoint(otherPoint) {
        if (this.x == otherPoint.x && this.y == otherPoint.y) {
            return true;
        }
        return false;
    }

    minusPoint(otherPoint) {
        this.x -= otherPoint.x;
        this.y -= otherPoint.y;
        return this;
    } 

    multiplyByFactor(factor) {
        this.x *= factor;
        this.y *= factor;
        return this;
    }
}

export class Rectangle {
    constructor(originPoint, width, height) {
        this.origin = originPoint;
        this.width = width;
        this.height = height;
    }

    get bottom() {
        return this.origin.y + this.height;
    }
    
    get left() {
        return this.origin.x;
    }
    
    get right() {
        return this.origin.x + this.width;
    }

    get top() {
        return this.origin.y;
    }

    containsPoint(point) {
        return point.x >= this.left &&
        point.x <= this.right &&
        point.y >= this.top &&
        point.y <= this.bottom;
    }

    containsRectangle(rectangle) {
        return rectangle.left >= this.left &&
        rectangle.right <= this.right &&
        rectangle.top >= this.top &&
        rectangle.bottom <= this.bottom;
    }

    intersectsRectangle(rectangle) {
        return this.left <= rectangle.right &&
        rectangle.left <= this.right &&
        this.top <= rectangle.bottom &&
        rectangle.top <= this.bottom;
    }
}