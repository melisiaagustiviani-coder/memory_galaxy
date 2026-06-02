// ==============================
// AUDIO
// ==============================
let actx = null, muted = false, musicMuted = false;
let bgmTimeout = null, bgmGain = null, bgmRunning = false;

function getAC() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

function beep(freqs, type, dur, vol) {
  if (muted) return;
  const ac = getAC(), now = ac.currentTime;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol||0.25, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  g.connect(ac.destination);
  freqs.forEach(f => {
    const o = ac.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, now);
    o.connect(g); o.start(now); o.stop(now + dur);
  });
}

function sfxFlip()    { beep([660], 'sine', 0.12, 0.18); }
function sfxWrong()   {
  if(muted) return;
  const ac=getAC(), n=ac.currentTime;
  [0,0.13].forEach((t,i)=>{ const g=ac.createGain(); g.gain.setValueAtTime(0.2,n+t); g.gain.exponentialRampToValueAtTime(0.001,n+t+0.22); g.connect(ac.destination); const o=ac.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime([220,160][i],n+t); o.connect(g); o.start(n+t); o.stop(n+t+0.22); });
}
function sfxMatch()   {
  if(muted) return;
  const ac=getAC(), n=ac.currentTime;
  [0,0.08,0.16].forEach((t,i)=>{ const g=ac.createGain(); g.gain.setValueAtTime(0.22,n+t); g.gain.exponentialRampToValueAtTime(0.001,n+t+0.28); g.connect(ac.destination); const o=ac.createOscillator(); o.type='triangle'; o.frequency.setValueAtTime([523,659,784][i],n+t); o.connect(g); o.start(n+t); o.stop(n+t+0.28); });
}
function sfxLevelUp() {
  if(muted) return;
  const ac=getAC(), n=ac.currentTime;
  [523,659,784,1047].forEach((f,i)=>{ const g=ac.createGain(); g.gain.setValueAtTime(0.25,n+i*0.1); g.gain.exponentialRampToValueAtTime(0.001,n+i*0.1+0.35); g.connect(ac.destination); const o=ac.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(f,n+i*0.1); o.connect(g); o.start(n+i*0.1); o.stop(n+i*0.1+0.35); });
}
function sfxGameOver(){
  if(muted) return;
  const ac=getAC(), n=ac.currentTime;
  [280,220,175,130].forEach((f,i)=>{ const g=ac.createGain(); g.gain.setValueAtTime(0.25,n+i*0.16); g.gain.exponentialRampToValueAtTime(0.001,n+i*0.16+0.4); g.connect(ac.destination); const o=ac.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(f,n+i*0.16); o.connect(g); o.start(n+i*0.16); o.stop(n+i*0.16+0.4); });
}
function sfxWin(){
  if(muted) return;
  const ac=getAC(), n=ac.currentTime;
  [523,659,784,880,1047,880,784,659,784,1047].forEach((f,i)=>{ const g=ac.createGain(); g.gain.setValueAtTime(0.22,n+i*0.09); g.gain.exponentialRampToValueAtTime(0.001,n+i*0.09+0.28); g.connect(ac.destination); const o=ac.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(f,n+i*0.09); o.connect(g); o.start(n+i*0.09); o.stop(n+i*0.09+0.28); });
}

// BGM: chiptune loop
function startBGM() {
  if (musicMuted || bgmRunning) return;
  bgmRunning = true;
  loopBGM();
}
function stopBGM() {
  bgmRunning = false;
  if (bgmTimeout) clearTimeout(bgmTimeout);
}
function loopBGM() {
  if (!bgmRunning || musicMuted) return;
  const ac = getAC();
  const g = ac.createGain();
  g.gain.setValueAtTime(0.06, ac.currentTime);
  g.connect(ac.destination);

  const mel = [[523,.18],[659,.18],[784,.18],[880,.18],[784,.18],[659,.18],[523,.36],[392,.18],[440,.18],[523,.18],[659,.18],[523,.36],[392,.36],[440,.18],[523,.18],[659,.18],[784,.18],[880,.18],[784,.18],[659,.36],[523,.18],[659,.18],[784,.18],[659,.18],[523,.36],[392,.36]];
  let t = 0;
  mel.forEach(([f,d])=>{
    const o=ac.createOscillator(), og=ac.createGain();
    o.type='triangle'; o.frequency.setValueAtTime(f, ac.currentTime+t);
    og.gain.setValueAtTime(0,ac.currentTime+t);
    og.gain.linearRampToValueAtTime(1,ac.currentTime+t+0.02);
    og.gain.setValueAtTime(1,ac.currentTime+t+d-0.03);
    og.gain.linearRampToValueAtTime(0,ac.currentTime+t+d);
    o.connect(og); og.connect(g);
    o.start(ac.currentTime+t); o.stop(ac.currentTime+t+d);
    t+=d;
  });

  const bass=[[130,.36],[196,.36],[130,.36],[196,.36],[98,.36],[130,.36],[98,.36],[130,.36],[110,.36],[130,.36],[110,.36],[130,.36],[98,.36],[110,.36],[98,.72]];
  let tb=0;
  bass.forEach(([f,d])=>{
    const o=ac.createOscillator(), og=ac.createGain();
    o.type='square'; o.frequency.setValueAtTime(f,ac.currentTime+tb);
    og.gain.setValueAtTime(0.35,ac.currentTime+tb);
    og.gain.linearRampToValueAtTime(0,ac.currentTime+tb+d);
    o.connect(og); og.connect(g);
    o.start(ac.currentTime+tb); o.stop(ac.currentTime+tb+d);
    tb+=d;
  });

  bgmTimeout = setTimeout(()=>{ if(bgmRunning && !musicMuted) loopBGM(); }, t * 1000 - 80);
}

