
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// BOAT
const boat = {
    x: 300,
    y: 240,
    width: 75,
    height: 35,
    speed: 0.18,
    velocityX: 0,
    velocityY: 0
};

// GRAVITY
const gravity = {
    force: 0.12,
    direction: "down"
};

// GOAL
const goal = {
    x: 520,
    y: 340,
    radius: 25
};

// GAME STATUS
let gameCompleted = false;
let gameOver = false;

// LIVES
let lives = 3;
let invincible = false;
let collisionCooldown = 0;

// GEARS
const gears = [
    { x: 160, y: 150, radius: 32, teeth: 12, angle: 0, speed: 0.02 },
    { x: 420, y: 210, radius: 25, teeth: 10, angle: 0, speed: -0.025 },
    { x: 300, y: 90, radius: 20, teeth: 8, angle: 0, speed: 0.035 }
];

// ROTATING MECHANISMS
const mechanisms = [
    { x: 250, y: 280, length: 65, angle: 0, speed: 0.035, width: 12 },
    { x: 430, y: 100, length: 55, angle: 0, speed: -0.045, width: 12 },
    { x: 120, y: 350, length: 50, angle: 0, speed: 0.055, width: 12 }
];

// MOVING PLATFORMS
const platforms = [
    {
        x: 100, y: 220,
        width: 100, height: 15,
        speed: 1.2, direction: 1,
        axis: "x", min: 60, max: 230
    },
    {
        x: 350, y: 150,
        width: 100, height: 15,
        speed: 1.5, direction: 1,
        axis: "y", min: 80, max: 250
    },
    {
        x: 180, y: 390,
        width: 110, height: 15,
        speed: 1, direction: 1,
        axis: "x", min: 100, max: 350
    }
];

// PHASE 15 - WATER CURRENT ZONES
const waterCurrents = [
    {
        x: 50, y: 180,
        width: 180, height: 100,
        forceX: 0.045,
        forceY: 0,
        color: "rgba(255,255,255,0.12)",
        name: "Right Flow"
    },
    {
        x: 300, y: 40,
        width: 170, height: 110,
        forceX: -0.035,
        forceY: 0.025,
        color: "rgba(80,180,255,0.15)",
        name: "Left Flow"
    },
    {
        x: 330, y: 270,
        width: 180, height: 120,
        forceX: 0,
        forceY: -0.055,
        color: "rgba(255,255,255,0.14)",
        name: "Upward Flow"
    },
    {
        x: 50, y: 300,
        width: 160, height: 100,
        forceX: 0,
        forceY: 0.045,
        color: "rgba(80,180,255,0.15)",
        name: "Downward Flow"
    }
];

// PHASE 16 - FLOATING OBSTACLES
const floatingObjects = [
    {
        x: 120, y: 170,
        width: 75, height: 18,
        speedX: 1.1,
        speedY: 0,
        directionX: 1,
        directionY: 1,
        minX: 60,
        maxX: 230,
        minY: 100,
        maxY: 250
    },
    {
        x: 350, y: 300,
        width: 85, height: 18,
        speedX: 0,
        speedY: 1.2,
        directionX: 1,
        directionY: 1,
        minX: 280,
        maxX: 470,
        minY: 180,
        maxY: 360
    },
    {
        x: 420, y: 70,
        width: 65,
        height: 18,
        speedX: 0.9,
        speedY: 0.6,
        directionX: -1,
        directionY: 1,
        minX: 300,
        maxX: 500,
        minY: 40,
        maxY: 140
    }
];

// WATER ANIMATION
let waterOffset = 0;

// KEYBOARD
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

// GRAVITY CONTROLS
function changeGravity(direction) {
    gravity.direction = direction;

    document.getElementById("gravityStatus").textContent =
        "Gravity: " + direction.toUpperCase();
}

document.getElementById("upBtn").addEventListener("click", () => changeGravity("up"));
document.getElementById("downBtn").addEventListener("click", () => changeGravity("down"));
document.getElementById("leftBtn").addEventListener("click", () => changeGravity("left"));
document.getElementById("rightBtn").addEventListener("click", () => changeGravity("right"));

// DRAW POND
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

// BOUNDARY
function drawBoundary() {
    ctx.strokeStyle = "#174e46";
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.strokeStyle = "#a5d6a7";
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
}

