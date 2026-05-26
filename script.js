const playerScoreEl = document.getElementById('player-score');
const computerScoreEl = document.getElementById('computer-score');
const tiesEl = document.getElementById('ties');
const playerChoiceEl = document.getElementById('player-choice');
const computerChoiceEl = document.getElementById('computer-choice');
const roundText = document.getElementById('round-text');
const choiceButtons = document.querySelectorAll('.choice-btn');
const resetBtn = document.getElementById('reset');

const CHOICES = ['rock','paper','scissors'];
const EMOJI = {rock:'✊',paper:'✋',scissors:'✌️'};

let scores = {player:0,computer:0,ties:0};
let prevScores = {player:0,computer:0,ties:0};

// added round tracking and limit
let rounds = 0;
const MAX_ROUNDS = 10;

function loadScores(){
  try{
    const raw = localStorage.getItem('rps-scores');
    if(raw) scores = JSON.parse(raw);
  }catch(e){}
}

function saveScores(){
  try{localStorage.setItem('rps-scores', JSON.stringify(scores));}catch(e){}
}

function pulseScore(type){
  const el = type === 'player' ? playerScoreEl : type === 'computer' ? computerScoreEl : tiesEl;
  const container = el.parentElement;
  container.classList.remove('pulse');
  void container.offsetWidth; // reflow to restart animation
  container.classList.add('pulse');
  container.addEventListener('animationend', ()=> container.classList.remove('pulse'), {once:true});
}

function updateUI(animate = true){
  // update numbers
  playerScoreEl.textContent = scores.player;
  computerScoreEl.textContent = scores.computer;
  tiesEl.textContent = scores.ties;

  if(animate){
    if(scores.player > prevScores.player) pulseScore('player');
    if(scores.computer > prevScores.computer) pulseScore('computer');
    if(scores.ties > prevScores.ties) pulseScore('ties');
  }

  prevScores = {...scores};
}

function getComputerChoice(){
  return CHOICES[Math.floor(Math.random()*CHOICES.length)];
}

function decideWinner(p,c){
  if(p===c) return 'tie';
  if((p==='rock'&&c==='scissors')||(p==='scissors'&&c==='paper')||(p==='paper'&&c==='rock')) return 'win';
  return 'lose';
}

function finishGame(){
  choiceButtons.forEach(b=>b.disabled = true);
  let final;
  if(scores.player > scores.computer) final = 'You win the game!';
  else if(scores.player < scores.computer) final = 'Computer wins the game.';
  else final = "Game ends in a tie.";
  roundText.textContent = `Game over — ${final}`;
}

function playRound(player){
  if(rounds >= MAX_ROUNDS) return;
  const computer = getComputerChoice();
  const res = decideWinner(player, computer);

  rounds++;
  if(res==='win') scores.player++;
  else if(res==='lose') scores.computer++;
  else scores.ties++;

  playerChoiceEl.textContent = `${EMOJI[player]} ${player}`;
  computerChoiceEl.textContent = `${EMOJI[computer]} ${computer}`;
  roundText.textContent = `Round ${rounds}/${MAX_ROUNDS} — ${res==='win' ? 'You win this round!' : res==='lose' ? 'You lost this round.' : "It's a tie."}`;
  updateUI();
  saveScores();

  if(rounds === MAX_ROUNDS) finishGame();
}

choiceButtons.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const choice = btn.dataset.choice;
    playRound(choice);
  });
});

resetBtn.addEventListener('click', ()=>{
  scores = {player:0,computer:0,ties:0};
  localStorage.removeItem('rps-scores');
  rounds = 0;
  playerChoiceEl.textContent = '—';
  computerChoiceEl.textContent = '—';
  roundText.textContent = 'Make your move!';
  choiceButtons.forEach(b=>b.disabled = false);
  updateUI(false);
});

// init
loadScores();
updateUI(false);