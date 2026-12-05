const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// SCREENS
const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");
const instructionBox = document.getElementById("instructionBox");

// BUTTONS
const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
const restartBtn = document.getElementById("restartBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const homeBtn = document.getElementById("homeBtn");

// DISPLAY
const livesDisplay = document.getElementById("livesDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const finalScore = document.getElementById("finalScore");

// GAME SETTINGS
let level = 1;
let score = 0;
let lives = 3;
let time = 60;

let gameRunning = false;
let animationId = null;
let timerInterval = null;

let shieldTime = 0;
let speedTime = 0;
let hitCooldown = 0;
let allCoinsBonusGiven = false;

// BOAT
const boat = {
    x: 55,
    y: 55,
    width: 38,
    height: 25,
    normalSpeed: 3.5,
    speed: 3.5
};

// GOAL
const goal = {
    x: 535,
    y: 355,
    radius: 23
};

// KEYBOARD
const keys = {};

document.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(
            event.key.toLowerCase()
        )
    ) {
        event.preventDefault();
    }
});

document.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

// COINS
let coins = [];

// POWER UPS
let powerUps = [];

// OBSTACLES
let obstacles = [];

// CREATE LEVEL
function createLevel(currentLevel) {
    if (currentLevel === 1) {
        time = 60;

        obstacles = [
            {
                x: 175, y: 110, width: 85, height: 18,
                speed: 1.5, direction: 1, min: 130, max: 300
            },
            {
                x: 340, y: 220, width: 85, height: 18,
                speed: 1.8, direction: -1, min: 280, max: 480
            },
            {
                x: 150, y: 315, width: 85, height: 18,
                speed: 1.3, direction: 1, min: 100, max: 300
            }
        ];

        goal.x = 535;
        goal.y = 355;

    } else {
        time = 50;

        obstacles = [
            {
                x: 150, y: 100, width: 90, height: 18,
                speed: 2.5, direction: 1, min: 100, max: 300
            },
            {
                x: 350, y: 180, width: 90, height: 18,
                speed: 2.8, direction: -1, min: 280, max: 480
            },
            {
                x: 120, y: 280, width: 90, height: 18,
                speed: 2.4, direction: 1, min: 80, max: 300
            },
            {
                x: 350, y: 350, width: 90, height: 18,
                speed: 2.6, direction: -1, min: 280, max: 480
            }
        ];

        goal.x = 535;
        goal.y = 55;
    }

    coins = [
        { x: 150, y: 55, collected: false },
        { x: 300, y: 65, collected: false },
        { x: 450, y: 165, collected: false },
        { x: 270, y: 270, collected: false },
        { x: 430, y: 355, collected: false }
    ];

    powerUps = [
        { x: 350, y: 65, type: "heart", collected: false },
        { x: 100, y: 250, type: "shield", collected: false },
        { x: 490, y: 270, type: "speed", collected: false }
    ];

    boat.x = 55;
    boat.y = 55;
    boat.speed = boat.normalSpeed;

    shieldTime = 0;
    speedTime = 0;
    hitCooldown = 0;
    allCoinsBonusGiven = false;

    updateDisplays();
}

// BUTTON EVENTS
startBtn.addEventListener("click", () => {
    level = 1;
    score = 0;
    lives = 3;
    startGame();
});

instructionsBtn.addEventListener("click", () => {
    instructionBox.style.display = "block";
});

closeInstructionsBtn.addEventListener("click", () => {
    instructionBox.style.display = "none";
});

restartBtn.addEventListener("click", () => {
    level = 1;
    score = 0;
    lives = 3;
    startGame();
});

playAgainBtn.addEventListener("click", () => {
    level = 1;
    score = 0;
    lives = 3;
    startGame();
});

homeBtn.addEventListener("click", goHome);

// NEXT LEVEL BUTTON
let nextLevelBtn = document.getElementById("nextLevelBtn");

if (!nextLevelBtn) {
    nextLevelBtn = document.createElement("button");
    nextLevelBtn.id = "nextLevelBtn";
    nextLevelBtn.textContent = "Next Level";
    nextLevelBtn.style.padding = "12px 25px";
    nextLevelBtn.style.margin = "10px";
    nextLevelBtn.style.border = "none";
    nextLevelBtn.style.borderRadius = "8px";
    nextLevelBtn.style.background = "#168b65";
    nextLevelBtn.style.color = "white";
    nextLevelBtn.style.fontSize = "16px";
    nextLevelBtn.style.cursor = "pointer";

    resultScreen.appendChild(nextLevelBtn);
}

