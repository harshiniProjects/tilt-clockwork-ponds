
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Boat properties
const boat = {
    x: 300,
    y: 240,
    width: 75,
    height: 35,
    speed: 4,
    velocityY: 0
};

// Gravity settings
const gravity = {
    force: 0.15,
    maxSpeed: 3
};

// Keyboard controls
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

// Pond background
function drawPond() {
    ctx.fillStyle = "#318da0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;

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
        ctx.strokeStyle = "#a2d67b";
        ctx.stroke();
    });
}

// Gravity system
function applyGravity() {
    boat.velocityY += gravity.force;

    if (boat.velocityY > gravity.maxSpeed) {
        boat.velocityY = gravity.maxSpeed;
    }

    boat.y += boat.velocityY;
}

// Boat controls
function moveBoat() {
    if (keys.ArrowUp) {
        boat.y -= boat.speed;
        boat.velocityY = 0;
    }

    if (keys.ArrowDown) {
        boat.y += boat.speed;
    }

    if (keys.ArrowLeft) {
        boat.x -= boat.speed;
    }

    if (keys.ArrowRight) {
        boat.x += boat.speed;
    }

    // Pond boundaries
    if (boat.y >= canvas.height - 25) {
        boat.y = canvas.height - 25;
        boat.velocityY = 0;
    }

    if (boat.y <= 20) {
        boat.y = 20;
        boat.velocityY = 0;
    }

    boat.x = Math.max(45, Math.min(canvas.width - 45, boat.x));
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

    ctx.strokeStyle = "#5b321b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(boat.x - 45, boat.y - 15);
    ctx.lineTo(boat.x - 55, boat.y + 15);
    ctx.stroke();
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

console.log("Phase 6: Gravity System Loaded!");
