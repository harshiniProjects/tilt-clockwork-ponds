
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
const pauseBtn = document.getElementById("pauseBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const homeBtn = document.getElementById("homeBtn");

// DISPLAYS
const livesDisplay = document.getElementById("livesDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const levelDisplay = document.getElementById("levelDisplay");
const gameHeading = document.getElementById("gameHeading");

const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const finalScore = document.getElementById("finalScore");
const coinSummary = document.getElementById("coinSummary");

// GAME STATE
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

let waterFrame = 0;
let particles = [];
let collectedCoins = 0;
let allCoinsBonusGiven = false;

const keys = {};

const boat = {
    x: 35,
    y: 35,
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

let coins = [];
let powerUps = [];
let obstacles = [];

// KEYBOARD
document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;

    if (key === "p" && gameRunning) {
        togglePause();
    }
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

// BUTTON EVENTS
startBtn.addEventListener("click", function() {
    level = 1;
    score = 0;
    lives = 3;
    startGame();
});

instructionsBtn.addEventListener("click", function() {
    instructionBox.style.display = "flex";
});

closeInstructionsBtn.addEventListener("click", function() {
    instructionBox.style.display = "none";
});

pauseBtn.addEventListener("click", togglePause);

nextLevelBtn.addEventListener("click", function() {
    if (level === 1) {
        level = 2;
        startGame();
    }
});

playAgainBtn.addEventListener("click", function() {
    level = 1;
    score = 0;
    lives = 3;
    startGame();
});

homeBtn.addEventListener("click", goHome);

// CREATE LEVEL
function createLevel() {

    time = level === 1 ? 60 : 30;

    if (level === 1) {

        goal.x = 535;
        goal.y = 355;

        obstacles = [
            {
                x: 160, y: 115, width: 85, height: 18,
                speed: 1.5, direction: 1, min: 100, max: 310
            },
            {
                x: 350, y: 220, width: 85, height: 18,
                speed: 1.8, direction: -1, min: 270, max: 490
            },
            {
                x: 150, y: 320, width: 85, height: 18,
                speed: 1.3, direction: 1, min: 90, max: 310
            }
        ];

    } else {

        goal.x = 565;
        goal.y = 385;

        obstacles = [
            {
                x: 150, y: 105, width: 90, height: 18,
                speed: 2.2, direction: 1, min: 90, max: 310
            },
            {
                x: 350, y: 190, width: 90, height: 18,
                speed: 2.5, direction: -1, min: 270, max: 490
            },
            {
                x: 120, y: 285, width: 90, height: 18,
                speed: 2.2, direction: 1, min: 70, max: 310
            },
            {
                x: 350, y: 350, width: 90, height: 18,
                speed: 2.4, direction: -1, min: 270, max: 490
            }
        ];
    }

    // COINS
    coins = [
        { x: 145, y: 55, collected: false },
        { x: 300, y: 65, collected: false },
        { x: 470, y: 155, collected: false },
        { x: 270, y: 270, collected: false },
        { x: 450, y: 385, collected: false }
    ];

    // POWER UPS
    powerUps = [
        { x: 350, y: 65, type: "heart", collected: false },
        { x: 90, y: 245, type: "shield", collected: false },
        { x: 490, y: 270, type: "speed", collected: false }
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

    homeScreen.style.display = "none";
    resultScreen.style.display = "none";
    gameScreen.style.display = "block";
    instructionBox.style.display = "none";

    nextLevelBtn.style.display = "none";

    gameHeading.textContent = level === 1
        ? "🌞 Level 1 - Sunny Pond"
        : "🌙 Level 2 - Moonlight Pond";

    gameRunning = true;
    isPaused = false;

    pauseBtn.textContent = "⏸ Pause";
    pauseBtn.style.display = "inline-block";

    updateDisplays();
    gameLoop();

    timerInterval = setInterval(function() {

        if (!gameRunning || isPaused) return;

        time--;
        updateDisplays();

        if (time <= 0) {
            endGame(false, "Time is up! Try again.");
        }

    }, 1000);
}

// PAUSE
function togglePause() {

    if (!gameRunning) return;

    isPaused = !isPaused;

    if (isPaused) {
        pauseBtn.textContent = "▶ Resume";

        Object.keys(keys).forEach(function(key) {
            keys[key] = false;
        });

    } else {
        pauseBtn.textContent = "⏸ Pause";
        gameLoop();
    }
}

// DISPLAY
function updateDisplays() {
    livesDisplay.textContent = "❤️ Lives: " + lives;
    timerDisplay.textContent = "⏱ Time: " + time;
    scoreDisplay.textContent = "⭐ Score: " + score;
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
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            size: Math.random() * 4 + 2,
            life: 35,
            color: color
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

    particles.forEach(function(p) {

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

    obstacles.forEach(function(obstacle) {

        obstacle.x += obstacle.speed * obstacle.direction;

        if (
            obstacle.x <= obstacle.min ||
            obstacle.x + obstacle.width >= obstacle.max
        ) {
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

            lives--;
            hitCooldown = 60;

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

// COLLECT COINS
function collectCoins() {

    coins.forEach(function(coin) {

        if (coin.collected) return;

        const distance = Math.hypot(
            boat.x + boat.width / 2 - coin.x,
            boat.y + boat.height / 2 - coin.y
        );

        if (distance < 22) {

            coin.collected = true;
            collectedCoins++;
            score += 10;

            createParticles(coin.x, coin.y, "#ffd700", 18);
            updateDisplays();
        }
    });

    if (
        coins.every(coin => coin.collected) &&
        !allCoinsBonusGiven
    ) {
        score += 20;
        allCoinsBonusGiven = true;
        updateDisplays();
    }
}

// POWER UPS
function collectPowerUps() {

    powerUps.forEach(function(power) {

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

// POWER UP TIMER
function updateProtection() {

    if (shieldTime > 0) shieldTime--;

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
            endGame(true, "You completed both levels!");
        }
    }
}

// BACKGROUND
function drawBackground() {

    waterFrame += 0.035;

    ctx.fillStyle = level === 1 ? "#80d9e8" : "#25234f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = level === 1
        ? "rgba(255,255,255,0.4)"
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

    ctx.strokeStyle = "#145d32";
    ctx.stroke();

    ctx.restore();
}

function drawStar(x, y, offset) {

    ctx.save();
    ctx.globalAlpha = 0.4 + Math.abs(Math.sin(offset)) * 0.6;
    ctx.fillStyle = "white";

    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// DRAW BOAT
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

    ctx.fillStyle = "white";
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

    const pulse = Math.sin(waterFrame * 3) * 3;

    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius + pulse, 0, Math.PI * 2);
    ctx.fillStyle = "#20a45b";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius - 7, 0, Math.PI * 2);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "white";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText("G", goal.x, goal.y + 5);
}

// DRAW COINS
function drawCoins() {

    coins.forEach(function(coin) {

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

    powerUps.forEach(function(power) {

        if (power.collected) return;

        ctx.beginPath();
        ctx.arc(power.x, power.y, 13, 0, Math.PI * 2);

        ctx.fillStyle =
            power.type === "heart" ? "#ff4b6e" :
            power.type === "shield" ? "#1677ff" : "#ffcc00";

        ctx.fill();

        ctx.fillStyle = "white";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            power.type === "heart" ? "+" :
            power.type === "shield" ? "S" : "⚡",
            power.x,
            power.y + 5
        );
    });
}

// DRAW OBSTACLES
function drawObstacles() {

    obstacles.forEach(function(obstacle) {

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
    isPaused = false;

    clearInterval(timerInterval);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    gameScreen.style.display = "none";
    resultScreen.style.display = "block";

    pauseBtn.style.display = "none";

    if (won && level === 2) {
        resultTitle.textContent = "🏆 GRAND VICTORY!";
        resultMessage.textContent = "Amazing! You completed both levels!";
    } else if (won) {
        resultTitle.textContent = "🎉 LEVEL 1 COMPLETED!";
        resultMessage.textContent = message;
    } else {
        resultTitle.textContent = "GAME OVER";
        resultMessage.textContent = message;
    }

    finalScore.textContent = "Final Score: " + score;
    coinSummary.textContent = "Coins collected: " + collectedCoins + " / 5";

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
        animationId = null;
    }

    resultScreen.style.display = "none";
    gameScreen.style.display = "none";
    homeScreen.style.display = "block";

    pauseBtn.style.display = "inline-block";
}

// MAIN GAME LOOP
function gameLoop() {

    if (!gameRunning || isPaused) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();

    moveBoat();
    updateObstacles();
    updateProtection();

    checkCollision();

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