// ==============================
// GAME DATA
// ==============================
const POOL = [
  {e:'🦁',l:'Singa'},{e:'🐬',l:'Lumba²'},{e:'🦋',l:'Kupu²'},{e:'🌺',l:'Bunga'},
  {e:'🦊',l:'Rubah'},{e:'🐙',l:'Gurita'},{e:'🦅',l:'Elang'},{e:'🌵',l:'Kaktus'},
  {e:'🦄',l:'Unicorn'},{e:'🐸',l:'Katak'},{e:'🦒',l:'Jerapah'},{e:'🐳',l:'Paus'},
  {e:'🦜',l:'Beo'},{e:'🌸',l:'Sakura'},{e:'🦈',l:'Hiu'},{e:'🐘',l:'Gajah'},
  {e:'🦩',l:'Flamingo'},{e:'🌊',l:'Ombak'},{e:'🦖',l:'Dino'},{e:'🐺',l:'Serigala'},
  {e:'🌙',l:'Bulan'},{e:'⭐',l:'Bintang'},{e:'🔥',l:'Api'},{e:'❄️',l:'Es'},
];

const LEVELS = [
  {p:4,t:60},{p:6,t:75},{p:8,t:90},{p:10,t:100},
  {p:12,t:110},{p:15,t:120},{p:18,t:140},{p:20,t:150},
];

// ==============================
// STATE
// ==============================
let level=1, score=0, matched=0, totalPairs=0;
let flipped=[], locked=false;
let timeLeft=0, timerID=null, levelStart=0;
let highscore=parseInt(localStorage.getItem('mgHS')||'0');

// ==============================
// START
// ==============================
function doStartGame() {
  document.getElementById('startScreen').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  level=1; score=0;
  refreshStats();
  startBGM();
  buildLevel();
}

function shuffle(a){ const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];} return b; }

function buildLevel() {
  clearInterval(timerID);
  flipped=[]; matched=0; locked=false;
  const cfg = LEVELS[Math.min(level-1, LEVELS.length-1)];
  totalPairs = cfg.p; timeLeft = cfg.t; levelStart = Date.now();

  const picked = shuffle(POOL).slice(0, totalPairs);
  const deck = shuffle([...picked, ...picked]);

  const board = document.getElementById('gameBoard');
  const total = deck.length;
  board.className = 'game-board ' + (total<=16?'grid-4': total<=25?'grid-5':'grid-6');
  board.innerHTML = '';

  deck.forEach((c,i) => {
    const d = document.createElement('div');
    d.className = 'card';
    d.dataset.e = c.e;
    d.innerHTML = `<div class="card-inner">
      <div class="card-back"></div>
      <div class="card-front">
        <span class="card-emoji">${c.e}</span>
        <span class="card-label">${c.l}</span>
      </div>
    </div>`;
    d.addEventListener('click', ()=>onCard(d));
    board.appendChild(d);
  });

  document.getElementById('levelBadge').textContent = `LEVEL ${level}`;
  document.getElementById('levelDisp').textContent = level;
  refreshStats();
  updateProgress();
  timerID = setInterval(tick, 1000);
}

function tick() {
  timeLeft--;
  const el = document.getElementById('timerDisp');
  el.textContent = fmt(timeLeft);
  el.style.color = timeLeft<=10 ? 'var(--red)' : 'var(--green)';
  if (timeLeft <= 0) doGameOver();
}

function fmt(s){ return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }

function refreshStats() {
  document.getElementById('timerDisp').textContent = fmt(timeLeft);
  document.getElementById('scoreDisp').textContent = score;
  document.getElementById('highscoreDisp').textContent = highscore;
  document.getElementById('levelDisp').textContent = level;
}

