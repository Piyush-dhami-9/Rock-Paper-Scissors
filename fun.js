const moves = ['rock', 'paper', 'scissors'];

const imgs = {
  rock:     'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRc2HuD_RD_fQnKCP43G2cNB4J2P1fUkAT8Qg&s',
  paper:    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMWsuw8I3fOLm425J7Dn5hNd48wOtYHsPMVg&s',
  scissors: 'https://rockpaperscissorsbykenny.netlify.app/img/scissors.png'
};

let scores = { player: 0, computer: 0, draw: 0 };

const playerPanel   = document.getElementById('playerPanel');
const computerPanel = document.getElementById('computerPanel');
const resultBanner  = document.getElementById('resultBanner');
const pScore        = document.getElementById('pScore');
const cScore        = document.getElementById('cScore');
const dScore        = document.getElementById('dScore');

document.querySelectorAll('.choice').forEach(btn => {
  btn.addEventListener('click', () => play(btn.dataset.move));
});

document.getElementById('resetBtn').addEventListener('click', reset);

let isPlaying = false;

function play(playerMove) {
  if (isPlaying) return;
  isPlaying = true;

  const compMove = moves[Math.floor(Math.random() * 3)];

  // Clear selected state
  document.querySelectorAll('.choice').forEach(b => b.classList.remove('selected'));
  document.querySelector(`[data-move="${playerMove}"]`).classList.add('selected');

  // Show player move immediately
  setPanel(playerPanel, playerMove);

  // Reset panel classes
  resultBanner.className = 'result-banner';
  playerPanel.className  = 'side-panel';
  computerPanel.className = 'side-panel';
  resultBanner.textContent = 'Thinking...';

  // Start slot roll on computer panel
  startSlotRoll(computerPanel, compMove, () => {
    // After roll finishes, show result
    if (playerMove === compMove) {
      scores.draw++;
      resultBanner.classList.add('draw');
      resultBanner.textContent = "It's a draw!";
    } else if (beats(playerMove, compMove)) {
      scores.player++;
      resultBanner.classList.add('win');
      resultBanner.textContent = `You win! ${cap(playerMove)} beats ${cap(compMove)}`;
      playerPanel.classList.add('win-panel');
      computerPanel.classList.add('lose-panel');
    } else {
      scores.computer++;
      resultBanner.classList.add('lose');
      resultBanner.textContent = `CPU wins! ${cap(compMove)} beats ${cap(playerMove)}`;
      computerPanel.classList.add('win-panel');
      playerPanel.classList.add('lose-panel');
    }

    pScore.textContent = scores.player;
    cScore.textContent = scores.computer;
    dScore.textContent = scores.draw;
    isPlaying = false;
  });
}

function startSlotRoll(panel, finalMove, onDone) {
  const display = panel.querySelector('.move-display');

  // Build reel: 3 random images + final move at bottom (index 3)
  const reelMoves = [
    moves[Math.floor(Math.random() * 3)],
    moves[Math.floor(Math.random() * 3)],
    moves[Math.floor(Math.random() * 3)],
    finalMove
  ];

  display.innerHTML = `
    <div class="slot-window">
      <div class="slot-reel spinning" id="slotReel">
        ${reelMoves.map(m => `<img src="${imgs[m]}" alt="${m}">`).join('')}
      </div>
    </div>
    <span class="move-name" id="slotName" style="opacity:0">?</span>
  `;

  const reel = document.getElementById('slotReel');
  const nameEl = document.getElementById('slotName');

  // Spin for 1.2s then settle
  setTimeout(() => {
    reel.classList.remove('spinning');
    reel.classList.add('settling');

    reel.addEventListener('animationend', () => {
      // Replace with clean final image
      display.innerHTML = `
        <img src="${imgs[finalMove]}" alt="${finalMove}" style="width:88px;height:88px;object-fit:contain;animation:popIn 0.2s ease">
        <span class="move-name">${cap(finalMove)}</span>
      `;
      onDone();
    }, { once: true });
  }, 1200);
}

function setPanel(panel, move) {
  panel.querySelector('.move-display').innerHTML = `
    <img src="${imgs[move]}" alt="${move}" style="width:88px;height:88px;object-fit:contain;">
    <span class="move-name">${cap(move)}</span>
  `;
}
function beats(a, b) {
  return (a === 'rock'     && b === 'scissors') ||
         (a === 'paper'    && b === 'rock')     ||
         (a === 'scissors' && b === 'paper');
}

function cap(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

function reset() {
  scores = { player: 0, computer: 0, draw: 0 };
  pScore.textContent = 0;
  cScore.textContent = 0;
  dScore.textContent = 0;
  playerPanel.className   = 'side-panel';
  computerPanel.className = 'side-panel';
  playerPanel.querySelector('.move-display').innerHTML   = '<span class="waiting-text">—</span>';
  computerPanel.querySelector('.move-display').innerHTML = '<span class="waiting-text">—</span>';
  isPlaying = false;
  document.querySelectorAll('.choice').forEach(b => b.classList.remove('selected'));
}