nextLevelBtn.addEventListener("click", () => {
    if (level === 1) {
        level = 2;
        startGame();
    }
});

// START GAME
function startGame() {
    clearInterval(timerInterval);

    if (animationId) {
        cancelAnimationFrame(animationId);
    }

    createLevel(level);

    homeScreen.style.display = "none";
    resultScreen.style.display = "none";
    gameScreen.style.display = "block";

    if (instructionBox) {
        instructionBox.style.display = "none";
    }

    gameRunning = true;

    nextLevelBtn.style.display = "none";

    updateDisplays();
    gameLoop();

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        time--;
        updateDisplays();

        if (time <= 0) {
            endGame(false, "Time is up! Try again.");
        }
    }, 1000);
}

// UPDATE DISPLAY
function updateDisplays() {
    livesDisplay.textContent = "Lives: " + lives;
    timerDisplay.textContent = "Time: " + time;
    scoreDisplay.textContent = "Score: " + score;

    let levelDisplay = document.getElementById("levelDisplay");

    if (!levelDisplay) {
        levelDisplay = document.createElement("span");
        levelDisplay.id = "levelDisplay";
        levelDisplay.style.marginLeft = "12px";
        levelDisplay.style.fontWeight = "bold";

        const infoArea = livesDisplay.parentElement;

        if (infoArea) {
            infoArea.appendChild(levelDisplay);
        }
    }

    levelDisplay.textContent = "Level: " + level;
}

// BOAT MOVEMENT
function moveBoat() {
    if (keys["arrowup"] || keys["w"]) {
        boat.y -= boat.speed;
    }

    if (keys["arrowdown"] || keys["s"]) {
        boat.y += boat.speed;
    }

    if (keys["arrowleft"] || keys["a"]) {
        boat.x -= boat.speed;
    }

    if (keys["arrowright"] || keys["d"]) {
        boat.x += boat.speed;
    }

    // KEEP BOAT INSIDE CANVAS
    boat.x = Math.max(0, Math.min(canvas.width - boat.width, boat.x));
    boat.y = Math.max(0, Math.min(canvas.height - boat.height, boat.y));
}

// UPDATE OBSTACLES
function updateObstacles() {
    obstacles.forEach((obstacle) => {
        obstacle.x += obstacle.speed * obstacle.direction;

        if (obstacle.x <= obstacle.min || obstacle.x + obstacle.width >= obstacle.max) {
            obstacle.direction *= -1;
        }
    });
}

// COLLISION CHECK
function isColliding(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
    );
}

// OBSTACLE COLLISION
function checkCollision() {
    if (hitCooldown > 0) {
        hitCooldown--;
        return;
    }

    for (const obstacle of obstacles) {
        if (isColliding(boat, obstacle)) {
            if (shieldTime > 0) {
                return;
            }

            lives--;
            hitCooldown = 60;
            updateDisplays();

            boat.x = 55;
            boat.y = 55;

            if (lives <= 0) {
                endGame(false, "You lost all your lives!");
            }

            return;
        }
    }
}

// COLLECT COINS
function collectCoins() {
    coins.forEach((coin) => {
        if (coin.collected) return;

        const distance = Math.hypot(
            boat.x + boat.width / 2 - coin.x,
            boat.y + boat.height / 2 - coin.y
        );

        if (distance < 22) {
            coin.collected = true;
            score += 10;
            updateDisplays();
        }
    });

    const allCollected = coins.every((coin) => coin.collected);

    if (allCollected && !allCoinsBonusGiven) {
        score += 20;
        allCoinsBonusGiven = true;
        updateDisplays();
    }
}

// COLLECT POWER UPS
function collectPowerUps() {
    powerUps.forEach((power) => {
        if (power.collected) return;

        const distance = Math.hypot(
            boat.x + boat.width / 2 - power.x,
            boat.y + boat.height / 2 - power.y
        );

        if (distance < 25) {
            power.collected = true;
            score += 15;

            if (power.type === "heart") {
                lives = Math.min(lives + 1, 5);
            }

            if (power.type === "shield") {
                shieldTime = 300;
            }

            if (power.type === "speed") {
                speedTime = 300;
                boat.speed = 6.5;
            }

            updateDisplays();
        }
    });
}

