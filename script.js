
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
    direction: "down"
};

const goal = {
    x: 520,
    y: 340,
    radius: 25
};

let gameCompleted = false;

// Clockwork gears
const gears = [
    {
        x: 160,
        y: 150,
        radius: 32,
        teeth: 12,
        angle: 0,
        speed: 0.02
    },
    {
        x: 420,
        y: 210,
        radius: 25,
        teeth: 10,
        angle: 0,
        speed: -0.025
    },
    {
        x: 300,
        y: 90,
        radius: 20,
        teeth: 8,
        angle: 0,
        speed: 0.035
    }
];

const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

// Keyboard controls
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

// Gravity controls
function changeGravity(direction) {
    gravity.direction = direction;

    document.getElementById("gravityStatus").textContent =
        "Gravity: " + direction.toUpperCase();
}

document.getElementById("upBtn").addEventListener("click", () => changeGravity("up"));
document.getElementById("downBtn").addEventListener("click", () => changeGravity("down"));
document.getElementById("leftBtn").addEventListener("click", () => changeGravity("left"));
document.getElementById("rightBtn").addEventListener("click", () => changeGravity("right"));

// Pond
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

// Pond boundary
function drawBoundary() {
    ctx.strokeStyle = "#174e46";
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.strokeStyle = "#a5d6a7";
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
}

// Draw destination
function drawGoal() {
    ctx.fillStyle = "#a4e85b";
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#145c46";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GOAL", goal.x, goal.y + 5);
}

// Draw clockwork gear
function drawGear(gear) {
    ctx.save();

    ctx.translate(gear.x, gear.y);
    ctx.rotate(gear.angle);

    // Gear teeth
    ctx.fillStyle = "#b77936";

    for (let i = 0; i < gear.teeth; i++) {
        ctx.save();

        ctx.rotate((Math.PI * 2 / gear.teeth) * i);

        ctx.fillRect(
            -6,
            -gear.radius - 6,
            12,
            12
        );

        ctx.restore();
    }

    // Gear body
    ctx.beginPath();
    ctx.arc(0, 0, gear.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#d69b4d";
    ctx.fill();

    ctx.strokeStyle = "#70451f";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner circle
    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = "#9b632c";
    ctx.fill();

    // Center hole
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#3d5260";
    ctx.fill();

    ctx.restore();
}

// Update gears
function updateGears() {
    gears.forEach(gear => {
        gear.angle += gear.speed;
    });
}

// Gravity physics
function applyGravity() {
    if (gravity.direction === "down") boat.velocityY += gravity.force;
    if (gravity.direction === "up") boat.velocityY -= gravity.force;
    if (gravity.direction === "left") boat.velocityX -= gravity.force;
    if (gravity.direction === "right") boat.velocityX += gravity.force;
}

// Boat movement
function moveBoat() {
    if (keys.ArrowUp) boat.velocityY -= boat.speed;
    if (keys.ArrowDown) boat.velocityY += boat.speed;
    if (keys.ArrowLeft) boat.velocityX -= boat.speed;
    if (keys.ArrowRight) boat.velocityX += boat.speed;

    boat.velocityX *= 0.96;
    boat.velocityY *= 0.96;

    boat.velocityX = Math.max(-4, Math.min(4, boat.velocityX));
    boat.velocityY = Math.max(-4, Math.min(4, boat.velocityY));

    boat.x += boat.velocityX;
    boat.y += boat.velocityY;

    if (boat.x < 52 || boat.x > canvas.width - 52) {
        boat.x = Math.max(52, Math.min(canvas.width - 52, boat.x));
        boat.velocityX = 0;
    }

    if (boat.y < 35 || boat.y > canvas.height - 40) {
        boat.y = Math.max(35, Math.min(canvas.height - 40, boat.y));
        boat.velocityY = 0;
    }
}

// Goal detection
function checkGoal() {
    const dx = boat.x - goal.x;
    const dy = boat.y - goal.y;

    if (Math.sqrt(dx * dx + dy * dy) < goal.radius + 25) {
        gameCompleted = true;

        document.getElementById("levelMessage").style.display = "block";
        document.getElementById("restartBtn").style.display = "block";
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

// Restart
document.getElementById("restartBtn").addEventListener("click", function() {
    boat.x = 300;
    boat.y = 240;
    boat.velocityX = 0;
    boat.velocityY = 0;

    gravity.direction = "down";
    gameCompleted = false;

    document.getElementById("gravityStatus").textContent = "Gravity: DOWN";
    document.getElementById("levelMessage").style.display = "none";
    document.getElementById("restartBtn").style.display = "none";

    Object.keys(keys).forEach(key => keys[key] = false);
});

// Game loop
function gameLoop() {
    if (!gameCompleted) {
        applyGravity();
        moveBoat();
        checkGoal();
        updateGears();
    }

    drawPond();
    drawBoundary();

    gears.forEach(drawGear);

    drawGoal();
    drawBoat();

    requestAnimationFrame(gameLoop);
}

gameLoop();

console.log("Phase 11: Clockwork Gear Creation Loaded!");
