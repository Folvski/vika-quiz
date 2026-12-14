// Звуки генерируются браузером, файлы не нужны
let actx, muted = false;
try { muted = localStorage.getItem('quiz-mute') === '1'; } catch {}

function tone(freq, start, dur, type = 'sine', vol = .15, to) {
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(actx.destination);
  o.start(t);
  o.stop(t + dur);
}

const SOUNDS = {
  click: () => tone(520, 0, .07, 'triangle', .1, 780),
  pop: () => tone(300, 0, .18, 'sine', .2, 900),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .25, 'triangle')),
  lose: () => [330, 247, 175].forEach((f, i) => tone(f, i * .16, .25, 'sawtooth', .1)),
  tick: () => tone(1200, 0, .04, 'square', .07),
  end: () => [0, .25, .5].forEach(t => tone(880, t, .18, 'square', .1)),
  boom: () => { tone(160, 0, 1, 'sawtooth', .4, 30); tone(90, 0, 1.2, 'square', .3, 25); },
  // «С днём рождения» для итогов
  birthday: () => {
    let t = 0;
    [[392, .3], [392, .15], [440, .45], [392, .45], [523, .45], [494, .9],
     [392, .3], [392, .15], [440, .45], [392, .45], [587, .45], [523, .9]]
      .forEach(([f, d]) => { tone(f, t, d, 'triangle', .18); t += d; });
  }
};

function sfx(name) {
  if (muted) return;
  try {
    actx ??= new (window.AudioContext || window.webkitAudioContext)();
    actx.resume();
    SOUNDS[name]();
  } catch {}
}

document.addEventListener('click', e => { if (e.target.closest('button:not(#mute)')) sfx('click'); }, true);

const mute = document.getElementById('mute');
const showMute = () => mute.textContent = muted ? '🔇' : '🔊';
mute.onclick = () => {
  muted = !muted;
  try { localStorage.setItem('quiz-mute', muted ? '1' : '0'); } catch {}
  showMute();
  sfx('win');
};
showMute();
