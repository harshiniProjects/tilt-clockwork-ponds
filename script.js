
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const boat = {
    x: 300,
    y: 240,
    width: 75,
    height: 35,
    speed: 0.18,
    velocityX: 0,
    velocityY: 0
};

const gravity = {
    force: 0.12,
    maxSpeed: 3,
    direction: "down"
};

const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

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

// Change gravity
function changeGravity(direction) {
    gravity.direction = direction;

    document.getElementById("gravityStatus").textContent =
        "Gravity: " + direction.toUpperCase();
}

// Gravity buttons
document.getElementById("upBtn").addEventListener("click", () => changeGravity("up"));
document.getElementById("downBtn").addEventListener("click", () => changeGravity("down"));
document.getElementById("leftBtn").addEventListener("click", () => changeGravity("left"));
document.getElementById("rightBtn").addEventListener("click", () => changeGravity("right"));

// Pond background
function drawPond() {
    ctx.fillStyle = "#318da0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.25)";

    for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.ellipse(
            50 + i * 45,
            50 + (i % 5) * 65,
            18, 7, 0, 0, Math.PI * 2
        );
        ctx.stroke();
    }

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

// Apply gravity
function applyGravity() {
    if (gravity.direction === "down") {
        boat.velocityY += gravity.force;
    }

    if (gravity.direction === "up") {
        boat.velocityY -= gravity.force;
    }

    if (gravity.direction === "left") {
        boat.velocityX -= gravity.force;
    }

    if (gravity.direction === "right") {
        boat.velocityX += gravity.force;
    }
}

// Smooth movement
function moveBoat() {

    // Keyboard acceleration
    if (keys.ArrowUp) boat.velocityY -= boat.speed;
    if (keys.ArrowDown) boat.velocityY += boat.speed;
    if (keys.ArrowLeft) boat.velocityX -= boat.speed;
    if (keys.ArrowRight) boat.velocityX += boat.speed;

    // Friction
    boat.velocityX *= 0.96;
    boat.velocityY *= 0.96;

    // Maximum speed
    boat.velocityX = Math.max(-4, Math.min(4, boat.velocityX));
    boat.velocityY = Math.max(-4, Math.min(4, boat.velocityY));

    // Update position
    boat.x += boat.velocityX;
    boat.y += boat.velocityY;

    // Boundary collision
    if (boat.x < 45 || boat.x > canvas.width - 45) {
        boat.x = Math.max(45, Math.min(canvas.width - 45, boat.x));
        boat.velocityX = 0;
    }

    if (boat.y < 20 || boat.y > canvas.height - 25) {
        boat.y = Math.max(20, Math.min(canvas.height - 25, boat.y));
        boat.velocityY = 0;
    }
}

// Draw boat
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

console.log("Phase 8: Smooth Boat Physics Loaded!");
