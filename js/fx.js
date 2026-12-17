// Эффекты: конфетти, сердечки, гирлянда, появление карточки
const COLORS = ['#f5237b', '#ffd166', '#3f51f5', '#9d6bff', '#12c46b', '#ff8a3d', '#ff6fb1'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function particle(x, y, text, color, dx, dy, fall, time) {
  const p = document.createElement('i');
  p.className = text ? 'bit heart-bit' : 'bit';
  p.textContent = text;
  p.style.cssText = `left:${x}px;top:${y}px;` + (text ? `color:${color}` : `background:${color}`);
  document.body.append(p);
  p.animate([
    { translate: '0 0', rotate: '0deg', opacity: 1 },
    { translate: `${dx}px ${dy}px`, rotate: `${dx * 2}deg`, opacity: 1, offset: .4 },
    { translate: `${dx * 1.3}px ${dy + fall}px`, rotate: `${dx * 5}deg`, opacity: 0 }
  ], { duration: time, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => p.remove();
}

function confetti(x = innerWidth / 2, y = innerHeight * .4, count = 90) {
  if (calm) return;
  for (let i = 0; i < count; i++) {
    particle(x, y, '', COLORS[i % COLORS.length],
      (Math.random() - .5) * innerWidth * .9, -Math.random() * innerHeight * .35 + 30,
      innerHeight * .35, 1400 + Math.random() * 900);
  }
}

// сердечки из-под пальца при нажатии на кнопку
document.addEventListener('pointerdown', e => {
  if (calm || !e.target.closest('button:not(:disabled)')) return;
  for (let i = 0; i < 6; i++) {
    particle(e.clientX, e.clientY, '♥', COLORS[i % COLORS.length],
      (Math.random() - .5) * 110, -30 - Math.random() * 60, 30, 700);
  }
});

function decorate() {
  const card = document.getElementById('card');
  const garland = document.createElement('div');
  garland.className = 'garland';
  for (let i = 0; i < 9; i++) {
    const bulb = document.createElement('b');
    bulb.style.setProperty('--c', COLORS[i % COLORS.length]);
    bulb.style.animationDelay = `${(i % 3) * .5}s`;
    bulb.style.marginTop = `${Math.round(Math.sin(i / 8 * Math.PI) * 8)}px`; // провисает дугой
    garland.append(bulb);
  }
  card.prepend(garland);
  card.classList.remove('enter');
  void card.offsetWidth; // перезапуск анимации
  card.classList.add('enter');
}

// салют на главном экране
function homeParty() {
  if (document.getElementById('home').hidden || document.hidden) return;
  confetti(innerWidth * (.2 + Math.random() * .6), innerHeight * (.2 + Math.random() * .2), 45);
}
setTimeout(homeParty, 400);
setInterval(homeParty, 4000);
