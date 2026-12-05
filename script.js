
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");
const instructionBox = document.getElementById("instructionBox");

const livesDisplay = document.getElementById("livesDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");

const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const finalScore = document.getElementById("finalScore");

// GAME SETTINGS
let lives = 3;
let timeLeft = 60;
let score = 0;
let gameRunning = false;

let invincible = false;
let invincibleFrames = 0;

let shieldActive = false;
let shieldTime = 0;

let timerInterval = null;
let animationFrame = null;
let bonusAwarded = false;

// BOAT
const boat = {
    x: 55,
    y: 55,
    width: 38,
    height: 25,
    speed: 3.5
};

// GOAL
const goal = {
    x: 535,
    y: 355,
    radius: 23
};

// OBSTACLES
const obstacles = [
    {
        x: 175, y: 110,
        width: 85, height: 18,
        speed: 1.5, direction: 1,
        min: 130, max: 300
    },
    {
        x: 340, y: 220,
        width: 85, height: 18,
        speed: 1.8, direction: -1,
        min: 280, max: 480
    },
    {
        x: 150, y: 315,
        width: 85, height: 18,
        speed: 1.3, direction: 1,
        min: 100, max: 300
    }
];

// COINS
const coins = [
    { x: 150, y: 55, collected: false },
    { x: 300, y: 65, collected: false },
    { x: 450, y: 165, collected: false },
    { x: 270, y: 270, collected: false },
    { x: 430, y: 355, collected: false }
];

// PHASE 18 - POWER UPS
const powerUps = [
    {
        x: 350,
        y: 65,
        type: "heart",
        collected: false
    },
    {
        x: 100,
        y: 250,
        type: "shield",
        collected: false
    }
];

// KEYBOARD
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

// BUTTON EVENTS
document.getElementById("instructionsBtn").addEventListener("click", () => {
    instructionBox.style.display = "flex";
});

document.getElementById("closeInstructionsBtn").addEventListener("click", () => {
    instructionBox.style.display = "none";
});

document.getElementById("startBtn").addEventListener("click", startGame);
document.getElementById("restartBtn").addEventListener("click", startGame);
document.getElementById("playAgainBtn").addEventListener("click", startGame);
document.getElementById("homeBtn").addEventListener("click", goHome);

// KEYBOARD EVENTS
document.addEventListener("keydown", event => {
    if (keys.hasOwnProperty(event.key) && gameRunning) {
        event.preventDefault();
        keys[event.key] = true;
    }
});

document.addEventListener("keyup", event => {
    if (keys.hasOwnProperty(event.key)) {
        keys[event.key] = false;
    }
});

function clearKeys() {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
}

// START GAME
function startGame() {
    clearInterval(timerInterval);

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    lives = 3;
    timeLeft = 60;
    score = 0;

    gameRunning = true;
    invincible = false;
    invincibleFrames = 0;

    shieldActive = false;
    shieldTime = 0;

    bonusAwarded = false;

    boat.x = 55;
    boat.y = 55;

    obstacles[0].x = 175;
    obstacles[0].direction = 1;

    obstacles[1].x = 340;
    obstacles[1].direction = -1;

    obstacles[2].x = 150;
    obstacles[2].direction = 1;

    coins.forEach(coin => {
        coin.collected = false;
    });

    powerUps.forEach(powerUp => {
        powerUp.collected = false;
    });

    updateDisplays();

    instructionBox.style.display = "none";
    homeScreen.style.display = "none";
    resultScreen.style.display = "none";
    gameScreen.style.display = "block";

    clearKeys();

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            endGame(false, "Time is over! Try again.");
        }
    }, 1000);

    gameLoop();
}

// UPDATE DISPLAY
function updateDisplays() {
    livesDisplay.textContent = lives;
    timerDisplay.textContent = timeLeft;
    scoreDisplay.textContent = score;
}

// HOME
function goHome() {
    gameRunning = false;

    clearInterval(timerInterval);

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    clearKeys();

    gameScreen.style.display = "none";
    resultScreen.style.display = "none";
    instructionBox.style.display = "none";
    homeScreen.style.display = "block";
}

