const dino = document.getElementById("dino");
const game = document.querySelector(".game");
const scoreDisplay = document.getElementById("score");
const gameOverScreen = document.getElementById("game-over");
const finalScoreDisplay = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");

const cactusContainer = document.createElement("div");
game.appendChild(cactusContainer);

let isJumping = false;
let score = 0;
let speed = 3.7;
let cactusList = [];
let gameLoop;
let isGameOver = false;
let disableClick = false; // mobil versiyada click ni vaqtincha o‘chirib turish

// High score (saved in localStorage)
let highScore = parseInt(localStorage.getItem("highScore")) || 0;
updateScoreDisplay();

// Jump with keyboard (Space)
document.addEventListener("keydown", (e) => {
  if (isGameOver) return;
  if (e.code === "Space" && !isJumping) {
    jump();
  }
});

// Jump with mouse/touch click
game.addEventListener("click", () => {
  if (isGameOver) return;
  
  // faqat mobil ekranlarda click tez-tez ishlamasligi uchun cheklash
  if (window.innerWidth <= 480) {
    if (disableClick) return;
    disableClick = true;
    setTimeout(() => disableClick = false, 400); // 0.4s kutish
  }
  
  if (!isJumping) {
    jump();
  }
});

function jump() {
  if (isGameOver) return;
  isJumping = true;

  let upInterval = setInterval(() => {
    if (isGameOver) { clearInterval(upInterval); return; }

    let pos = parseInt(window.getComputedStyle(dino).bottom);
    if (pos >= 130) {
      clearInterval(upInterval);

      let downInterval = setInterval(() => {
        if (isGameOver) { clearInterval(downInterval); return; }

        pos = parseInt(window.getComputedStyle(dino).bottom);
        if (pos <= 0) {
          clearInterval(downInterval);
          isJumping = false;
        } else {
          dino.style.bottom = pos - 5 + "px";
        }
      }, 20);
    } else {
      dino.style.bottom = pos + 5 + "px";
    }
  }, 20);
}

function spawnCactusSet() {
  cactusContainer.innerHTML = "";
  cactusList = [];

  let count = Math.floor(Math.random() * 3) + 1;
  let offset = 600;

  for (let i = 0; i < count; i++) {
    const cactus = document.createElement("div");
    cactus.classList.add("cactusDynamic");

    let width = Math.floor(Math.random() * 20) + 15;
    let height = Math.floor(Math.random() * 20) + 25;
    cactus.style.width = width + "px";
    cactus.style.height = height + "px";
    cactus.style.left = offset + "px";

    cactusContainer.appendChild(cactus);
    cactusList.push({ el: cactus, left: offset, width, height });
    offset += width + 20;
  }
}

function gameOver() {
  isGameOver = true;  

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("highScore", highScore);
  }

  finalScoreDisplay.innerText = `Score: ${score}\nHigh Score: ${highScore}`;
  gameOverScreen.style.display = "flex";
  dino.classList.add("stop");
  clearInterval(gameLoop);
  speed = 3.7;
}

restartBtn.addEventListener("click", () => {
  isGameOver = false;
  isJumping = false;
  gameOverScreen.style.display = "none";
  score = 0;
  updateScoreDisplay();
  dino.classList.remove("stop");
  dino.style.bottom = "0px";
  spawnCactusSet();
  startGameLoop();
});

function startGameLoop() {
  gameLoop = setInterval(() => {
    if (isGameOver) return;

    speed += 0.005;
    if (speed > 12) speed = 12;

    cactusList.forEach((c) => {
      c.left -= speed;
      c.el.style.left = c.left + "px";
    });

    if (cactusList.length && cactusList[cactusList.length - 1].left < -50) {
      score++;
      updateScoreDisplay();
      spawnCactusSet();
    }

    let dinoRect = dino.getBoundingClientRect();

    cactusList.forEach((c) => {
      let cactusRect = c.el.getBoundingClientRect();

      if (
        dinoRect.right > cactusRect.left &&
        dinoRect.left < cactusRect.right &&
        dinoRect.bottom > cactusRect.top &&
        dinoRect.top < cactusRect.bottom
      ) {
        gameOver();
      }
    });
  }, 20);
}

function updateScoreDisplay() {
  scoreDisplay.innerText = `Score: ${score} | High Score: ${highScore}`;
}

spawnCactusSet();
startGameLoop();