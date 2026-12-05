
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// SCREENS
const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");
const instructionBox = document.getElementById("instructionBox");
const pauseOverlay = document.getElementById("pauseOverlay");

// BUTTONS
const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const quitBtn = document.getElementById("quitBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const homeBtn = document.getElementById("homeBtn");

// DISPLAYS
const levelDisplay = document.getElementById("levelDisplay");
const livesDisplay = document.getElementById("livesDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const finalScore = document.getElementById("finalScore");
const coinSummary = document.getElementById("coinSummary");

// GAME VARIABLES
let level = 1;
let score = 0;
let lives = 3;
let time = 60;
let collectedCoins = 0;

let gameRunning = false;
let isPaused = false;

let animationId = null;
let timerInterval = null;

let shieldTime = 0;
let speedTime = 0;
let hitCooldown = 0;
let waterFrame = 0;

let particles = [];
let allCoinsBonusGiven = false;

const boat = {
    x: 35,
    y: 35,
    width: 38,
    height: 25,
    speed: 3.5,
    normalSpeed: 3.5
};

const goal = {
    x: 535,
    y: 355,
    radius: 23
};

const keys = {};

let obstacles = [];
let coins = [];
let powerUps = [];

// INSTRUCTIONS
instructionsBtn.addEventListener("click", () => {
    instructionBox.classList.remove("hidden");
});

closeInstructionsBtn.addEventListener("click", () => {
    instructionBox.classList.add("hidden");
});

// KEYBOARD
document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;

    if (key === "p" && gameRunning) {
        togglePause();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

// BUTTONS
startBtn.addEventListener("click", () => {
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

nextLevelBtn.addEventListener("click", () => {
    if (level === 1) {
        level = 2;
        startGame();
    }
});

homeBtn.addEventListener("click", goHome);
quitBtn.addEventListener("click", goHome);

pauseBtn.addEventListener("click", togglePause);
resumeBtn.addEventListener("click", resumeGame);

// CREATE OBSTACLE
function makeObstacle(x, y, w, h, speed, min, max, movement) {
    return {
        x, y, w, h, speed,
        min, max,
        direction: 1,
        movement,
        originalX: x,
        originalY: y,
        phase: Math.random() * Math.PI * 2
    };
}

// LEVEL SETUP
function createLevel() {

    time = level === 1 ? 60 : 30;

    if (level === 1) {

        goal.x = 535;
        goal.y = 355;

        obstacles = [
            makeObstacle(130, 100, 85, 17, 1.5, 100, 300, "horizontal"),
            makeObstacle(330, 170, 85, 17, 1.7, 280, 490, "horizontal"),
            makeObstacle(100, 245, 85, 17, 1.4, 80, 300, "horizontal"),
            makeObstacle(350, 300, 85, 17, 1.6, 300, 500, "horizontal"),
            makeObstacle(200, 370, 85, 17, 1.3, 150, 400, "horizontal")
        ];

    } else {

        goal.x = 565;
        goal.y = 385;

        obstacles = [
            makeObstacle(110, 90, 90, 18, 2.2, 80, 300, "horizontal"),
            makeObstacle(350, 130, 90, 18, 2.5, 280, 500, "horizontal"),
            makeObstacle(120, 180, 90, 18, 2.4, 80, 300, "horizontal"),
            makeObstacle(350, 225, 90, 18, 2.6, 280, 500, "horizontal"),
            makeObstacle(100, 275, 90, 18, 2.3, 70, 300, "horizontal"),
            makeObstacle(350, 325, 90, 18, 2.7, 280, 500, "horizontal"),
            makeObstacle(200, 385, 80, 18, 2.1, 150, 400, "horizontal"),

            // Extra zigzag and vertical movement
            makeObstacle(245, 145, 65, 16, 2.0, 100, 260, "vertical"),
            makeObstacle(480, 210, 65, 16, 2.3, 150, 300, "vertical")
        ];
    }

    // COINS
    coins = [
        { x: 150, y: 55, collected: false },
        { x: 300, y: 65, collected: false },
        { x: 490, y: 160, collected: false },
        { x: 250, y: 230, collected: false },
        { x: 470, y: 350, collected: false }
    ];

    // POWER UPS
    powerUps = [
        { x: 350, y: 55, type: "heart", collected: false },
        { x: 70, y: 200, type: "shield", collected: false },
        { x: 500, y: 260, type: "speed", collected: false }
    ];

    boat.x = 35;
    boat.y = 35;
    boat.speed = boat.normalSpeed;

    shieldTime = 0;
    speedTime = 0;
    hitCooldown = 0;
    collectedCoins = 0;
    allCoinsBonusGiven = false;
    particles = [];

    updateDisplays();
}

// START GAME
function startGame() {

    clearInterval(timerInterval);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    createLevel();

    homeScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    instructionBox.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    nextLevelBtn.classList.add("hidden");

    gameRunning = true;
    isPaused = false;

    pauseBtn.textContent = "⏸ Pause";

    updateDisplays();
    gameLoop();

    timerInterval = setInterval(() => {

        if (!gameRunning || isPaused) return;

        time--;
        updateDisplays();

        if (time <= 0) {
            endGame(false, "Time is over! Try again.");
        }

    }, 1000);
}

// DISPLAY
function updateDisplays() {
    levelDisplay.textContent = "Level: " + level;
    livesDisplay.textContent = "Lives: " + lives;
    timerDisplay.textContent = "Time: " + time;
    scoreDisplay.textContent = "Score: " + score;
}

// PAUSE
function togglePause() {
    if (!gameRunning) return;

    if (isPaused) {
        resumeGame();
    } else {
        isPaused = true;
        pauseOverlay.classList.remove("hidden");
        pauseBtn.textContent = "▶ Resume";

        Object.keys(keys).forEach(key => keys[key] = false);
    }
}

function resumeGame() {
    if (!gameRunning || !isPaused) return;

    isPaused = false;
    pauseOverlay.classList.add("hidden");
    pauseBtn.textContent = "⏸ Pause";

    gameLoop();
}

// MOVEMENT
function moveBoat() {

    if (keys["arrowup"] || keys["w"]) boat.y -= boat.speed;
    if (keys["arrowdown"] || keys["s"]) boat.y += boat.speed;
    if (keys["arrowleft"] || keys["a"]) boat.x -= boat.speed;
    if (keys["arrowright"] || keys["d"]) boat.x += boat.speed;

    boat.x = Math.max(0, Math.min(canvas.width - boat.width, boat.x));
    boat.y = Math.max(0, Math.min(canvas.height - boat.height, boat.y));
}

// OBSTACLE MOVEMENT
function updateObstacles() {

    obstacles.forEach(obstacle => {

        if (obstacle.movement === "horizontal") {

            obstacle.x += obstacle.speed * obstacle.direction;

            if (
                obstacle.x <= obstacle.min ||
                obstacle.x + obstacle.w >= obstacle.max
            ) {
                obstacle.direction *= -1;
            }

        } else {

            obstacle.phase += 0.025;
            obstacle.y = obstacle.originalY + Math.sin(obstacle.phase) * 55;
        }
    });
}

// COLLISION
function isColliding(a, b) {
    return (
        a.x < b.x + b.w &&
        a.x + a.width > b.x &&
        a.y < b.y + b.h &&
        a.y + a.height > b.y
    );
}

function checkObstacleCollision() {

    if (hitCooldown > 0) {
        hitCooldown--;
        return;
    }

    if (shieldTime > 0) return;

    for (const obstacle of obstacles) {

        if (isColliding(boat, obstacle)) {

            lives--;
            hitCooldown = 70;

            createParticles(
                boat.x + boat.width / 2,
                boat.y + boat.height / 2,
                "#ffffff",
                20
            );

            boat.x = 35;
            boat.y = 35;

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
            collectedCoins++;
            score += 10;

            createParticles(coin.x, coin.y, "#ffd700", 15);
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

            createParticles(power.x, power.y, "#7df9ff", 18);

            if (power.type === "heart") {
                lives = Math.min(5, lives + 1);
            }

            if (power.type === "shield") {
                shieldTime = 300;
            }

            if (power.type === "speed") {
                speedTime = 300;
                boat.speed = 6;
            }

            updateDisplays();
        }
    });
}

function updatePowerUps() {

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
            endGame(true, "You completed both levels! Grand Victory!");
        }
    }
}

// BACKGROUND
function drawBackground() {

    waterFrame += 0.035;

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);

    if (level === 1) {
        gradient.addColorStop(0, "#75d6e8");
        gradient.addColorStop(1, "#2389a5");
    } else {
        gradient.addColorStop(0, "#30285d");
        gradient.addColorStop(1, "#101b45");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;

    for (let y = 35; y < canvas.height; y += 50) {

        ctx.beginPath();

        for (let x = 0; x <= canvas.width; x += 5) {

            const wave = y + Math.sin(x * 0.025 + waterFrame) * 4;

            if (x === 0) ctx.moveTo(x, wave);
            else ctx.lineTo(x, wave);
        }

        ctx.stroke();
    }

    drawLilyPad(75, 120);
    drawLilyPad(520, 100);
    drawLilyPad(80, 350);
    drawLilyPad(490, 300);

    if (level === 2) {
        drawStar(70, 50);
        drawStar(180, 35);
        drawStar(300, 80);
        drawStar(430, 45);
        drawStar(550, 170);
    }
}

function drawLilyPad(x, y) {

    const float = Math.sin(waterFrame + x) * 3;

    ctx.beginPath();
    ctx.ellipse(x, y + float, 20, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#238b45";
    ctx.fill();

    ctx.strokeStyle = "#145d32";
    ctx.stroke();
}

function drawStar(x, y) {

    ctx.globalAlpha = 0.5 + Math.abs(Math.sin(waterFrame + x)) * 0.5;
    ctx.fillStyle = "white";

    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
}

// BOAT
function drawBoat() {

    ctx.save();

    if (hitCooldown > 0 && Math.floor(hitCooldown / 6) % 2 === 0) {
        ctx.globalAlpha = 0.4;
    }

    if (shieldTime > 0) {
        ctx.beginPath();
        ctx.arc(boat.x + 19, boat.y + 12, 28, 0, Math.PI * 2);
        ctx.strokeStyle = "#168bff";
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

    ctx.fillStyle = "white";
    ctx.fillRect(boat.x + 17, boat.y - 12, 3, 13);

    ctx.fillStyle = "#fff0b5";

    ctx.beginPath();
    ctx.moveTo(boat.x + 19, boat.y - 10);
    ctx.lineTo(boat.x + 19, boat.y);
    ctx.lineTo(boat.x + 32, boat.y);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

// GOAL
function drawGoal() {

    const pulse = Math.sin(waterFrame * 3) * 3;

    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius + pulse, 0, Math.PI * 2);
    ctx.fillStyle = "#1aaf65";
    ctx.fill();

    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "white";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("G", goal.x, goal.y + 5);
}

// OBSTACLES
function drawObstacles() {

    obstacles.forEach(obstacle => {

        ctx.fillStyle = "#75431f";
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);

        ctx.fillStyle = "#c18b4a";
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, 5);
    });
}

// COINS
function drawCoins() {

    coins.forEach(coin => {

        if (coin.collected) return;

        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#ffd700";
        ctx.fill();

        ctx.strokeStyle = "#a87500";
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

// POWER UPS
function drawPowerUps() {

    powerUps.forEach(power => {

        if (power.collected) return;

        ctx.beginPath();
        ctx.arc(power.x, power.y, 13, 0, Math.PI * 2);

        ctx.fillStyle =
            power.type === "heart" ? "#ff4b6e" :
            power.type === "shield" ? "#1677ff" : "#ffcc00";

        ctx.fill();

        ctx.fillStyle = "white";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";

        const symbol =
            power.type === "heart" ? "+" :
            power.type === "shield" ? "S" : "⚡";

        ctx.fillText(symbol, power.x, power.y + 5);
    });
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
            life: 30,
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

        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

function drawParticles() {

    particles.forEach(p => {

        ctx.globalAlpha = p.life / 30;
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

// END GAME
function endGame(won, message) {

    if (!gameRunning) return;

    gameRunning = false;
    isPaused = false;

    clearInterval(timerInterval);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    gameScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    pauseOverlay.classList.add("hidden");

    if (won && level === 2) {
        resultTitle.textContent = "🏆 GRAND VICTORY!";
    } else if (won) {
        resultTitle.textContent = "🎉 LEVEL COMPLETED!";
    } else {
        resultTitle.textContent = "GAME OVER";
    }

    resultMessage.textContent = message;
    finalScore.textContent = "Final Score: " + score;
    coinSummary.textContent = "Coins Collected: " + collectedCoins + " / 5";

    nextLevelBtn.classList.toggle("hidden", !(won && level === 1));
}

// HOME
function goHome() {

    gameRunning = false;
    isPaused = false;

    clearInterval(timerInterval);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    resultScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");

    instructionBox.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
}

// GAME LOOP
function gameLoop() {

    if (!gameRunning || isPaused) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();

    moveBoat();
    updateObstacles();
    updatePowerUps();

    checkObstacleCollision();

    if (!gameRunning) return;

    collectCoins();
    collectPowerUps();
    checkGoal();

    if (!gameRunning) return;

    updateParticles();

    drawGoal();
    drawCoins();
    drawPowerUps();
    drawObstacles();
    drawParticles();
    drawBoat();

    animationId = requestAnimationFrame(gameLoop);
}
