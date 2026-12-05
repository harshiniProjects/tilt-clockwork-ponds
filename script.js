
const playBtn = document.getElementById("playBtn");
const helpBtn = document.getElementById("helpBtn");
const instructions = document.getElementById("instructions");

playBtn.addEventListener("click", function() {
    alert("Welcome to Tilt Clockwork Ponds!");
});

helpBtn.addEventListener("click", function() {
    if (instructions.style.display === "block") {
        instructions.style.display = "none";
    } else {
        instructions.style.display = "block";
    }
});
