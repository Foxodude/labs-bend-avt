const tasks = [
  [
    "WEB-1",
    "Нарисовать шапку и меню",
    "Макет",
    "Готово",
    23,
    24,
    "Высокий",
    "В шапке видны название проекта и три пункта меню."
  ],
  [
    "WEB-2",
    "Собрать макет каталога",
    "Макет",
    "Проверка",
    24,
    27,
    "Высокий",
    "Показать название книги, автора и обложку в карточке."
  ],
  [
    "WEB-3",
    "Подготовить мобильный экран",
    "Макет",
    "Тестирование",
    25,
    28,
    "Средний",
    "Проверить ширину 360 px и размещение меню."
  ],
  [
    "WEB-4",
    "Сверстать главную страницу",
    "Прототип",
    "Разработка",
    26,
    29,
    "Высокий",
    "Перенести шапку и сетку каталога в HTML и CSS."
  ],
  [
    "WEB-5",
    "Добавить фильтр по названию",
    "Прототип",
    "Разработка",
    27,
    30,
    "Средний",
    "При вводе текста показывать совпадения без перезагрузки страницы."
  ],
  [
    "WEB-6",
    "Сделать экран пустого поиска",
    "Прототип",
    "К выполнению",
    28,
    30,
    "Низкий",
    "Показать сообщение и кнопку сброса фильтра."
  ],
  [
    "BUG-1",
    "Адрес схемы планет из документации отвечает 404",
    "Дефекты",
    "К выполнению",
    27,
    28,
    "Средний",
    "В разделе Planets перечислен адрес схемы, но получить её по этому адресу не удаётся.",
    [
      "Открыть https://swapi.dev/documentation и найти раздел Planets → Endpoints.",
      "Запросить https://swapi.dev/api/planets/schema/ с заголовком Accept: application/json.",
      "Для контроля открыть https://swapi.dev/api/planets/1/ с тем же заголовком."
    ],
    "Сервис возвращает HTTP 200 и JSON Schema ресурса Planet.",
    "Запрос схемы возвращает HTTP 404 и {\"detail\":\"Not found.\"}. Запрос планеты возвращает HTTP 200. Вариант без конечной косой черты также вернул 404."
  ],
  [
    "BUG-2",
    "У планеты Cato Neimoidia указан диаметр 0 км",
    "Дефекты",
    "Тестирование",
    27,
    29,
    "Средний",
    "Аномалия данных в каталоге планет. Нулевой диаметр и неизвестный диаметр дают разные результаты при фильтрации.",
    [
      "Открыть https://swapi.dev/documentation и найти описание поля diameter в разделе Planets.",
      "Запросить https://swapi.dev/api/planets/18/ и сверить название и диаметр.",
      "Открыть https://swapi.dev/api/planets/?page=6 и сравнить со значением diameter у планеты Mirial."
    ],
    "Для существующей планеты указан положительный диаметр в километрах либо явная отметка unknown, когда измерение неизвестно.",
    "У Cato Neimoidia значение diameter равно строке «0». В том же каталоге у Mirial неизвестный диаметр записан как «unknown»."
  ]
];
const stages = ['К выполнению', 'Разработка', 'Тестирование', 'Проверка', 'Готово'];
const epics = { Макет: 'Разработка дизайн макета сайта', Прототип: 'Разработка рабочего прототипа сайта' };
const app = document.querySelector('#app');
let saved = {};
try { saved = JSON.parse(localStorage.getItem('books-board-status') || '{}') || {}; } catch {}

function status(task) {
  return stages.includes(saved[task[0]]) ? saved[task[0]] : task[3];
}

function canMove(from, to) {
  if (from === to) return true;
  if (to === 'Проверка') return from === 'Тестирование';
  if (to === 'Готово') return from === 'Проверка';
  return true;
}

function card(task) {
  return `<a class="card" href="#${task[0]}"><small>${task[0]} · ${task[2]}</small><strong>${task[1]}</strong><small>Начало: ${task[4]}.11.2026</small><small>Приоритет: ${task[6]}</small></a>`;
}

function board() {
  return '<h2>Доска Kanban</h2><div class="columns">' + stages.map(stage => {
    const items = tasks.filter(task => status(task) === stage);
    return `<section class="column"><h3>${stage} · ${items.length}</h3>${items.map(card).join('')}</section>`;
  }).join('') + '</div>';
}

function timeline() {
  const days = [23,24,25,26,27,28,29,30].map(day => `<span>${day}</span>`).join('');
  let content = `<h2>Хронология · ноябрь 2026</h2><div class="row dates"><b>Задача</b><span>Сроки</span><div class="track">${days}</div></div>`;
  for (const [key, title] of Object.entries(epics)) {
    content += `<details open><summary>${title}</summary>`;
    for (const task of tasks.filter(item => item[2] === key)) {
      content += `<div class="row"><a href="#${task[0]}">${task[0]} · ${task[1]}</a><span>${task[4]}–${task[5]} ноября</span><div class="track"><div class="bar" style="grid-column:${task[4]-22}/${task[5]-21}"></div></div></div>`;
    }
    content += '</details>';
  }
  return content;
}

function detail(task) {
  const current = status(task);
  const options = stages.filter(stage => canMove(current, stage)).map(stage =>
    `<option ${current === stage ? 'selected' : ''}>${stage}</option>`).join('');
  let body = `<small>${task[0]} · ${task[8] ? 'Баг' : epics[task[2]]}</small><h2>${task[1]}</h2><p>${task[7]}</p>`;
  if (task[8]) {
    body += `<h3>Шаги воспроизведения</h3><ol>${task[8].map(s => '<li>'+s+'</li>').join('')}</ol><h3>Ожидаемый результат</h3><p>${task[9]}</p><h3>Фактический результат</h3><p>${task[10]}</p>`;
  }
  return `<article>${body}<small>Начало: ${task[4]}.11.2026 · Приоритет: ${task[6]}</small><label>Этап <select id="stage">${options}</select></label></article>`;
}

function render() {
  const page = location.hash.slice(1) || 'board';
  const task = tasks.find(item => item[0] === page);
  for (const link of document.querySelectorAll('nav a')) {
    link.toggleAttribute('aria-current', link.hash === '#' + page);
  }
  if (task) {
    app.innerHTML = detail(task);
    document.querySelector('#stage').onchange = event => {
      if (!canMove(status(task), event.target.value)) return;
      saved[task[0]] = event.target.value;
      localStorage.setItem('books-board-status', JSON.stringify(saved));
      render();
    };
  } else if (page === 'timeline') {
    app.innerHTML = timeline();
  } else if (page === 'bugs') {
    app.innerHTML = '<h2>Баги SWAPI</h2>' + tasks.filter(task => task[8]).map(card).join('');
  } else {
    app.innerHTML = board();
  }
}

window.addEventListener('hashchange', render);
render();