// DRAW WATER CURRENT ZONES
function drawWaterCurrents() {
    waterCurrents.forEach(current => {
        ctx.fillStyle = current.color;

        ctx.fillRect(
            current.x,
            current.y,
            current.width,
            current.height
        );

        ctx.save();

        ctx.beginPath();
        ctx.rect(
            current.x,
            current.y,
            current.width,
            current.height
        );
        ctx.clip();

        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.lineWidth = 2;

        const horizontal = Math.abs(current.forceX) >
            Math.abs(current.forceY);

        const direction = horizontal
            ? Math.sign(current.forceX)
            : Math.sign(current.forceY);

        for (let i = 0; i < 5; i++) {
            const offset = (waterOffset + i * 35) % 70;

            const px = current.x + 20 + (i % 3) * 55;
            const py = current.y + 20 + Math.floor(i / 3) * 45;

            ctx.save();
            ctx.translate(px, py);

            if (horizontal) {
                ctx.translate(direction * offset, 0);

                ctx.beginPath();
                ctx.moveTo(-8, -6);
                ctx.lineTo(0, 0);
                ctx.lineTo(-8, 6);
                ctx.stroke();
            } else {
                ctx.translate(0, direction * offset);

                ctx.beginPath();
                ctx.moveTo(-6, -8);
                ctx.lineTo(0, 0);
                ctx.lineTo(6, -8);
                ctx.stroke();
            }

            ctx.restore();
        }

        ctx.restore();
    });
}

// UPDATE WATER
function updateWaterCurrents() {
    waterOffset += 1.2;

    if (waterOffset > 70) {
        waterOffset = 0;
    }
}

// APPLY WATER FORCE
function applyWaterCurrent() {
    let currentName = "None";

    waterCurrents.forEach(current => {
        const inside =
            boat.x > current.x &&
            boat.x < current.x + current.width &&
            boat.y > current.y &&
            boat.y < current.y + current.height;

        if (inside) {
            boat.velocityX += current.forceX;
            boat.velocityY += current.forceY;
            currentName = current.name;
        }
    });

    document.getElementById("currentStatus").textContent =
        "Current: " + currentName;
}

// GOAL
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

// GEARS
function drawGear(gear) {
    ctx.save();
    ctx.translate(gear.x, gear.y);
    ctx.rotate(gear.angle);

    ctx.fillStyle = "#b77936";

    for (let i = 0; i < gear.teeth; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 / gear.teeth) * i);
        ctx.fillRect(-6, -gear.radius - 6, 12, 12);
        ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#d69b4d";
    ctx.fill();

    ctx.strokeStyle = "#70451f";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = "#9b632c";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#3d5260";
    ctx.fill();

    ctx.restore();
}

function updateGears() {
    gears.forEach(gear => {
        gear.angle += gear.speed;
    });
}

