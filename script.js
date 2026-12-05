
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Pond background
function drawPond() {
    ctx.fillStyle = "#318da0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Water ripples
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.ellipse(
            50 + i * 45,
            50 + (i % 5) * 65,
            18,
            7,
            0,
            0,
            Math.PI * 2
        );
        ctx.stroke();
    }

    // Lily pads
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

// Boat character
const boat = {
    x: 300,
    y: 240,
    width: 75,
    height: 35
};

function drawBoat() {

    // Boat shadow
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(
        boat.x,
        boat.y + 12,
        42,
        15,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Boat body
    ctx.fillStyle = "#9b572b";
    ctx.beginPath();
    ctx.moveTo(boat.x - 40, boat.y - 10);
    ctx.lineTo(boat.x + 40, boat.y - 10);
    ctx.lineTo(boat.x + 25, boat.y + 15);
    ctx.lineTo(boat.x - 25, boat.y + 15);
    ctx.closePath();
    ctx.fill();

    // Boat outline
    ctx.strokeStyle = "#5b321b";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Boat seat
    ctx.fillStyle = "#e2b77a";
    ctx.fillRect(boat.x - 12, boat.y - 12, 24, 8);

    // Paddle
    ctx.strokeStyle = "#5b321b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(boat.x - 45, boat.y - 15);
    ctx.lineTo(boat.x - 55, boat.y + 15);
    ctx.stroke();
}

// Draw game
function drawGame() {
    drawPond();
    drawBoat();
}

drawGame();

console.log("Phase 4: Boat Character Created!");