// UPDATE POWER UPS
function updateProtection() {
    if (shieldTime > 0) {
        shieldTime--;
    }

    if (speedTime > 0) {
        speedTime--;

        if (speedTime === 0) {
            boat.speed = boat.normalSpeed;
        }
    }
}

// CHECK GOAL
function checkGoal() {
    const distance = Math.hypot(
        boat.x + boat.width / 2 - goal.x,
        boat.y + boat.height / 2 - goal.y
    );

    if (distance < goal.radius + 15) {
        if (level === 1) {
            score += 50;
            endGame(true, "Level 1 completed! Level 2 is unlocked.");
        } else {
            score += 100;
            endGame(true, "Amazing! You completed all levels!");
        }
    }
}

// DRAW BACKGROUND
// PHASE 21 - NEW GAME ENVIRONMENT & LEVEL THEMES

// PHASE 22 - ANIMATED WATER

let waterFrame = 0;

function drawBackground() {
    waterFrame += 0.035;

    if (level === 1) {
        // DAY POND
        ctx.fillStyle = "#80d9e8";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // ANIMATED WATER WAVES
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 2;

        for (let y = 35; y < canvas.height; y += 55) {
            ctx.beginPath();

            for (let x = 0; x <= canvas.width; x += 5) {
                let waveY =
                    y + Math.sin(x * 0.025 + waterFrame) * 4;

                if (x === 0) {
                    ctx.moveTo(x, waveY);
                } else {
                    ctx.lineTo(x, waveY);
                }
            }

            ctx.stroke();
        }

        // FLOATING LILY PADS
        drawLilyPad(80, 100, waterFrame);
        drawLilyPad(500, 120, waterFrame + 1);
        drawLilyPad(90, 350, waterFrame + 2);
        drawLilyPad(480, 300, waterFrame + 3);

        // SUN
        ctx.beginPath();
        ctx.arc(550, 35, 18, 0, Math.PI * 2);
        ctx.fillStyle = "#ffdf65";
        ctx.fill();

    } else {
        // NIGHT POND
        ctx.fillStyle = "#25234f";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // NIGHT WATER WAVES
        ctx.strokeStyle = "rgba(180,180,255,0.3)";
        ctx.lineWidth = 2;

        for (let y = 35; y < canvas.height; y += 55) {
            ctx.beginPath();

            for (let x = 0; x <= canvas.width; x += 5) {
                let waveY =
                    y + Math.sin(x * 0.025 + waterFrame) * 4;

                if (x === 0) {
                    ctx.moveTo(x, waveY);
                } else {
                    ctx.lineTo(x, waveY);
                }
            }

            ctx.stroke();
        }

        // MOON
        ctx.beginPath();
        ctx.arc(530, 55, 23, 0, Math.PI * 2);
        ctx.fillStyle = "#fff3bd";
        ctx.fill();

        // TWINKLING STARS
        drawStar(70, 50, waterFrame);
        drawStar(180, 35, waterFrame + 1);
        drawStar(300, 80, waterFrame + 2);
        drawStar(420, 45, waterFrame + 3);
        drawStar(570, 150, waterFrame + 4);
        drawStar(100, 200, waterFrame + 5);
        drawStar(500, 250, waterFrame + 6);

        // FLOATING LILY PADS
        drawLilyPad(80, 100, waterFrame);
        drawLilyPad(500, 120, waterFrame + 1);
        drawLilyPad(90, 350, waterFrame + 2);
        drawLilyPad(480, 300, waterFrame + 3);
    }
}

// FLOATING LILY PADS
function drawLilyPad(x, y, offset) {
    let floatingY = Math.sin(offset) * 4;

    ctx.save();
    ctx.translate(0, floatingY);

    ctx.beginPath();
    ctx.ellipse(x, y, 22, 11, 0, 0, Math.PI * 2);

    ctx.fillStyle = level === 1 ? "#238b45" : "#386b68";
    ctx.fill();

    ctx.strokeStyle = level === 1 ? "#145d32" : "#70b9a5";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 20, y - 8);
    ctx.stroke();

    ctx.restore();
}