// ROTATING MECHANISMS
function drawMechanism(mechanism) {
    ctx.save();
    ctx.translate(mechanism.x, mechanism.y);
    ctx.rotate(mechanism.angle);

    ctx.fillStyle = "#e6a23c";

    ctx.fillRect(
        -mechanism.width / 2,
        -mechanism.length,
        mechanism.width,
        mechanism.length * 2
    );

    ctx.fillStyle = "#70451f";

    ctx.beginPath();
    ctx.arc(0, -mechanism.length, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, mechanism.length, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#d8d8d8";
    ctx.fill();

    ctx.strokeStyle = "#555";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
}

function updateMechanisms() {
    mechanisms.forEach(item => {
        item.angle += item.speed;
    });
}

// MOVING PLATFORMS
function drawPlatforms() {
    platforms.forEach(platform => {
        ctx.fillStyle = "#8b572a";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.strokeStyle = "#4e3019";
        ctx.lineWidth = 3;

        ctx.strokeRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.strokeStyle = "#c18a50";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(platform.x + 10, platform.y + 5);
        ctx.lineTo(platform.x + platform.width - 10, platform.y + 5);
        ctx.stroke();
    });
}

function updatePlatforms() {
    platforms.forEach(platform => {
        if (platform.axis === "x") {
            platform.x += platform.speed * platform.direction;

            if (platform.x >= platform.max || platform.x <= platform.min) {
                platform.direction *= -1;
            }
        }

        if (platform.axis === "y") {
            platform.y += platform.speed * platform.direction;

            if (platform.y >= platform.max || platform.y <= platform.min) {
                platform.direction *= -1;
            }
        }
    });
}

// PLATFORM COLLISION
function checkPlatformCollision() {
    platforms.forEach(platform => {
        const boatLeft = boat.x - 35;
        const boatRight = boat.x + 35;
        const boatTop = boat.y - 12;
        const boatBottom = boat.y + 15;

        const previousBottom = boatBottom - boat.velocityY;

        const touching =
            boatRight > platform.x &&
            boatLeft < platform.x + platform.width &&
            boat.velocityY >= 0 &&
            previousBottom <= platform.y + 5 &&
            boatBottom >= platform.y;

        if (touching) {
            boat.y = platform.y - 20;
            boat.velocityY = 0;

            if (platform.axis === "x") {
                boat.x += platform.speed * platform.direction;
            }

            if (platform.axis === "y") {
                boat.y += platform.speed * platform.direction;
            }
        }
    });
}

// PHASE 16 - DRAW FLOATING OBJECTS
function drawFloatingObjects() {
    floatingObjects.forEach(object => {
        ctx.save();

        // Log shadow
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.beginPath();
        ctx.ellipse(
            object.x + object.width / 2,
            object.y + object.height + 5,
            object.width / 2,
            7,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Wooden log
        ctx.fillStyle = "#9b6338";
        ctx.fillRect(
            object.x,
            object.y,
            object.width,
            object.height
        );

        // Log outline
        ctx.strokeStyle = "#58351f";
        ctx.lineWidth = 3;
        ctx.strokeRect(
            object.x,
            object.y,
            object.width,
            object.height
        );

        // Wood lines
        ctx.strokeStyle = "#d49a62";
        ctx.lineWidth = 2;

        for (let i = 1; i < 4; i++) {
            const lineX = object.x + i * (object.width / 4);

            ctx.beginPath();
            ctx.moveTo(lineX, object.y + 3);
            ctx.lineTo(lineX, object.y + object.height - 3);
            ctx.stroke();
        }

        // Log ends
        ctx.fillStyle = "#754523";

        ctx.beginPath();
        ctx.ellipse(
            object.x + 5,
            object.y + object.height / 2,
            5,
            object.height / 2,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(
            object.x + object.width - 5,
            object.y + object.height / 2,
            5,
            object.height / 2,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.restore();
    });
}

// PHASE 16 - UPDATE FLOATING OBJECTS
function updateFloatingObjects() {
    floatingObjects.forEach(object => {
        object.x += object.speedX * object.directionX;
        object.y += object.speedY * object.directionY;

        if (object.x <= object.minX || object.x + object.width >= object.maxX) {
            object.directionX *= -1;
        }

        if (object.y <= object.minY || object.y + object.height >= object.maxY) {
            object.directionY *= -1;
        }
    });
}

// PHASE 16 - FLOATING OBJECT COLLISION
function checkFloatingObjectCollision() {
    floatingObjects.forEach(object => {
        const boatLeft = boat.x - 35;
        const boatRight = boat.x + 35;
        const boatTop = boat.y - 12;
        const boatBottom = boat.y + 15;

        const objectLeft = object.x;
        const objectRight = object.x + object.width;
        const objectTop = object.y;
        const objectBottom = object.y + object.height;

        const collision =
            boatRight > objectLeft &&
            boatLeft < objectRight &&
            boatBottom > objectTop &&
            boatTop < objectBottom;

        if (collision && !invincible) {
            damageBoat();

            if (!gameOver) {
                // Bounce boat away from the log
                const overlapX = Math.min(
                    boatRight - objectLeft,
                    objectRight - boatLeft
                );

                const overlapY = Math.min(
                    boatBottom - objectTop,
                    objectBottom - boatTop
                );

                if (overlapX < overlapY) {
                    boat.velocityX = boat.x < object.x + object.width / 2
                        ? -3.5
                        : 3.5;
                } else {
                    boat.velocityY = boat.y < object.y + object.height / 2
                        ? -3.5
                        : 3.5;
                }

                boat.velocityX *= 0.8;
                boat.velocityY *= 0.8;
            }
        }
    });
}

// DISTANCE TO ARM
function distanceToArm(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;

    const lengthSquared = dx * dx + dy * dy;

    if (lengthSquared === 0) {
        return Math.hypot(px - x1, py - y1);
    }

    const t = Math.max(0, Math.min(1,
        ((px - x1) * dx + (py - y1) * dy) / lengthSquared
    ));

    const closestX = x1 + t * dx;
    const closestY = y1 + t * dy;

    return Math.hypot(px - closestX, py - closestY);
}

// LIVES
function damageBoat() {
    if (invincible || gameCompleted || gameOver) return;

    lives--;

    invincible = true;
    collisionCooldown = 90;

    document.getElementById("livesDisplay").textContent =
        "❤️ Lives: " + lives;

    document.getElementById("collisionStatus").textContent =
        "Status: Collision Detected!";

    if (lives <= 0) {
        gameOver = true;

        document.getElementById("gameOverScreen").style.display =
            "block";
    }
}

// MECHANISM COLLISION
function checkMechanismCollision() {
    mechanisms.forEach(mechanism => {
        const endX = Math.sin(mechanism.angle) * mechanism.length;
        const endY = Math.cos(mechanism.angle) * mechanism.length;

        const distance = distanceToArm(
            boat.x,
            boat.y,
            mechanism.x - endX,
            mechanism.y - endY,
            mechanism.x + endX,
            mechanism.y + endY
        );

        if (distance < 25 && !invincible) {
            damageBoat();

            if (!gameOver) {
                boat.velocityX *= -0.7;
                boat.velocityY *= -0.7;
            }
        }
    });
}

// PROTECTION
function updateProtection() {
    if (invincible) {
        collisionCooldown--;

        if (collisionCooldown <= 0) {
            invincible = false;

            document.getElementById("collisionStatus").textContent =
                "Status: Safe";
        }
    }
}

// GRAVITY
function applyGravity() {
    if (gravity.direction === "down") boat.velocityY += gravity.force;
    if (gravity.direction === "up") boat.velocityY -= gravity.force;
    if (gravity.direction === "left") boat.velocityX -= gravity.force;
    if (gravity.direction === "right") boat.velocityX += gravity.force;
}

// BOAT MOVEMENT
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

    boat.x = Math.max(52, Math.min(canvas.width - 52, boat.x));
    boat.y = Math.max(35, Math.min(canvas.height - 40, boat.y));
}

// GOAL DETECTION
function checkGoal() {
    const dx = boat.x - goal.x;
    const dy = boat.y - goal.y;

    if (Math.hypot(dx, dy) < goal.radius + 25) {
        gameCompleted = true;

        document.getElementById("levelMessage").style.display = "block";
        document.getElementById("restartBtn").style.display = "block";
    }
}

// DRAW BOAT
function drawBoat() {
    ctx.save();

    if (invincible && Math.floor(Date.now() / 100) % 2 === 0) {
        ctx.globalAlpha = 0.35;
    }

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

    ctx.restore();
}

// RESET GAME
function resetGame() {
    boat.x = 300;
    boat.y = 240;
    boat.velocityX = 0;
    boat.velocityY = 0;

    lives = 3;
    invincible = false;
    collisionCooldown = 0;

    gameCompleted = false;
    gameOver = false;

    gravity.direction = "down";
    waterOffset = 0;

    gears.forEach(item => item.angle = 0);
    mechanisms.forEach(item => item.angle = 0);

    platforms[0].x = 100;
    platforms[0].direction = 1;

    platforms[1].y = 150;
    platforms[1].direction = 1;

    platforms[2].x = 180;
    platforms[2].direction = 1;

    // Reset floating objects
    floatingObjects[0].x = 120;
    floatingObjects[0].y = 170;
    floatingObjects[0].directionX = 1;
    floatingObjects[0].directionY = 1;

    floatingObjects[1].x = 350;
    floatingObjects[1].y = 300;
    floatingObjects[1].directionX = 1;
    floatingObjects[1].directionY = 1;

    floatingObjects[2].x = 420;
    floatingObjects[2].y = 70;
    floatingObjects[2].directionX = -1;
    floatingObjects[2].directionY = 1;

    document.getElementById("gravityStatus").textContent = "Gravity: DOWN";
    document.getElementById("livesDisplay").textContent = "❤️ Lives: 3";
    document.getElementById("collisionStatus").textContent = "Status: Safe";
    document.getElementById("currentStatus").textContent = "Current: Active";

    document.getElementById("levelMessage").style.display = "none";
    document.getElementById("restartBtn").style.display = "none";
    document.getElementById("gameOverScreen").style.display = "none";

    Object.keys(keys).forEach(key => keys[key] = false);
}

// BUTTONS
document.getElementById("restartBtn").addEventListener("click", resetGame);
document.getElementById("playAgainBtn").addEventListener("click", resetGame);

// MAIN GAME LOOP
function gameLoop() {
    if (!gameCompleted && !gameOver) {
        applyGravity();

        moveBoat();

        applyWaterCurrent();

        updatePlatforms();
        checkPlatformCollision();

        updateFloatingObjects();
        checkFloatingObjectCollision();

        checkMechanismCollision();

        updateProtection();

        checkGoal();

        updateGears();
        updateMechanisms();
        updateWaterCurrents();
    }

    drawPond();
    drawWaterCurrents();
    drawBoundary();

    drawPlatforms();
    drawFloatingObjects();

    gears.forEach(drawGear);
    mechanisms.forEach(drawMechanism);

    drawGoal();
    drawBoat();

    requestAnimationFrame(gameLoop);
}

// START GAME
gameLoop();

console.log("Phase 16: Floating Obstacles & Moving Objects Loaded!");