// END GAME
function endGame(won, message) {
    if (!gameRunning) return;

    gameRunning = false;

    clearInterval(timerInterval);
    clearKeys();

    if (won) {
        resultTitle.textContent = "🎉 Level Completed!";
        resultMessage.textContent =
            "Amazing! You reached the goal successfully!";
    } else {
        resultTitle.textContent = "💔 Game Over!";
        resultMessage.textContent = message;
    }

    finalScore.textContent = "Final Score: " + score;

    gameScreen.style.display = "none";
    resultScreen.style.display = "block";
}

// MOVE BOAT
function moveBoat() {
    if (keys.ArrowUp) boat.y -= boat.speed;
    if (keys.ArrowDown) boat.y += boat.speed;
    if (keys.ArrowLeft) boat.x -= boat.speed;
    if (keys.ArrowRight) boat.x += boat.speed;

    boat.x = Math.max(25, Math.min(canvas.width - 25, boat.x));
    boat.y = Math.max(25, Math.min(canvas.height - 25, boat.y));
}

// UPDATE OBSTACLES
function updateObstacles() {
    obstacles.forEach(obstacle => {
        obstacle.x += obstacle.speed * obstacle.direction;

        if (
            obstacle.x <= obstacle.min ||
            obstacle.x + obstacle.width >= obstacle.max
        ) {
            obstacle.direction *= -1;
        }
    });
}

// CHECK OBSTACLE COLLISION
function checkCollision() {
    if (invincible || shieldActive) return;

    for (const obstacle of obstacles) {
        const boatLeft = boat.x - boat.width / 2;
        const boatRight = boat.x + boat.width / 2;
        const boatTop = boat.y - boat.height / 2;
        const boatBottom = boat.y + boat.height / 2;

        const hit =
            boatRight > obstacle.x &&
            boatLeft < obstacle.x + obstacle.width &&
            boatBottom > obstacle.y &&
            boatTop < obstacle.y + obstacle.height;

        if (hit) {
            lives--;
            livesDisplay.textContent = lives;

            if (lives <= 0) {
                endGame(false, "You lost all your lives!");
                return;
            }

            boat.x = 55;
            boat.y = 55;

            invincible = true;
            invincibleFrames = 70;

            break;
        }
    }
}

// INVINCIBILITY
function updateInvincibility() {
    if (invincible) {
        invincibleFrames--;

        if (invincibleFrames <= 0) {
            invincible = false;
        }
    }
}

// COIN COLLECTION
function collectCoins() {
    coins.forEach(coin => {
        if (coin.collected) return;

        const distance = Math.hypot(
            boat.x - coin.x,
            boat.y - coin.y
        );

        if (distance < 27) {
            coin.collected = true;
            score += 10;
            scoreDisplay.textContent = score;
        }
    });

    const allCollected = coins.every(coin => coin.collected);

    if (allCollected && !bonusAwarded) {
        score += 20;
        bonusAwarded = true;
        scoreDisplay.textContent = score;
    }
}

// PHASE 18 - POWER UP COLLECTION
function collectPowerUps() {
    powerUps.forEach(powerUp => {
        if (powerUp.collected) return;

        const distance = Math.hypot(
            boat.x - powerUp.x,
            boat.y - powerUp.y
        );

        if (distance < 28) {
            powerUp.collected = true;
            score += 15;

            if (powerUp.type === "heart") {
                lives = Math.min(5, lives + 1);
                livesDisplay.textContent = lives;
            }

            if (powerUp.type === "shield") {
                shieldActive = true;
                shieldTime = 300;
            }

            scoreDisplay.textContent = score;
        }
    });
}

// SHIELD TIMER
function updateShield() {
    if (shieldActive) {
        shieldTime--;

        if (shieldTime <= 0) {
            shieldActive = false;
        }
    }
}

// GOAL CHECK
function checkGoal() {
    const distance = Math.hypot(
        boat.x - goal.x,
        boat.y - goal.y
    );

    if (distance < goal.radius + 15) {
        endGame(true);
    }
}

