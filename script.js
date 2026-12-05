
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function drawPond() {

    // Water background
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

drawPond();

console.log("Phase 3: Pond Background Loaded!");
