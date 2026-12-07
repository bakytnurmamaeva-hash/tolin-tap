
const animals = [
  ['Түйе', 'Бота', 'camel', '#c68e50'],
  ['Сиыр', 'Бұзау', 'cow', '#f4eee4'],
  ['Жылқы', 'Құлын', 'horse', '#a66b45'],
  ['Қой', 'Қозы', 'sheep', '#f4eee4'],
  ['Ешкі', 'Лақ', 'goat', '#d8c9ac'],
  ['Мысық', 'Марғау', 'cat', '#e6a35b'],
  ['Ит', 'Күшік', 'dog', '#bd895e'],
  ['Есек', 'Қодық', 'donkey', '#9da5ad'],
  ['Қоян', 'Көжек', 'rabbit', '#c6b4a2'],
  ['Аю', 'Қонжық', 'bear', '#96623d']
];

const pictures = [
  ["tuye", "bota"],
  ["siyr", "buzau"],
  ["zhylky", "kulyn"],
  ["koi", "kozy"],
  ["eshki", "lak"],
  ["mysyk", "margau"],
  ["it", "kushik"],
  ["esek", "kodyk"],
  ["koyan", "kozhek"],
  ["ayu", "konzhyk"]
];

const $ = id => document.getElementById(id);

let mode = 'baby';
let order = [];
let index = 0;
let score = 0;
let won = false;
let finished = false;

function shuffle(a) {
  return [...a].reduce((r, v) => {
    r.splice(
      Math.floor(Math.random() * (r.length + 1)),
      0,
      v
    );
    return r;
  }, []);
}

// Суреттерді көрсету
function art(i, baby) {
  const j = baby ? 1 : 0;
  const img = document.createElement("img");

  img.src = "./" + pictures[i][j] + ".webp";
  img.alt = animals[i][j];
  img.width = 190;
  img.height = 129;
  img.style.objectFit = "cover";
  img.style.borderRadius = "12px";

  return img.outerHTML;
}

// Дыбыстық эффект
function sound() {
  try {
    const c = new (
      window.AudioContext ||
      window.webkitAudioContext
    )();

    [523, 659, 784].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();

      o.frequency.value = f;

      g.gain.setValueAtTime(
        0.07,
        c.currentTime + i * 0.1
      );

      g.gain.exponentialRampToValueAtTime(
        0.001,
        c.currentTime + i * 0.1 + 0.2
      );

      o.connect(g);
      g.connect(c.destination);

      o.start(c.currentTime + i * 0.1);
      o.stop(c.currentTime + i * 0.1 + 0.2);
    });

    setTimeout(() => c.close(), 700);

  } catch (e) {}
}

// Конфетти анимациясы
function confetti() {
  for (let i = 0; i < 65; i++) {
    const p = document.createElement('i');

    p.className = 'piece';
    p.style.left = Math.random() * 100 + '%';

    p.style.background = [
      '#ffca54',
      '#f47892',
      '#69bf73',
      '#76b9ff'
    ][i % 4];

    p.style.setProperty(
      '--dx',
      (Math.random() * 240 - 120) + 'px'
    );

    p.style.animationDelay =
      Math.random() * 0.4 + 's';

    $('confetti').append(p);

    setTimeout(() => p.remove(), 2400);
  }
}

// Сұрақты дауыстап оқу
function speak() {
  if (!('speechSynthesis' in window)) return;

  const u = new SpeechSynthesisUtterance(
    $('question').textContent
  );

  u.lang = 'kk-KZ';

  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// Ойынды бастау
function start(m) {
  mode = m;

  order = shuffle(
    animals.map((_, i) => i)
  );

  index = 0;
  score = 0;
  finished = false;

  render();
}

// Тапсырманы көрсету
function render() {
  won = false;

  $('baby').classList.toggle(
    'active',
    mode === 'baby'
  );

  $('mother').classList.toggle(
    'active',
    mode === 'mother'
  );

  $('score').textContent = '⭐ ' + score + ' ұпай';

  $('progress').textContent = `${index + 1}/10`;

  $('bar').value = index;

  $('feedback').textContent = '';

  $('next').hidden = true;

  $('choices').replaceChildren();

  const i = order[index];
  const a = animals[i];

  $('question').textContent =
    mode === 'baby'
      ? 'Бұл жануардың төлін тап!'
      : 'Бұл төлдің анасын тап!';

  $('subject').innerHTML =
    art(i, mode === 'mother') +
    '<h2>' +
    a[mode === 'baby' ? 0 : 1] +
    '</h2>';

  const wrongAnswers = shuffle(
    animals
      .map((_, j) => j)
      .filter(j => j !== i)
  ).slice(0, 3);

  const options = shuffle([
    i,
    ...wrongAnswers
  ]);

  options.forEach(j => {
    const b = document.createElement('button');

    b.className = 'choice';

    b.innerHTML =
      art(j, mode === 'baby') +
      '<span>' +
      animals[j][mode === 'baby' ? 1 : 0] +
      '</span>';

    b.onclick = () => {
      if (won) return;

      // Қате жауап
      if (j !== i) {
        b.classList.add('bad');
        b.disabled = true;

        $('feedback').textContent =
          '💛 Тағы бір рет байқап көр!';

        return;
      }

      // Дұрыс жауап
      won = true;
      score += 10;

      b.classList.add('good');

      $('choices')
        .querySelectorAll('button')
        .forEach(x => x.disabled = true);

      $('score').textContent =
        '⭐ ' + score + ' ұпай';

      $('bar').value = index + 1;

      $('feedback').textContent =
        '🎉 ' +
        [
          'Жарайсың!',
          'Керемет!',
          'Тамаша!'
        ][index % 3] +
        ' ' +
        a[0] +
        ' — ' +
        a[1];

      $('next').hidden = false;

      $('next').textContent =
        index === 9
          ? 'Марапатты көру 🏆'
          : 'Келесі тапсырма →';

      sound();
      confetti();
    };

    $('choices').append(b);
  });
}

// Келесі тапсырма
$('next').onclick = () => {
  if (finished) {
    start(mode);
    return;
  }

  if (!won) return;

  if (index < 9) {
    index++;
    render();

  } else {
    finished = true;

    $('question').textContent =
      '🏆 Сен барлық тапсырманы орындадың!';

    $('subject').innerHTML =
      '<h1>⭐⭐⭐</h1>';

    $('choices').replaceChildren();

    $('feedback').textContent =
      score + '/100 ұпай';

    $('next').textContent =
      'Қайта ойнау';

    confetti();
  }
};

// Батырмалардың функциялары
$('baby').onclick = () => start('baby');

$('mother').onclick = () => start('mother');

$('restart').onclick = () => start(mode);

$('voice').onclick = speak;

// Ойынды автоматты бастау
start('baby');