// DRAW POND
function drawPond() {
    ctx.fillStyle = "#318da0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 1.5;

    for (let i = 0; i < 12; i++) {
        ctx.beginPath();

        ctx.ellipse(
            40 + i * 48,
            45 + (i % 5) * 75,
            17,
            6,
            0,
            0,
            Math.PI * 2
        );

        ctx.stroke();
    }

    const lilyPads = [
        { x: 120, y: 180 },
        { x: 450, y: 100 },
        { x: 300, y: 340 }
    ];

    lilyPads.forEach(pad => {
        ctx.fillStyle = "#398b50";

        ctx.beginPath();
        ctx.arc(pad.x, pad.y, 25, 0.3, Math.PI * 1.9);
        ctx.lineTo(pad.x, pad.y);
        ctx.fill();
    });

    ctx.strokeStyle = "#a5d6a7";
    ctx.lineWidth = 8;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
}

// DRAW OBSTACLES
function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.fillStyle = "rgba(0,0,0,0.2)";

        ctx.fillRect(
            obstacle.x + 3,
            obstacle.y + 5,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#966037";

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.strokeStyle = "#57351d";
        ctx.lineWidth = 3;

        ctx.strokeRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.strokeStyle = "#d7a16b";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(obstacle.x + 10, obstacle.y + 5);
        ctx.lineTo(
            obstacle.x + obstacle.width - 10,
            obstacle.y + 5
        );
        ctx.stroke();
    });
}

// DRAW COINS
function drawCoins() {
    coins.forEach(coin => {
        if (coin.collected) return;

        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 15, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,215,0,0.2)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = "#ffd700";
        ctx.fill();

        ctx.strokeStyle = "#b8860b";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#8b5a00";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", coin.x, coin.y);
    });
}

// DRAW POWER UPS
function drawPowerUps() {
    powerUps.forEach(powerUp => {
        if (powerUp.collected) return;

        ctx.beginPath();
        ctx.arc(powerUp.x, powerUp.y, 17, 0, Math.PI * 2);

        ctx.fillStyle = powerUp.type === "heart"
            ? "#ffb6c1"
            : "#b5dcff";

        ctx.fill();

        ctx.strokeStyle = powerUp.type === "heart"
            ? "#e63964"
            : "#2678c9";

        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.font = "bold 19px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            powerUp.type === "heart" ? "♥" : "S",
            powerUp.x,
            powerUp.y + 1
        );
    });
}

// DRAW GOAL
function drawGoal() {
    ctx.fillStyle = "rgba(164,232,91,0.25)";

    ctx.beginPath();
    ctx.arc(goal.x, goal.y, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a4e85b";

    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#145c46";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GOAL", goal.x, goal.y);
}

// DRAW BOAT
function drawBoat() {
    ctx.save();

    if (
        (invincible || shieldActive) &&
        Math.floor(Date.now() / 100) % 2 === 0
    ) {
        ctx.globalAlpha = 0.4;
    }

    if (shieldActive) {
        ctx.beginPath();
        ctx.arc(boat.x, boat.y, 34, 0, Math.PI * 2);
        ctx.strokeStyle = "#65d5ff";
        ctx.lineWidth = 4;
        ctx.stroke();
    }

    ctx.fillStyle = "rgba(0,0,0,0.2)";

    ctx.beginPath();
    ctx.ellipse(
        boat.x,
        boat.y + 10,
        25,
        9,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = "#9b572b";

    ctx.beginPath();
    ctx.moveTo(boat.x - 25, boat.y - 9);
    ctx.lineTo(boat.x + 25, boat.y - 9);
    ctx.lineTo(boat.x + 17, boat.y + 12);
    ctx.lineTo(boat.x - 17, boat.y + 12);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#5b321b";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#e2b77a";
    ctx.fillRect(boat.x - 7, boat.y - 11, 14, 6);

    ctx.restore();
}

// MAIN GAME LOOP
function gameLoop() {
    if (!gameRunning) return;

    moveBoat();
    updateObstacles();
    checkCollision();

    if (!gameRunning) return;

    updateInvincibility();
    updateShield();

    collectCoins();
    collectPowerUps();

    checkGoal();

    if (!gameRunning) return;

    drawPond();
    drawGoal();
    drawCoins();
    drawPowerUps();
    drawObstacles();
    drawBoat();

    animationFrame = requestAnimationFrame(gameLoop);
}

console.log("Phase 18: Power-Up System Loaded!");
