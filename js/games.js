// Раунды с механикой
function el(tag, cls, parent, text = '') {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  parent.append(e);
  return e;
}

let puzzle; // порядок деталей сохраняется при листании раундов
const used = { peek: false, place: false }; // подсказки, по одной на игру

// то, что не должно сбрасываться при листании и обновлении страницы
let state = {};
try { state = JSON.parse(sessionStorage.getItem('quiz-games')) || {}; } catch {}
function save() {
  try { sessionStorage.setItem('quiz-games', JSON.stringify(state)); } catch {}
}

const WORDS = 'Кенгуру Пингвин Жираф Слон Краб Змея Обезьяна Крокодил Попугай Черепаха Бабочка Петух Лягушка Акула Осьминог Пожарный Стоматолог Повар Пилот Парикмахер Фокусник Сантехник Космонавт Официант Садовник Художник Детектив Почтальон Пекарь Балерина'.split(' ');
const SECRETS = ['Пепе-шнейне', 'Фыр-фыр', 'Квазимодо', 'Бубль-гум', 'Жмых', 'Шойнен данке (типа «спасибо» по-немецки)', 'Кринжовый кринж', 'Пипидастр'];
const random = (list, not) => {
  const rest = list.filter(x => x !== not);
  return rest[Math.floor(Math.random() * rest.length)];
};

const CASES = [
  ['Вы в поезде, Wi-Fi нет, зарядка 1%. Что сделает Вика?', 'Начнёт паниковать и искать розетку', 'Просто уснёт', 'Начнёт знакомиться с попутчиками', 'Купит сладкое'],
  ['Вика нашла на улице 1000 рублей. Что сделает?', 'Отложит на чёрный день', 'Сразу потратит на вкусняшки', 'Будет искать хозяина', 'Угостит всех друзей'],
  ['Ночью в квартире раздался странный шум. Что сделает Вика?', 'Пойдёт проверять с тапком в руке', 'Спрячется под одеяло', 'Разбудит кого-нибудь', 'Перевернётся и будет спать дальше'],
  ['Подруга зовёт гулять, а Вика уже в пижаме. Что она ответит?', '«Буду через 5 минут!»', '«Лучше приходи ко мне»', '«Давай завтра»', 'Прочитает и не ответит']
];

const MEMORY_TEXT = 'Старуха Ливерка, она же Витёк, она же Виктор, категорически отказалась совершать ограбление века, потому что забыла что синий цвергшнауцер танцует лезгинку уже 25 лет, но иначе она бы взяла с собой Марину, изумрудный зонт, три коричневых печенья и обязательное условие, чтобы всё это снимали на черно-белую камеру в пятницу 18 декабря 2026 года.';

let tick;
// таймер считает по часам, поэтому не сбивается при листании раундов
function timer(card, key, seconds, label, onStart = () => {}, onEnd = () => {}) {
  state.ends ??= {};
  const face = el('div', 'timer', card);
  const start = button(card, label, '#6600ff', () => {
    state.ends[key] = Date.now() + seconds * 1000;
    save();
    run();
  });
  const draw = () => {
    const end = state.ends[key];
    const left = end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : seconds;
    face.textContent = left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Время вышло!';
    if (end && !left) { if (Date.now() - end < 1000) sfx('end'); clearInterval(tick); onEnd(); }
  };
  function run() {
    start.hidden = true;
    if (state.ends[key] > Date.now()) onStart();
    clearInterval(tick);
    tick = setInterval(draw, 250);
    draw();
  }
  state.ends[key] ? run() : draw();
}

let sound;
function stopSound() {
  clearInterval(tick);
  if (sound) sound.pause();
  sound = null;
}

function button(parent, text, color, onclick) {
  const b = el('button', 'btn', parent, text);
  b.style.setProperty('--c', color);
  b.onclick = onclick;
  return b;
}

