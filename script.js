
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

// DISPLAYS
const livesDisplay = document.getElementById("livesDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const finalScore = document.getElementById("finalScore");

// GAME VARIABLES
let level = 1;
let score = 0;
let lives = 3;
let time = 60;

let gameRunning = false;
let isPaused = false;

let animationId = null;
let timerInterval = null;

let shieldTime = 0;
let speedTime = 0;
let hitCooldown = 0;
let allCoinsBonusGiven = false;
let waterFrame = 0;

let particles = [];

const boat = {
    x: 55,
    y: 55,
    width: 38,
    height: 25,
    normalSpeed: 3.5,
    speed: 3.5
};

const goal = {
    x: 535,
    y: 355,
    radius: 23
};

const keys = {};

let coins = [];
let powerUps = [];
let obstacles = [];

// KEYBOARD
document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    keys[key] = true;

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    if (key === "p" && gameRunning) {
        togglePause();
    }
});

document.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

// LEVEL SETTINGS
function createLevel(currentLevel) {
    time = currentLevel === 1 ? 60 : 50;

    if (currentLevel === 1) {
        obstacles = [
            { x: 175, y: 110, width: 85, height: 18, speed: 1.5, direction: 1, min: 130, max: 300 },
            { x: 340, y: 220, width: 85, height: 18, speed: 1.8, direction: -1, min: 280, max: 480 },
            { x: 150, y: 315, width: 85, height: 18, speed: 1.3, direction: 1, min: 100, max: 300 }
        ];

        goal.x = 535;
        goal.y = 355;
    } else {
        obstacles = [
            { x: 150, y: 100, width: 90, height: 18, speed: 2.5, direction: 1, min: 100, max: 300 },
            { x: 350, y: 180, width: 90, height: 18, speed: 2.8, direction: -1, min: 280, max: 480 },
            { x: 120, y: 280, width: 90, height: 18, speed: 2.4, direction: 1, min: 80, max: 300 },
            { x: 350, y: 350, width: 90, height: 18, speed: 2.6, direction: -1, min: 280, max: 480 }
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
    particles = [];

    updateDisplays();
}

// CREATE PAUSE SCREEN
const pauseOverlay = document.createElement("div");

pauseOverlay.id = "pauseOverlay";
pauseOverlay.style.cssText = `
    display: none;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(15, 25, 55, 0.95);
    color: white;
    padding: 30px;
    border-radius: 15px;
    text-align: center;
    z-index: 10;
    min-width: 220px;
`;

pauseOverlay.innerHTML = `
    <h2 style="margin-top:0;">Game Paused</h2>
    <p>Your game is safely paused.</p>
    <button id="resumeBtn" style="
        padding: 12px 25px;
        background: #20a45b;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-size: 16px;
    ">Resume</button>
`;

gameScreen.style.position = "relative";
gameScreen.appendChild(pauseOverlay);

document.getElementById("resumeBtn").addEventListener("click", resumeGame);

// PAUSE BUTTON
let pauseBtn = document.getElementById("pauseBtn");

if (!pauseBtn) {
    pauseBtn = document.createElement("button");
    pauseBtn.id = "pauseBtn";
    pauseBtn.textContent = "⏸ Pause";
    pauseBtn.style.cssText = `
        padding: 8px 15px;
        border: none;
        border-radius: 7px;
        background: #34495e;
        color: white;
        cursor: pointer;
        margin: 5px;
    `;

    gameScreen.insertBefore(pauseBtn, canvas);
}

pauseBtn.addEventListener("click", togglePause);

// NEXT LEVEL BUTTON
let nextLevelBtn = document.getElementById("nextLevelBtn");

if (!nextLevelBtn) {
    nextLevelBtn = document.createElement("button");
    nextLevelBtn.id = "nextLevelBtn";
    nextLevelBtn.textContent = "Next Level";
    nextLevelBtn.style.cssText = `
        padding: 12px 25px;
        margin: 10px;
        border: none;
        border-radius: 8px;
        background: #168b65;
        color: white;
        font-size: 16px;
        cursor: pointer;
    `;

    resultScreen.appendChild(nextLevelBtn);
}

nextLevelBtn.addEventListener("click", () => {
    if (level === 1) {
        level = 2;
        startGame();
    }
});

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

// START GAME
function startGame() {
    clearInterval(timerInterval);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    createLevel(level);

    homeScreen.style.display = "none";
    resultScreen.style.display = "none";
    gameScreen.style.display = "block";

    instructionBox.style.display = "none";
    pauseOverlay.style.display = "none";
    nextLevelBtn.style.display = "none";
    pauseBtn.style.display = "inline-block";

    gameRunning = true;
    isPaused = false;

    updateDisplays();
    gameLoop();

    timerInterval = setInterval(() => {
        if (!gameRunning || isPaused) return;

        time--;
        updateDisplays();

        if (time <= 0) {
            endGame(false, "Time is up! Try again.");
        }
    }, 1000);
}

// PAUSE GAME
function togglePause() {
    if (!gameRunning) return;

    if (isPaused) {
        resumeGame();
    } else {
        pauseGame();
    }
}

function pauseGame() {
    if (!gameRunning || isPaused) return;

    isPaused = true;

    pauseOverlay.style.display = "block";
    pauseBtn.textContent = "▶ Resume";

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
}

function resumeGame() {
    if (!gameRunning || !isPaused) return;

    isPaused = false;

    pauseOverlay.style.display = "none";
    pauseBtn.textContent = "⏸ Pause";

    gameLoop();
}

// DISPLAY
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

        livesDisplay.parentElement.appendChild(levelDisplay);
    }

    levelDisplay.textContent = "Level: " + level;
}

