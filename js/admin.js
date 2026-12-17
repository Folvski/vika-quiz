// Админка Вики: баллы и итоги. Хранятся на её телефоне (раунд -> кому дали балл)
let scores = {};
try { scores = JSON.parse(localStorage.getItem('vika-scores')) || {}; } catch {}
function saveScores() {
  try { localStorage.setItem('vika-scores', JSON.stringify(scores)); } catch {}
}

function modal() {
  $('modal')?.remove();
  const m = el('div', '', document.body);
  m.id = 'modal';
  return el('div', 'dialog', m);
}
const closeModal = () => $('modal')?.remove();

function ask(title, text, onYes) {
  const d = modal();
  el('h2', '', d, title);
  el('p', '', d, text);
  button(d, 'Да', '#12a150', () => { onYes(); closeModal(); });
  button(d, 'Отмена', '#e0101c', closeModal);
}

function results(card) {
  const names = PLAYERS.map(p => p[0]);
  const all = Object.values(scores).flat();
  if (all.includes('Вика')) names.push('Вика');
  const rows = names.map(name => ({
    name,
    points: all.filter(x => x === name).length,
    color: (PLAYERS.find(p => p[0] === name) || [name, '#ff4f97'])[1]
  })).sort((a, b) => b.points - a.points);
  const best = rows[0].points;
  const winners = rows.filter(x => best && x.points === best).map(x => x.name);

  el('h2', 'win-title', card, !best ? 'Баллов пока нет' : winners.length > 1 ? `Победили:\n${winners.join(', ')}!` : `Победитель:\n${winners[0]}!`);
  rows.forEach(x => {
    const row = el('div', 'result', card);
    row.style.setProperty('--c', x.color);
    row.classList.toggle('win', winners.includes(x.name));
    el('span', '', row, (winners.includes(x.name) ? '🏆 ' : '') + x.name);
    el('span', '', row, x.points);
  });
  if (best) {
    [0, 700, 1400].forEach(t => setTimeout(confetti, t));
    sfx('birthday');
  }
  button(card, 'Сбросить баллы', '#999', () => ask('Сбросить?', 'Все баллы обнулятся', () => { scores = {}; saveScores(); render(); }));
}

function admin(r, card) {
  const box = el('div', 'score', card);
  el('p', '', box, 'Кому +1 балл?');
  const list = el('div', 'pairs', box);
  const round = current;
  const people = r.type === 'agent' ? [...PLAYERS, ['Вика', '#ff4f97']] : PLAYERS;
  people.forEach(([name, color]) => {
    const has = () => (scores[round] || []).includes(name);
    const b = button(list, name, color, () => {
      const remove = has();
      ask(remove ? 'Забрать балл?' : 'Отдать балл?', `${name}, раунд ${round + 1}`, () => {
        scores[round] = remove ? scores[round].filter(x => x !== name) : [...(scores[round] || []), name];
        saveScores();
        draw();
        if (!remove) { confetti(); sfx('win'); }
      });
    });
    const draw = () => {
      b.classList.toggle('on', has());
      b.textContent = (has() ? '✓ ' : '') + name;
    };
    draw();
  });
  if (current === ROUNDS.length - 1) button(box, '🏆 Показать итоги', '#7b2ff7', () => { current = ROUNDS.length + 1; render(); });
}