const TABOO = [
  ['Ностальгия', 'прошлое, детство, вспоминать, скучать, раньше'],
  ['Интуиция', 'чувство, предчувствие, шестое, угадать, внутренний'],
  ['Бюджет', 'деньги, расходы, траты, план, зарплата'],
  ['Репутация', 'мнение, люди, имя, слава, думать'],
  ['Карантин', 'болезнь, дома, вирус, сидеть, изоляция'],
  ['Комплимент', 'приятно, сказать, красивая, хвалить, слова'],
  ['Сплетня', 'слух, обсуждать, за спиной, рассказать, подруга'],
  ['Дежавю', 'уже, было, видел, повторяется, ощущение'],
  ['Прокрастинация', 'лень, потом, откладывать, дела, завтра'],
  ['Харизма', 'обаяние, человек, привлекать, лидер, характер'],
  ['Сквозняк', 'окно, дверь, дует, ветер, холод'],
  ['Очередь', 'стоять, магазин, ждать, за кем, люди'],
  ['Привычка', 'всегда, делать, вредная, часто, автоматически'],
  ['Совесть', 'стыдно, внутри, мучает, поступок, честь'],
  ['Юмор', 'смех, шутка, смешно, анекдот, весело'],
  ['Вдохновение', 'муза, творчество, идея, желание, художник'],
  ['Свидетель', 'видел, суд, свадьба, преступление, рассказать'],
  ['Каблук', 'туфли, обувь, высокий, ходить, муж'],
  ['Похмелье', 'алкоголь, утро, голова, рассол, вчера'],
  ['Заначка', 'деньги, спрятать, тайник, муж, копить'],
  ['Ревность', 'любовь, парень, другая, чувство, злиться'],
  ['Бессонница', 'спать, ночь, уснуть, овцы, кровать'],
  ['Инкогнито', 'тайно, скрывать, имя, никто, узнать'],
  ['Сюрприз', 'подарок, неожиданно, праздник, удивить, коробка'],
  ['Отговорка', 'причина, придумать, оправдание, не хочу, врать'],
  ['Талисман', 'удача, счастье, вещь, носить, амулет'],
  ['Маршрутка', 'автобус, водитель, остановка, ехать, проезд'],
  ['Скидка', 'цена, дешевле, магазин, акция, процент'],
  ['Селфи', 'фото, телефон, себя, камера, лицо'],
  ['Мечта', 'хотеть, желание, будущее, сбыться, цель']
];
const TOPICS = ['Фрукты', 'Страны', 'Фильмы', 'Животные', 'Марки машин', 'То, что есть на кухне', 'То, что берут в отпуск', 'Еда на праздничном столе', 'Что можно подарить Вике', 'Женские имена', 'Города Беларуси', 'Имена мужские', 'Профессии', 'Цветы', 'Напитки', 'Сладости', 'Мультфильмы', 'Одежда', 'Овощи', 'Виды спорта', 'Певцы и певицы', 'Что есть в ванной', 'Что можно найти в женской сумочке', 'Бренды одежды', 'Что делают на дне рождения'];

// таймер, который можно запускать заново
function countdown(face, seconds, onEnd) {
  const end = Date.now() + seconds * 1000;
  let last;
  const draw = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (left !== last && left > 0 && left < 30) sfx('tick');
    last = left;
    face.textContent = `0:${String(left).padStart(2, '0')}`;
    if (!left) { clearInterval(tick); sfx('end'); onEnd(); }
  };
  clearInterval(tick);
  tick = setInterval(draw, 250);
  draw();
}

