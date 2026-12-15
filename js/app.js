const $ = id => document.getElementById(id);
let current = 0;
let isVika = false;

// запоминаем место, чтобы после обновления страницы не начинать заново
const store = {
  get() { try { return JSON.parse(sessionStorage.getItem('quiz')); } catch { return null; } },
  set(v) { try { sessionStorage.setItem('quiz', JSON.stringify(v)); } catch {} }
};

// стикеры для пустого места на коротких заданиях
const EXTRA = ['s4', 's6', 's2', 's15', 's19', 's20', 's23', 's7', 's9', 's11'];

// отдельное окно итогов после последнего раунда (только у Вики)
const FINAL = { st: ['s6', 's21', 'h3'], final: true, html: '' };
const END = { st: ['s6', 's21', 'h3'], hero: 'vika_laugh', end: true, html: '<h2>Конец!!</h2><p>Спасибо за игру!</p><p class="hint">Теперь Вика озвучивает результаты</p>' };
const lastPage = () => ROUNDS.length + (isVika ? 1 : 0);

const setBg = n => $('bg').style.backgroundImage = `url(img/bg/${n}.webp)`;

function sticker(el, name, angle) {
  el.hidden = !name;
  if (!name) return;
  el.src = `img/stickers/${name}.webp`;
  el.style.setProperty('--r', angle + 'deg');
}

function showPopup(label, value, color, img) {
  $('popup').classList.remove('paint');
  document.querySelector('.palette')?.remove();
  $('popup').classList.remove('side');
  $('popValue').style.fontSize = '';
  $('popImg').hidden = !img;
  if (img) $('popImg').src = img;
  $('popValue').hidden = !!img;
  $('popValue').classList.toggle('huge', value.length > 40);
  $('popLabel').textContent = label;
  $('popValue').textContent = value;
  $('popValue').classList.toggle('long', value.length > 8);
  $('popup').style.setProperty('--c', color);
  $('popup').hidden = false;
  sfx('pop');
}
$('popup').onclick = () => $('popup').hidden = true;

function render() {
  const r = ROUNDS[current] || (current === ROUNDS.length ? END : FINAL);
  const odd = current % 2;
  stopSound();
  // большой стикер Вики вместо маленьких
  $('game').classList.toggle('with-hero', !!r.hero);
  $('heroBox').hidden = !r.hero;
  $('hero').className = '';
  $('heroBox').style.setProperty('--hs', r.heroScale || 1);
  if (r.hero) $('hero').src = `img/stickers/${r.hero}.webp`;
  setBg(current % 7 + 1);
  $('title').textContent = r.final ? 'Итоги' : r.end ? 'Конец!' : `Раунд ${current + 1}`;
  $('prev').disabled = current === 0;
  $('next').disabled = current === lastPage();
  $('card').innerHTML = (isVika && r.vikaHtml) || r.html;

  if (r.type) GAMES[r.type](r, $('card'));

  if (r.players && !isVika) PLAYERS.forEach(([name, color]) => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.style.setProperty('--c', color);
    b.textContent = name;
    b.onclick = () => showPopup('Мой ответ:', name, color);
    $('card').append(b);
  });
  if (isVika && r.vikaNote) {
    const num = ROUNDS.findIndex(x => x.type === 'truth') + 1;
    el('p', 'warn', $('card'), `Вика, заранее подготовься к раунду ${num}: придумай 3 истории или факта о себе, 2 из них ложь и 1 правда, чтобы потом не задерживать гостей!`);
  }
  if (r.final) results($('card'));
  else if (isVika && !r.pause && !r.end) admin(r, $('card'));

  sticker($('stTop'), r.st[0], odd ? -10 : 12);
  sticker($('stBottom'), r.st[1], odd ? 8 : -8);
  sticker($('stHeart'), r.st[2], odd ? -20 : 20);
  $('bottom').classList.toggle('flip', !odd);
  store.set({ current, isVika });
  scrollTo(0, 0);
  fill(r, odd);
  decorate();
  if (r.end) { [0, 600, 1300].forEach(t => setTimeout(confetti, t)); sfx('win'); }
}

// если под карточкой много пустоты, центрируем её и добавляем стикеры
function fill(r, odd) {
  $('game').classList.remove('short');
  $('deco').hidden = true;
  if (r.hero) return;
  if (innerHeight - $('card').getBoundingClientRect().bottom < 200) return;

  const free = EXTRA.filter(s => !r.st.includes(s));
  const pick = i => free[(current * 3 + i) % free.length];
  $('game').classList.add('short');
  $('deco').hidden = false;
  sticker($('stExtra1'), pick(0), -12);
  sticker($('stExtra2'), r.st[0], 10);
  sticker($('stHeart'), pick(1), odd ? -8 : 8); // справа внизу
}

function start(vika) {
  isVika = vika;
  current = Math.min(current, lastPage());
  $('home').hidden = true;
  $('game').hidden = false;
  render();
}

$('play').onclick = () => start(false);
$('vika').onclick = () => start(true);
$('prev').onclick = () => { current--; render(); };
$('next').onclick = () => { current++; render(); };
$('title').onclick = () => { // тап по «Раунд N» возвращает на главный
  stopSound();
  $('game').hidden = true;
  $('home').hidden = false;
  setBg(1);
  store.set(null);
};

const saved = store.get();
if (saved) { current = saved.current; start(saved.isVika); }