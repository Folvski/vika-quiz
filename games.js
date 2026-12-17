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
  ['Ночью в квартире раздался странный шум. Что сделает Вика?', 'Пойдёт проверять с тапком в руке', 'Спрячется под одеяло', 'Разбудит кого-нибудь', 'Перевернётся и будет спать дальше']
];

const MEMORY_TEXT = 'Старуха Ливерка, она же Витёк, она же Виктор, категорически отказалась совершать ограбление века, потому что забыла что синий цвергшнауцер танцует лезгинку уже 25 лет, но иначе она бы взяла с собой Марину, изумрудный зонт, три коричневых печенья и обязательное условие, чтобы всё это снимали на черно-белую камеру в пятницу 18 декабря 2026 года.';

let tick;
// таймер считает по часам, поэтому не сбивается при листании раундов
function timer(card, key, seconds, label, onStart = () => {}, onEnd = () => {}) {
  state.ends ??= {};
  const face = el('div', 'timer', card);
  const start = button(card, label, '#7b2ff7', () => {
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
function countdown(face, seconds, onEnd, onSecond = () => {}) {
  const end = Date.now() + seconds * 1000;
  let last;
  const draw = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (left !== last && left > 0 && left < 30) sfx('tick');
    if (left !== last && left > 0) onSecond(left);
    last = left;
    face.textContent = `0:${String(left).padStart(2, '0')}`;
    if (!left) { clearInterval(tick); sfx('end'); onEnd(); }
  };
  clearInterval(tick);
  tick = setInterval(draw, 250);
  draw();
}

const TOAST = [
  ['Торт', 'Солнце', 'Кот', 'Дом', 'Море', 'Цветок', 'Книга', 'Друг', 'Подарок', 'Окно', 'Шарик', 'Свеча', 'Пирог', 'Звезда', 'Снег', 'Конфета', 'Ёлка', 'Песня', 'Улыбка', 'Чай'],
  ['Космос', 'Лампочка', 'Чемодан', 'Ураган', 'Мармелад', 'Компас', 'Мозаика', 'Бумеранг', 'Фейерверк', 'Маяк', 'Радуга', 'Пингвин', 'Самолёт', 'Зонт', 'Сокровище', 'Батут', 'Кактус', 'Вулкан', 'Парус', 'Микрофон'],
  ['Калейдоскоп', 'Гравитация', 'Авантюра', 'Гармония', 'Экспедиция', 'Вдохновение', 'Импровизация', 'Харизма', 'Лабиринт', 'Симфония', 'Иллюзия', 'Дирижабль', 'Шедевр', 'Аристократ', 'Философия', 'Ностальгия', 'Феномен', 'Галактика', 'Фламинго', 'Интуиция']
];

const TRUTHS = ["Какую глупость ты сделал(а), чтобы кому-то понравиться?", "Что ты чаще всего врёшь родителям?", "Какой был самый неловкий момент на твоём свидании?", "Какой подарок тебе дарили, а ты сделал(а) вид, что рад(а)?", "О какой покупке ты жалеешь больше всего?", "Какое прозвище у тебя было в школе?", "Чего ты стыдишься, что до сих пор не умеешь?", "Какую песню ты слушаешь тайком и стесняешься?", "Кому из присутствующих ты доверил(а) бы свой телефон на сутки?", "Что ты делаешь, когда думаешь, что тебя никто не видит?", "Какая у тебя самая странная привычка?", "Какой самый нелепый сон тебе снился?", "С кем из присутствующих ты поменялся(ась) бы жизнью на день и почему?", "Какую ложь ты говорил(а) на собеседовании или экзамене?", "Какой фильм ты смотрел(а) больше трёх раз и никому не признавался(ась)?", "Что самое странное ты ел(а) в жизни?", "Самое неловкое сообщение, которое ты отправил(а) не тому человеку?", "В какой момент ты хотел(а) провалиться сквозь землю?", "Каким было твоё первое впечатление о Вике?", "Из-за чего ты можешь поспорить с Викой?", "Что в Вике тебя больше всего удивило?", "Какой самый смешной случай с Викой ты помнишь?", "Что ты не простил(а) бы другу?", "Что самое безумное ты делал(а) ради денег?", "Сколько раз в день ты проверяешь телефон? Скажи честно", "Что ты сделал(а) бы, если бы стал(а) невидимкой на один день?", "Какой твой самый глупый страх?", "Какую знаменитость ты позвал(а) бы на ужин?", "Сколько дней подряд ты носил(а) одну и ту же одежду?", "Какое место в мире ты хотел(а) бы посетить вместе с Викой?", "Что ты делаешь, когда остаёшься дома один (одна)?", "Какой совет ты дал(а) бы себе 10 лет назад?", "Кто из присутствующих самый ленивый и почему?", "Чей смех здесь самый заразительный? Покажи, как он смеётся", "Какое слово-паразит ты употребляешь чаще всего?", "Кого из присутствующих ты взял(а) бы в команду на случай апокалипсиса?", "Что ты никогда не скажешь вслух, но очень хочется?", "Какая самая странная причина твоего опоздания?", "Что в себе ты хотел(а) бы изменить в первую очередь?", "Какое твоё любимое воспоминание с этой компанией?", "Что бы ты сделал(а), выиграв миллион?", "Какую вещь ты берёшь с собой везде?", "Какой у тебя есть талант, о котором никто не знает?", "Кто из присутствующих лучше всех рассказывает истории?", "Какой один день из прошлого ты хотел(а) бы прожить снова?", "Какая мелочь бесит тебя сильнее всего?", "Какую традицию ты хочешь создать с друзьями?", "С кем из присутствующих ты поехал(а) бы в долгое путешествие?", "Какая самая позорная фотография у тебя в телефоне? Опиши", "Что ты хочешь пожелать Вике, но стесняешься сказать?", "Какой самый странный подарок ты кому-нибудь дарил(а)?", "Что ты чаще всего откладываешь на потом?", "Какой у тебя был самый нелепый образ или причёска?", "Во что ты верил(а) в детстве, а теперь смешно вспоминать?", "Какое блюдо у тебя получается хуже всего?", "Кому ты последний раз писал(а) «уже выхожу», лёжа в кровати?", "Что ты купил(а) и ни разу не использовал(а)?", "Какая песня сразу поднимает тебе настроение?", "Кем ты мечтал(а) стать в детстве?", "Что ты гуглил(а) такое, за что немного стыдно?", "Какой комплимент тебе запомнился больше всего?", "Что ты делаешь, когда не можешь уснуть?", "Какой твой самый большой кулинарный провал?", "За кем из присутствующих ты бы пошёл(шла) в поход без раздумий?", "Какое приложение на телефоне съедает у тебя больше всего времени?", "Что ты притворяешься, что понимаешь, а на самом деле нет?", "Какой был самый смешной повод для твоей ссоры?", "Что тебя может рассмешить до слёз?", "Какая вещь в твоём шкафу лежит дольше всех без дела?", "Что ты делал(а) в детстве, пока родителей не было дома?", "Какое у тебя самое необычное умение?", "Кому из присутствующих ты позвонил(а) бы в три часа ночи?", "Какой сериал ты бросил(а), но всем говоришь, что досмотрел(а)?", "Что самое глупое ты делал(а) на спор?", "Какая твоя самая бесполезная трата за этот месяц?", "Если бы про тебя сняли фильм, как бы он назывался?", "Кто из присутствующих мог бы стать звездой реалити-шоу?", "Что ты ешь тайком, чтобы ни с кем не делиться?", "Как долго ты можешь не отвечать на сообщение и почему?", "Какую привычку Вики ты узнаешь из тысячи?", "Что бы Вика точно взяла с собой на необитаемый остров?", "Какое слово или фраза сразу напоминает тебе о Вике?", "За что ты благодарен(на) Вике?", "С какой знаменитостью можно сравнить Вику и почему?", "Какое приключение с Викой ты хотел(а) бы пережить?", "Что было самым странным в твоей школьной жизни?", "Какой у тебя был самый неловкий случай в транспорте?", "Кого ты однажды перепутал(а) с другим человеком?", "Что ты делаешь, когда забыл(а), как зовут собеседника?", "Какая у тебя самая нелепая примета или суеверие?", "Если бы можно было поменять имя, какое бы ты выбрал(а)?", "Какую суперсилу ты хотел(а) бы и на что бы её потратил(а)?", "Что ты никогда не наденешь даже за деньги?", "Какой последний раз ты смеялся(ась) там, где было нельзя?", "Что у тебя всегда лежит в сумке или карманах без причины?", "Какой твой самый странный перекус?", "Кто из присутствующих дольше всех собирается?", "Что бы ты изменил(а) в этом вечере, будь ты волшебником?", "Какое желание ты загадывал(а) на последний день рождения?", "Каким ты видишь нас всех через 10 лет?"];
const DARES = ["Изобрази Вику, когда она злится", "Станцуй без музыки 20 секунд", "Спой куплет любой песни голосом оперного певца", "Две минуты говори с любым акцентом", "Произнеси тост за Вику, стоя на одной ноге", "Сделай комплимент каждому за столом", "Изобрази любое животное, пока все не угадают", "Прочитай любое стихотворение как рэп", "Скорчи самую смешную рожицу и держи её 10 секунд", "Скажи «Я люблю Вику» тремя голосами: грустным, злым и радостным", "Покажи без слов, как Вика ест свою любимую еду", "Станцуй танец робота 15 секунд", "Расскажи анекдот и постарайся не засмеяться сам(а)", "Три минуты говори только вопросами", "Покажи пантомимой свою профессию или учёбу", "Зачитай поздравление Вике голосом диктора новостей", "Сделай селфи с самой смешной миной и покажи всем", "Станцуй с воображаемым партнёром 15 секунд", "Пройди по комнате как модель на подиуме", "Обними каждого из присутствующих", "Скажи Вике стихами комплимент", "Две минуты говори как робот", "Сыграйте с кем-нибудь сцену из «Титаника»", "Покажи, как ты просыпаешься в понедельник утром", "Скажи Вике три самых тёплых слова, глядя ей в глаза", "Изобрази кота, который увидел огурец", "Сделай 10 приседаний, громко считая по-английски", "Расскажи шёпотом страшную историю о забытой в духовке пицце", "Нарисуй Вику одной линией, не отрывая руки", "Сделай кому-нибудь массаж плеч на 20 секунд", "Изобрази знаменитость, остальные угадывают", "Быстро скажи 3 раза «Карл у Клары украл кораллы»", "Спой «С днём рождения» в стиле рока, оперы или рэпа", "Две минуты говори только шёпотом", "Станцуй «Танец утят» или макарену", "Покажи фокус, пусть даже неудачный", "Изобрази Вику, когда она опаздывает", "Поменяйся местами с тем, кто сидит напротив", "Скажи самую глупую фразу с каменным лицом, не засмеявшись", "Запиши 15-секундное видео-поздравление для Вики", "Станцуй так, будто тебя кусают пчёлы", "Придумай и покажи новый танцевальный флешмоб на 10 секунд", "Изобрази ведущего кулинарного шоу: приготовь бутерброд из воздуха", "Громко скажи себе три комплимента", "Покажи любимое выражение лица Вики", "Простоять на одной ноге 15 секунд с закрытыми глазами", "Две минуты говори стихами", "Спой любую песню, заменив все слова на «мяу»", "Выбери партнёра и сыграйте сцену из любимого сериала Вики", "Покажи, как Вика танцует, когда думает, что её никто не видит", "Изобрази, как Вика радуется подарку", "Скажи тост голосом маленького ребёнка", "Изобрази курицу, которая ведёт прогноз погоды", "Спой припев любой песни с зажатым носом", "Покажи, как ты танцуешь, когда никто не видит", "Разговаривай как королева или король до следующего раунда", "Изобрази любой эмодзи, остальные угадывают", "Продержи книгу или тарелку на голове, пока идёшь по комнате", "Прорекламируй первый попавшийся предмет на столе", "Изобрази, как ты реагируешь на будильник", "Назови 10 фруктов за 15 секунд", "Скажи алфавит голосом опытного диктора, сколько помнишь", "Изобрази робота, который поздравляет Вику", "Станцуй ламбаду с подушкой", "Покажи самую пафосную позу для фото", "Расскажи сказку о Вике за 30 секунд", "Изобрази, как ходит пингвин, и пройди так круг", "Придумай Вике новое ласковое прозвище и объясни его", "Спой «В лесу родилась ёлочка» с драматизмом", "Изобрази продавца на рынке и продай свой носок", "Сделай три самые разные фотопозы подряд", "Покажи пантомимой фильм, остальные угадывают", "Пять раз быстро скажи «Шла Саша по шоссе и сосала сушку»", "Изобрази футбольного комментатора и опиши, что происходит за столом", "Станцуй, используя только руки, 20 секунд", "Нарисуй автопортрет с закрытыми глазами", "Скажи имя каждого за столом задом наперёд", "Изобрази спящего человека, которому снится погоня", "Покажи, как Вика выбирает, что надеть", "Придумай рифму к именам троих гостей", "Изобрази обезьянку, которая увидела банан", "Продекламируй меню сегодняшнего стола как стихи", "Сыграй на воображаемой гитаре соло", "Изобрази, как выглядит человек, наступивший на лего", "Сделай реверанс или поклон каждому гостю", "Говори с интонацией из мелодрамы до следующего раунда", "Покажи замедленную съёмку падения, не падая по-настоящему", "Изобрази экскурсовода и проведи экскурсию по комнате", "Составь из рук сердечко вместе с соседом и сделайте фото", "Скажи пять слов на букву «В», которые описывают Вику", "Изобрази, как кошка просит еду", "Спой любую фразу как оперную арию", "Станцуй твист 15 секунд", "Изобрази модного критика и оцени наряды гостей только добрыми словами", "Покажи, как ты выглядишь, когда Wi-Fi не работает", "Изобрази фотографа и сделай снимок всей компании", "Придумай Вике гимн из двух строк и спой его", "Изобрази, как едят очень кислый лимон", "Посчитай от 20 до 1 за 10 секунд", "Крикни шёпотом «С днём рождения, Вика!» самым эмоциональным образом"];
const shuffled = list => [...list].sort(() => Math.random() - .5);
const TD = { truth: shuffled(TRUTHS), dare: shuffled(DARES) };

const GAMES = {
  td(r, card) {
    const key = 'td' + r.part;
    const pick = kind => state[key] = { kind, text: TD[kind][r.part * 20 + Math.floor(Math.random() * 20)] };
    const show = () => {
      const { kind, text } = state[key];
      showPopup(kind === 'truth' ? 'Правда:' : 'Действие:', text, kind === 'truth' ? '#3f51f5' : '#f5237b');
    };
    const lock = () => {
      b1.disabled = state[key]?.kind === 'dare';
      b2.disabled = state[key]?.kind === 'truth';
    };
    const choose = kind => () => { if (!state[key]) { pick(kind); save(); } lock(); show(); };
    const b1 = button(card, 'Правда', '#3f51f5', choose('truth'));
    const b2 = button(card, 'Действие', '#f5237b', choose('dare'));
    el('p', 'hint note', card, 'Выбрать можно только 1 раз!');
    lock();
  },

  reaction(r, card) {
    const box = button(card, 'Проверить реакцию', '#f5237b', () => {});
    box.classList.add('react');
    const res = el('div', 'timer', card);
    const show = button(card, 'Показать всем', '#3f51f5', () => showPopup('Моя реакция:', res.textContent, '#3f51f5'));
    show.hidden = true;
    let mode = 'idle', t0, finished = false;
    const paint = (text, color) => { box.textContent = text; box.style.setProperty('--c', color); };
    box.onclick = null;
    box.onpointerdown = () => {
      if (finished) return;
      if (mode === 'idle') {
        mode = 'wait';
        res.textContent = '';
        paint('Ждите…', '#e0101c');
        // сигнал приходит через случайные 5–15 секунд
        tick = setTimeout(() => {
          mode = 'go';
          t0 = performance.now();
          paint('ЖМИ!', '#12a150');
          sfx('end');
          navigator.vibrate?.(150);
        }, 5000 + Math.random() * 10000);
      } else if (mode === 'wait') { // фальстарт
        clearTimeout(tick);
        mode = 'idle';
        paint('Рано! Нажми и попробуй ещё раз', '#f5237b');
      } else if (mode === 'go') {
        finished = true;
        res.textContent = ((performance.now() - t0) / 1000).toFixed(3) + ' с';
        paint('Готово!', '#7b2ff7');
        show.hidden = false;
        sfx('win');
      }
    };
  },

  toast(r, card) {
    const levels = [['Простое', '#12a150'], ['Среднее', '#ff8a00'], ['Сложное', '#e0101c']];
    const words = levels.map((_, i) => random(TOAST[i]));
    const rows = levels.map(([label, color], i) => {
      const row = el('div', 'toast-row', card);
      row.style.setProperty('--c', color);
      el('small', '', row, label);
      return el('b', '', row, words[i]);
    });
    const change = button(card, 'Другие слова', '#7b55ff', () => {
      rows.forEach((b, i) => b.textContent = words[i] = random(TOAST[i], words[i]));
      change.disabled = state.toastChanged = true;
      save();
    });
    change.disabled = !!state.toastChanged;
    el('p', 'hint note', card, 'Поменять слова можно только 1 раз!');
  },

  who(r, card) {
    const list = el('div', 'pairs', card);
    [...PLAYERS, ['Вика', '#7b2ff7']].forEach(([name, color]) =>
      button(list, name, color, () => showPopup('Это точно:', name, color)));
  },

  emoji(r, card) {
    el('div', 'emoji', card, r.emoji);
    const b = button(card, '', '#f5237b', () => {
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
    el('p', 'hint', card, 'Слово появится только после «Старт»: окно закроется само, когда время выйдет, или кнопкой «Закрыть».');
    button(card, 'Старт', '#7b2ff7', () => {
      const d = modal();
      el('div', 'word', d, item[0]);
      el('p', 'ban', d, `Нельзя: ${item[1]}`);
      const face = el('div', 'timer', d, '0:30');
      const close = () => { clearInterval(tick); closeModal(); };
      countdown(face, 30, () => { face.textContent = 'Время вышло!'; setTimeout(closeModal, 1500); });
      button(d, 'Закрыть', '#e0101c', close);
    });
    button(card, 'Другое слово', '#3f51f5', () => { item = deck[++n % deck.length]; });
    el('p', 'hint note', card, 'Другое слово можно взять до старта');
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
        navigator.vibrate?.([500, 100, 500, 100, 900]); // взрыв
        showPopup('БУМ 💥', '', '#e0101c', 'img/stickers/vika_shock.webp');
        sfx('boom');
      }, left => navigator.vibrate?.(left > 10 ? 120 : [150, 100, 150])); // тиканье, под конец двойное
    });
    const change = button(card, 'Другая тема', '#7b55ff', () => {
      word.textContent = topic = random(TOPICS, topic);
      face.textContent = '0:30';
    });
  },

  audio(r, card) {
    const buttons = [];
    const reset = () => buttons.forEach(([b, label]) => b.textContent = label);
    [['▶ Обрезанная', 'voice.mp3', '#7b2ff7'], ['▶ Полная версия', 'voice_full.mp3', '#f5237b']].forEach(([label, file, color]) => {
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
        const color = ['#f5237b', '#cc1fae', '#3f51f5', '#e2542c', '#7b55ff'][i];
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
    ['#f5237b', '#3f51f5', '#7b55ff'].forEach((color, i) =>
      button(card, `Факт ${i + 1}`, color, () => showPopup('Правда это:', `Факт ${i + 1}`, color)));
  },

  nick(r, card) {
    const list = el('div', 'pairs', card);
    const colors = ['#f5237b', '#cc1fae', '#3f51f5', '#e2542c', '#7b55ff', '#7b2ff7', '#ff4f97'];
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
    const show = button(card, 'Показать всем ответ', '#f5237b', () => {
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
    button(card, 'Показать всем!', '#f5237b', () => showPopup('Мой ответ:', range.value, '#f5237b'));
  },

  king(r, card) {
    let word = '';
    const open = () => {
      showPopup('', word, '#7b55ff');
      $('popup').classList.add('side'); // телефон ко лбу
      $('popValue').style.fontSize = `min(40vw, ${110 / Math.max(word.length, 4)}vh)`;
    };
    const input = el('input', 'field', card);
    input.placeholder = 'Мой персонаж:';
    input.maxLength = 30;
    button(card, 'Передаю!', '#3f51f5', () => {
      const text = input.value.trim();
      if (!text) return input.focus();
      word = text;
      input.value = '';
      input.blur();
      again.hidden = false;
      open();
    });
    const again = button(card, 'Открыть ещё раз', '#f5237b', open);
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
    const colors = ['#f5237b', '#3f51f5', '#7b55ff', '#e2542c'];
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
    const start = button(card, 'Показать текст на 1 минуту', '#7b2ff7', () => {
      state.ends.memory = Date.now() + 60000;
      save();
      open();
    });
    const check = button(card, 'Сверить с оригиналом', '#f5237b', () => {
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
      const show = () => showPopup('Секретное слово:', state.secret, '#7b2ff7');
      button(card, 'Подсмотреть слово', '#f5237b', show);
      const change = button(card, 'Другое слово', '#3f51f5', () => {
        state.secret = random(SECRETS, state.secret);
        save();
        show();
      });
      change.hidden = !!state.ends?.agent;
    }
    timer(card, 'agent', 600, 'Запустить 10 минут');
  },

  facts(r, card) {
    const colors = ['#f5237b', '#3f51f5', '#7b55ff', '#e2542c'];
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
    place.style.setProperty('--c', '#3f51f5');
    const done = el('button', 'btn', card, 'Я всё!!');
    done.style.setProperty('--c', '#f5237b');
    done.onclick = () => { showPopup('Я всё!', '', '#f5237b', 'img/puzzle.jpg'); confetti(); sfx('win'); };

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
    ['#f5237b', '#3f51f5', '#7b55ff', '#e2542c'].forEach((color, i) => {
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
    b.style.setProperty('--c', '#3f51f5');
    b.onclick = () => {
      const text = input.value.trim();
      if (!text) return input.focus();
      input.blur();
      showPopup('Мой ответ:', text, '#3f51f5');
    };
  }
};