const GAMES = {
  who(r, card) {
    const list = el('div', 'pairs', card);
    [...PLAYERS, ['Вика', '#6600ff']].forEach(([name, color]) =>
      button(list, name, color, () => showPopup('Это точно:', name, color)));
  },

  emoji(r, card) {
    el('div', 'emoji', card, r.emoji);
    const b = button(card, '', '#ff006a', () => {
      showPopup('Это фильм:', r.answer, '#7b55ff');
      confetti();
      sfx('win');
    });
    // ответ открывается через 15 секунд после первого захода в раунд
    state.ends ??= {};
    const key = 'film ' + r.answer;
    state.ends[key] ??= Date.now() + 15000;
    save();
    const draw = () => {
      const left = Math.max(0, Math.ceil((state.ends[key] - Date.now()) / 1000));
      b.disabled = left > 0;
      b.textContent = left ? `Ответ через ${left} с` : 'Показать ответ';
      if (!left) clearInterval(tick);
    };
    clearInterval(tick);
    tick = setInterval(draw, 250);
    draw();
  },

  taboo(r, card) {
    const deck = TABOO.slice(r.part * 10, r.part * 10 + 10).sort(() => Math.random() - .5);
    let n = 0, item = deck[0];
    const word = el('div', 'word', card);
    const ban = el('p', 'ban', card);
    const face = el('div', 'timer', card, '0:30');
    const start = button(card, 'Старт', '#6600ff', () => {
      start.disabled = true;
      countdown(face, 30, () => { start.disabled = false; face.textContent = 'Стоп!'; });
    });
    const draw = () => { word.textContent = item[0]; ban.textContent = `Нельзя: ${item[1]}`; };
    button(card, 'Другое слово', '#0038ff', () => {
      item = deck[++n % deck.length];
      clearInterval(tick);
      face.textContent = '0:30';
      start.disabled = false;
      draw();
    });
    draw();
  },

  bomb(r, card) {
    let topic = random(TOPICS);
    const word = el('div', 'word small', card, topic);
    const img = $('hero');
    new Image().src = 'img/stickers/vika_shock.webp';
    const face = el('div', 'timer', card, '0:30');
    const start = button(card, 'Поджечь!', '#e0101c', () => {
      start.disabled = change.disabled = true;
      img.classList.add('lit');
      countdown(face, 30, () => {
        img.classList.remove('lit');
        start.disabled = change.disabled = false;
        navigator.vibrate?.(600);
        showPopup('БУМ 💥', '', '#e0101c', 'img/stickers/vika_shock.webp');
        sfx('boom');
      });
    });
    const change = button(card, 'Другая тема', '#7b55ff', () => {
      word.textContent = topic = random(TOPICS, topic);
      face.textContent = '0:30';
    });
  },

  audio(r, card) {
    const buttons = [];
    const reset = () => buttons.forEach(([b, label]) => b.textContent = label);
    [['▶ Обрезанная', 'voice.mp3', '#6600ff'], ['▶ Полная версия', 'voice_full.mp3', '#ff006a']].forEach(([label, file, color]) => {
      const b = button(card, label, color, () => {
        const same = sound && b.textContent === '■ Стоп';
        if (sound) sound.pause();
        sound = null;
        reset();
        if (same) return;
        const audio = sound = new Audio('audio/' + file);
        audio.onended = () => { sound = null; reset(); };
        b.textContent = '■ Стоп';
        audio.play().catch(() => { if (sound === audio) b.textContent = 'Аудио ещё нет'; });
      });
      buttons.push([b, label]);
    });

    // полная версия открывается через 30 секунд после захода в раунд
    const [full] = buttons[1];
    state.ends ??= {};
    state.ends.voice ??= Date.now() + 30000;
    save();
    const wait = () => {
      const left = Math.max(0, Math.ceil((state.ends.voice - Date.now()) / 1000));
      full.disabled = left > 0;
      buttons[1][1] = left ? `Полная через ${left} с` : '▶ Полная версия';
      if (full.textContent !== '■ Стоп') full.textContent = buttons[1][1];
      if (!left) clearInterval(tick);
    };
    clearInterval(tick);
    tick = setInterval(wait, 250);
    wait();

    el('p', '', card, 'Что она сказала потом?').style.marginTop = '18px';
    ['Я просто в ахуе, она…', 'Я только что посралась…', 'Короче, я пошла…', 'Это просто пиздец, она…', 'Я только что ругалась с…']
      .forEach((text, i) => {
        const color = ['#ff006a', '#ff00b3', '#0038ff', '#db3309', '#7b55ff'][i];
        button(card, `${i + 1}) ${text}`, color, () => showPopup('Мой вариант:', text, color)).classList.add('fact');
      });
  },

  comment(r, card) {
    const img = el('img', 'comment', card);
    img.src = 'img/comment.jpg';
    img.alt = 'Комментарий Вики';
    img.onclick = () => showPopup('Комментарий:', '', '#7b55ff', img.src);
  },

  truth(r, card) {
    ['#ff006a', '#0038ff', '#7b55ff'].forEach((color, i) =>
      button(card, `Факт ${i + 1}`, color, () => showPopup('Правда это:', `Факт ${i + 1}`, color)));
  },

  nick(r, card) {
    const list = el('div', 'pairs', card);
    const colors = ['#ff006a', '#ff00b3', '#0038ff', '#db3309', '#7b55ff', '#6600ff', '#ff4f97'];
    const lock = () => [...list.children].forEach(b => {
      b.disabled = !!state.nick && b.textContent !== state.nick;
    });
    ['Ливерка', 'Ливандович', 'Старуха', 'Цыганка', 'Витёк', 'Виктор', 'Вилка'].forEach((name, i) =>
      button(list, name, colors[i], () => {
        state.nick = name;
        save();
        lock();
        const right = name === 'Вилка';
        showPopup(right ? 'Правильно! Мой ответ:' : 'Неправильно! Мой ответ:', name, right ? '#12a150' : '#e0101c');
        sfx(right ? 'win' : 'lose');
        if (right) confetti();
      }));
    lock();
  },

  colors(r, card) {
    const list = el('div', 'pairs', card);
    const chosen = new Set();
    [['Бордовый', '#800020'], ['Коричневый', '#7a4a21'], ['Голубой', '#5cc8ff'], ['Изумрудный', '#009b72'],
     ['Чёрный', '#111111'], ['Белый', '#ffffff'], ['Синий', '#1b35d8']].forEach(([name, color]) => {
      const b = button(list, name, color, () => {
        chosen.has(color) ? chosen.delete(color) : chosen.add(color);
        const on = chosen.has(color);
        b.classList.toggle('on', on);
        b.textContent = (on ? '✓ ' : '') + name;
        show.disabled = !chosen.size;
      });
      if (name === 'Белый' || name === 'Голубой') b.classList.add('dark');
    });
    const show = button(card, 'Показать всем ответ', '#ff006a', () => {
      showPopup('', '', '#ff4f97');
      $('popup').classList.add('paint');
      const palette = el('div', 'palette', document.querySelector('.pop-card'));
      chosen.forEach(c => el('i', '', palette).style.background = c);
    });
    show.disabled = true;
  },

  age(r, card) {
    const value = el('div', 'timer', card, '50');
    const range = el('input', 'range', card);
    Object.assign(range, { type: 'range', min: 1, max: 100, value: 50 });
    range.oninput = () => value.textContent = range.value;
    button(card, 'Показать всем!', '#ff006a', () => showPopup('Мой ответ:', range.value, '#ff006a'));
  },

  king(r, card) {
    let word = '';
    const open = () => {
      showPopup('', word, '#7b55ff');
      $('popup').classList.add('side'); // телефон ко лбу
      $('popValue').style.fontSize = `min(40vw, ${110 / Math.max(word.length, 4)}vh)`;
    };
    const input = el('input', 'field', card);
    input.placeholder = 'Моё слово:';
    input.maxLength = 30;
    button(card, 'Передаю!', '#0038ff', () => {
      const text = input.value.trim();
      if (!text) return input.focus();
      word = text;
      input.value = '';
      input.blur();
      again.hidden = false;
      open();
    });
    const again = button(card, 'Открыть ещё раз', '#ff006a', open);
    again.hidden = true;
  },

  croc(r, card) {
    const key = 'word' + r.part, done = 'changed' + r.part;
    state[key] ??= random(WORDS, state.word1);
    save();
    const word = el('div', 'word', card, state[key]);
    const change = button(card, 'Другое слово', '#7b55ff', () => {
      word.textContent = state[key] = random(WORDS, state[key]);
      state[done] = true;
      change.disabled = true;
      save();
    });
    change.disabled = !!state[done];
    el('p', 'hint note', card, 'Поменять слово можно только 1 раз!');
  },

  cases(r, card) {
    const colors = ['#ff006a', '#0038ff', '#7b55ff', '#db3309'];
    const [question, ...answers] = CASES[r.case];
    el('p', '', card, question);
    answers.forEach((text, i) => {
      const letter = 'АБВГ'[i];
      button(card, `${letter}) ${text}`, colors[i], () => showPopup(`Мой вариант ${letter}:`, text, colors[i])).classList.add('fact');
    });
  },

  sketch(r, card) {
    timer(card, 'sketch', 240, 'Начать рисовать');
  },

  memory(r, card) {
    if (!isVika) return el('p', 'hint', card, 'Текст видит только Вика. Ждём!');
    state.ends ??= {};
    const start = button(card, 'Показать текст на 1 минуту', '#6600ff', () => {
      state.ends.memory = Date.now() + 60000;
      save();
      open();
    });
    const check = button(card, 'Сверить с оригиналом', '#ff006a', () => {
      showPopup('Оригинал:', MEMORY_TEXT, '#7b55ff');
      $('popValue').style.fontSize = 'min(4.6vw, 22px)';
    });
    const finish = () => { start.hidden = true; check.hidden = false; };
    // карточка с текстом и таймером, сама закрывается через минуту
    function open() {
      const d = modal();
      el('p', 'memo', d, MEMORY_TEXT);
      const face = el('div', 'timer', d);
      const draw = () => {
        const left = Math.max(0, Math.ceil((state.ends.memory - Date.now()) / 1000));
        face.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        if (!left) { clearInterval(tick); sfx('end'); closeModal(); finish(); }
      };
      clearInterval(tick);
      tick = setInterval(draw, 250);
      draw();
    }
    check.hidden = true;
    if (state.ends.memory > Date.now()) open();
    else if (state.ends.memory) finish();
  },

  agent(r, card) {
    if (isVika) {
      if (!SECRETS.includes(state.secret)) state.secret = random(SECRETS);
      save();
      const show = () => showPopup('Секретное слово:', state.secret, '#6600ff');
      button(card, 'Подсмотреть слово', '#ff006a', show);
      const change = button(card, 'Другое слово', '#0038ff', () => {
        state.secret = random(SECRETS, state.secret);
        save();
        show();
      });
      change.hidden = !!state.ends?.agent;
    }
    timer(card, 'agent', 600, 'Запустить 10 минут');
  },

  facts(r, card) {
    const colors = ['#ff006a', '#0038ff', '#7b55ff', '#db3309'];
    [
      'Когда Леша признавался ей в любви, то говорил: «Хоть у нас разница в возрасте и тебе 25 (ей было 20), но я тебя всё равно люблю»',
      'Вика училась играть на пианино, но на 2 сольфеджио решила, что в пизду',
      'Верит, что если съесть шоколадку, разрезанную на 4 части, то это меньше калорий, чем если съесть её целиком',
      'Когда Леша залазил к ней через окно, она убежала, так как сильно хотела в туалет'
    ].forEach((text, i) =>
      button(card, text, colors[i], () => showPopup('Правда это:', text, colors[i])).classList.add('fact'));
  },

  puzzle(r, card) {
    const solved = () => puzzle.every((v, i) => v === i);
    if (!puzzle) {
      puzzle = [...Array(16).keys()];
      do {
        for (let i = 15; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [puzzle[i], puzzle[j]] = [puzzle[j], puzzle[i]];
        }
      } while (solved());
    }
    const board = el('div', 'puzzle', card);
    const cells = puzzle.map((_, i) => {
      const c = el('div', 'piece', board);
      c.dataset.i = i;
      return c;
    });
    const hints = el('div', 'hints', card);
    const peek = el('button', 'btn', hints, 'Показать фото');
    const place = el('button', 'btn', hints, '+1 деталь');
    peek.style.setProperty('--c', '#7b55ff');
    place.style.setProperty('--c', '#0038ff');
    const done = el('button', 'btn', card, 'Я всё!!');
    done.style.setProperty('--c', '#ff006a');
    done.onclick = () => { showPopup('Я всё!', '', '#ff006a', 'img/puzzle.jpg'); confetti(); sfx('win'); };

    let from = null, picked = null;
    const draw = () => {
      cells.forEach((c, i) => {
        const p = puzzle[i];
        c.style.backgroundPosition = `${(p % 4) * 100 / 3}% ${Math.floor(p / 4) * 100 / 3}%`;
        c.classList.toggle('picked', i === picked);
      });
      done.disabled = !solved();
      peek.disabled = used.peek || solved();
      place.disabled = used.place || solved();
      board.classList.toggle('solved', solved());
    };
    const swap = (a, b) => { [puzzle[a], puzzle[b]] = [puzzle[b], puzzle[a]]; picked = null; };

    // подсказка 1: всё фото на 3 секунды
    peek.onclick = () => {
      used.peek = true;
      const img = el('img', 'peek', board);
      img.src = 'img/puzzle.jpg';
      img.alt = '';
      setTimeout(() => img.remove(), 3000);
      draw();
    };
    // подсказка 2: одна деталь встаёт на своё место
    place.onclick = () => {
      used.place = true;
      const i = puzzle.findIndex((v, k) => v !== k);
      swap(i, puzzle.indexOf(i));
      draw();
      cells[i].classList.add('placed');
    };

    board.onpointerdown = e => { from = e.target.dataset.i ?? null; };
    board.onpointercancel = () => { from = null; };
    board.onpointerup = e => {
      if (from === null || solved()) return;
      const t = document.elementFromPoint(e.clientX, e.clientY);
      if (!t || !board.contains(t) || t.dataset.i === undefined) return;
      const a = +from, b = +t.dataset.i;
      from = null;
      if (a !== b) swap(a, b);                       // перетащили
      else if (picked === null) picked = b;          // первый тап
      else if (picked === b) picked = null;
      else swap(picked, b);                          // второй тап
      draw();
    };
    draw();
  },

  choice(r, card) {
    const grid = el('div', 'grid', card);
    ['#ff006a', '#0038ff', '#7b55ff', '#db3309'].forEach((color, i) => {
      const src = `img/${r.folder}/${i + 1}.jpg`;
      const b = el('button', 'photo', grid);
      b.style.setProperty('--c', color);
      const img = el('img', '', b);
      img.alt = r.names?.[i] || `${r.label} ${i + 1}`;
      let ok = true;
      img.onerror = () => { ok = false; b.textContent = img.alt; }; // заглушка
      img.src = src;
      b.onclick = () => showPopup(r.names ? `Мой выбор: ${img.alt}` : 'Мой выбор:', img.alt, color, ok ? src : '');
    });
  },

  phrase(r, card) {
    const input = el('textarea', 'field', card);
    input.rows = 2;
    input.maxLength = 120;
    input.placeholder = 'Мой ответ:';
    const b = el('button', 'btn', card, 'Показать всем!');
    b.style.setProperty('--c', '#2b59ff');
    b.onclick = () => {
      const text = input.value.trim();
      if (!text) return input.focus();
      input.blur();
      showPopup('Мой ответ:', text, '#0038ff');
    };
  }
};