// TWINKLING STARS
function drawStar(x, y, offset) {
    let brightness = 0.4 + Math.abs(Math.sin(offset)) * 0.6;

    ctx.save();
    ctx.globalAlpha = brightness;

    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fill();

    ctx.restore();
}

        // SUN
        ctx.beginPath();
        ctx.arc(550, 35, 18, 0, Math.PI * 2);
        ctx.fillStyle = "#ffdf65";
        ctx.fill();

     {
        // NIGHT POND THEME
        ctx.fillStyle = "#25234f";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // NIGHT WATER WAVES
        ctx.strokeStyle = "rgba(180,180,255,0.25)";
        ctx.lineWidth = 2;

        for (let y = 35; y < canvas.height; y += 55) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        // MOON
        ctx.beginPath();
        ctx.arc(530, 55, 23, 0, Math.PI * 2);
        ctx.fillStyle = "#fff3bd";
        ctx.fill();

        // STARS
        drawStar(70, 50);
        drawStar(180, 35);
        drawStar(300, 80);
        drawStar(420, 45);
        drawStar(570, 150);
        drawStar(100, 200);
        drawStar(500, 250);

        // NIGHT LILY PADS
        drawLilyPad(80, 100);
        drawLilyPad(500, 120);
        drawLilyPad(90, 350);
        drawLilyPad(480, 300);
    }


// LILY PAD
function drawLilyPad(x, y) {
    ctx.beginPath();
    ctx.ellipse(x, y, 22, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = level === 1 ? "#238b45" : "#386b68";
    ctx.fill();

    ctx.strokeStyle = level === 1 ? "#145d32" : "#70b9a5";
    ctx.lineWidth = 2;
    ctx.stroke();

    // LILY PAD CUT
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 20, y - 8);
    ctx.stroke();
}

// STARS
function drawStar(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fill();
}

    // WATER WAVES
    ctx.lineWidth = 2;

    for (let y = 35; y < canvas.height; y += 55) {
        ctx.beginPath();

        for (let x = 0; x <= canvas.width; x += 10) {
            const waveY = y + Math.sin((x + y) * 0.025) * 4;

            if (x === 0) {
                ctx.moveTo(x, waveY);
            } else {
                ctx.lineTo(x, waveY);
            }
        }

        ctx.stroke();
    }