function updateProgress() {
  const p = totalPairs>0 ? (matched/totalPairs)*100 : 0;
  document.getElementById('progressFill').style.width = p+'%';
  document.getElementById('progressTxt').textContent = `${matched} / ${totalPairs}`;
}

function saveHS() {
  if (score > highscore) { highscore=score; localStorage.setItem('mgHS',highscore); }
  document.getElementById('highscoreDisp').textContent = highscore;
}

// ==============================
// CARD LOGIC
// ==============================
function onCard(card) {
  if (locked || card.classList.contains('flipped') || card.classList.contains('matched') || flipped.length>=2) return;
  sfxFlip();
  card.classList.add('flipped');
  flipped.push(card);
  if (flipped.length === 2) {
    locked = true;
    const [a,b] = flipped;
    if (a.dataset.e === b.dataset.e) {
      setTimeout(()=>{
        a.classList.add('matched'); b.classList.add('matched');
        a.classList.remove('flipped'); b.classList.remove('flipped');
        sfxMatch();
        matched++;
        const bonus = Math.max(5, Math.floor(timeLeft/4));
        score += 10*level + bonus;
        saveHS(); refreshStats(); updateProgress();
        flipped=[]; locked=false;
        if (matched===totalPairs) setTimeout(doLevelComplete, 450);
      }, 340);
    } else {
      setTimeout(()=>{
        a.classList.add('wrong'); b.classList.add('wrong');
        sfxWrong();
        setTimeout(()=>{
          a.classList.remove('flipped','wrong');
          b.classList.remove('flipped','wrong');
          flipped=[]; locked=false;
        }, 680);
      }, 380);
    }
  }
}

// ==============================
// LEVEL / GAME OVER / WIN
// ==============================
function doLevelComplete() {
  clearInterval(timerID);
  sfxLevelUp();
  const bonus = Math.floor(timeLeft * level * 2);
  score += bonus; saveHS();
  if (level >= LEVELS.length) { doWin(); return; }
  document.getElementById('lvTitle').textContent = `LEVEL ${level} SELESAI! 🎉`;
  document.getElementById('lvSub').textContent = `Siap untuk Level ${level+1}?`;
  document.getElementById('lvScore').textContent = score;
  const elapsed = Math.floor((Date.now()-levelStart)/1000);
  document.getElementById('lvTime').textContent = elapsed+'s';
  document.getElementById('lvBonus').textContent = '+'+bonus;
  document.getElementById('ovLevel').classList.remove('hidden');
}

function nextLevel() {
  document.getElementById('ovLevel').classList.add('hidden');
  level++;
  buildLevel();
}

function doGameOver() {
  clearInterval(timerID); sfxGameOver(); saveHS();
  document.getElementById('goScore').textContent = score;
  document.getElementById('goLevel').textContent = level;
  document.getElementById('goHS').textContent = highscore;
  document.getElementById('ovGameOver').classList.remove('hidden');
}

function doWin() {
  sfxWin(); saveHS();
  document.getElementById('winScore').textContent = score;
  document.getElementById('winHS').textContent = highscore;
  document.getElementById('ovWin').classList.remove('hidden');
}

function restartGame() {
  hideAllOverlays(); level=1; score=0; buildLevel();
}

function backToMenu() {
  hideAllOverlays();
  clearInterval(timerID);
  stopBGM(); bgmRunning=false;
  document.getElementById('app').style.display = 'none';
  document.getElementById('startScreen').style.display = 'flex';
  level=1; score=0;
}

function hideAllOverlays() {
  ['ovLevel','ovGameOver','ovWin'].forEach(id=>document.getElementById(id).classList.add('hidden'));
}

// ==============================
// MENU
// ==============================
function toggleMenu() {
  document.getElementById('menuPanel').classList.toggle('open');
}
function toggleMute() {
  muted = !muted;
  document.getElementById('muteIcon').textContent = muted?'🔇':'🔊';
  document.getElementById('muteText').textContent = muted?'Unmute Efek':'Mute Efek Suara';
}
function toggleMusic() {
  musicMuted = !musicMuted;
  document.getElementById('musicIcon').textContent = musicMuted?'🎶':'⏸️';
  document.getElementById('musicText').textContent = musicMuted?'Play Musik':'Pause Musik';
  if (musicMuted) stopBGM();
  else { bgmRunning=false; startBGM(); }
}

document.addEventListener('click', e => {
  const p=document.getElementById('menuPanel'), f=document.getElementById('menuFab');
  if (p.classList.contains('open') && !p.contains(e.target) && !f.contains(e.target)) p.classList.remove('open');
});

// init highscore
document.getElementById('highscoreDisp').textContent = highscore;
