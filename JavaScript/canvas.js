export const canvas = document.createElement('canvas');
canvas.id = "canvas";
canvas.width = 2048;
canvas.height = 2048;

const body = document.getElementsByTagName("body")[0];
const canvasWrap = document.getElementById("canvas-wrap");
(canvasWrap || body).appendChild(canvas);

export const context = canvas.getContext("2d");

context.clearPoint = (x, y) => {
    return context.clearRect(x, y, 1, 1);
};

context.drawPoint = (x, y, color) => {
    if (color) {
        context.fillStyle = color;
    }
    return context.fillRect(x, y, 1, 1);
};
