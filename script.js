
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const boat = {
    x: 300,
    y: 240,
    width: 75,
    height: 35,
    speed: 4,
    velocityX: 0,
    velocityY: 0
};

const gravity = {
    force: 0.15,
    maxSpeed: 3,
    direction: "down"
};

const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

// Keyboard movement
document.addEventListener("keydown", function(event) {
    if (keys.hasOwnProperty(event.key)) {
        event.preventDefault();
        keys[event.key] = true;
    }
});

document.addEventListener("keyup", function(event) {
    if (keys.hasOwnProperty(event.key)) {
        keys[event.key] = false;
    }
});

// Gravity direction
function changeGravity(direction) {
    gravity.direction = direction;

    document.getElementById("gravityStatus").textContent =
        "Gravity: " + direction.toUpperCase();

    boat.velocityX = 0;
    boat.velocityY = 0;
}

document.getElementById("upBtn").addEventListener("click", () => changeGravity("up"));
document.getElementById("downBtn").addEventListener("click", () => changeGravity("down"));
document.getElementById("leftBtn").addEventListener("click", () => changeGravity("left"));
document.getElementById("rightBtn").addEventListener("click", () => changeGravity("right"));

// Pond
function drawPond() {
    ctx.fillStyle = "#318da0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const lilyPads = [
        { x: 100, y: 100 },
        { x: 280, y: 180 },
        { x: 470, y: 90 },
        { x: 180, y: 320 },
        { x: 500, y: 300 }
    ];

    lilyPads.forEach(pad => {
        ctx.fillStyle = "#398b50";
        ctx.beginPath();
        ctx.arc(pad.x, pad.y, 28, 0.3, Math.PI * 1.9);
        ctx.lineTo(pad.x, pad.y);
        ctx.fill();
    });
}

// Gravity physics
function applyGravity() {
    if (gravity.direction === "down") {
        boat.velocityY += gravity.force;
    } else if (gravity.direction === "up") {
        boat.velocityY -= gravity.force;
    } else if (gravity.direction === "left") {
        boat.velocityX -= gravity.force;
    } else if (gravity.direction === "right") {
        boat.velocityX += gravity.force;
    }

    boat.velocityX = Math.max(-gravity.maxSpeed,
        Math.min(gravity.maxSpeed, boat.velocityX));

    boat.velocityY = Math.max(-gravity.maxSpeed,
        Math.min(gravity.maxSpeed, boat.velocityY));

    boat.x += boat.velocityX;
    boat.y += boat.velocityY;
}

// Keyboard movement
function moveBoat() {
    if (keys.ArrowUp) boat.y -= boat.speed;
    if (keys.ArrowDown) boat.y += boat.speed;
    if (keys.ArrowLeft) boat.x -= boat.speed;
    if (keys.ArrowRight) boat.x += boat.speed;

    boat.x = Math.max(45, Math.min(canvas.width - 45, boat.x));
    boat.y = Math.max(20, Math.min(canvas.height - 25, boat.y));

    // Stop gravity velocity at boundaries
    if (boat.x <= 45 || boat.x >= canvas.width - 45) {
        boat.velocityX = 0;
    }

    if (boat.y <= 20 || boat.y >= canvas.height - 25) {
        boat.velocityY = 0;
    }
}

// Boat design
function drawBoat() {
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(boat.x, boat.y + 12, 42, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#9b572b";
    ctx.beginPath();
    ctx.moveTo(boat.x - 40, boat.y - 10);
    ctx.lineTo(boat.x + 40, boat.y - 10);
    ctx.lineTo(boat.x + 25, boat.y + 15);
    ctx.lineTo(boat.x - 25, boat.y + 15);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#5b321b";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#e2b77a";
    ctx.fillRect(boat.x - 12, boat.y - 12, 24, 8);
}

// Game loop
function gameLoop() {
    applyGravity();
    moveBoat();

    drawPond();
    drawBoat();

    requestAnimationFrame(gameLoop);
}

gameLoop();

console.log("Phase 7: Four Direction Gravity Controls Ready!");