// BOAT MOVEMENT
function moveBoat() {
    if (keys["arrowup"] || keys["w"]) boat.y -= boat.speed;
    if (keys["arrowdown"] || keys["s"]) boat.y += boat.speed;
    if (keys["arrowleft"] || keys["a"]) boat.x -= boat.speed;
    if (keys["arrowright"] || keys["d"]) boat.x += boat.speed;

    boat.x = Math.max(0, Math.min(canvas.width - boat.width, boat.x));
    boat.y = Math.max(0, Math.min(canvas.height - boat.height, boat.y));
}

// PARTICLES
function createParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            size: Math.random() * 4 + 2,
            life: 35,
            color
        });
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        p.size *= 0.97;

        if (p.life <= 0 || p.size < 0.5) {
            particles.splice(i, 1);
        }
    }
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = p.life / 35;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

// OBSTACLES
function updateObstacles() {
    obstacles.forEach(obstacle => {
        obstacle.x += obstacle.speed * obstacle.direction;

        if (obstacle.x <= obstacle.min || obstacle.x + obstacle.width >= obstacle.max) {
            obstacle.direction *= -1;
        }
    });
}

function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function checkCollision() {
    if (hitCooldown > 0) {
        hitCooldown--;
        return;
    }

    for (const obstacle of obstacles) {
        if (isColliding(boat, obstacle)) {
            if (shieldTime > 0) return;

            createParticles(
                boat.x + boat.width / 2,
                boat.y + boat.height / 2,
                "#ffffff",
                22
            );

            lives--;
            hitCooldown = 60;

            boat.x = 55;
            boat.y = 55;

            updateDisplays();

            if (lives <= 0) {
                endGame(false, "You lost all your lives!");
            }

            return;
        }
    }
}

// COINS
function collectCoins() {
    coins.forEach(coin => {
        if (coin.collected) return;

        const distance = Math.hypot(
            boat.x + boat.width / 2 - coin.x,
            boat.y + boat.height / 2 - coin.y
        );

        if (distance < 22) {
            coin.collected = true;
            score += 10;
            createParticles(coin.x, coin.y, "#ffd700", 18);
            updateDisplays();
        }
    });

    if (coins.every(coin => coin.collected) && !allCoinsBonusGiven) {
        score += 20;
        allCoinsBonusGiven = true;
        updateDisplays();
    }
}