// DRAW BOAT
function drawBoat() {
    ctx.save();

    if (hitCooldown > 0 && Math.floor(hitCooldown / 6) % 2 === 0) {
        ctx.globalAlpha = 0.5;
    }

    if (shieldTime > 0) {
        ctx.beginPath();
        ctx.arc(
            boat.x + boat.width / 2,
            boat.y + boat.height / 2,
            27,
            0,
            Math.PI * 2
        );
        ctx.strokeStyle = "#1677ff";
        ctx.lineWidth = 4;
        ctx.stroke();
    }

    if (speedTime > 0) {
        ctx.beginPath();
        ctx.arc(
            boat.x + boat.width / 2,
            boat.y + boat.height / 2,
            32,
            0,
            Math.PI * 2
        );
        ctx.strokeStyle = "#ffcc00";
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    ctx.fillStyle = "#8b4513";
    ctx.beginPath();
    ctx.moveTo(boat.x, boat.y);
    ctx.lineTo(boat.x + boat.width, boat.y);
    ctx.lineTo(boat.x + boat.width - 8, boat.y + boat.height);
    ctx.lineTo(boat.x + 8, boat.y + boat.height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(boat.x + 15, boat.y - 12, 3, 13);

    ctx.fillStyle = "#ffefb0";
    ctx.beginPath();
    ctx.moveTo(boat.x + 18, boat.y - 10);
    ctx.lineTo(boat.x + 18, boat.y + 1);
    ctx.lineTo(boat.x + 31, boat.y + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

// DRAW GOAL
function drawGoal() {
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#20a45b";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius - 7, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText("G", goal.x, goal.y + 5);
}

// DRAW COINS
function drawCoins() {
    coins.forEach((coin) => {
        if (coin.collected) return;

        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#ffd700";
        ctx.fill();

        ctx.strokeStyle = "#c58b00";
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

// DRAW POWER UPS
function drawPowerUps() {
    powerUps.forEach((power) => {
        if (power.collected) return;

        ctx.beginPath();
        ctx.arc(power.x, power.y, 13, 0, Math.PI * 2);

        if (power.type === "heart") {
            ctx.fillStyle = "#ff4b6e";
        } else if (power.type === "shield") {
            ctx.fillStyle = "#1677ff";
        } else {
            ctx.fillStyle = "#ffcc00";
        }

        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";

        if (power.type === "heart") {
            ctx.fillText("+", power.x, power.y + 5);
        } else if (power.type === "shield") {
            ctx.fillText("S", power.x, power.y + 5);
        } else {
            ctx.fillText("⚡", power.x, power.y + 5);
        }
    });
}

// DRAW OBSTACLES
function drawObstacles() {
    obstacles.forEach((obstacle) => {
        ctx.fillStyle = "#654321";
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#9b6b35";
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            5
        );
    });
}

// END GAME
function endGame(won, message) {
    if (!gameRunning) return;

    gameRunning = false;
    clearInterval(timerInterval);

    if (animationId) {
        cancelAnimationFrame(animationId);
    }

    gameScreen.style.display = "none";
    resultScreen.style.display = "block";

    resultTitle.textContent = won ? "Congratulations!" : "Game Over";
    resultMessage.textContent = message;
    finalScore.textContent = "Final Score: " + score;

    nextLevelBtn.style.display =
        won && level === 1 ? "inline-block" : "none";

    playAgainBtn.style.display = "inline-block";
}

// GO HOME
function goHome() {
    gameRunning = false;

    clearInterval(timerInterval);

    if (animationId) {
        cancelAnimationFrame(animationId);
    }

    resultScreen.style.display = "none";
    gameScreen.style.display = "none";
    homeScreen.style.display = "block";

    nextLevelBtn.style.display = "none";
}

// GAME LOOP
function gameLoop() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
drawEnvironmentDetails();
    moveBoat();
    updateObstacles();
    updateProtection();

    checkCollision();

    if (!gameRunning) return;

    collectCoins();
    collectPowerUps();
    checkGoal();

    drawGoal();
    drawCoins();
    drawPowerUps();
    drawObstacles();
    drawBoat();

    animationId = requestAnimationFrame(gameLoop);
}
function drawEnvironmentDetails() {
    // LILY PADS
    const lilyPads = [
        { x: 65, y: 150 },
        { x: 500, y: 100 },
        { x: 80, y: 370 },
        { x: 480, y: 300 }
    ];

    lilyPads.forEach((pad, index) => {
        ctx.beginPath();
        ctx.ellipse(pad.x, pad.y, 22, 10, 0, 0, Math.PI * 2);

        if (level === 1) {
            ctx.fillStyle = "#238b57";
        } else {
            ctx.fillStyle = "#527b82";
        }

        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(pad.x, pad.y);
        ctx.lineTo(pad.x + 12, pad.y - 7);
        ctx.strokeStyle = "#b8e6a0";
        ctx.lineWidth = 2;
        ctx.stroke();

        // SMALL FLOWER
        if (index % 2 === 0) {
            ctx.beginPath();
            ctx.arc(pad.x + 5, pad.y - 5, 4, 0, Math.PI * 2);
            ctx.fillStyle = level === 1 ? "#fff1a8" : "#e2c7ff";
            ctx.fill();
        }
    });

    // FLOATING BUBBLES
    const bubblePositions = [
        { x: 120, y: 90 },
        { x: 250, y: 180 },
        { x: 400, y: 90 },
        { x: 530, y: 220 },
        { x: 200, y: 380 }
    ];

    bubblePositions.forEach((bubble) => {
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, 4, 0, Math.PI * 2);
        ctx.strokeStyle = level === 1
            ? "rgba(255,255,255,0.7)"
            : "rgba(210,220,255,0.7)";
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // LEVEL 2 - MOON
    if (level === 2) {
        ctx.beginPath();
        ctx.arc(510, 45, 19, 0, Math.PI * 2);
        ctx.fillStyle = "#fff0b5";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(520, 38, 17, 0, Math.PI * 2);
        ctx.fillStyle = "#26345c";
        ctx.fill();
    }
}