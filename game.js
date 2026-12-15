const SIZE = 4;
let board = [];
let score = 0;
let won = false;
let keepPlaying = false;

const boardElement = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const bestElement = document.querySelector("#best");
const overlay = document.querySelector("#overlay");
const overlayTitle = document.querySelector("#overlay-title");
const overlayMessage = document.querySelector("#overlay-message");
const overlayButton = document.querySelector("#overlay-button");

bestElement.textContent = localStorage.getItem("2048-best") || "0";

function randomTile() {
  const empty = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (board[row][col] === 0) empty.push([row, col]);
    }
  }
  if (!empty.length) return;
  const [row, col] = empty[Math.floor(Math.random() * empty.length)];
  board[row][col] = Math.random() < 0.1 ? 4 : 2;
}

function newGame() {
  board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  score = 0;
  won = false;
  keepPlaying = false;
  overlay.hidden = true;
  randomTile();
  randomTile();
  render();
}

function render() {
  boardElement.innerHTML = "";
  board.flat().forEach((value) => {
    const tile = document.createElement("div");
    tile.className = "tile";
    if (value) {
      tile.textContent = value;
      tile.dataset.value = value > 2048 ? "super" : String(value);
    }
    boardElement.appendChild(tile);
  });
  scoreElement.textContent = score;

  const best = Math.max(Number(localStorage.getItem("2048-best") || 0), score);
  localStorage.setItem("2048-best", best);
  bestElement.textContent = best;
}

function slideLine(line) {
  const compact = line.filter((value) => value !== 0);
  const merged = [];

  for (let i = 0; i < compact.length; i++) {
    if (compact[i] === compact[i + 1]) {
      const value = compact[i] * 2;
      merged.push(value);
      score += value;
      if (value === 2048) won = true;
      i++;
    } else {
      merged.push(compact[i]);
    }
  }

  while (merged.length < SIZE) merged.push(0);
  return merged;
}

function move(direction) {
  const before = board.map((row) => [...row]);

  for (let index = 0; index < SIZE; index++) {
    let line;
    if (direction === "left") line = board[index];
    if (direction === "right") line = [...board[index]].reverse();
    if (direction === "up") line = board.map((row) => row[index]);
    if (direction === "down") line = board.map((row) => row[index]).reverse();

    const moved = slideLine(line);

    if (direction === "left") board[index] = moved;
    if (direction === "right") board[index] = [...moved].reverse();
    if (direction === "up") moved.forEach((value, row) => board[row][index] = value);
    if (direction === "down") moved.forEach((value, i) => board[SIZE - 1 - i][index] = value);
  }

  const changed = before.some((row, r) => row.some((value, c) => value !== board[r][c]));
  if (!changed) return;

  randomTile();
  render();

  if (won && !keepPlaying) {
    keepPlaying = true;
    showOverlay("You made 2048!", "Keep going or start a new game.", "Keep Playing");
    overlayButton.onclick = () => { overlay.hidden = true; };
  } else if (!hasMoves()) {
    showOverlay("Game over!", `Final score: ${score}`, "Try Again");
    overlayButton.onclick = newGame;
  }
}

function hasMoves() {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (board[row][col] === 0) return true;
      if (col + 1 < SIZE && board[row][col] === board[row][col + 1]) return true;
      if (row + 1 < SIZE && board[row][col] === board[row + 1][col]) return true;
    }
  }
  return false;
}

function showOverlay(title, message, buttonText) {
  overlayTitle.textContent = title;
  overlayMessage.textContent = message;
  overlayButton.textContent = buttonText;
  overlay.hidden = false;
}

document.querySelector("#new-game").addEventListener("click", newGame);

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const directions = {
    arrowleft: "left", a: "left",
    arrowright: "right", d: "right",
    arrowup: "up", w: "up",
    arrowdown: "down", s: "down"
  };
  if (directions[key]) {
    event.preventDefault();
    move(directions[key]);
  }
});

let touchStart = null;
boardElement.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

boardElement.addEventListener("touchend", (event) => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.x;
  const dy = touch.clientY - touchStart.y;
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
  if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
  else move(dy > 0 ? "down" : "up");
}, { passive: true });

newGame();