// POWER UPS
function collectPowerUps() {
    powerUps.forEach(power => {
        if (power.collected) return;

        const distance = Math.hypot(
            boat.x + boat.width / 2 - power.x,
            boat.y + boat.height / 2 - power.y
        );

        if (distance < 25) {
            power.collected = true;
            score += 15;

            createParticles(power.x, power.y, "#7df9ff", 20);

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

function updateProtection() {
    if (shieldTime > 0) shieldTime--;

    if (speedTime > 0) {
        speedTime--;

        if (speedTime === 0) {
            boat.speed = boat.normalSpeed;
        }
    }
}

// GOAL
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

// BACKGROUND
function drawBackground() {
    waterFrame += 0.035;

    ctx.fillStyle = level === 1 ? "#80d9e8" : "#25234f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = level === 1
        ? "rgba(255,255,255,0.45)"
        : "rgba(180,180,255,0.3)";

    ctx.lineWidth = 2;

    for (let y = 35; y < canvas.height; y += 55) {
        ctx.beginPath();

        for (let x = 0; x <= canvas.width; x += 5) {
            const waveY = y + Math.sin(x * 0.025 + waterFrame) * 4;

            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
        }

        ctx.stroke();
    }

    drawLilyPad(80, 100, waterFrame);
    drawLilyPad(500, 120, waterFrame + 1);
    drawLilyPad(90, 350, waterFrame + 2);
    drawLilyPad(480, 300, waterFrame + 3);

    if (level === 1) {
        ctx.beginPath();
        ctx.arc(550, 35, 18, 0, Math.PI * 2);
        ctx.fillStyle = "#ffdf65";
        ctx.fill();
    } else {
        ctx.beginPath();
        ctx.arc(530, 55, 23, 0, Math.PI * 2);
        ctx.fillStyle = "#fff3bd";
        ctx.fill();

        drawStar(70, 50, waterFrame);
        drawStar(180, 35, waterFrame + 1);
        drawStar(300, 80, waterFrame + 2);
        drawStar(420, 45, waterFrame + 3);
        drawStar(570, 150, waterFrame + 4);
        drawStar(100, 200, waterFrame + 5);
        drawStar(500, 250, waterFrame + 6);
    }
}

function drawLilyPad(x, y, offset) {
    const floatingY = Math.sin(offset) * 4;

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

function drawStar(x, y, offset) {
    const brightness = 0.4 + Math.abs(Math.sin(offset)) * 0.6;

    ctx.save();
    ctx.globalAlpha = brightness;
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// BOAT DRAW
function drawBoat() {
    ctx.save();

    if (hitCooldown > 0 && Math.floor(hitCooldown / 6) % 2 === 0) {
        ctx.globalAlpha = 0.5;
    }

    if (shieldTime > 0) {
        ctx.beginPath();
        ctx.arc(boat.x + 19, boat.y + 12, 27, 0, Math.PI * 2);
        ctx.strokeStyle = "#1677ff";
        ctx.lineWidth = 4;
        ctx.stroke();
    }

    if (speedTime > 0) {
        ctx.beginPath();
        ctx.arc(boat.x + 19, boat.y + 12, 32, 0, Math.PI * 2);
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

// GOAL DRAW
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

// COINS DRAW
function drawCoins() {
    coins.forEach(coin => {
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

// POWER UPS DRAW
function drawPowerUps() {
    powerUps.forEach(power => {
        if (power.collected) return;

        ctx.beginPath();
        ctx.arc(power.x, power.y, 13, 0, Math.PI * 2);

        if (power.type === "heart") ctx.fillStyle = "#ff4b6e";
        else if (power.type === "shield") ctx.fillStyle = "#1677ff";
        else ctx.fillStyle = "#ffcc00";

        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";

        if (power.type === "heart") ctx.fillText("+", power.x, power.y + 5);
        else if (power.type === "shield") ctx.fillText("S", power.x, power.y + 5);
        else ctx.fillText("⚡", power.x, power.y + 5);
    });
}

// OBSTACLES DRAW
function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.fillStyle = "#654321";
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

        ctx.fillStyle = "#9b6b35";
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, 5);
    });
}

// END GAME
function endGame(won, message) {
    if (!gameRunning) return;

    gameRunning = false;
    isPaused = false;

    clearInterval(timerInterval);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    pauseOverlay.style.display = "none";
    pauseBtn.style.display = "none";

    gameScreen.style.display = "none";
    resultScreen.style.display = "block";

    resultTitle.textContent = won ? "Congratulations!" : "Game Over";
    resultMessage.textContent = message;
    finalScore.textContent = "Final Score: " + score;

    nextLevelBtn.style.display =
        won && level === 1 ? "inline-block" : "none";
}

// HOME
function goHome() {
    gameRunning = false;
    isPaused = false;

    clearInterval(timerInterval);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    pauseOverlay.style.display = "none";

    resultScreen.style.display = "none";
    gameScreen.style.display = "none";
    homeScreen.style.display = "block";

    nextLevelBtn.style.display = "none";
}

// MAIN GAME LOOP
function gameLoop() {
    if (!gameRunning || isPaused) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();

    moveBoat();
    updateObstacles();
    updateProtection();

    if (Math.random() < 0.25) {
        createParticles(
            boat.x + boat.width / 2,
            boat.y + boat.height,
            "#d9faff",
            2
        );
    }

    checkCollision();

    if (!gameRunning) return;

    collectCoins();
    collectPowerUps();
    checkGoal();

    updateParticles();

    drawGoal();
    drawCoins();
    drawPowerUps();
    drawObstacles();
    drawParticles();
    drawBoat();

    animationId = requestAnimationFrame(gameLoop);
}
