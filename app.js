'use strict';
/* ================================================================
   Zim Plans 2.0
   События (заметка дня + несколько напоминаний), блокнот с папками,
   план жизни без папок, достижения и планы с папками и md.
   Чистый JS без сборщика. Нативные уведомления — Capacitor
   LocalNotifications (если доступен), иначе внутри приложения.
   ================================================================ */

/* ---------------------------------------------------------------- константы */
const LS_KEY = 'zim_plans_v2';
const LS_OLD = 'zim_plans_v1';

const NAV = [
  ['home', '✨', 'Главная'],
  ['events', '📅', 'События'],
  ['notes', '📝', 'Блокнот'],
  ['life', '🌿', 'План жизни'],
  ['achieve', '🏆', 'Достижения'],
  ['plans', '🎯', 'Планы'],
];
const GARLAND = ['#ff5a5a', '#ffd166', '#4fd1a5', '#5bc0ff', '#c792ea', '#ff9f43'];

/* ---------------------------------------------------------------- чек-поинты */
const CHECKPOINTS = [
  {
    id: 'obsh', ic: '💬', ttl: 'Общение и отношения', tag: 'кодекс',
    items: [
      ['База', 'Самодостаточность', 'Мне хорошо наедине с собой, в своих делах и с друзьями. Отношения не являются постоянной потребностью — не ищу специально и не обманываю себя.'],
      ['Фильтр', 'Социум против личности', 'Оценка девушек в толпе — это навязанный извне фон, а не моя цель. Чётко разделяю личные желания и давление общества.'],
      ['Физиология', 'Инстинкты', 'Влечение — нормальная часть жизни, решается самостоятельно дома. Не путаю физиологию с потребностью в отношениях.'],
      ['Контакт', 'Открытость', 'Девушки — обычные люди, а не сложный квест. Не инициирую знакомства первым без повода, но открыт к лёгкому общению.'],
      ['Действие', 'Искренность', 'Если по-настоящему влюблюсь — не жду и не играю в игры. Действую сразу: мягко, прямо, без подкатов, намёков и ожидания «магии».'],
    ],
  },
  {
    id: 'hobby', ic: '🔥', ttl: 'Хобби и амбиции', tag: 'поток',
    items: [
      ['Цель', 'Состояние, а не медаль', 'Главная задача — быть счастливым и кайфовать от самого процесса, а не умереть ради галочки, статуса или победы над всем миром.'],
      ['Баланс', 'Без крайностей', 'Отказываюсь от ложного выбора «либо звезда и покоряю мир, либо серый и забиваю на всё». Можно гореть делом и расти без насилия над собой и гонки за максимумом.'],
      ['Гибкость', 'Право на смену курса', 'Угасание интереса к делу — это нормально, даже если раньше казалось, что это «на всю жизнь». Менять увлечения — не предательство себя и не слабость, а развитие и поиск нового топлива.'],
      ['Результат', 'Побочный эффект', 'Успех и достижения — приятный бонус от того, что мне интересно прямо сейчас, а не обязательный долг перед собой или обществом.'],
      ['Фокус', 'Здесь и сейчас', 'Пока горит искра — вкладываюсь на полную и получаю удовольствие. Когда искра гаснет — с благодарностью забираю опыт и спокойно иду дальше.'],
    ],
  },
  {
    id: 'stress', ic: '🌧', ttl: 'Если накрыло', tag: 'откат',
    items: [
      ['Норма', 'Это норма, а не поломка', 'У меня чувствительная нервная система. Сейчас она переваривает стресс и сбрасывает напряжение. Грусть на полдня после нагрузки — здоровая реакция организма, а не возврат к старой тревоге.'],
      ['Стоп', 'Стоп-поиск', 'Не нужно копаться в причинах, анализировать мысли и «чинить» себя. Для обычной жизни не нужна глубокая философия — достаточно знать, что батарейка временно села.'],
      ['24 часа', 'Правило 24 часов', 'Не разбираю состояние прямо сейчас. Если завтра в это же время будет так же тяжело — применю навыки. Сегодня просто отдыхаю и даю телу время.'],
      ['Дальше', 'Просто жить дальше', 'Не жду идеального спокойствия, чтобы продолжать день. Выбираю одно простое действие для перезагрузки:\n— помыться (тёплый душ)\n— сыграть катку (до первой победы и сразу выйти)\n— погулять без стимулов (без музыки и таймеров)\n— посмотреть в окно в тишине\n— полежать на кровати без всего'],
      ['Итог', 'Навыки со мной', 'Всё под контролем. Это состояние временное и скоро пройдёт само.'],
    ],
  },
  {
    id: 'school', ic: '🎓', ttl: 'Чек-ап 11 класса', tag: 'ЕГЭ',
    items: [
      ['Сравнение', 'Только я вчерашний', 'Не сравниваю себя с «сыном маминой подруги» (чтобы не впадать в «я ничего не добился»). Не утешаю себя тем, что «у других ещё хуже» (чтобы не забить на свои потребности). Честный вопрос: «Что полезного для себя я сделал за эту неделю?»'],
      ['ЕГЭ', 'Марафон, а не спринт', 'Подготовка — рабочий инструмент для поступления, а не смысл жизни и не тест на «нормальность». Решаю варианты по плану — уже молодец. Проваленный пробник = сигнал поправить тему, а не приговор.'],
      ['Хобби', 'Тест-драйв жизни', 'В 17 лет менять увлечения — это исследование мира, а не распыление. Вопрос для проверки: «Стало скучно, потому что наигрался (это ок), или просто устал от учёбы и нужен отдых?»'],
      ['Батарейка', 'Физика и голова', 'Если накрывает мысль «всё ужасно» — сначала проверяю базу: сон, еду и прогулку. В 11 классе 80% экзистенциального кризиса лечатся нормальным сном и сменой обстановки на пару часов.'],
      ['Норма', 'Индикатор зелёного света', 'Система работает отлично, если: двигаюсь по учёбе в своём темпе без истерик; есть время выдохнуть и поделать то, что приносит кайф прямо сейчас; честно слышу себя и не живу на автопилоте.'],
      ['Отставание', 'Антикризис без паники', 'Отставание — не катастрофа, а техническая задача на пересчёт маршрута:\n— сбрасываю вину (самобичевание сжирает энергию, нужную на учёбу)\n— отбрасываю перфекционизм: учу сначала базовые и «дорогие» по баллам темы\n— дробление: вместо «выучить весь блок» — микрошаг «решу 5 заданий прямо сейчас»\n— пересматриваю план: убираю лишнее, оставляю то, что даст прирост баллов к лету'],
    ],
  },
];

/* Заметка в корень Блокнота: диагноз CS2 (вставляется один раз) */
const CS2_NOTE = `**Причина:** накопитель Azerty 2.5\" S3 1T (SATA SSD) не тянет случайное чтение
**Дата:** 27.11.2026

## 1. Симптомы

- Первый запуск CS2: чёрный экран после сплэша Valve, зависание до 15 минут.
- Окно «cs2.exe is not responding» (иногда без него — просто чёрный экран).
- Пока игра грузится, система почти не отвечает: проводник и диспетчер задач открываются с трудом.
- При этом загрузка CPU, RAM и диска в диспетчере **не** растёт.
- Второй запуск в той же сессии — быстрый (10–20 секунд).
- После Alt+Tab ~30 секунд «сломанный» интерфейс: артефакты, растяжения.
- Ready or Not тоже грузится долго.
- Копирование папки с большим числом файлов идёт на ~30 МБ/с, хотя один большой файл пишется на ~500 МБ/с.

## 2. Как проверяли

Тест-скрипт на PowerShell замерял фазы запуска CS2 и снимал счётчики производительности во время зависания: время до появления процесса, время до окна, момент начала зависания и его длительность, CPU процесса, IO Read Bytes/sec, IO Read Operations/sec, Avg. Disk sec/Read, Current Disk Queue Length.

Дополнительно: CrystalDiskInfo (SMART), winsat disk, CPU-Z (память, SPD), журнал событий Windows (TDR, Kernel-Power, Application Hang).

## 3. Доказательства

Лог теста (первый запуск после перезагрузки, фон выключен):

| Фаза | Время |
|---|---|
| Процесс появился | 2.0 с |
| Окно (сплэш) показано | 26.0 с |
| Зависание началось | 42.2 с (CPU 1.1%, RAM 778 МБ) |
| Зависание закончилось | 318.3 с |
| Длительность зависания | 276.1 с (4.6 минуты) |
| Средний CPU во время | 5.1% — он ждёт, а не считает |

Что происходило во время зависания:

| Счётчик | Среднее | Максимум |
|---|---|---|
| IO Read Bytes/sec | ~10 МБ/с | ~32 МБ/с |
| IO Read Operations/sec | 49.7 | 790 |
| Avg. Disk sec/Read | 0.242 с | 0.625 с |
| Current Disk Queue Length | 6.1 | 19 |
| IO Other Bytes/sec | 177 | — |

Норма для здорового SATA SSD: Avg. Disk sec/Read 0.1–0.5 мс, очередь 0–1, random read (16 КБ) 30–60 МБ/с. **Задержка хуже нормы в ~500 раз, очередь запросов до 19.**

Бенчмарк winsat disk -drive c:

| Тест | Результат |
|---|---|
| Sequential 64K Read | 257 МБ/с |
| Sequential 64K Write | 376 МБ/с |
| Random 16K Read (замер 1) | 4.44 МБ/с |
| Random 16K Read (замер 2) | 19.12 МБ/с |
| Latency max | 75.1 мс |

SMART (CrystalDiskInfo):

| Параметр | Значение |
|---|---|
| Health | 96% (Good) |
| Power On Hours | 2881 ч |
| Total Host Reads | 13310 ГБ |
| Total Host Writes | 11458 ГБ |
| Total NAND Writes | 13225 ГБ |
| Reallocated sectors | 0 — диск не умирает |
| Current Pending sectors | 0 |
| Ultra DMA CRC errors | 0 — кабель и порт в порядке |
| TRIM | включён |
| Режим контроллера | AHCI |
| Температура | 40 °C (заглушка в прошивке, датчика нет) |

## 4. Причина

Накопитель Azerty 2.5\" S3 1T — бюджетный SSD **без DRAM-кэша**. У нормального SSD есть быстрая DRAM-память с таблицей «какой файл в каком блоке NAND лежит». Здесь её нет — контроллер каждый раз идёт за таблицей в медленную NAND.

Последствия:

- один большой файл: ~500 МБ/с — норма;
- много мелких файлов: 10–30 МБ/с, задержка до сотен миллисекунд;
- CS2 при загрузке читает тысячи мелких файлов → 5 минут ожидания;
- второй запуск быстрый, потому что данные уже в оперативной памяти (32 ГБ RAM, standby-кэш ~6 ГБ);
- система «висит», потому что очередь запросов к диску забита (до 19), и проводник с диспетчером стоят в той же очереди;
- артефакты после Alt+Tab — подгрузка текстур с того же медленного диска.

**Диск не сломан.** Он просто медленный по конструкции. Данные в безопасности, SMART чистый.

### Почему SATA без DRAM — худший вариант

Производители придумали HMB (Host Memory Buffer): накопитель арендует ~64 МБ системной RAM под таблицу трансляции. Но HMB есть **только у NVMe**, в SATA такой возможности нет вообще. Итог: своей DRAM нет, арендовать нельзя, контроллер каждый раз читает таблицу из NAND.

| Сценарий | Azerty SATA | Нормальный SSD |
|---|---|---|
| Один большой файл | 500 МБ/с | 500 МБ/с |
| Папка из 859 файлов | 30 МБ/с | 300–500 МБ/с |
| Запуск CS2 | 5 минут | 20–30 секунд |
| Запуск Windows | медленно | быстро |

Диск не деградировал и не сломан — он всегда работал так. Это заводская конструкция, а не износ.

## 5. Что не виновато

- [x] Оперативная память — 2×16 ГБ Micron, 3200 CL22 при 1.2 В (JEDEC, не разгон), FCLK 1:1.
- [x] Драйвер NVIDIA — TDR были, но к зависанию отношения не имеют.
- [x] Аудиоустройства USB — микрофон выдёргивали, зависание осталось.
- [x] Defender — папка Steam в исключениях.
- [x] Перегрев — температур и троттлинга нет.
- [x] Нехватка RAM или места — 25 ГБ RAM свободно, 339 ГБ на диске.
- [x] AHCI, TRIM, кабель — всё включено, CRC-ошибок нет.
- [x] HAGS — выключен, на результат не влияет.

## 6. Решение

Заменить системный накопитель на SSD с DRAM-кэшем.

- **Вариант A (рекомендуется):** NVMe M.2, PCIe 3.0, 1 ТБ — 3000+ МБ/с, случайное чтение в 10–20 раз лучше, дешевле SATA. Минус: надо снять видеокарту.
- **Вариант B:** SATA SSD 1 ТБ — встаёт на место старого без снятия GPU. Минус: ~500 МБ/с предел, но случайное чтение всё равно в разы лучше.

## 7. Модели и цены (1 ТБ, 27.11.2026)

NVMe M.2 (PCIe 3.0/4.0 — обе работают на B450):

| Модель | Цена | Комментарий |
|---|---|---|
| Kingston NV3 1 ТБ | ~14 600–16 000 | самый доступный нормальный |
| Crucial P3 1 ТБ | ~15 000–18 000 | Micron внутри, надёжный |
| Samsung 980 1 ТБ | ~25 500 | лучший в классе |
| б/у с Авито | от ~8 000 | риск, но вариант |

SATA 2.5\" (если не хочется лезть под видеокарту):

| Модель | Цена | Комментарий |
|---|---|---|
| Crucial MX500 1 ТБ | ~12 000 | есть DRAM, лучший вариант SATA |
| Kingston KC600 1 ТБ | ~31 800 | переплата, брать не стоит |
| Samsung 870 EVO 1 ТБ | ~34 000 | сейчас неадекватно дорого |

**Вывод:** брать NVMe — Kingston NV3 или Crucial P3 за ~15 тыс. SATA в 2026-м либо дороже, либо хуже. Брать модели **с DRAM**: дешёвые «ноунеймы» без DRAM повторят текущую проблему.

## 8. Установка NVMe (вариант A)

Время: 15–20 минут. Инструмент: крестовая отвёртка.

1. Выключить ПК, выдернуть кабель питания из розетки.
2. Снять боковую крышку корпуса (обычно 2 винта сзади).
3. Открутить винты крепления видеокарты (1–2 шт. на планке).
4. Нажать защёлку на слоте PCIe и вынуть видеокарту, потянув на себя.
5. Под видеокартой найти слот M.2 (~8 см) и рядом маленький винт.
6. Открутить винт, вставить NVMe под углом ~30 градусов, прижать и закрутить.
7. Вернуть видеокарту в слот до щелчка, прикрутить.
8. Закрыть крышку, подключить питание, включить ПК.

## 9. Клонирование диска

Занято ~591 ГБ из 931 — NVMe на 1 ТБ подойдёт с запасом. **Старый диск не форматировать и не вынимать, пока новый не загрузится и не заработает.**

1. Загрузиться со старого диска (новый уже стоит вторым).
2. Поставить Macrium Reflect Free или Acronis True Image (часто идёт бонусом к SSD).
3. Выбрать «Clone this disk»: источник — старый диск, цель — новый NVMe.
4. Запустить клонирование: 20–60 минут.
5. Выключить ПК, включить, зайти в BIOS (Del или F2).
6. Boot → Boot Option #1 → новый NVMe, сохранить (F10).
7. Загрузиться, проверить систему и программы.
8. Только после успешной загрузки старый диск можно форматировать или оставить вторым под архивы.

## 10. Проверка после апгрейда

1. Запуск CS2 после перезагрузки: ожидаемо 20–40 секунд вместо 5 минут.
2. Копирование папки с кучей файлов: сотни МБ/с вместо 30.
3. winsat disk -drive c: Random 16K Read 40–80 МБ/с вместо 4–19.
4. Ready or Not должен грузиться заметно быстрее.

## 11. Что можно сделать прямо сейчас

- Костыль: не перезагружать ПК перед игрой — запустить CS2, убить процесс, запустить снова (второй раз из RAM-кэша, 10–20 секунд).
- Полностью выключить и включить ПК (не перезагрузка) — иногда сбрасывает состояние контроллера.
- Попробовать другой SATA-порт и кабель (маловероятно, но бесплатно).
- HAGS оставить выключенным.

## 12. Итог одной строкой

Компьютер исправен: процессор, память, видеокарта в порядке. Слабое звено — бюджетный SATA SSD без DRAM, который не тянет случайное чтение тысяч мелких файлов. Замена накопителя (~15 тыс. руб.) решает проблему полностью. По гарантии диск не меняют — он работает ровно так, как задуман.

## 13. Решение (на 27.11.2026)

- Апгрейд накопителя сейчас не делаем: разница «20 секунд вместо 3» некритична.
- Приоритет на Новый год: игровое кресло (~10 тыс.) вместо кухонного.
- SSD — попросить в подарок на день рождения (примерно через 4 месяца).
- CS2 удаляется: игра была только «детектором» проблемы, задачу выполнила.
- Диагноз в силе: после замены уйдут все симптомы — 5 минут на запуск, 30 МБ/с на папках, артефакты после Alt+Tab.

---

*Файл создан автоматически. Сырые логи: C:/Users/NAVI/Downloads/CS test (cs2_test_*.txt).*`;

const BLOCK_COLORS = [
  ['#e9eef7', 'Белый'], ['#9db0ca', 'Серый'], ['#ff6b63', 'Красный'], ['#ff9f43', 'Оранжевый'],
  ['#f3c34f', 'Жёлтый'], ['#2fc08f', 'Зелёный'], ['#3fd0d8', 'Бирюзовый'], ['#6fb6ff', 'Синий'],
  ['#b98bff', 'Фиолетовый'], ['#ff7ab8', 'Розовый'],
];
const BLOCK_TYPES = { 1: 'Текст', 2: 'Пункты', 3: 'Глава' };
const SECT = {
  notes: { title: 'Блокнот', icon: '📝', folders: true, md: false, sub: 'Заметки по папкам' },
  life: { title: 'План жизни', icon: '🌿', folders: false, md: false, sub: 'Карточки без папок' },
  achieve: { title: 'Достижения', icon: '🏆', folders: true, md: true, sub: 'Что уже получилось' },
  plans: { title: 'Планы', icon: '🎯', folders: true, md: true, sub: 'Что ещё впереди' },
  card: { title: 'Карточка дня', icon: '🗂', folders: false, md: false, sub: 'Карточка события' },
};
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const MONTHS_FULL = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

/* ---------------------------------------------------------------- утилиты */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const plural = (n, one, few, many) => { n = Math.abs(n); if (n % 10 === 1 && n % 100 !== 11) return one; if (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)) return few; return many; };
const pad2 = (n) => String(n).padStart(2, '0');
const isoOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const todayIso = () => isoOf(new Date());
const nowTs = () => Date.now();
const fmtDateShort = (iso) => { if (!iso) return ''; const p = String(iso).split('-').map(Number); if (p.length !== 3) return iso; return `${p[2]} ${MONTHS[p[1] - 1]} ${p[0]}`; };
const fmtDateLong = (iso) => { if (!iso) return ''; const p = String(iso).split('-').map(Number); if (p.length !== 3) return iso; return `${p[2]} ${MONTHS_GEN[p[1] - 1]} ${p[0]}`; };
const fmtDateInput = (iso) => { if (!iso) return ''; const p = String(iso).split('-'); return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : String(iso); };
function parseDateInput(str) {
  const s = String(str == null ? '' : str).trim().replace(/[^\d.,\/\-]/g, '');
  if (!s) return '';
  const p = s.split(/[.,\/\-]+/).filter(Boolean);
  if (!p.length) return '';
  const day = parseInt(p[0], 10);
  if (!(day >= 1 && day <= 31)) return '';
  const now = new Date();
  let mon = p[1] ? parseInt(p[1], 10) : now.getMonth() + 1;
  let yr = p[2] ? parseInt(p[2], 10) : now.getFullYear();
  if (!(mon >= 1 && mon <= 12)) return '';
  if (yr < 100) yr += 2000;
  if (!(yr >= 1900 && yr <= 2200)) return '';
  return `${yr}-${pad2(mon)}-${pad2(day)}`;
}
function fmtDateTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return `${pad2(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function fmtDateTimeShort(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const iso = isoOf(d);
  const t = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (iso === todayIso()) return `сегодня, ${t}`;
  return `${pad2(d.getDate())} ${MONTHS[d.getMonth()]}, ${t}`;
}
function hashId(s) { let h = 7; const str = String(s); for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h) % 2000000000 + 1; }
function toLocalInput(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/* ---------------------------------------------------------------- данные */
function defaultData() {
  return {
    version: 2,
    settings: { reminders: true, pass: '', passLen: 0, bio: false },
    nyRetired: false,
    nyUntil: null,
    days: [],
    notes: { folders: [], docs: [] },
    life: { folders: [], docs: [] },
    achieve: { folders: [], docs: [] },
    plans: { folders: [], docs: [] },
    card: { folders: [], docs: [] },
  };
}
function normItems(arr) {
  return Array.isArray(arr) ? arr.map(i => ({ id: i.id || uid(), text: String(i.text || ''), done: !!i.done })) : [];
}
function normBlocks(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(b => ({
    id: b.id || uid(),
    type: b.type === 2 || b.type === 3 ? b.type : 1,
    color: Number.isInteger(b.color) ? clamp(b.color, 0, BLOCK_COLORS.length - 1) : 0,
    text: String(b.text || ''),
    photos: Array.isArray(b.photos) ? b.photos.slice(0, 4) : [],
  }));
}
function normFolder(f) {
  return {
    id: f.id || uid(),
    name: String(f.name || 'Папка'),
    parentId: String(f.parentId || ''),
    createdAt: f.createdAt || nowTs(),
  };
}
function normDoc(x, kind) {
  return {
    id: x.id || uid(),
    kind,
    folderId: String(x.folderId || ''),
    subId: String(x.subId || ''),
    title: String(x.title || 'Без названия'),
    subtitle: String(x.subtitle || ''),
    link: String(x.link || ''),
    status: String(x.status || ''),
    date: String(x.date || ''),
    md: !!x.md,
    mdText: String(x.mdText || ''),
    blocks: normBlocks(x.blocks),
    items: normItems(x.items),
    photos: Array.isArray(x.photos) ? x.photos.slice(0, 12) : [],
    attachments: Array.isArray(x.attachments) ? x.attachments.filter(a => a && a.id).map(a => ({
      id: String(a.id), name: String(a.name || 'файл'), size: Number(a.size) || 0, mime: String(a.mime || ''),
      path: String(a.path || ''),
    })) : [],
    rem: Array.isArray(x.rem) ? x.rem.filter(r => r && r.id).map(r => ({
      id: String(r.id),
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || '')) ? r.date : todayIso(),
      time: /^\d{2}:\d{2}$/.test(String(r.time || '')) ? r.time : '09:00',
      text: String(r.text || ''),
      notifId: r.notifId || null,
      notified: !!r.notified,
    })) : [],
    links: Array.isArray(x.links) ? x.links.filter(l => l && l.id && SECT[l.kind]).map(l => ({ kind: String(l.kind), id: String(l.id) })) : [],
    createdAt: x.createdAt || nowTs(),
    updatedAt: x.updatedAt || x.createdAt || nowTs(),
  };
}
function normDay(d) {
  return {
    date: d.date || todayIso(),
    text: String(d.text || ''),
    notifs: Array.isArray(d.notifs) ? d.notifs.map(n => ({
      id: n.id || uid(),
      time: /^\d{2}:\d{2}$/.test(String(n.time || '')) ? n.time : '09:00',
      text: String(n.text || ''),
      notifId: n.notifId || null,
      notified: !!n.notified,
    })) : [],
    notes: Array.isArray(d.notes) ? d.notes.filter(n => n && n.id && SECT[n.kind])
      .map(n => ({ kind: String(n.kind), id: String(n.id) })) : [],
  };
}
function normalizeData(raw) {
  const d = defaultData();
  if (!raw || typeof raw !== 'object') return d;
  d.settings = Object.assign(d.settings, raw.settings || {});
  d.mig = (raw.mig && typeof raw.mig === 'object') ? raw.mig : {};
  d.nyRetired = !!raw.nyRetired;
  d.nyUntil = Number(raw.nyUntil) || null;
  d.days = Array.isArray(raw.days) ? raw.days.map(normDay) : [];
  for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
    const src = raw[k] || {};
    d[k] = {
      folders: SECT[k].folders && Array.isArray(src.folders) ? uniqById(src.folders.map(normFolder)) : [],
      docs: Array.isArray(src.docs) ? uniqById(src.docs.map(x => normDoc(x, k))) : [],
    };
  }
  /* самолечение: один id живёт только в одном разделе */
  const owner = new Map();
  for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
    for (const x of d[k].docs) if (x.kind === k && !owner.has(x.id)) owner.set(x.id, k);
  }
  for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
    d[k].docs = d[k].docs.filter(x => {
      const o = owner.get(x.id);
      if (o) return o === k;
      owner.set(x.id, k);
      x.kind = k;
      return true;
    });
  }
  return d;
}
/* md → блоки (для переезда старых данных) */
function mdToBlocks(src) {
  const out = [];
  let buf = [];
  const flush = () => {
    if (buf.length) { out.push({ id: uid(), type: 1, color: 0, text: buf.join('\n'), photos: [] }); buf = []; }
  };
  for (const raw of String(src || '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) { flush(); out.push({ id: uid(), type: 3, color: 0, text: h[2].trim(), photos: [] }); continue; }
    if (/^[-*+]\s+/.test(line)) { flush(); out.push({ id: uid(), type: 2, color: 0, text: line.replace(/^[-*+]\s+/, ''), photos: [] }); continue; }
    buf.push(line);
  }
  flush();
  return out;
}
/* старые данные (v1) → новая структура */
function migrateV1(raw) {
  const d = defaultData();
  d.nyRetired = !!raw.nyRetired;
  d.nyUntil = Number(raw.nyUntil) || null;
  if (raw.settings) d.settings.reminders = raw.settings.reminders !== false;

  const byDate = new Map();
  for (const e of (raw.events || [])) {
    const date = e.date || todayIso();
    let day = byDate.get(date);
    if (!day) { day = { date, text: '', notifs: [] }; byDate.set(date, day); }
    const txt = String(e.note || '').trim();
    if (txt && !day.text) day.text = txt;
    if (e.time) {
      day.notifs.push({
        id: e.id || uid(), time: e.time,
        text: String(e.notifyText || e.title || '').trim(),
        notifId: null, notified: false,
      });
    }
  }
  d.days = [...byDate.values()];

  const nb = raw.notes || {};
  const nf = [], nd = [];
  for (const c of (nb.cats || [])) {
    const f = { id: c.id || uid(), name: String(c.name || 'Папка'), parentId: '', createdAt: nowTs() };
    nf.push(f);
    for (const s of (c.subs || [])) nf.push({ id: s.id || uid(), name: String(s.name || 'Подпапка'), parentId: f.id, createdAt: nowTs() });
  }
  for (const n of (nb.notes || [])) {
    nd.push(normDoc({
      id: n.id, folderId: n.catId || '', subId: n.subId || '', title: n.title,
      blocks: n.blocks, items: n.items, photos: n.photos,
      md: !!(n.text && String(n.text).trim()), mdText: n.text || '',
      createdAt: n.createdAt, updatedAt: n.updatedAt,
    }, 'notes'));
  }
  d.notes = { folders: nf, docs: nd };

  d.life = {
    folders: [],
    docs: (raw.life || []).map(b => normDoc({
      id: b.id, title: b.title, subtitle: b.subtitle,
      blocks: mdToBlocks(b.body || ''), items: b.items,
      createdAt: b.createdAt, updatedAt: b.updatedAt,
    }, 'life')),
  };

  for (const k of ['achieve', 'plans']) {
    const src = raw[k] || {};
    const fs = [], ds = [];
    for (const c of (src.cats || [])) {
      const f = { id: c.id || uid(), name: String(c.name || 'Папка'), parentId: '', createdAt: nowTs() };
      fs.push(f);
      for (const s of (c.subs || [])) fs.push({ id: s.id || uid(), name: String(s.name || 'Подпапка'), parentId: f.id, createdAt: nowTs() });
    }
    for (const c of (src.cards || [])) {
      ds.push(normDoc({
        id: c.id, folderId: c.catId || '', subId: c.subId || '', title: c.title,
        subtitle: c.subtitle, link: c.link, status: c.status, date: c.date,
        md: true, mdText: c.body || '', items: c.items,
        createdAt: c.createdAt, updatedAt: c.updatedAt,
      }, k));
    }
    d[k] = { folders: fs, docs: ds };
  }
  return d;
}
let DB = defaultData();
function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { raw = null; }
  if (raw) { DB = normalizeData(raw); migrateLegacyDays(); return; }
  let oldRaw = null;
  try { oldRaw = localStorage.getItem(LS_OLD); } catch (e) { oldRaw = null; }
  let old = null;
  try { old = JSON.parse(oldRaw || 'null'); } catch (e) { old = null; }
  if (old) {
    /* страховка: копируем старые данные перед переездом */
    try { if (!localStorage.getItem(LS_OLD + '_backup')) localStorage.setItem(LS_OLD + '_backup', oldRaw); } catch (e) { }
    DB = migrateV1(old); migrateLegacyDays(); save(); return;
  }
  DB = defaultData();
}
/* разовая чистка: старая «заметка дня» и старые напоминания больше не используются */
function migrateLegacyDays() {
  if (DB.mig && DB.mig.noDayNotes) return;
  let changed = false;
  for (const d of DB.days) {
    if (String(d.text || '').trim()) { d.text = ''; changed = true; }
    if ((d.notifs || []).length) { d.notifs = []; changed = true; }
  }
  const before = DB.days.length;
  DB.days = DB.days.filter(d => (d.notes || []).length || (d.notifs || []).length);
  if (DB.days.length !== before) changed = true;
  DB.mig = Object.assign({}, DB.mig || {}, { noDayNotes: true });
  if (changed) save();
}
let saveWarned = false;
function save(skipBackup) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(DB)); }
  catch (e) { if (!saveWarned) { saveWarned = true; toast('Не удалось сохранить данные (память заполнена)', 'error'); } }
  if (!skipBackup) scheduleBackup();
}

/* ---------------------------------------------------------------- фото (IndexedDB) */
const photoCache = new Map();
const PHOTO_EXT = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/heic': 'heic', 'image/bmp': 'bmp' };
const PHOTO_MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', bmp: 'image/bmp' };
function photoExt(dataUrl) {
  const m = /^data:([^;,]+)/i.exec(String(dataUrl || ''));
  return PHOTO_EXT[String((m && m[1]) || '').toLowerCase()] || 'jpg';
}
let _photoDb = null;
function photoDb() {
  if (_photoDb) return _photoDb;
  _photoDb = new Promise((res, rej) => {
    try {
      const req = indexedDB.open('zim_plans_media', 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos');
        if (!db.objectStoreNames.contains('files')) db.createObjectStore('files');
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    } catch (e) { rej(e); }
  });
  return _photoDb;
}
async function photoPut(dataUrl, id) {
  const key = id || uid();
  photoCache.set(key, dataUrl);
  backupPhotoFile(key, dataUrl);
  try {
    const db = await photoDb();
    await new Promise((res, rej) => {
      const tx = db.transaction('photos', 'readwrite');
      tx.objectStore('photos').put(dataUrl, key);
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  } catch (e) { toast('Не удалось сохранить фото', 'error'); }
  return key;
}
async function photoGet(id) {
  if (photoCache.has(id)) return photoCache.get(id);
  try {
    const db = await photoDb();
    const v = await new Promise((res, rej) => {
      const tx = db.transaction('photos', 'readonly');
      const r = tx.objectStore('photos').get(id);
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    if (v) photoCache.set(id, v);
    if (!v && ZimNative.available) {
      try {
        const dir = await backupDir();
        if (dir) {
          let u = '';
          /* новый формат — настоящие файлы картинок */
          for (const ext of ['jpg', 'png', 'webp', 'gif', 'heic', 'bmp']) {
            try {
              const r = await ZimNative.call('readFile', { path: dir + '/photos/' + id + '.' + ext });
              if (r && r.base64) { u = 'data:' + (PHOTO_MIME[ext] || 'image/jpeg') + ';base64,' + r.base64; break; }
            } catch (e) { }
          }
          /* старый формат .txt — читаем и сразу перекладываем в картинку */
          if (!u) {
            try {
              const r = await ZimNative.call('readFile', { path: dir + '/photos/' + id + '.txt' });
              if (r && r.base64) u = fromB64(r.base64);
            } catch (e) { }
            if (u) backupPhotoFile(id, u);
          }
          if (u) {
            photoCache.set(id, u);
            try { db.transaction('photos', 'readwrite').objectStore('photos').put(u, id); } catch (e2) { }
            return u;
          }
        }
      } catch (e) { }
    }
    return v || null;
  } catch (e) { return null; }
}
async function photoDel(id) {
  photoCache.delete(id);
  removeBackupPhotoFile(id);
  try { const db = await photoDb(); db.transaction('photos', 'readwrite').objectStore('photos').delete(id); } catch (e) { }
}
/* ---------- мост к нативному плагину (Android) ---------- */
const ZimNative = {
  get plugin() { try { return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ZimNative) || null; } catch (e) { return null; } },
  get available() { return !!this.plugin; },
  call(method, opts) {
    const p = this.plugin;
    if (!p) return Promise.reject(new Error('Нет нативного модуля'));
    return p[method](opts || {});
  },
};
/* ---------- авто-бэкап на диск (переживает удаление приложения) ---------- */
let _bkDir = '';
async function backupDir() {
  if (!ZimNative.available) return '';
  if (_bkDir) return _bkDir;
  try {
    const st = await ZimNative.call('storageState');
    if (!st || !st.allFiles) return '';
    _bkDir = st.dir + '/backup';
  } catch (e) { return ''; }
  return _bkDir;
}
function toB64(text) { return btoa(unescape(encodeURIComponent(String(text)))); }
function fromB64(b64) { return decodeURIComponent(escape(atob(b64))); }
let _bkTimer = 0, _bkBusy = false, _bkPending = false;
function cancelScheduledBackup() { try { clearTimeout(_bkTimer); } catch (e) { } _bkTimer = 0; }
function scheduleBackup() {
  if (!ZimNative.available) return;
  clearTimeout(_bkTimer);
  _bkTimer = setTimeout(() => { writeBackupNow(); }, 2000);
}
/* оставляем ровно одну предыдущую версию: data.json -> data.json.bak */
async function rotateBackupJson(dir) {
  try {
    const cur = await ZimNative.call('fileExists', { path: dir + '/data.json' });
    if (!cur || !cur.exists) return;
    /* пустую версию в историю не тащим */
    try {
      const prev = await readBackupFile('data.json');
      if (prev && dbWeight(JSON.parse(prev)) <= 20) return;
    } catch (e) { }
    try { await ZimNative.call('deleteFile', { path: dir + '/data.json.bak' }); } catch (e) { }
    await ZimNative.call('moveFile', { from: dir + '/data.json', to: dir + '/data.json.bak' });
  } catch (e) { }
}
/* пустые данные не имеют права затереть непустой бэкап (важно после «Очистить всё» и на свежей установке) */
function isDbEmpty(db) {
  try {
    if (!db) return true;
    if (Array.isArray(db.days) && db.days.length) return false;
    for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
      const s = db[k];
      if (s && Array.isArray(s.docs) && s.docs.length) return false;
      if (s && Array.isArray(s.folders) && s.folders.length) return false;
    }
    return true;
  } catch (e) { return true; }
}
async function readBackupFile(name) {
  try {
    const dir = await backupDir();
    if (!dir) return null;
    const r = await ZimNative.call('readFile', { path: dir + '/' + name });
    if (!r || !r.base64) return null;
    const text = fromB64(r.base64);
    if (!text || text.length < 10) return null;
    return JSON.parse(text) ? text : null;
  } catch (e) { return null; }
}
async function writeBackupNow() {
  if (!ZimNative.available) return false;
  if (_bkBusy) { _bkPending = true; return false; }
  _bkBusy = true;
  try {
    const dir = await backupDir();
    if (!dir) return false;
    /* архив никогда не деградирует: бедные данные не вправе затереть богатые */
    const newW = dbWeight(DB);
    if (newW <= 20) {
      const prev = await readBackupFile('data.json');
      if (prev) {
        try { if (dbWeight(JSON.parse(prev)) > newW) return true; } catch (e) { }
      }
    }
    await rotateBackupJson(dir);
    await ZimNative.call('writeFile', { path: dir + '/data.json', base64: toB64(JSON.stringify(DB)) });
    return true;
  } catch (e) { return false; }
  finally {
    _bkBusy = false;
    if (_bkPending) { _bkPending = false; scheduleBackup(); }
  }
}
async function backupPhotoFile(id, dataUrl) {
  try {
    const dir = await backupDir();
    if (!dir) return;
    const ext = photoExt(dataUrl);
    /* пишем настоящий файл картинки, а не base64-текст */
    await ZimNative.call('writeFile', { path: dir + '/photos/' + id + '.' + ext, base64: dataUrl });
    ZimNative.call('deleteFile', { path: dir + '/photos/' + id + '.txt' }).catch(() => { });
  } catch (e) { }
}
async function removeBackupPhotoFile(id) {
  try {
    const dir = await backupDir();
    if (!dir) return;
    ['jpg', 'png', 'webp', 'gif', 'heic', 'bmp', 'txt'].forEach(ext => {
      ZimNative.call('deleteFile', { path: dir + '/photos/' + id + '.' + ext }).catch(() => { });
    });
  } catch (e) { }
}
/* «вес» данных — чтобы при восстановлении выбрать самую полную копию */
function dbWeight(db) {
  try {
    if (!db) return 0;
    let w = (Array.isArray(db.days) ? db.days.length : 0) * 10;
    for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
      const s = db[k] || {};
      w += (Array.isArray(s.docs) ? s.docs.length : 0) * 10;
      w += (Array.isArray(s.folders) ? s.folders.length : 0) * 10;
    }
    return w;
  } catch (e) { return 0; }
}
async function readBackupData(useBak) {
  if (!ZimNative.available) return null;
  try {
    const dir = await backupDir();
    if (!dir) return null;
    const order = useBak ? ['data.json.bak', 'data.json'] : ['data.json', 'data.json.bak'];
    let best = null, bestW = -1;
    for (const n of order) {
      const text = await readBackupFile(n);
      if (!text) continue;
      let w = 0;
      try { w = dbWeight(JSON.parse(text)); } catch (e) { continue; }
      /* при равном весе побеждает тот, что стоит раньше в порядке */
      if (w > bestW) { bestW = w; best = text; }
    }
    return best;
  } catch (e) { return null; }
}
let _restoreAsked = false;
async function offerRestore(force) {
  if (!ZimNative.available || _restoreAsked) return;
  try { if (localStorage.getItem(LS_KEY)) return; } catch (e) { return; }
  if (!force) { try { if (localStorage.getItem('zp_bk_no')) return; } catch (e) { } }
  const text = await readBackupData();
  if (!text) return;
  _restoreAsked = true;
  confirmDialog('Найдены данные прошлой установки', 'В папке ZimPlans лежит автобэкап: события, заметки, план жизни, достижения, планы, фото и файлы. Восстановить?', 'Восстановить', () => {
    try { localStorage.setItem(LS_KEY, text); location.reload(); }
    catch (e) { toast('Не удалось восстановить', 'error'); }
  }, false, () => { try { localStorage.setItem('zp_bk_no', '1'); } catch (e) { } });
}
async function tryRetrieveBackup() {
  await offerRestore();
}
async function backfillPhotosToDisk() {
  if (!ZimNative.available) return;
  try {
    const dir = await backupDir();
    if (!dir) return;
    for (const id of collectPhotoIds()) {
      try {
        const chk = await ZimNative.call('fileExists', { path: dir + '/photos/' + id + '.txt' });
        if (chk && chk.exists) continue;
        const u = await photoGet(id);
        if (u) await backupPhotoFile(id, u);
      } catch (e) { }
    }
  } catch (e) { }
}
function backupBanner() {
  if (!ZimNative.available) return;
  ZimNative.call('storageState').then(st => {
    if (!st || st.allFiles) return;
    if (document.getElementById('bkBar')) return;
    const d = document.createElement('div');
    d.id = 'bkBar';
    d.className = 'bk-bar';
    d.innerHTML = '<span>Данные не сохраняются на диск — при удалении приложения они пропадут</span><button id="bkAllow">Разрешить</button>';
    document.body.appendChild(d);
    const btn = d.querySelector('#bkAllow');
    if (btn) btn.onclick = async () => {
      try { await ZimNative.call('requestAllFiles'); } catch (e) { }
      d.remove();
    };
  }).catch(() => { });
}
/* ---------- файлы-вложения (не фото) ---------- */
const fileCache = new Map();
async function fileStorePut(rec, id) {
  fileCache.set(id, rec);
  const db = await photoDb();
  await new Promise((res, rej) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put(rec, id);
    tx.oncomplete = res; tx.onerror = () => rej(tx.error);
  });
}
async function fileStoreGet(id) {
  if (fileCache.has(id)) return fileCache.get(id);
  try {
    const db = await photoDb();
    const v = await new Promise((res, rej) => {
      const tx = db.transaction('files', 'readonly');
      const r = tx.objectStore('files').get(id);
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    if (v) fileCache.set(id, v);
    return v || null;
  } catch (e) { return null; }
}
async function fileStoreDel(id) {
  fileCache.delete(id);
  try { const db = await photoDb(); db.transaction('files', 'readwrite').objectStore('files').delete(id); } catch (e) { }
}
function fmtSize(n) {
  n = Number(n) || 0;
  if (n < 1024) return n + ' Б';
  if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' КБ';
  return (n / 1024 / 1024).toFixed(1) + ' МБ';
}
function readAsDataUrl(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result || ''));
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(file);
  });
}
async function addAttachmentFile(file) {
  if (!file) return null;
  if (file.size > 40 * 1024 * 1024) { toast('Файл больше 40 МБ', 'error'); return null; }
  const id = uid();
  try {
    if (ZimNative.available) {
      try {
        const st = await ZimNative.call('storageState');
        if (st && st.allFiles === false) {
          toast('Разреши «Доступ ко всем файлам» — файлы будут лежать в папке ZimPlans', 'info');
          await ZimNative.call('requestAllFiles');
          return null;
        }
      } catch (e) { }
    }
    const dataUrl = await readAsDataUrl(file);
    if (ZimNative.available) {
      const r = await ZimNative.call('saveFile', { name: file.name || 'файл', base64: dataUrl, mime: file.type || '' });
      return { id, name: r.name || file.name || 'файл', size: r.size || file.size || 0, mime: file.type || '', path: r.path };
    }
    await fileStorePut({ name: file.name, type: file.type || '', dataUrl, size: file.size }, id);
    return { id, name: file.name || 'файл', size: file.size || 0, mime: file.type || '' };
  } catch (e) { toast('Не удалось добавить файл: ' + (e && e.message ? e.message : e), 'error'); return null; }
}
async function deleteAttachment(att) {
  if (!att) return;
  if (ZimNative.available && att.path) {
    try { await ZimNative.call('deleteFile', { path: att.path }); } catch (e) { }
  } else {
    fileStoreDel(att.id);
  }
}
async function openAttachment(att) {
  if (!att) return;
  if (ZimNative.available && att.path) {
    try { await ZimNative.call('openFile', { path: att.path, mime: att.mime || '' }); }
    catch (e) { toast('Не открылось: ' + (e && e.message ? e.message : e), 'error'); }
    return;
  }
  const rec = await fileStoreGet(att.id);
  if (!rec) { toast('Файл не найден', 'error'); return; }
  try {
    const resp = await fetch(rec.dataUrl);
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = rec.name || 'file'; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast('Открываю: ' + (rec.name || 'файл'), 'info');
  } catch (e) { toast('Не удалось открыть файл', 'error'); }
}
function fileToDataUrl(file, max = 1200, quality = 0.75) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = () => rej(new Error('read error'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => rej(new Error('image error'));
      img.onload = () => {
        try {
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          res(cv.toDataURL('image/jpeg', quality));
        } catch (e) { rej(e); }
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function hydratePhotos(root) {
  $$('[data-photo-id]', root).forEach(el => {
    const id = el.getAttribute('data-photo-id');
    if (el.getAttribute('data-photo-loaded') === '1') return;
    photoGet(id).then(url => {
      if (!url) { el.style.opacity = '.35'; return; }
      el.setAttribute('data-photo-loaded', '1');
      if (el.tagName === 'IMG') el.src = url;
      else { el.innerHTML = `<img src="${url}" alt="">`; el.style.opacity = '1'; }
    });
  });
}
function viewPhoto(pid) {
  photoGet(pid).then(url => {
    if (!url) { toast('Фото не найдено', 'error'); return; }
    const el = document.createElement('div');
    el.className = 'photo-view';
    el.innerHTML = `<img src="${url}" alt=""><button class="btn icon close">✕</button>`;
    el.onclick = () => el.remove();
    document.body.appendChild(el);
  });
}

/* ---------------------------------------------------------------- тема / Новый год */
function applyTheme() {
  document.documentElement.setAttribute('data-theme', 'winter');
  const meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', '#0d1b31');
}
/* Сезон: до Нового года — обратный отсчёт; январь–февраль — «с Нового года»;
   с 1 марта праздничное оформление снимается, снежок живёт весь март. */
function nySeasonTarget() {
  const d = new Date();
  /* до 1 марта живём сезоном прошедшего Нового года, иначе — будущего */
  const y = d.getTime() < new Date(d.getFullYear(), 2, 1).getTime() ? d.getFullYear() : d.getFullYear() + 1;
  return new Date(y, 0, 1).getTime();
}
function nyEnsure() {
  const target = nySeasonTarget();
  if (DB.nyUntil === target) return;
  DB.nyUntil = target;
  DB.nyRetired = false;
  DB.nyBarFrom = null; /* полоска считает заново */
  save();
}
/* 'before' — до Нового года, 'after' — январь-февраль, null — праздник закончился */
function nyPhase() {
  if (DB.nyUntil == null) return null;
  const now = Date.now();
  if (now < DB.nyUntil) return nyStyleMode() === 'full' ? 'before' : null;
  const y = new Date(DB.nyUntil).getFullYear();
  return now < new Date(y, 2, 1).getTime() ? 'after' : null;
}
function nyRetireCheck() {
  nyEnsure();
  const done = nyPhase() === null;
  if (DB.nyRetired !== done) { DB.nyRetired = done; save(); }
}
function nyActive() { return nyPhase() === 'before'; }
/* оформление: full — гирлянда, ёлки, снег; snow — только снежок; off — чисто */
function nyStyleMode() {
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  if (m === 10) return day >= 15 ? 'full' : 'off';  /* ноябрь */
  if (m === 11) return 'full';                      /* декабрь */
  if (m === 0) return 'full';                       /* январь */
  if (m === 1) return 'full';                       /* февраль */
  if (m === 2) return 'snow';                       /* март — только снежок */
  return 'off';
}
function nyStyleOn() { return nyStyleMode() !== 'off'; }
function nyInfo() {
  nyEnsure();
  const phase = nyPhase();
  if (!phase) return null;
  const now = Date.now();
  const target = DB.nyUntil;
  if (phase === 'before') {
    const start = new Date(new Date(target).getFullYear() - 1, 0, 1).getTime();
    const total = target - start;
    const left = Math.max(0, target - now);
    let delta = left;
    const days = Math.floor(delta / 86400000); delta -= days * 86400000;
    const hours = Math.floor(delta / 3600000); delta -= hours * 3600000;
    const minutes = Math.floor(delta / 60000); delta -= minutes * 60000;
    const seconds = Math.floor(delta / 1000);
    const pct = clamp((1 - left / total) * 100, 0, 100);
    const pctTxt = pct.toFixed(3).replace('.', ',');
    /* полоска = остаток от сегодняшнего момента: полная сейчас, пустая в Новый год */
    if (DB.nyBarFrom == null || DB.nyBarFrom >= target) { DB.nyBarFrom = now; save(); }
    const span = Math.max(1, target - DB.nyBarFrom);
    const leftPct = clamp((left / span) * 100, 0, 100);
    return { phase, days, hours, minutes, seconds, pct, pctTxt, leftPct, target };
  }
  /* после Нового года: сколько прошло, полоска заполняется от нуля до конца января */
  const passed = Math.max(0, now - target);
  let delta = passed;
  const days = Math.floor(delta / 86400000); delta -= days * 86400000;
  const hours = Math.floor(delta / 3600000); delta -= hours * 3600000;
  const minutes = Math.floor(delta / 60000); delta -= minutes * 60000;
  const seconds = Math.floor(delta / 1000);
  const janEnd = new Date(new Date(target).getFullYear(), 1, 1).getTime();
  const leftPct = clamp((passed / Math.max(1, janEnd - target)) * 100, 0, 100);
  return { phase, days, hours, minutes, seconds, pct: 0, pctTxt: '', leftPct, target };
}
function renderChrome() {
  const mode = nyStyleMode();
  document.documentElement.setAttribute('data-ny', mode);
  const g = $('#garland');
  if (g) {
    if (mode === 'full') {
      let h = '';
      for (let i = 0; i < 22; i++) {
        const x = (i * 4.6 + 1) % 100;
        const y = Math.round(2 + Math.abs(Math.sin(i * 0.9)) * 7);
        const c = GARLAND[i % GARLAND.length];
        h += `<i style="left:${x}%;top:${y}px;background:${c};color:${c};animation-delay:${(i % 6) * 0.35}s"></i>`;
      }
      g.innerHTML = h; g.classList.remove('hidden');
    } else { g.innerHTML = ''; g.classList.add('hidden'); }
  }
  const snow = $('#snowLayer');
  if (snow) {
    if (mode !== 'off') {
      let h = '';
      for (let i = 0; i < 14; i++) {
        const x = (i * 7.3 + 3) % 100, d = 4 + (i % 5), sz = 8 + (i % 4) * 2, dl = (i % 7) * 0.6;
        h += `<span style="left:${x}%;font-size:${sz}px;animation-duration:${d}s;animation-delay:${dl}s">•</span>`;
      }
      snow.innerHTML = h;
    } else snow.innerHTML = '';
  }
  const logo = $('#hdrLogo');
  if (logo) logo.textContent = mode === 'off' ? '' : (nyActive() ? '🎄' : '❄');
}

/* ---------------------------------------------------------------- тост / модалки */
let toastTimer = null;
function toast(msg, kind = 'ok') {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.className = kind; t.classList.remove('hide');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hide'), 2600);
}
let modalOnClose = null;
function openModal({ title, body, footer = '', full = false, onClose = null, after = null }) {
  closeModal(true);
  modalOnClose = onClose;
  const root = $('#modalRoot');
  root.innerHTML = `<div class="modal-back ${full ? 'full' : ''}" data-mclose="back">
    <div class="sheet">
      <div class="sheet-head"><h3>${esc(title)}</h3><button class="btn icon ghost" data-mclose="x" aria-label="Закрыть">✕</button></div>
      <div class="sheet-body">${body}</div>
      ${footer ? `<div class="sheet-foot">${footer}</div>` : ''}
    </div></div>`;
  if (after) after(root);
  hydratePhotos(root);
}
function closeModal(silent = false) {
  const root = $('#modalRoot'); if (!root) return;
  root.innerHTML = '';
  const cb = modalOnClose; modalOnClose = null;
  if (!silent && cb) { try { cb(); } catch (e) { } }
}
function confirmDialog(title, msg, okText, onOk, danger = true, onCancel = null) {
  let c = onCancel;
  openModal({
    title,
    body: `<p class="small dim" style="margin:2px 0 6px;line-height:1.5">${esc(msg)}</p>`,
    footer: `<button class="btn ghost" data-mclose="x">Отмена</button><button class="btn ${danger ? 'danger' : 'primary'}" id="cfmOk">${esc(okText || 'OK')}</button>`,
    onClose: () => { if (c) { const f = c; c = null; f(); } },
    after: (root) => { $('#cfmOk', root).onclick = () => { c = null; closeModal(); onOk(); }; },
  });
}
let askCb = null;
function askInput(opts, onOk) {
  const o = typeof opts === 'string' ? { title: opts } : (opts || {});
  let el = $('#askRoot');
  if (!el) { el = document.createElement('div'); el.id = 'askRoot'; document.body.appendChild(el); }
  el.innerHTML = `<div class="modal-back ask-back" data-askclose="back"><div class="sheet ask-sheet">
    <div class="sheet-head"><h3>${esc(o.title || '')}</h3><button class="btn icon ghost" data-askclose="x" aria-label="Закрыть">✕</button></div>
    <div class="sheet-body">
      ${o.hint ? `<div class="tiny dim" style="margin-bottom:8px;line-height:1.45">${esc(o.hint)}</div>` : ''}
      ${o.multiline
      ? `<textarea id="askInp" style="min-height:110px" placeholder="${esc(o.placeholder || '')}">${esc(o.value || '')}</textarea>`
      : `<input id="askInp" type="${o.mask ? 'password' : 'text'}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(o.value || '')}" placeholder="${esc(o.placeholder || '')}">`}
    </div>
    <div class="sheet-foot"><button class="btn ghost" data-askclose="x">Отмена</button><button class="btn primary" id="askOk">${esc(o.okText || 'Сохранить')}</button></div>
  </div></div>`;
  const close = () => { el.innerHTML = ''; askCb = null; };
  const submit = () => { const inp = $('#askInp', el); const v = inp ? inp.value : ''; const cb = askCb; close(); if (cb) cb(v); };
  askCb = onOk;
  el.onclick = (ev) => {
    if (ev.target.closest('[data-askclose]') && (ev.target.closest('[data-askclose]').getAttribute('data-askclose') === 'x' || ev.target === ev.target.closest('.modal-back'))) { close(); return; }
    if (ev.target.id === 'askOk') submit();
  };
  const inp = $('#askInp', el);
  if (inp) {
    inp.focus();
    inp.onkeydown = (e) => { if (e.key === 'Enter' && !o.multiline) { e.preventDefault(); submit(); } };
  }
}

/* ---------------------------------------------------------------- markdown */
const MD_RAW_TAG = /<\/?(?:i|b|u|s|em|strong|br|small|sup|sub|mark|code|span|a)(?:\s+(?:style|href|class|title)\s*=\s*"[^"]*")?\s*\/?>/gi;
function mdInline(s) {
  const keep = [];
  s = String(s == null ? '' : s).replace(MD_RAW_TAG, m => {
    let t = m.replace(/\s+on\w+\s*=\s*"[^"]*"/gi, '').replace(/href\s*=\s*"\s*javascript:[^"]*"/gi, 'href="#"');
    keep.push(t);
    return '\u0001' + (keep.length - 1) + '\u0002';
  });
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
  s = s.replace(/~~([^~]+)~~/g, '<s>$1</s>');
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  s = s.replace(/\u0001(\d+)\u0002/g, (m, i) => keep[+i] || '');
  return s;
}
function isTableSep(s) {
  const t = String(s || '').trim();
  if (t.indexOf('-') < 0) return false;
  if (!/^[\s|:\-]+$/.test(t)) return false;
  const cells = splitRow(t);
  if (cells.length < 2) return false;
  return cells.every(c => /^:?-+:?$/.test(c.trim()));
}
function splitRow(s) {
  let t = String(s || '').trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|')) t = t.slice(0, -1);
  const out = [];
  let buf = '';
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '\\' && t[i + 1] === '|') { buf += '|'; i++; continue; }
    if (ch === '|') { out.push(buf.trim()); buf = ''; continue; }
    buf += ch;
  }
  out.push(buf.trim());
  return out;
}
function mdToHtml(src) {
  const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let para = [], list = null, code = null;
  const flushPara = () => { if (para.length) { out.push('<p>' + para.map(mdInline).join('<br>') + '</p>'); para = []; } };
  const flushList = () => {
    if (list) {
      out.push(`<${list.tag}>` + list.items.map(it => {
        const m = String(it.t).match(/^\[([ xX])\]\s*([\s\S]*)$/);
        const done = !!(m && m[1].trim());
        const text = m ? m[2] : it.t;
        return `<li data-line="${it.ln}" class="md-li${done ? ' md-done' : ''}"><span class="md-box">${done ? '☑' : '☐'}</span><span class="md-txt">${mdInline(text)}</span></li>`;
      }).join('') + `</${list.tag}>`);
      list = null;
    }
  };
  const flushAll = () => { flushPara(); flushList(); };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\s+$/, '');
    if (code !== null) {
      if (/^\s*```/.test(line)) { out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>'); code = null; }
      else code.push(lines[i]);
      continue;
    }
    if (/^\s*```/.test(line)) { flushAll(); code = []; continue; }
    if (!line.trim()) { flushAll(); continue; }
    /* сырой HTML-блок: <p align="center">…</p>, <div …>, <center>…</center> */
    if (/^\s*<(p|div|h[1-6]|center)\b/i.test(line)) {
      let block = line, k = i;
      const closeRe = /<\/(p|div|h[1-6]|center)>/i;
      while (!closeRe.test(block) && k + 1 < lines.length) { k++; block += '\n' + lines[k]; }
      const bm = block.match(/^\s*<(p|div|h[1-6]|center)([^>]*)>([\s\S]*?)<\/\1>/i);
      if (bm) {
        flushAll();
        const tag = bm[1].toLowerCase(), attrs = bm[2] || '', inner = bm[3];
        const align = ((attrs.match(/align\s*=\s*["']?\s*(left|center|right|justify)/i) || [])[1] || (tag === 'center' ? 'center' : '')).toLowerCase();
        const st = align ? ` style="text-align:${align}"` : '';
        const ot = /^h[1-6]$/.test(tag) ? tag : 'p';
        out.push(`<${ot}${st}>` + inner.split('\n').map(l2 => mdInline(l2)).join('<br>') + `</${ot}>`);
        i = k; continue;
      }
    }
    /* таблица: | a | b | + разделитель |---|:--:| (или без разделителя, если обе строки с |) */
    const hasSep = i + 1 < lines.length && isTableSep(lines[i + 1]);
    const bare = !hasSep && line.indexOf('|') >= 0 && /^\s*\|/.test(line) && i + 1 < lines.length
      && /^\s*\|/.test(lines[i + 1]) && splitRow(line).length >= 2
      && splitRow(line).length === splitRow(lines[i + 1]).length;
    if (hasSep || bare) {
      flushAll();
      const head = splitRow(line);
      const aligns = hasSep ? splitRow(lines[i + 1]).map(c => {
        const t = c.trim();
        if (/^:-+:$/.test(t)) return 'center';
        if (/^-+:$/.test(t)) return 'right';
        if (/^:-+$/.test(t)) return 'left';
        return '';
      }) : [];
      const rows = [];
      let j = i + (hasSep ? 2 : 1);
      for (; j < lines.length; j++) {
        const l = lines[j];
        if (!l.trim() || l.indexOf('|') < 0) break;
        rows.push(splitRow(l));
      }
      const al = (k) => aligns[k] ? ` style="text-align:${aligns[k]}"` : '';
      out.push('<div class="md-table-wrap"><table><thead><tr>' +
        head.map((c, k) => `<th${al(k)}>${mdInline(c)}</th>`).join('') +
        '</tr></thead><tbody>' +
        rows.map(r => '<tr>' + head.map((_, k) => {
          const cell = r[k] || '';
          const cls = cell.replace(/[*`_~\[\]]/g, '').length > 18 ? ' class="wrap"' : '';
          return `<td${cls}${al(k)}>${mdInline(cell)}</td>`;
        }).join('') + '</tr>').join('') +
        '</tbody></table></div>');
      i = j - 1;
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) { flushAll(); const n = clamp(h[1].length, 1, 6); out.push(`<h${n}>` + mdInline(h[2]) + `</h${n}>`); continue; }
    if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) { flushAll(); out.push('<hr>'); continue; }
    if (/^\s*>/.test(line)) { flushAll(); out.push('<blockquote>' + mdInline(line.replace(/^\s*>\s?/, '')) + '</blockquote>'); continue; }
    const ul = line.match(/^\s*[-*+]\s+(.*)$/);
    if (ul) { flushPara(); if (!list || list.tag !== 'ul') { flushList(); list = { tag: 'ul', items: [] }; } list.items.push({ t: ul[1], ln: i }); continue; }
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ol) { flushPara(); if (!list || list.tag !== 'ol') { flushList(); list = { tag: 'ol', items: [] }; } list.items.push({ t: ol[1], ln: i }); continue; }
    flushList();
    para.push(line);
  }
  if (code !== null) out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>');
  flushAll();
  return out.join('');
}
/* тап по пункту списка в md — отметить/снять «готово» */
function toggleMdLine(kind, id, ln) {
  const doc = docsOf(kind).find(z => z.id === id);
  if (!doc || !doc.md) return;
  const lines = String(doc.mdText || '').replace(/\r\n?/g, '\n').split('\n');
  if (!(ln >= 0 && ln < lines.length)) return;
  const m = lines[ln].match(/^(\s*(?:[-*+]|\d+[.)])\s+)(?:\[([ xX])\]\s*)?(.*)$/);
  if (!m) return;
  const done = !!(m[2] && m[2].trim());
  lines[ln] = m[1] + (done ? '[ ] ' : '[x] ') + m[3];
  doc.mdText = lines.join('\n');
  doc.updatedAt = nowTs();
  save();
  try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) { }
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}
function downloadFile(filename, text, mime = 'text/plain') {
  try {
    const blob = new Blob([text], { type: mime + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { try { a.remove(); URL.revokeObjectURL(url); } catch (e) { } }, 1500);
    return true;
  } catch (e) { return false; }
}
function pickFile(accept, onText) {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = accept; inp.style.display = 'none';
  inp.onchange = () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const fr = new FileReader();
    fr.onload = () => { try { onText(String(fr.result || ''), f.name); } catch (e) { toast('Ошибка чтения файла', 'error'); } };
    fr.onerror = () => toast('Ошибка чтения файла', 'error');
    fr.readAsText(f);
    setTimeout(() => inp.remove(), 100);
  };
  document.body.appendChild(inp);
  inp.click();
}
function docToMd(d) {
  const out = ['# ' + (d.title || 'Без названия')];
  if (d.subtitle) out.push('', '_' + d.subtitle + '_');
  if (d.md && String(d.mdText || '').trim()) out.push('', String(d.mdText).trim());
  for (const b of (d.blocks || [])) {
    const t = String(b.text || '').trim(); if (!t) continue;
    if (b.type === 3) out.push('', '### ' + t);
    else if (b.type === 2) { out.push(''); t.split('\n').forEach(l => out.push('- ' + l.trim())); }
    else out.push('', t);
  }
  if (d.items && d.items.length) {
    out.push('', '## Пункты');
    for (const i of d.items) out.push('- [' + (i.done ? 'x' : ' ') + '] ' + i.text);
  }
  return out.join('\n') + '\n';
}

/* ---------------------------------------------------------------- уведомления */
const LN = (() => {
  try {
    const C = window.Capacitor; if (!C) return null;
    if (C.registerPlugin) return C.registerPlugin('LocalNotifications');
    return (C.Plugins && C.Plugins.LocalNotifications) || null;
  } catch (e) { return null; }
})();
function isNative() { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } }
let notifPerm = 'unknown';
let channelReady = false;
async function ensureChannel() {
  if (!LN || channelReady) return;
  try {
    await LN.createChannel({
      id: 'zim-events', name: 'Напоминания Zim Plans',
      description: 'Заметки дня и напоминания',
      importance: 5, visibility: 1, sound: 'default', vibration: true, lights: true,
    });
    channelReady = true;
  } catch (e) { }
}
async function ensureNotifPermission() {
  if (LN) {
    try {
      let p = await LN.checkPermissions();
      if (p.display !== 'granted') p = await LN.requestPermissions();
      notifPerm = p.display || 'denied';
      /* точные будильники (Android 12+): просим разрешение, если система его отключила */
      try {
        if (LN.checkExactNotificationSetting) {
          const ex = await LN.checkExactNotificationSetting();
          if (ex && ex.exact_alarm !== 'granted' && LN.changeExactNotificationSetting) await LN.changeExactNotificationSetting();
        }
      } catch (e) { }
      return notifPerm === 'granted';
    } catch (e) { notifPerm = 'error'; return false; }
  }
  if ('Notification' in window) {
    try {
      if (Notification.permission === 'granted') { notifPerm = 'granted'; return true; }
      if (Notification.permission === 'denied') { notifPerm = 'denied'; return false; }
      const p = await Notification.requestPermission();
      notifPerm = p; return p === 'granted';
    } catch (e) { return false; }
  }
  notifPerm = 'unsupported';
  return false;
}
/* ---------- надёжные будильники (setAlarmClock нативно) ---------- */
async function nativeAlarmSet(nid, at, body) {
  if (!ZimNative.available) return false;
  try {
    await ZimNative.call('scheduleAlarm', { id: nid, at, title: 'Zim Plans', body: String(body || 'Напоминание').slice(0, 500) });
    return true;
  } catch (e) { return false; }
}
async function nativeAlarmCancel(nid) {
  if (!ZimNative.available) return;
  try { await ZimNative.call('cancelAlarm', { id: nid }); } catch (e) { }
}
async function nativePending() {
  if (!ZimNative.available) return null;
  try { const r = await ZimNative.call('pendingAlarms'); return (r && r.alarms) || []; } catch (e) { return null; }
}
/* ---------- защитный сервис ---------- */
async function keepAliveSet(on) {
  if (!ZimNative.available) return false;
  try { await ZimNative.call(on ? 'startKeepAlive' : 'stopKeepAlive'); return true; } catch (e) { return false; }
}
function hasFutureRems() {
  const now = Date.now();
  for (const day of DB.days) for (const n of (day.notifs || [])) {
    if (new Date(`${day.date}T${n.time || '09:00'}:00`).getTime() > now) return true;
  }
  for (const kind of Object.keys(SECT)) for (const d of docsOf(kind)) for (const r of (d.rem || [])) {
    if (new Date(`${r.date}T${r.time || '09:00'}:00`).getTime() > now) return true;
  }
  return false;
}
async function syncKeepAlive() {
  if (!ZimNative.available) return;
  const want = DB.settings.keepAlive !== false;
  await keepAliveSet(want && hasFutureRems());
}
async function cancelDayNotifs(day) {
  if (!day) return;
  for (const n of (day.notifs || [])) {
    const nid = hashId('dn:' + day.date + ':' + n.id);
    if (LN) { try { await LN.cancel({ notifications: [{ id: nid }] }); } catch (e) { } }
    await nativeAlarmCancel(nid);
  }
}
async function scheduleDay(day) {
  if (!day || !DB.settings.reminders) return;
  if (!LN && !ZimNative.available) return;
  await ensureChannel();
  const ok = await ensureNotifPermission();
  if (!ok) return;
  for (const n of (day.notifs || [])) {
    const at = new Date(`${day.date}T${(n.time || '09:00')}:00`).getTime();
    const nid = hashId('dn:' + day.date + ':' + n.id);
    if (LN) { try { await LN.cancel({ notifications: [{ id: nid }] }); } catch (e) { } }
    await nativeAlarmCancel(nid);
    if (!(at > Date.now())) continue;
    const body = String(n.text || day.text || 'Напоминание').slice(0, 500);
    if (await nativeAlarmSet(nid, at, body)) { n.notifId = nid; continue; }
    try {
      await LN.schedule({
        notifications: [{
          id: nid, title: 'Zim Plans', body, channelId: 'zim-events',
          schedule: { at: new Date(at), allowWhileIdle: true },
          extra: { day: day.date },
        }],
      });
      n.notifId = nid;
    } catch (e) { /* прошивка запретила точный будильник — останется внутри приложения */ }
  }
}
/* уведомления внутри заметок (События) */
async function cancelDocRems(doc) {
  if (!doc) return;
  for (const r of (doc.rem || [])) {
    const nid = hashId('dr:' + doc.id + ':' + r.id);
    if (LN) { try { await LN.cancel({ notifications: [{ id: nid }] }); } catch (e) { } }
    await nativeAlarmCancel(nid);
  }
}
async function scheduleDocRems(doc) {
  if (!doc || !DB.settings.reminders) return;
  if (!LN && !ZimNative.available) return;
  if (!(doc.rem || []).length) return;
  await ensureChannel();
  const ok = await ensureNotifPermission();
  if (!ok) return;
  for (const r of (doc.rem || [])) {
    const at = new Date(`${r.date}T${r.time || '09:00'}:00`).getTime();
    const nid = hashId('dr:' + doc.id + ':' + r.id);
    if (LN) { try { await LN.cancel({ notifications: [{ id: nid }] }); } catch (e) { } }
    await nativeAlarmCancel(nid);
    if (!(at > Date.now())) continue;
    const body = String(r.text || doc.title || 'Напоминание').slice(0, 500);
    if (await nativeAlarmSet(nid, at, body)) { r.notifId = nid; continue; }
    try {
      await LN.schedule({
        notifications: [{
          id: nid, title: 'Zim Plans', body,
          channelId: 'zim-events', schedule: { at: new Date(at), allowWhileIdle: true },
          extra: { kind: doc.kind, id: doc.id },
        }],
      });
      r.notifId = nid;
    } catch (e) { }
  }
}
async function pruneOrphanNotifs() {
  const alive = new Set();
  for (const day of DB.days) for (const n of (day.notifs || [])) alive.add(hashId('dn:' + day.date + ':' + n.id));
  for (const kind of Object.keys(SECT)) for (const d of docsOf(kind)) for (const r of (d.rem || [])) alive.add(hashId('dr:' + d.id + ':' + r.id));
  let killed = 0;
  /* нативные будильники */
  const nat = await nativePending();
  if (nat) for (const a of nat) {
    if (alive.has(a.id)) continue;
    await nativeAlarmCancel(a.id); killed++;
  }
  /* старые через LocalNotifications */
  if (LN && LN.getPending) {
    let pend = [];
    try { const r = await LN.getPending(); pend = (r && r.notifications) || []; } catch (e) { pend = []; }
    const kill = pend.filter(n => !alive.has(n.id));
    if (kill.length) { try { await LN.cancel({ notifications: kill.map(n => ({ id: n.id })) }); killed += kill.length; } catch (e) { } }
  }
  return killed;
}
/* список запланированных будильников — для проверки */
async function notifDiag() {
  const rows = [];
  const nat = await nativePending();
  if (nat) for (const a of nat) rows.push({ at: Number(a.at) || 0, body: a.body || 'Напоминание', src: 'будильник' });
  if (LN && LN.getPending) {
    try {
      const r = await LN.getPending();
      for (const n of ((r && r.notifications) || [])) {
        const t = (n.schedule && n.schedule.at) ? new Date(n.schedule.at).getTime() : 0;
        rows.push({ at: t, body: n.body || n.title || 'Напоминание', src: 'система' });
      }
    } catch (e) { }
  }
  rows.sort((a, b) => a.at - b.at);
  const body = rows.length ? `<div class="tiny dim" style="margin-bottom:10px">Стоят в системе — сработают даже при закрытом приложении</div>
    <div class="pick-list">${rows.map(n => {
    const d = n.at ? new Date(n.at) : null;
    const label = d ? `${fmtDateShort(isoOf(d))} · ${p2(d.getHours())}:${p2(d.getMinutes())}` : 'без времени';
    return `<div class="pick-row"><span class="pick-ic">🔔</span>
      <span class="grow"><b>${esc(n.body)}</b><span class="tiny dim">${esc(label)} · ${esc(n.src)}</span></span></div>`;
  }).join('')}</div>`
    : `<div class="empty"><span class="big">🔕</span><b>Пусто</b>Ничего не запланировано</div>`;
  openSubSheet({ title: `Запланировано: ${rows.length}`, body, footer: `<button class="btn ghost" data-subclose="1">Закрыть</button>` });
}
async function rescheduleAllNotifs() {
  if (!LN) return;
  for (const day of DB.days) {
    if ((day.notifs || []).length) await scheduleDay(day);
  }
  for (const kind of Object.keys(SECT)) {
    for (const d of docsOf(kind)) if ((d.rem || []).length) await scheduleDocRems(d);
  }
  await pruneOrphanNotifs();
  await syncKeepAlive();
}
async function testNotification() {
  const ok = await ensureNotifPermission();
  if (!ok) { toast('Разреши уведомления в системе', 'error'); return; }
  if (LN) {
    await ensureChannel();
    try {
      await LN.schedule({
        notifications: [{
          id: hashId('test:' + Date.now()), title: 'Zim Plans', body: 'Уведомления работают ✅',
          channelId: 'zim-events', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
        }],
      });
      toast('Тест через 5 секунд');
    } catch (e) { toast('Не получилось запланировать', 'error'); }
  } else if ('Notification' in window) {
    try { new Notification('Zim Plans', { body: 'Уведомления работают ✅' }); toast('Показано'); } catch (e) { }
  } else toast('Уведомления недоступны', 'info');
}
function checkDueNotifs() {
  const now = Date.now();
  for (const kind of Object.keys(SECT)) {
    for (const doc of docsOf(kind)) {
      for (const r of (doc.rem || [])) {
        if (r.notified) continue;
        const at = new Date(`${r.date}T${r.time}:00`).getTime();
        if (!(at <= now) || now - at > 120000) continue;
        r.notified = true;
        save();
        showDocRemPopup(doc, r);
        return;
      }
    }
  }
  for (const day of DB.days) {
    for (const n of (day.notifs || [])) {
      if (n.notified) continue;
      const at = new Date(`${day.date}T${n.time}:00`).getTime();
      if (!(at <= now) || now - at > 120000) continue;
      n.notified = true;
      save();
      showDayPopup(day, n);
      return;
    }
  }
}
function showDocRemPopup(doc, r) {
  openModal({
    title: '🔔 Напоминание',
    body: `<p style="font-size:15px;line-height:1.5;margin:2px 0 8px;white-space:pre-line;color:#ffb26b">${esc(r.text || doc.title || 'Напоминание')}</p>
      <p class="tiny dim" style="margin:0">${esc(doc.title)} · ${esc(fmtDateShort(r.date))} · ${esc(r.time)}</p>`,
    footer: `<button class="btn ghost" data-mclose="x">Закрыть</button><button class="btn primary" id="remGo">Открыть</button>`,
    after: (root) => {
      $('#remGo', root).onclick = () => {
        closeModal();
        state.view = doc.kind; state.docId = doc.id; state.docBack = 'events';
        render(); window.scrollTo(0, 0);
      };
    },
  });
}
function showDayPopup(day, n) {
  openModal({
    title: '🔔 Напоминание',
    body: `<p style="font-size:15px;line-height:1.5;margin:2px 0 8px;white-space:pre-line;color:#ffb26b">${esc(n.text || day.text || 'Напоминание')}</p>
      <p class="tiny dim" style="margin:0">${esc(fmtDateLong(day.date))} · ${esc(n.time)}</p>`,
    footer: `<button class="btn ghost" data-mclose="x">Закрыть</button><button class="btn primary" id="remGo">Открыть день</button>`,
    after: (root) => {
      $('#remGo', root).onclick = () => { closeModal(); state.selDate = day.date; go('events'); };
    },
  });
}

/* ---------------------------------------------------------------- состояние / роутер */
const state = {
  view: 'home',
  cpView: false,
  selDate: todayIso(),
  calY: new Date().getFullYear(),
  calM: new Date().getMonth(),
  dir: {
    notes: { f1: '', f2: '' },
    life: { f1: '', f2: '' },
    achieve: { f1: '', f2: '' },
    plans: { f1: '', f2: '' },
    card: { f1: '', f2: '' },
  },
  docId: null,
  hist: [],
};
const VIEW_STACK = ['home'];
function go(view, keepScroll = false) {
  if (view !== state.view && VIEW_STACK[VIEW_STACK.length - 1] !== view) {
    VIEW_STACK.push(view);
    if (VIEW_STACK.length > 24) VIEW_STACK.shift();
  }
  state.view = view;
  state.docId = null;
  state.docBack = null;
  state.hist = [];
  state.cpView = false;
  render();
  if (!keepScroll) window.scrollTo(0, 0);
}
function render() {
  const v = $('#view'); if (!v) return;
  nyRetireCheck();
  let html = '';
  switch (state.view) {
    case 'home': html = renderHome(); break;
    case 'events': html = renderEvents(); break;
    case 'card': html = state.docId ? renderDocView('card', state.docId) : renderEvents(); break;
    case 'notes': case 'life': case 'achieve': case 'plans':
      html = state.docId ? renderDocView(state.view, state.docId)
        : (state.cpView && state.view === 'life') ? renderCheckpoints()
        : (state.zsView && state.view === 'achieve') ? renderZimSoft()
        : renderSection(state.view);
      break;
    default: html = renderHome();
  }
  v.innerHTML = html;
  hydratePhotos(v);
  renderNav();
  renderFab();
  renderChrome();
  updateDocFab();
}
/* маленькая плавающая кнопка «содержание» — видна, когда пролистал вниз */
function updateDocFab() {
  const f = document.getElementById('docFab');
  if (!f) return;
  f.classList.toggle('on', window.scrollY > 160);
}
window.addEventListener('scroll', updateDocFab, { passive: true });
window.zimBack = function () {
  try {
    const ask = $('#askRoot');
    if (ask && ask.innerHTML.trim()) { ask.innerHTML = ''; askCb = null; return true; }
    const mroot = $('#modalRoot');
    if (mroot && mroot.innerHTML.trim()) { closeModal(); return true; }
    const k = state.view;
    if (state.cpView) { state.cpView = false; render(); return true; }
    if (state.zsView) { state.zsView = false; render(); return true; }
    if (state.docId) {
      if (state.hist && state.hist.length) {
        const h = state.hist.pop();
        state.view = h.view; state.docId = h.docId; state.docBack = h.docBack;
        render(); window.scrollTo(0, 0); return true;
      }
      state.docId = null;
      if (state.docBack) { state.view = state.docBack; state.docBack = null; }
      render(); return true;
    }
    if (SECT[k]) {
      const d = state.dir[k];
      if (d.f2) { d.f2 = ''; render(); return true; }
      if (d.f1) { d.f1 = ''; render(); return true; }
    }
    if (VIEW_STACK.length > 1) {
      VIEW_STACK.pop();
      const v = VIEW_STACK[VIEW_STACK.length - 1];
      if (v !== state.view) { state.view = v; state.docId = null; render(); window.scrollTo(0, 0); }
      return true;
    }
    return false;
  } catch (e) { return false; }
};
function renderNav() {
  const nav = $('#nav'); if (!nav) return;
  const cur = state.view === 'card' ? 'events' : state.view;
  nav.innerHTML = NAV.map(([id, ic, nm]) => `<button class="${cur === id ? 'on' : ''}" data-act="nav" data-view="${id}">
    <span class="ic">${ic}</span><span class="nm">${esc(nm)}</span>
  </button>`).join('');
}
function renderFab() {
  const fab = $('#fab'); if (!fab) return;
  const inDoc = (state.docId && SECT[state.view]) || state.cpView;
  if (state.view === 'home' || inDoc) { fab.classList.add('hidden'); return; }
  fab.classList.remove('hidden');
  fab.textContent = '＋';
  fab.setAttribute('data-fab', state.view === 'events' ? 'new-day-doc' : 'create');
}

/* ---------------------------------------------------------------- главная */
const CP_OPEN = {};
function renderCheckpoints() {
  const groups = CHECKPOINTS.map(g => {
    const open = !!CP_OPEN[g.id];
    const body = open ? `<div class="cp-body">${g.items.map(([lbl, ttl, tx]) => `
      <div class="cp-item">
        <div class="cp-lbl">${esc(lbl)}</div>
        <div class="cp-it">${esc(ttl)}</div>
        <div class="cp-tx">${esc(tx).replace(/\n/g, '<br>')}</div>
      </div>`).join('')}</div>` : '';
    return `<button class="cp-row ${open ? 'on' : ''}" data-act="cp-toggle" data-id="${g.id}">
        <span class="cp-g-ic">${g.ic}</span>
        <span class="cp-g-t">${esc(g.ttl)}</span>
        <span class="cp-g-tag">${esc(g.tag)}</span>
        <span class="cp-chev">›</span>
      </button>${body}`;
  }).join('');
  return `<div class="row" style="margin-bottom:8px">
    <button class="btn sm ghost" data-act="cp-close" aria-label="Назад">‹</button>
    <div class="grow"></div>
  </div>
  <div class="card">
    <div class="row wrap" style="margin-bottom:6px">
      <span class="badge">План жизни</span>
      <span class="badge">гайд</span>
    </div>
    <div class="page-title" style="margin:2px 0 4px">Чек поинты</div>
    <div class="small dim" style="margin:0 0 12px">Если накрывает и сомневаюсь — открываю и читаю</div>
    <div class="cp-list">${groups}</div>
  </div>`;
}
/* ---------------------------------------------------------------- ZimSoft: наши проекты */
const ZS_TOP = [
  { n: 'ZimCut', ic: '🎬', tag: 'видео', d: 'Видеоредактор: три дорожки, эффекты и монтаж в одном окне' },
  { n: 'ZimAudio', ic: '🎧', tag: 'звук', d: 'Аудиоредактор ZimSoft: запись, обработка, экспорт' },
  { n: 'Destroper', ic: '🌉', tag: 'мост', d: 'Мод и TCP-мост: режет чанки, спамит структурами, слушает команды с ПК' },
  { n: 'ZimServer', ic: '🌐', tag: 'сервер', d: 'Лобби, Crystal PVP, дуэли, голос и своя веб-панель на 8080' },
  { n: 'ZimPlans', ic: '🗂', tag: 'приложение', d: 'Этот блокнот: планы, достижения, фото и файлы прямо в папке' },
  { n: 'Сервер два', ic: '🏰', tag: 'Paper', d: 'Пять миров, три арены, TNT Run, статистика и бот' },
  { n: 'ZimCredits', ic: '🎞', tag: 'Forge', d: 'Титры всех проектов, поэма в чате, музыка и салют' },
  { n: 'ZimShot', ic: '📸', tag: 'Fabric', d: 'F2 работает в любом экране: мир, меню, чат, настройки' },
  { n: 'ProcessTimer', ic: '⏱', tag: 'Windows', d: 'Три таймера, которые мягко закрывают приложения' },
  { n: 'ZimConvert', ic: '🔄', tag: 'Windows', d: 'Видео, аудио и фото в одном окне' },
];
const ZS_GROUPS = [
  {
    ic: '⛏️', ttl: 'Моды и сборки', tag: 'Minecraft', items: [
      ['ZimShot', 'Скриншот в любом экране'],
      ['Destroper', 'Чанки, структуры, мост команд'],
      ['Destroper Fabric', 'Зум, GHOST-режим, TCP-мост'],
      ['Seeker', 'Glow-контур сквозь стены'],
      ['MeteorMurderESP', 'Убийца, детектив и золото'],
      ['Meteor 26.3', 'Сборка из 19 модов'],
      ['ZimCredits', 'Титры, поэма, музыка, салют'],
      ['ZimNewYear', 'Поэма и салют внутри ZimCredits'],
      ['ZimMusic', 'Случайный трек по клавише'],
      ['ZimHUD', 'Координаты и дни мира'],
      ['FastBreak', 'Блоки в десять раз быстрее'],
      ['ZimQoL', 'Totem pop и мелочи'],
      ['QoL-mod', 'Эффекты, месть эндермена'],
      ['ShotCopy', 'Скрин сразу в буфере'],
      ['ScreenshotClipboard', 'Первая попытка, архив'],
      ['UltimateDefeater', 'Анти-хоррор против 4coffins'],
      ['MemePanicButton', 'Мем на весь экран'],
      ['PrankTNT', 'Настоящие лаги, только для друзей'],
      ['TimeHUD', 'Часы через mixin'],
      ['AudioFollower', 'Перезагрузка зависшего звука'],
      ['SoundDetector', 'Каждый звук в лог'],
      ['SoundBlocker', 'Блок выбранных звуков'],
      ['ChatHistory', 'История чата после перезапуска'],
      ['ChatHider', 'Чат прячется, но виден при наборе'],
      ['ChatToggle', 'Спрятать и показать чат'],
      ['ChatFilter', 'Регекс-киллер спама'],
      ['Auto-GG', 'gg после матча'],
      ['Tracer', 'Красные трейсеры к мечу'],
      ['KillerChat', 'Помнит убийцу по хоткею'],
      ['KillerAlert', 'Белые трейсеры, детективы в чат'],
      ['HitboxHider', 'Убирает хитбоксы рам'],
      ['SpinningKillaura', 'Свой рендер-проход'],
      ['ClockMod', 'Реальное время в HUD'],
      ['AnchorShow', 'Шоу якорей по клавише'],
      ['QuickCmd', 'Команда по клавише'],
      ['EscRebind', 'Escape на свою клавишу'],
      ['ZimHide', 'Прячет выбранное в кадре'],
      ['WaterPack', 'Чистая вода'],
      ['Pig RP', 'Своя модель свиньи'],
      ['ZimCore', 'Bedrock-ядро: свет, кулдаун'],
      ['Zim QoL Addon', 'Свет, кулдаун, инерция, зум'],
    ],
  },
  {
    ic: '🌐', ttl: 'Сервера', tag: 'Fabric · Paper', items: [
      ['ZimServer', 'Лобби, Crystal PVP, дуэли, голос'],
      ['Сервер два', 'Пять миров, три арены, TNT Run'],
      ['ZimCore (плагин)', 'Сообщения, правила, статистика'],
    ],
  },
  {
    ic: '🪟', ttl: 'Windows', tag: 'утилиты', items: [
      ['ZimCut', 'Мини-видеоредактор'],
      ['ZimAudio', 'Аудиоредактор'],
      ['ZimConvert', 'Видео, аудио, фото'],
      ['ZimRec', 'Запись системы и микрофона'],
      ['ProcessTimer', 'Три таймера для приложений'],
      ['ClockOverlay', 'Часы поверх всех окон'],
      ['FocusLock', 'Не даёт случайно вылететь'],
      ['MinimizeHotkey', 'Свернуть окно хоткеем'],
      ['ZimLock', 'Обои экрана блокировки'],
      ['LockScreenPhoneSync', 'Обои блокировки на телефон'],
      ['ZapretPanel', 'Обход DPI в одном exe'],
      ['PhoneLink', 'Экран телефона на ПК'],
      ['UsbPortsUsage', 'USB-диски с тумблером'],
      ['VentoyHide', 'Прячет VTOYEFI'],
      ['MonitorDelay', 'Мониторы гаснут через три секунды'],
      ['CmdTimeTracker', 'Часы, проведённые в CMD'],
      ['IconGenerator', 'PNG-иконки для модов'],
      ['GreenShot-AutoMove', 'Скрины сами едут в папку'],
      ['CinemaIntro', 'JavaFX-интро перед запуском'],
      ['HandPen', '«Решено от руки» и свой шрифт'],
    ],
  },
  {
    ic: '📱', ttl: 'Android', tag: 'приложения', items: [
      ['ZimPlans', 'Этот блокнот'],
      ['NoScreenTime', 'Сколько экран был выключен'],
      ['IconMaker', 'Рисуй иконки на телефоне'],
      ['ZimClock', 'Виджет двух часовых поясов'],
      ['FruttClock', 'Ранний виджет часов'],
      ['LogXY', 'Тренажёр логарифмов'],
    ],
  },
];
const ZS_TOTAL = ZS_GROUPS.reduce((s, g) => s + g.items.length, 0);
const ZS_TOTAL_P = ZS_TOTAL + "+";
function zsTile() {
  return `<button class="zs-entry" data-act="zs-open">
    <span class="zs-entry-ic">🚀</span>
    <span class="zs-entry-tx">
      <span class="zs-entry-eyebrow">ZimSoft · с 13 октября</span>
      <span class="zs-entry-title">Наш путь</span>
      <span class="zs-entry-desc">${ZS_TOTAL_P} проектов, топ-10 главных и зачем мы это делаем</span>
    </span>
    <span class="zs-entry-chev">›</span>
  </button>`;
}
function renderZimSoft() {
  const top = ZS_TOP.map((p, i) => `<div class="zs-top${i < 3 ? ' medal' : ''}" data-i="${i + 1}">
      <div class="zs-top-num">${i + 1}</div>
      <div class="zs-top-tx">
        <div class="zs-top-head"><span class="zs-top-name">${esc(p.n)}</span><span class="zs-top-tag">${esc(p.tag)}</span></div>
        <div class="zs-top-d">${esc(p.d)}</div>
      </div>
      <div class="zs-top-ic">${p.ic}</div>
    </div>`).join('');
  const groups = ZS_GROUPS.map(g => `<div class="zs-g">
      <div class="zs-g-head"><span class="zs-g-ic">${g.ic}</span><span class="zs-g-t">${esc(g.ttl)}</span><span class="zs-g-tag">${g.items.length}</span></div>
      <div class="zs-g-list">${g.items.map(([n, d]) => `<div class="zs-p"><b>${esc(n)}</b><span>${esc(d)}</span></div>`).join('')}</div>
    </div>`).join('');
  return `<div class="row" style="margin-bottom:8px">
    <button class="btn sm ghost" data-act="zs-close" aria-label="Назад">‹</button>
    <div class="grow"></div>
  </div>
  <div class="zs-hero">
    <div class="zs-hero-glow"></div>
    <div class="zs-hero-eyebrow">ZimSoft · 13 октября — сегодня</div>
    <div class="zs-hero-title">Наш путь</div>
    <div class="zs-hero-sub">Всё, что мы сделали руками: от модов и серверов до приложений на телефоне</div>
    <div class="zs-stats">
      <div><b>${ZS_TOTAL_P}</b><span>проектов</span></div>
      <div><b>10</b><span>в топе</span></div>
      <div><b>13.10</b><span>старт</span></div>
    </div>
  </div>
  <div class="zs-sec">
    <div class="zs-sec-t">Топ-10</div>
    <div class="zs-sec-s">То, чем пользуемся сами и не стыдно показать</div>
    ${top}
  </div>
  <div class="zs-sec">
    <div class="zs-sec-t">Всё остальное</div>
    <div class="zs-sec-s">${ZS_TOTAL_P} проектов, ни одного лишнего</div>
    ${groups}
  </div>
  <div class="zs-quote">
    <div class="zs-quote-t">Зачем мы это делаем</div>
    <div class="zs-quote-tx">Мы пишем софт для себя. Не для рынка, не для популярности и не для галочки. Здесь две вещи сразу: для души — потому что сам процесс затягивает и приносит кайф, и для удобства — чтобы каждый день становился проще здесь и сейчас. Каждый проект начинается с «а что если» и заканчивается тем, что мы сами этим пользуемся.<br><br>Пока все пользуются тем, что им дали, мы делаем своё и подстраиваем мир под себя — так, как нужно нам. Всё, что получается, лежит в открытом доступе. Аудитории пока нет, и это нормально: если однажды появится — прекрасно, но не ради денег и не ради славы.</div>
  </div>
  <div class="zs-final">
    <div class="zs-final-ic">✨</div>
    <div class="zs-final-t">Поздравляю нас</div>
    <div class="zs-final-tx">Если бы кто-то сказал мне раньше, что я буду писать свои моды, сервера и приложения — я бы послал его куда подальше. Не потому что не хотел, а потому что не верил.<br><br>А началось всё с самой маленькой жажды — прямо во время игры. Хотелось чуть-чуть по-своему: одну мелочь, потом ещё одну. И это перерастало, перерастало во всё более и более интересные проекты — пока не стало частичкой меня.<br><br>Оказалось, дело не в таланте, а в том, чтобы не останавливаться: по одному мелкому шагу, по одной ошибке, по одной сборке. ${ZS_TOTAL_P} проектов — это не про гениальность. Это про то, что каждый день было интересно.<br><br>Так что поздравляю нас. Не с датой, а с тем, что мы стали теми, кем сами не ожидали. И это только начало.</div>
  </div>`;
}
function cpTile() {
  return `<button class="cp-entry" data-act="cp-open">
    <span class="cp-entry-ic">🎯</span>
    <span class="cp-entry-tx">
      <span class="cp-entry-eyebrow">гайд · 4 раздела</span>
      <span class="cp-entry-title">Чек поинты</span>
      <span class="cp-entry-desc">Если накрывает и сомневаюсь — открываю и читаю</span>
    </span>
    <span class="cp-entry-chev">›</span>
  </button>`;
}
function renderCountdown() {
  const c = nyInfo();
  if (!c) return '';
  const after = c.phase === 'after';
  const dTxt = `${c.days} ${plural(c.days, 'день', 'дня', 'дней')}`;
  const ttl = after ? '🎄 С Новым годом' : '🎄 До Нового года';
  const big = after ? `${dTxt} назад` : (c.days > 0 ? dTxt : 'Уже сегодня!');
  const right = after
    ? `1 января<br>${new Date(c.target).getFullYear()}`
    : `${c.pctTxt}% года<br>позади`;
  return `<div class="count-card" id="nyCount">
    <div class="row" style="justify-content:space-between;align-items:flex-start">
      <div><div class="ttl">${ttl}</div><div class="big-date">${big}</div></div>
      <div class="tiny" style="color:#9dbddc;font-weight:700;text-align:right;line-height:1.35">${right}</div>
    </div>
    <div class="cd-grid">
      <div class="cd-cell"><b id="cdD">${pad2(c.days)}</b><span>ДНЕЙ</span></div>
      <div class="cd-cell"><b id="cdH">${pad2(c.hours)}</b><span>ЧАСОВ</span></div>
      <div class="cd-cell"><b id="cdM">${pad2(c.minutes)}</b><span>МИНУТ</span></div>
      <div class="cd-cell"><b id="cdS">${pad2(c.seconds)}</b><span>СЕКУНД</span></div>
    </div>
    <div class="cd-bar"><i id="cdBar" style="width:${c.leftPct.toFixed(3)}%"></i></div>
  </div>`;
}
function tickCountdown() {
  const c = nyInfo(); if (!c) return;
  const set = (id, v) => { const el = $(id); if (el) el.textContent = pad2(v); };
  set('#cdD', c.days); set('#cdH', c.hours); set('#cdM', c.minutes); set('#cdS', c.seconds);
  const bar = $('#cdBar'); if (bar) bar.style.width = c.leftPct.toFixed(3) + '%';
}
function homeBar(kind, doc, iso) {
  const rems = (doc.rem || []).slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const nextRem = rems.find(r => !remPast(r));
  const rem = nextRem || (rems.length ? rems[rems.length - 1] : null);
  const remGone = rem ? remPast(rem) : false;
  const its = doc.items || [];
  const tick = its.length ? `${its.filter(i => i.done).length}/${its.length}` : '';
  const dayChip = iso && iso !== todayIso() ? `<span class="hb-day">${esc(fmtDateShort(iso))}</span>` : '';
  return `<button class="home-bar" data-act="open-linked" data-kind="${esc(kind)}" data-id="${esc(doc.id)}">
    <span class="hb-dot"></span>
    <span class="hb-t">${esc(doc.title || 'Без названия')}</span>
    ${dayChip}
    ${rem ? `<span class="hb-rem${remGone ? ' past' : ''}">${remGone ? '✓' : '🔔'} ${esc(rem.time)}</span>` : (tick ? `<span class="hb-rem">☑ ${esc(tick)}</span>` : '')}
    <span class="hb-go">›</span>
  </button>`;
}
function homeDayRow(day) {
  const cards = dayDocs(day.date);
  const titles = cards.map(c => c.doc.title || 'Без названия').join(' · ');
  return `<div class="ev-row" data-act="day-open" data-date="${day.date}">
    <div class="ev-time"><b>${esc(day.date === todayIso() ? 'сегодня' : fmtDateShort(day.date))}</b><span>${esc(cards.length ? cards.length + ' ' + plural(cards.length, 'карточка', 'карточки', 'карточек') : '—')}</span></div>
    <div class="ev-body">
      <div class="ev-note clamp2">${esc(titles || 'Карточек нет')}</div>
    </div>
  </div>`;
}
/* заметка прикреплена к дню (событию) */
function attachNoteToDay(iso, kind, id) {
  if (!iso || !SECT[kind]) return false;
  const doc = docsOf(kind).find(z => z.id === id); if (!doc) return false;
  let day = dayOf(iso);
  if (!day) {
    day = { date: iso, text: '', notifs: [], notes: [] };
    DB.days.push(day);
    DB.days.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }
  day.notes = Array.isArray(day.notes) ? day.notes : [];
  if (day.notes.some(n => n.kind === kind && n.id === id)) return false;
  day.notes.push({ kind, id, title: doc.title || 'Заметка' });
  save();
  return true;
}
function detachNoteFromDay(iso, kind, id) {
  const day = dayOf(iso); if (!day || !Array.isArray(day.notes)) return false;
  const before = day.notes.length;
  day.notes = day.notes.filter(n => !(n.kind === kind && n.id === id));
  if (day.notes.length === before) return false;
  save(); return true;
}
/* заметка закреплена на Главной */
function pinToHome(kind, id) {
  if (!SECT[kind]) return false;
  const doc = docsOf(kind).find(z => z.id === id); if (!doc) return false;
  DB.pinned = Array.isArray(DB.pinned) ? DB.pinned : [];
  if (DB.pinned.some(p => p.kind === kind && p.id === id)) return false;
  DB.pinned.push({ kind, id });
  save(); return true;
}
function renderHome() {
  const today = todayIso();
  const pins = (Array.isArray(DB.pinned) ? DB.pinned : [])
    .map(p => ({ p, doc: SECT[p.kind] ? docsOf(p.kind).find(z => z.id === p.id) : null }))
    .filter(x => x.doc);
  /* заметки на сегодня и на 6 дней вперёд — тонкими плашками */
  const bars = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(); dt.setDate(dt.getDate() + i);
    const iso = isoOf(dt);
    for (const x of dayDocs(iso)) bars.push({ iso, kind: x.kind, doc: x.doc });
  }
  return `
  ${pins.length ? `<div class="section-head"><h2>Закреплено</h2><span class="tiny dim">${pins.length}</span></div>
  ${pins.map(({ p, doc }) => `<div class="card pin-row">
    <button class="pin-open" data-act="open-linked" data-kind="${esc(p.kind)}" data-id="${esc(doc.id)}">
      <span class="pin-ic">📌</span>
      <span class="pin-txt"><b>${esc(doc.title || 'Без названия')}</b><span class="tiny dim">${esc(SECT[p.kind].title)}</span></span>
    </button>
    <button class="btn sm ghost" data-act="unpin" data-kind="${esc(p.kind)}" data-id="${esc(doc.id)}" aria-label="Открепить">✕</button>
  </div>`).join('')}` : ''}
  ${renderCountdown()}
  <div class="section-head"><h2>Ближайшее</h2><span class="tiny dim">7 дней</span></div>
  ${bars.length ? `<div class="home-bars">${bars.map(b => homeBar(b.kind, b.doc, b.iso)).join('')}</div>`
      : `<div class="empty"><span class="big">📅</span><b>Пусто</b>Загляни в «События»</div>`}`;
}

/* ---------------------------------------------------------------- события */
function dayOf(iso) { return DB.days.find(d => d.date === iso) || null; }
function dayOfDoc(kind, id) {
  const d = DB.days.find(dy => (dy.notes || []).some(n => n.kind === kind && n.id === id));
  return d ? d.date : null;
}
function eventsOn(iso) { return dayOf(iso); }
function renderCalendar() {
  const y = state.calY, m = state.calM;
  const first = new Date(y, m, 1);
  const startShift = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells = [];
  const today = todayIso();
  const cnt = {};
  for (const d of DB.days) {
    const n = (d.notes || []).length;
    if (n) cnt[d.date] = n;
  }
  for (let i = 0; i < startShift; i++) {
    const dd = new Date(y, m, 1 - (startShift - i));
    cells.push({ iso: isoOf(dd), day: dd.getDate(), out: true });
  }
  for (let d = 1; d <= daysInMonth; d++) cells.push({ iso: `${y}-${pad2(m + 1)}-${pad2(d)}`, day: d, out: false });
  while (cells.length % 7) {
    const last = cells[cells.length - 1];
    const nd = new Date(last.iso + 'T00:00:00'); nd.setDate(nd.getDate() + 1);
    cells.push({ iso: isoOf(nd), day: nd.getDate(), out: true });
  }
  return `<div class="card">
    <div class="cal-head">
      <button class="btn icon ghost" data-act="cal-prev" aria-label="Предыдущий месяц">‹</button>
      <div class="grow" style="text-align:center;font-weight:800;font-size:15px">${MONTHS_FULL[m]} ${y}</div>
      <button class="btn icon ghost" data-act="cal-next" aria-label="Следующий месяц">›</button>
      <button class="btn sm ghost" data-act="cal-today">Сегодня</button>
    </div>
    <div class="cal-grid">
      ${WEEKDAYS.map(w => `<div class="cal-wd">${w}</div>`).join('')}
      ${cells.map(c => {
    const n = cnt[c.iso] || 0;
    return `<button class="cal-cell ${c.out ? 'out' : ''} ${c.iso === today ? 'today' : ''} ${c.iso === state.selDate ? 'sel' : ''}" data-act="cal-day" data-date="${c.iso}">${c.day}${n ? `<i class="cal-dot ${n > 1 ? 'many' : ''}"></i>` : ''}</button>`;
  }).join('')}
    </div>
  </div>`;
}
function renderEvents() {
  const sel = state.selDate;
  const cards = dayDocs(sel);
  return `
  <div class="page-title">События</div>
  ${renderCalendar()}
  <div class="section-head"><h2>${esc(fmtDateLong(sel))}</h2>${cards.length ? `<span class="tiny dim">${cards.length} ${plural(cards.length, 'карточка', 'карточки', 'карточек')}</span>` : ''}</div>
  ${dayDeck(sel, cards)}`;
}
/* карточки, привязанные к конкретному дню */
function dayDocs(iso) {
  const day = dayOf(iso);
  const out = [];
  for (const c of docsOf('card')) if (c.date === iso) out.push({ kind: 'card', doc: c });
  for (const n of ((day && day.notes) || [])) {
    if (!n || !SECT[n.kind] || n.kind === 'card') continue;
    const d = docsOf(n.kind).find(z => z.id === n.id);
    if (d && !out.some(x => x.kind === n.kind && x.doc.id === d.id)) out.push({ kind: n.kind, doc: d });
  }
  return out;
}
function dayDeck(iso, cards) {
  const items = cards || dayDocs(iso);
  return `<div class="row wrap" style="gap:8px;margin:14px 0 12px">
      <button class="btn sm" data-act="new-day-doc" data-date="${esc(iso)}">＋ Карточка</button>
    </div>
    ${items.length ? `<div class="deck-grid ${items.length > 1 ? 'many' : 'one'}">
      ${items.map(({ kind, doc }) => `<div class="deck-wrap">${deckTile(kind, doc, 'open-linked')}
        <button class="deck-x" data-act="unlink-day" data-date="${esc(iso)}" data-kind="${esc(kind)}" data-id="${esc(doc.id)}" aria-label="Открепить от дня">✕</button></div>`).join('')}
    </div>` : `<div class="empty"><span class="big">📝</span><b>Пусто</b>На этот день карточек нет — добавь кнопкой выше</div>`}`;
}
/* ---------------------------------------------------------------- время (свои колёсики) */
const p2 = (n) => String(n).padStart(2, '0');
function timePickerHtml(idp) {
  const H = Array.from({ length: 24 }, (_, i) => p2(i));
  const M = Array.from({ length: 60 }, (_, i) => p2(i));
  const pad = '<div class="tp-pad"></div>';
  return `<div class="tp-wrap">
      <div class="tp-band"></div>
      <div class="tp-col" id="${idp}H">${pad}${H.map(v => `<div class="tp-it">${v}</div>`).join('')}${pad}</div>
      <div class="tp-col" id="${idp}M">${pad}${M.map(v => `<div class="tp-it">${v}</div>`).join('')}${pad}</div>
    </div>`;
}
function bindTimePicker(root, idp, init) {
  const IT = 44;
  const colH = $('#' + idp + 'H', root), colM = $('#' + idp + 'M', root);
  const read = (c) => Math.max(0, Math.min(59, Math.round(c.scrollTop / IT)));
  const set = (c, v) => { c.scrollTop = Number(v) * IT; };
  const mark = (c, i) => { const k = c.children; for (let j = 0; j < k.length; j++) k[j].classList.toggle('on', j - 1 === i); };
  const sync = () => { mark(colH, Math.min(23, read(colH))); mark(colM, read(colM)); };
  const place = () => { set(colH, Number(init.slice(0, 2))); set(colM, Number(init.slice(3, 5))); sync(); };
  place(); requestAnimationFrame(place);
  [colH, colM].forEach(c => c.addEventListener('scroll', () => { clearTimeout(c._t); c._t = setTimeout(sync, 50); }));
  return {
    get: () => `${p2(Math.min(23, read(colH)))}:${p2(read(colM))}`,
    set: (t) => { set(colH, Number(t.slice(0, 2))); set(colM, Number(t.slice(3, 5))); sync(); },
  };
}
/* подложка поверх уже открытого окна — редактор остаётся под ней */
function openSubSheet({ title, body, footer = '', after = null }) {
  const back = document.createElement('div');
  back.className = 'modal-back sub';
  back.innerHTML = `<div class="sheet">
      <div class="sheet-head"><h3>${esc(title)}</h3>
        <button class="btn icon ghost" data-subclose="1" aria-label="Закрыть">✕</button></div>
      <div class="sheet-body">${body}</div>
      ${footer ? `<div class="sheet-foot">${footer}</div>` : ''}
    </div>`;
  document.body.appendChild(back);
  const close = () => { try { back.remove(); } catch (e) { } };
  back.addEventListener('click', (e) => {
    if (e.target === back || e.target.closest('[data-subclose]')) { close(); }
  });
  if (after) after(back, close);
  hydratePhotos(back);
  return { close, root: back };
}
/* уведомление внутри заметки */
function docRemSheet(dayIso, rem, onSave) {
  const nowD = new Date(Date.now() + 5 * 60000);
  const initTime = rem ? String(rem.time || '09:00') : `${p2(nowD.getHours())}:${p2(nowD.getMinutes())}`;
  let date = rem ? String(rem.date || todayIso()) : (dayIso || todayIso());
  const body = `
    <label class="fld"><span>О чём напомнить</span>
      <input id="drText" type="text" maxlength="200" placeholder="Например: не забыть подарок" value="${esc(rem ? rem.text : '')}">
    </label>
    <div class="divider"></div>
    <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:2px">
      <span class="small bold dim">ВРЕМЯ</span>
      <span class="tp-prev" id="drPrev">${initTime}</span>
    </div>
    ${timePickerHtml('dr')}
    <div class="row" style="justify-content:space-between;align-items:center;margin-top:16px">
      <span class="small bold dim">ДЕНЬ</span>
      <div class="row" style="gap:8px;align-items:center">
        <button class="btn sm ghost" id="drPrevDay" aria-label="День назад">‹</button>
        <b id="drDay" style="font-size:13.5px;min-width:118px;text-align:center">${esc(fmtDateShort(date))}</b>
        <button class="btn sm ghost" id="drNextDay" aria-label="День вперёд">›</button>
      </div>
    </div>
    <div class="chips wrap" style="margin-top:12px">
      <button class="chip" data-dr="now">сейчас</button>
      <button class="chip" data-dr="+15">+15 мин</button>
      <button class="chip" data-dr="+60">+1 час</button>
      <button class="chip" data-dr="09:00">09:00</button>
      <button class="chip" data-dr="20:00">20:00</button>
    </div>`;
  const footer = `<button class="btn ghost" data-subclose="1">Отмена</button>
    <button class="btn primary" id="drOk">${rem ? 'Сохранить' : 'Добавить'}</button>`;
  openSubSheet({
    title: rem ? 'Уведомление' : 'Новое уведомление', body, footer,
    after: (root, close) => {
      const tp = bindTimePicker(root, 'dr', initTime);
      const prev = $('#drPrev', root), dayEl = $('#drDay', root);
      const syncPrev = () => {
        const t = tp.get();
        prev.textContent = t;
        const past = new Date(`${date}T${t}:00`).getTime() < Date.now() - 30000;
        prev.classList.toggle('bad', past);
      };
      $('#drH', root).addEventListener('scroll', syncPrev);
      $('#drM', root).addEventListener('scroll', syncPrev);
      const shift = (n) => {
        const d = new Date(date + 'T12:00:00');
        d.setDate(d.getDate() + n);
        date = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
        dayEl.textContent = fmtDateShort(date);
        syncPrev();
      };
      $('#drPrevDay', root).onclick = () => shift(-1);
      $('#drNextDay', root).onclick = () => shift(1);
      $$('[data-dr]', root).forEach(b => b.onclick = () => {
        const v = b.getAttribute('data-dr');
        let hh, mm;
        if (v === 'now') { const d = new Date(); hh = d.getHours(); mm = d.getMinutes(); }
        else if (v.charAt(0) === '+') { const d = new Date(Date.now() + Number(v.slice(1)) * 60000); hh = d.getHours(); mm = d.getMinutes(); }
        else { hh = Number(v.slice(0, 2)); mm = Number(v.slice(3, 5)); }
        tp.set(`${p2(hh)}:${p2(mm)}`); syncPrev();
      });
      $('#drOk', root).onclick = () => {
        const text = String($('#drText', root).value || '').trim();
        if (!text) { toast('Напиши, о чём напомнить', 'info'); return; }
        const time = tp.get();
        const ts = new Date(`${date}T${time}:00`).getTime();
        if (ts < Date.now() - 30000) { toast('Это время уже прошло — выбери позже', 'info'); return; }
        onSave({ date, time, text });
        close();
      };
    },
  });
}
/* ссылка на другую заметку */
function docLinkSheet(selfKind, selfId, onPick) {
  const rows = [];
  for (const kind of Object.keys(SECT)) for (const d of docsOf(kind)) {
    if (kind === selfKind && d.id === selfId) continue;
    rows.push({ kind, doc: d });
  }
  const body = `<div class="tiny dim" style="margin-bottom:10px">Тап по заметке — прикрепить ссылку</div>
    ${rows.length ? `<div class="pick-list">${rows.map(({ kind, doc }) => `<button class="pick-row" data-lk-kind="${esc(kind)}" data-lk-id="${esc(doc.id)}">
        <span class="pick-ic">${esc(SECT[kind].icon)}</span>
        <span class="grow"><b>${esc(doc.title || 'Без названия')}</b><span class="tiny dim">${esc(SECT[kind].title)}</span></span>
        <span class="pick-go">＋</span></button>`).join('')}</div>`
      : `<div class="empty"><span class="big">📝</span><b>Пусто</b>Других заметок пока нет</div>`}`;
  openSubSheet({
    title: 'Ссылка на заметку', body,
    footer: `<button class="btn ghost" data-subclose="1">Закрыть</button>`,
    after: (root, close) => {
      $$('[data-lk-kind]', root).forEach(el => el.onclick = () => {
        onPick(el.getAttribute('data-lk-kind'), el.getAttribute('data-lk-id'));
        close();
      });
    },
  });
}
/* выбор готовой карточки для прикрепления к дню */
function openLinkDaySheet(iso) {
  const day = dayOf(iso);
  const linked = new Set(((day && day.notes) || []).map(n => n.kind + ':' + n.id));
  const rows = [];
  for (const kind of Object.keys(SECT)) {
    if (kind === 'card') continue;
    for (const d of docsOf(kind)) rows.push({ kind, doc: d });
  }
  const body = `<div class="tiny dim" style="margin-bottom:10px">Тап по карточке — прикрепить к ${esc(fmtDateLong(iso))}</div>
    ${rows.length ? `<div class="pick-list">${rows.map(({ kind, doc }) => {
    const on = linked.has(kind + ':' + doc.id);
    return `<button class="pick-row ${on ? 'on' : ''}" data-pick-kind="${esc(kind)}" data-pick-id="${esc(doc.id)}">
        <span class="pick-ic">${esc(SECT[kind].icon)}</span>
        <span class="grow"><b>${esc(doc.title || 'Без названия')}</b><span class="tiny dim">${esc(SECT[kind].title)}${on ? ' · уже прикреплена' : ''}</span></span>
        <span class="pick-go">${on ? '✓' : '＋'}</span>
      </button>`;
  }).join('')}</div>` : `<div class="empty"><span class="big">📝</span><b>Пусто</b>Карточек пока нет</div>`}`;
  openModal({
    title: 'Прикрепить карточку', body, full: true,
    footer: `<button class="btn ghost" data-mclose="x">Закрыть</button>`,
    after: (root) => {
      $$('[data-pick-kind]', root).forEach(el => el.onclick = () => {
        const k = el.getAttribute('data-pick-kind'), id = el.getAttribute('data-pick-id');
        if (attachNoteToDay(iso, k, id)) { closeModal(true); render(); toast('Прикреплено к ' + fmtDateLong(iso)); }
        else toast('Уже прикреплено', 'info');
      });
    },
  });
}
/* ---------------------------------------------------------------- разделы: папки + карточки */
function sectStore(kind) { return DB[kind] || { folders: [], docs: [] }; }
function foldersOf(kind) { return sectStore(kind).folders; }
function docsOf(kind) { return sectStore(kind).docs; }
function folderById(kind, id) { return foldersOf(kind).find(f => f.id === id) || null; }
function docsIn(kind, f1, f2) {
  return docsOf(kind).filter(d => String(d.folderId || '') === String(f1 || '') && String(d.subId || '') === String(f2 || ''));
}
function subFoldersOf(kind, parentId) { return foldersOf(kind).filter(f => String(f.parentId || '') === String(parentId || '')); }
function folderPath(kind, doc) {
  const f1 = folderById(kind, doc.folderId);
  const f2 = folderById(kind, doc.subId);
  return [f1 && f1.name, f2 && f2.name].filter(Boolean).join(' · ');
}
function fixDir(kind) {
  if (!state.dir[kind]) state.dir[kind] = { f1: '', f2: '' };
  const d = state.dir[kind];
  if (d.f2) {
    const f = folderById(kind, d.f2);
    if (!f || f.parentId !== d.f1) d.f2 = '';
  }
  if (d.f1) {
    const f = folderById(kind, d.f1);
    if (!f || f.parentId) { d.f1 = ''; d.f2 = ''; }
  }
  if (!SECT[kind].folders) { d.f1 = ''; d.f2 = ''; }
  return d;
}
function crumbsHtml(kind) {
  const d = state.dir[kind];
  const f1 = d.f1 ? folderById(kind, d.f1) : null;
  const f2 = d.f2 ? folderById(kind, d.f2) : null;
  let h = `<button class="crumb ${!f1 ? 'on' : ''}" data-act="dir-root" data-kind="${kind}">${esc(SECT[kind].title)}</button>`;
  if (f1) h += `<span class="crumb-sep">›</span><button class="crumb ${!f2 ? 'on' : ''}" data-act="open-folder" data-kind="${kind}" data-id="${f1.id}">${esc(f1.name)}</button>`;
  if (f2) h += `<span class="crumb-sep">›</span><button class="crumb on" data-act="open-folder" data-kind="${kind}" data-id="${f2.id}">${esc(f2.name)}</button>`;
  return `<div class="crumbs">${h}</div>`;
}
function folderTile(kind, f) {
  const subs = subFoldersOf(kind, f.id).length;
  const docs = docsOf(kind).filter(d => String(d.folderId || '') === f.id || String(d.subId || '') === f.id).length;
  const inside = subs + docs;
  const cnt = `${subs ? subs + ' ' + plural(subs, 'папка', 'папки', 'папок') : ''}${subs && docs ? ' · ' : ''}${docs ? docs + ' ' + plural(docs, 'файл', 'файла', 'файлов') : ''}${!inside ? 'пусто' : ''}`;
  return `<div class="folder-tile ${inside ? 'has-content' : 'is-empty'}" role="button" tabindex="0" data-act="open-folder" data-kind="${kind}" data-id="${f.id}">
    <button class="folder-more" data-act="folder-menu" data-kind="${kind}" data-id="${f.id}" aria-label="Действия с папкой">⋯</button>
    <span class="folder-art">
      <span class="fa-back"></span>
      <span class="fa-tab"></span>
      <span class="fa-front"></span>
    </span>
    <span class="folder-name">${esc(f.name)}</span>
    <span class="folder-count">${cnt}</span>
  </div>`;
}
function remPast(r) {
  try { return new Date(`${r.date}T${r.time || '09:00'}:00`).getTime() <= Date.now(); } catch (e) { return false; }
}
function deckTile(kind, d, act = 'open-doc') {
  const path = folderPath(kind, d);
  const eyebrow = kind === 'card' ? 'карточка' : (path || (d.md ? 'md' : 'заметка'));
  const bits = [];
  if (d.md) bits.push('md');
  if (d.blocks && d.blocks.length) bits.push(`${d.blocks.length} ${plural(d.blocks.length, 'блок', 'блока', 'блоков')}`);
  if (d.items && d.items.length) bits.push(`☑ ${d.items.filter(i => i.done).length}/${d.items.length}`);
  if (d.attachments && d.attachments.length) bits.push(`📎 ${d.attachments.length}`);
  if (d.photos && d.photos.length) bits.push(`🖼 ${d.photos.length}`);
  const foot = bits.length ? bits.join(' · ') : 'открыть';
  const desc = String(d.subtitle || '').trim();
  const remList = (d.rem || []).slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const rem = remList[0];
  const remDate = rem && d.date && rem.date !== d.date ? `${fmtDateShort(rem.date)} · ` : '';
  return `<button class="deck" data-act="${esc(act)}" data-kind="${kind}" data-id="${d.id}">
    <span class="deck-back b3"></span>
    <span class="deck-back b2"></span>
    <span class="deck-face">
      <span class="deck-eyebrow">${esc(eyebrow)}</span>
      <span class="deck-title">${esc(d.title || 'Без названия')}</span>
      ${desc ? `<span class="deck-desc">${esc(desc)}</span>` : ''}
      ${rem ? `<span class="deck-rem${remPast(rem) ? ' past' : ''}">${remPast(rem) ? '✓' : '🔔'} ${esc(remDate)}${esc(rem.time)} · ${esc(rem.text || 'Уведомление')}</span>` : ''}
      <span class="deck-spacer"></span>
      <span class="deck-foot">${esc(foot)}</span>
    </span>
  </button>`;
}
function renderSection(kind) {
  const s = SECT[kind];
  const dir = fixDir(kind);
  const parentId = dir.f2 || dir.f1 || '';
  const folders = s.folders ? subFoldersOf(kind, parentId) : [];
  const docs = docsIn(kind, dir.f1, dir.f2);
  const cp = (kind === 'life' && !dir.f1 && !dir.f2) ? cpTile() : (kind === 'achieve' && !dir.f1 && !dir.f2) ? zsTile() : '';
  const total = folders.length + docs.length;
  const head = `<div class="page-head">
      <div class="page-title">${esc(s.title)}</div>
      ${s.md ? `<button class="btn sm import-btn" data-act="md-import" data-kind="${kind}">📄 .md</button>` : ''}
    </div>
    ${(dir.f1 || dir.f2) ? crumbsHtml(kind) : `<div class="tiny dim" style="margin:-2px 2px 10px">${esc(s.sub)}</div>`}`;
  const tools = `<div class="row wrap" style="gap:8px;margin-bottom:12px">
      <button class="btn sm" data-act="new-doc" data-kind="${kind}">＋ ${s.md ? 'Карточка' : 'Заметка'}</button>
      ${s.folders ? `<button class="btn sm" data-act="new-folder" data-kind="${kind}">＋ Папка</button>` : ''}
      ${(dir.f1) ? `<button class="btn sm ghost" data-act="rename-folder" data-kind="${kind}" data-id="${dir.f2 || dir.f1}">✎ Папка</button>` : ''}
      ${(dir.f1) ? `<button class="btn sm danger" data-act="del-folder" data-kind="${kind}" data-id="${dir.f2 || dir.f1}">🗑 Папка</button>` : ''}
    </div>`;
  if (!total && !cp) {
    return `${head}${tools}
      <div class="empty"><span class="big">${s.icon}</span><b>Пусто</b>Создай ${s.folders ? 'папку или ' : ''}заметку</div>
      <div class="tiny dim hint-bottom">Долгое нажатие — перетащить в корзину</div>`;
  }
  return `${head}${tools}
    ${cp}
    ${total ? `<div class="deck-grid ${total > 1 ? 'many' : 'one'}">
      ${folders.map(f => folderTile(kind, f)).join('')}
      ${docs.map(d => deckTile(kind, d)).join('')}
    </div>` : ''}
    ${total ? '<div class="tiny dim hint-bottom">Долгое нажатие — перетащить в корзину или на раздел внизу</div>' : ''}`;
}
function openCreateSheet(kind) {
  const s = SECT[kind];
  const btn = (act, extra, label, sub) => `<button class="btn block create-btn" data-act="${act}" data-kind="${kind}" ${extra}>
      <span class="cb-t">${label}</span><span class="cb-s">${sub}</span></button>`;
  openModal({
    title: 'Создать',
    body: `<div class="create-list">
      ${btn('new-doc', '', s.md ? '📝 Своя карточка' : '📝 Заметка', 'полный блокнот с фото')}
      ${s.folders ? btn('new-folder', '', '📁 Папка', 'внутри — карточки и подпапки') : ''}
      ${s.md ? btn('md-import', '', '📄 Импорт .md', 'md-файл можно редактировать') : ''}
    </div>`,
    footer: `<button class="btn ghost" data-mclose="x">Отмена</button>`,
  });
}
function newFolder(kind) {
  const dir = fixDir(kind);
  const parentId = dir.f2 || dir.f1 || '';
  if (parentId && folderById(kind, parentId) && folderById(kind, parentId).parentId) { toast('Глубже двух уровней нельзя', 'info'); return; }
  askInput({ title: 'Новая папка', placeholder: 'Название папки', okText: 'Создать' }, (name) => {
    const v = String(name || '').trim(); if (!v) return;
    foldersOf(kind).push({ id: uid(), name: v, parentId, createdAt: nowTs() });
    save(); render(); toast('Папка создана');
  });
}
function renameFolder(kind, id) {
  const f = folderById(kind, id); if (!f) return;
  askInput({ title: 'Переименовать папку', value: f.name, okText: 'Сохранить' }, (name) => {
    const v = String(name || '').trim(); if (!v) return;
    f.name = v; save(); render();
  });
}
function deleteFolder(kind, id, drag) {
  const f = folderById(kind, id); if (!f) return;
  const subs = subFoldersOf(kind, f.id);
  const docs = docsOf(kind).filter(d => d.folderId === f.id || d.subId === f.id);
  const inside = subs.length + docs.length;
  confirmDialog('Удалить папку?',
    inside ? `«${f.name}» и всё внутри (${inside} ${plural(inside, 'элемент', 'элемента', 'элементов')}) будет удалено.` : `Папка «${f.name}» будет удалена.`,
    'Удалить', () => {
      const ids = new Set([f.id, ...subs.map(s => s.id)]);
      for (const d of docs) { cancelDocRems(d); for (const p of (d.photos || [])) photoDel(p); for (const b of (d.blocks || [])) for (const p of (b.photos || [])) photoDel(p); purgeDocFiles(d); }
      DB[kind].docs = docsOf(kind).filter(d => !ids.has(d.folderId) && !ids.has(d.subId));
      DB[kind].folders = foldersOf(kind).filter(x => !ids.has(x.id));
      const dir = state.dir[kind];
      if (ids.has(dir.f1) || ids.has(dir.f2)) { dir.f1 = ''; dir.f2 = ''; }
      if (drag) vanishDragged(drag.el, drag.hold);
      save();
      if (drag) setTimeout(() => { render(); toast('Папка удалена'); }, 190);
      else { render(); toast('Папка удалена'); }
    }, true, () => { if (drag) unparkDragged(drag.el, drag.hold); });
}
/* карточка остаётся «в руке» под вопросом, а не улетает на место */
function parkDragged(el, hold) {
  if (!el) return;
  el.classList.remove('dragging', 'hot');
  el.style.zIndex = '45';
  el.style.pointerEvents = 'none';
  el.style.transition = 'transform .18s ease, opacity .18s ease';
  el.style.opacity = '.9';
}
function unparkDragged(el, hold) {
  if (!el) { if (hold) hold.remove(); return; }
  el.style.pointerEvents = '';
  el.style.transition = 'transform .24s ease, opacity .24s ease';
  el.style.transform = 'translate(0,0) scale(1)';
  el.style.opacity = '';
  setTimeout(() => {
    ['position', 'left', 'top', 'width', 'height', 'zIndex', 'margin', 'transform', 'transition', 'opacity'].forEach(p => { el.style[p] = ''; });
    if (hold) hold.remove();
  }, 250);
}
function vanishDragged(el, hold) {
  if (!el) { if (hold) hold.remove(); return; }
  el.style.pointerEvents = '';
  el.style.transition = 'transform .18s ease, opacity .18s ease';
  el.style.transform += ' scale(.35)';
  el.style.opacity = '0';
  setTimeout(() => { el.remove(); if (hold) hold.remove(); }, 190);
}
function deleteDocConfirm(kind, id, drag) {
  const doc = docsOf(kind).find(x => x.id === id); if (!doc) return;
  const n = (doc.blocks || []).length + (doc.items || []).length;
  confirmDialog('Удалить?', `«${doc.title}» будет удалено${n ? ' со всем содержимым' : ''}.`, 'Удалить', () => {
    cancelDocRems(doc).then(() => syncKeepAlive());
    for (const p of (doc.photos || [])) photoDel(p);
    for (const b of (doc.blocks || [])) for (const p of (b.photos || [])) photoDel(p);
    purgeDocFiles(doc);
    DB[kind].docs = docsOf(kind).filter(x => x.id !== id);
    (DB.days || []).forEach(dy => {
      if (Array.isArray(dy.notes)) dy.notes = dy.notes.filter(n => !(n.kind === kind && n.id === id));
    });
    if (Array.isArray(DB.pinned)) DB.pinned = DB.pinned.filter(p => !(p.kind === kind && p.id === id));
    if (state.docId === id) state.docId = null;
    if (kind === 'card' && state.view === 'card') state.view = 'events';
    if (drag) vanishDragged(drag.el, drag.hold);
    save();
    if (drag) setTimeout(() => { render(); toast('Удалено'); }, 190);
    else { render(); toast('Удалено'); }
  }, true, () => { if (drag) unparkDragged(drag.el, drag.hold); });
}
/* ---------- перемещение карточек и папок ---------- */
const MOVE_KINDS = ['notes', 'life', 'achieve', 'plans', 'card'];
function subtreeIds(kind, id) {
  const ids = new Set([id]);
  const walk = (pid) => {
    for (const f of subFoldersOf(kind, pid)) { if (!ids.has(f.id)) { ids.add(f.id); walk(f.id); } }
  };
  walk(id);
  return ids;
}
function uniqById(arr) {
  const s = new Set();
  return arr.filter(x => (s.has(x.id) ? false : (s.add(x.id), true)));
}
function moveDocTo(doc, toKind, folderId, subId) {
  if (!doc || !SECT[toKind]) return false;
  const from = doc.kind || state.view;
  if (from !== toKind) {
    /* вычищаем карточку (и любые её копии) из остальных разделов */
    for (const k of MOVE_KINDS) {
      if (k === toKind) continue;
      const arr = docsOf(k);
      for (let i = arr.length - 1; i >= 0; i--) if (arr[i] === doc || arr[i].id === doc.id) arr.splice(i, 1);
    }
    doc.kind = toKind;
    const t = docsOf(toKind);
    if (!t.includes(doc)) t.push(doc);
    DB[toKind].docs = uniqById(t);
    /* привязки к дням и закреплённые на Главной переезжают вместе с заметкой */
    (DB.days || []).forEach(dy => {
      (dy.notes || []).forEach(n => { if (n.id === doc.id && n.kind === from) n.kind = toKind; });
    });
    (DB.pinned || []).forEach(p => { if (p.id === doc.id && p.kind === from) p.kind = toKind; });
  }
  doc.folderId = SECT[toKind].folders ? String(folderId || '') : '';
  doc.subId = SECT[toKind].folders ? String(subId || '') : '';
  doc.updatedAt = nowTs();
  save();
  return true;
}
function moveFolderTo(fromKind, f, toKind, parentId) {
  if (!f || !SECT[toKind] || !SECT[toKind].folders) return false;
  if (fromKind === toKind) {
    if (parentId && subtreeIds(fromKind, f.id).has(parentId)) return false;
    f.parentId = String(parentId || '');
    save(); return true;
  }
  const ids = subtreeIds(fromKind, f.id);
  const movedFolders = foldersOf(fromKind).filter(x => ids.has(x.id));
  const movedDocs = docsOf(fromKind).filter(d => ids.has(d.folderId) || ids.has(d.subId));
  DB[fromKind].folders = foldersOf(fromKind).filter(x => !ids.has(x.id));
  DB[fromKind].docs = docsOf(fromKind).filter(d => !movedDocs.includes(d));
  f.parentId = String(parentId || '');
  for (const x of movedFolders) foldersOf(toKind).push(x);
  for (const d of movedDocs) { d.kind = toKind; d.updatedAt = nowTs(); docsOf(toKind).push(d); }
  const dir = state.dir[fromKind];
  if (dir && (ids.has(dir.f1) || ids.has(dir.f2))) { dir.f1 = ''; dir.f2 = ''; }
  save();
  return true;
}
function folderMenu(kind, id) {
  const f = folderById(kind, id); if (!f) return;
  const subs = subFoldersOf(kind, f.id).length;
  const docs = docsOf(kind).filter(d => d.folderId === f.id || d.subId === f.id).length;
  const inside = subs + docs;
  openModal({
    title: f.name,
    body: `<div class="list-plain">
      <button class="li" data-fm="open"><span class="nm">📂 Открыть</span></button>
      <button class="li" data-fm="rename"><span class="nm">✎ Переименовать</span></button>
      <button class="li" data-fm="move"><span class="nm">⇄ Переместить</span></button>
      <button class="li" data-fm="del"><span class="nm red">🗑 Удалить</span></button>
    </div>
    <div class="tiny dim" style="margin-top:10px">${inside ? `внутри: ${subs ? subs + ' ' + plural(subs, 'папка', 'папки', 'папок') : ''}${subs && docs ? ' · ' : ''}${docs ? docs + ' ' + plural(docs, 'файл', 'файла', 'файлов') : ''}` : 'папка пустая'}</div>`,
    footer: `<button class="btn ghost" data-mclose="x">Закрыть</button>`,
    after: (root) => {
      $$('[data-fm]', root).forEach(b => b.onclick = () => {
        const a = b.getAttribute('data-fm');
        closeModal(true);
        if (a === 'open') {
          state.dir[kind] = f.parentId ? { f1: f.parentId, f2: f.id } : { f1: f.id, f2: '' };
          state.docId = null; render(); window.scrollTo(0, 0);
        } else if (a === 'rename') renameFolder(kind, f.id);
        else if (a === 'move') openMoveSheet(kind, f.id, 'folder');
        else if (a === 'del') deleteFolder(kind, f.id);
      });
    },
  });
}
function openMoveSheet(kind, id, type) {
  const doc = type === 'doc' ? docsOf(kind).find(d => d.id === id) : null;
  const fold = type === 'folder' ? folderById(kind, id) : null;
  if (!doc && !fold) return;
  const kinds = type === 'folder' ? ['notes', 'achieve', 'plans'] : MOVE_KINDS;
  let sel = kind;
  const blocked = type === 'folder' ? subtreeIds(kind, fold.id) : null;
  const isCur = (k, f1, f2) => type === 'doc'
    ? k === (doc.kind || kind) && String(doc.folderId || '') === f1 && String(doc.subId || '') === f2
    : k === kind && String(fold.parentId || '') === f1 && !f2;
  openModal({
    title: 'Переместить',
    body: `<div class="tiny dim" style="margin-bottom:8px">Раздел</div>
      <div class="row wrap" style="gap:6px;margin-bottom:14px">
        ${kinds.map(k => `<button class="crumb ${k === sel ? 'on' : ''}" data-mv-sec="${k}">${SECT[k].icon} ${esc(SECT[k].title)}</button>`).join('')}
      </div>
      <div class="tiny dim" id="mvLabel" style="margin-bottom:8px">Папка</div>
      <div class="list-plain" id="mvList"></div>`,
    footer: `<button class="btn ghost" data-mclose="x">Отмена</button>`,
    after: (root) => {
      const draw = () => {
        const list = $('#mvList', root); if (!list) return;
        const lbl = $('#mvLabel', root);
        if (lbl) lbl.textContent = SECT[sel].folders ? 'Папка' : 'Куда';
        const opts = [];
        if (SECT[sel].folders) {
          opts.push({ f1: '', f2: '', label: '↑ Корень раздела' });
          for (const f of foldersOf(sel).filter(x => !x.parentId)) {
            opts.push({ f1: f.id, f2: '', label: '📁 ' + f.name });
            for (const s of subFoldersOf(sel, f.id)) opts.push({ f1: f.id, f2: s.id, label: '└ ' + s.name });
          }
        } else {
          // раздел без папок (План жизни) — единственный вариант: просто в раздел
          opts.push({ f1: '', f2: '', label: '↑ В раздел «' + SECT[sel].title + '»' });
        }
        let h = '';
        opts.forEach((o, i) => {
          if (blocked && (blocked.has(o.f1) || (o.f2 && blocked.has(o.f2)))) return;
          if (blocked && o.f2) return;
          const cur = isCur(sel, o.f1, o.f2);
          h += `<button class="li" data-mv="${i}" ${cur ? 'disabled' : ''}><span class="nm">${esc(o.label)}</span>${cur ? '<span class="tiny dim">сейчас</span>' : ''}</button>`;
        });
        list.innerHTML = h || `<div class="tiny dim" style="padding:12px">Нет доступных папок</div>`;
        $$('[data-mv]', list).forEach(b => b.onclick = () => {
          const o = opts[Number(b.getAttribute('data-mv'))];
          if (!o) return;
          let ok = true;
          if (type === 'doc') ok = moveDocTo(doc, sel, o.f1, o.f2);
          else ok = moveFolderTo(kind, fold, sel, o.f1);
          if (!ok) { toast('Так нельзя', 'info'); return; }
          closeModal(true);
          state.docId = null;
          toast('Перемещено');
          render(); window.scrollTo(0, 0);
        });
      };
      draw();
      $$('[data-mv-sec]', root).forEach(b => b.onclick = () => {
        sel = b.getAttribute('data-mv-sec');
        $$('[data-mv-sec]', root).forEach(x => x.classList.toggle('on', x === b));
        draw();
      });
    },
  });
}

/* ---------------------------------------------------------------- просмотр карточки */
function textHasTable(t) {
  const ls = String(t || '').split(/\r?\n/);
  for (let i = 0; i < ls.length - 1; i++) {
    if (ls[i].indexOf('|') >= 0 && isTableSep(ls[i + 1])) return true;
    if (/^\s*\|/.test(ls[i]) && /^\s*\|/.test(ls[i + 1]) && splitRow(ls[i]).length >= 2
      && splitRow(ls[i]).length === splitRow(ls[i + 1]).length) return true;
  }
  return false;
}
function blocksHtml(blocks) {
  return (blocks || []).map(b => {
    const col = (BLOCK_COLORS[b.color] || BLOCK_COLORS[0])[0];
    const txt = String(b.text || '').trim();
    let inner = '';
    if (b.type === 3) {
      inner = txt ? `<div class="nb-h" style="color:${col}">${esc(txt).replace(/\n/g, '<br>')}</div>` : '';
    } else if (b.type === 2) {
      const lines = txt.split('\n').map(s => s.trim()).filter(Boolean);
      inner = lines.length ? `<div class="nb-list">${lines.map(l => `<div class="nb-li"><i style="background:${col}"></i><span>${esc(l)}</span></div>`).join('')}</div>` : '';
    } else {
      if (!txt) inner = '';
      else if (textHasTable(txt)) inner = `<div class="nb-p md" style="color:${col}">${mdToHtml(txt)}</div>`;
      else inner = `<div class="nb-p" style="color:${col}">${esc(txt).replace(/\n/g, '<br>')}</div>`;
    }
    const photos = (b.photos && b.photos.length)
      ? `<div class="nb-photos">${b.photos.map(pid => `<button class="nb-ph" data-act="view-photo" data-photo-id="${pid}"></button>`).join('')}</div>` : '';
    return inner + photos;
  }).join('');
}
function collectToc(container) {
  if (!container) return [];
  const hs = Array.from(container.querySelectorAll('h1,h2,h3,h4,.nb-h'));
  let i = 0;
  return hs.filter(h => h.textContent.trim()).map(h => {
    if (!h.id) h.id = 'toc-' + (++i) + '-' + Math.random().toString(36).slice(2, 6);
    const lvl = h.classList.contains('nb-h') ? 3 : (Number(h.tagName[1]) || 3);
    return { id: h.id, text: h.textContent.trim(), level: lvl };
  });
}
function openToc(container) {
  const items = collectToc(container);
  if (!items.length) { toast('Содержания нет', 'info'); return; }
  const el = document.createElement('div');
  el.className = 'toc-back';
  el.innerHTML = `<div class="toc-sheet">
    <div class="toc-head"><b>Содержание</b><button class="btn icon ghost" data-toc-x aria-label="Закрыть">✕</button></div>
    <div class="toc-list">${items.map(it => `<button class="toc-i lv${it.level}" data-toc="${it.id}">${esc(it.text)}</button>`).join('')}</div>
  </div>`;
  el.onclick = (ev) => { if (ev.target.closest('[data-toc-x]') || ev.target === el) el.remove(); };
  el.querySelectorAll('[data-toc]').forEach(b => b.onclick = () => {
    const t = container.querySelector('#' + b.getAttribute('data-toc'));
    el.remove();
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.body.appendChild(el);
}
function renderDocView(kind, id) {
  const doc = docsOf(kind).find(x => x.id === id);
  if (!doc) { state.docId = null; return renderSection(kind); }
  const path = folderPath(kind, doc);
  const done = (doc.items || []).filter(i => i.done).length;
  const s = SECT[kind];
  const body = doc.md
    ? `<div class="md" data-md-doc="${doc.id}" data-md-kind="${kind}">${String(doc.mdText || '').trim() ? mdToHtml(doc.mdText) : '<div class="tiny dim">Файл пустой</div>'}</div>`
    : `${(doc.blocks && doc.blocks.length) ? `<div class="note-blocks">${blocksHtml(doc.blocks)}</div>` : '<div class="tiny dim">Содержимое пустое</div>'}`;
  return `<button class="doc-fab" id="docFab" data-act="doc-toc" aria-label="Содержание">ⓘ</button>
  <div class="row" style="margin-bottom:8px">
    <button class="btn sm ghost" data-act="doc-back" aria-label="Назад">‹</button>
    <div class="grow"></div>
    <button class="btn sm ghost" data-act="doc-toc" aria-label="Содержание">ⓘ</button>
    ${kind === 'card' ? '' : `<button class="btn sm ghost" data-act="doc-move" data-kind="${kind}" data-id="${doc.id}" aria-label="Переместить">⇄</button>
    <button class="btn sm ghost" data-act="doc-export" data-id="${doc.id}" aria-label="Экспорт .md">⇧</button>`}
    <button class="btn sm ghost" data-act="doc-edit" data-id="${doc.id}" aria-label="Изменить">✎</button>
    <button class="btn sm ghost" data-act="doc-del" data-id="${doc.id}" aria-label="Удалить" style="color:var(--danger-text)">🗑</button>
  </div>
  <div class="card">
    <div class="row wrap" style="margin-bottom:6px">
      <span class="badge">${esc(s.title)}</span>
      ${path ? `<span class="badge">${esc(path)}</span>` : ''}
      ${doc.md ? `<span class="badge">md</span>` : ''}
      <span class="badge">${esc(kind === 'card' ? fmtDateLong(doc.date) : fmtDateLong(isoOf(new Date(doc.createdAt))))}</span>
    </div>
    <div class="page-title" style="margin:2px 0 10px">${esc(doc.title)}</div>
    ${doc.subtitle ? `<div class="small dim" style="margin:-6px 0 10px">${esc(doc.subtitle)}</div>` : ''}
    ${body}
    ${(doc.items && doc.items.length) ? `<div class="divider"></div>
      <div class="progress" style="margin-bottom:8px"><i style="width:${Math.round(done / doc.items.length * 100)}%"></i></div>
      ${doc.items.map(it => `<button class="check-item ${it.done ? 'done' : ''}" data-act="toggle-doc-item" data-kind="${kind}" data-doc="${doc.id}" data-id="${it.id}">
        <span class="todo-check ${it.done ? 'on' : ''}">✓</span><span class="txt">${esc(it.text)}</span>
        <span class="item-edit" data-act="edit-doc-item" data-kind="${kind}" data-doc="${doc.id}" data-id="${it.id}" role="button" aria-label="Изменить пункт">✎</span>
      </button>`).join('')}` : ''}
    ${(doc.photos && doc.photos.length) ? `<div class="divider"></div>
      <div class="photo-grid">${doc.photos.map(pid => `<button class="photo-cell" data-act="view-photo" data-photo-id="${pid}"></button>`).join('')}</div>` : ''}
    ${(doc.attachments && doc.attachments.length) ? `<div class="divider"></div>
      <div class="small bold dim" style="margin-bottom:6px">ФАЙЛЫ</div>
      ${doc.attachments.map(a => `<button class="file-row-open" data-act="open-file" data-id="${doc.id}" data-file="${a.id}">
        <span class="file-ico">📎</span><span class="file-nm">${esc(a.name)}</span><span class="file-sz">${esc(fmtSize(a.size))}</span>
      </button>`).join('')}` : ''}
    ${(doc.rem && doc.rem.length) ? `<div class="divider"></div>
      <div class="small bold dim" style="margin-bottom:6px">🔔 УВЕДОМЛЕНИЯ</div>
      <div class="rem-list2">${doc.rem.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(r => {
      const past = new Date(`${r.date}T${r.time}:00`).getTime() < Date.now() - 60000;
      return `<div class="rem-item ${past ? 'past' : ''}">
        <span class="rem-t">${esc(r.time)}</span>
        <span class="rem-b"><span class="tiny dim" style="margin-right:6px">${esc(fmtDateShort(r.date))}</span>${esc(r.text || 'Уведомление')}</span>
      </div>`;
    }).join('')}</div>` : ''}
    ${(doc.links && doc.links.length) ? `<div class="divider"></div>
      <div class="small bold dim" style="margin-bottom:6px">🔗 ССЫЛКИ</div>
      <div class="pick-list">${doc.links.map(l => {
      const d = docsOf(l.kind).find(x => x.id === l.id);
      return `<button class="pick-row" data-act="open-link-doc" data-kind="${esc(l.kind)}" data-id="${esc(l.id)}">
        <span class="pick-ic">${esc(SECT[l.kind].icon)}</span>
        <span class="grow"><b>${esc(d ? d.title : 'Заметка удалена')}</b><span class="tiny dim">${esc(SECT[l.kind].title)}</span></span>
        <span class="pick-go">›</span></button>`;
    }).join('')}</div>` : ''}
    ${doc.link ? `<div style="margin-top:12px"><a href="${esc(doc.link)}" target="_blank" rel="noopener" class="small">${esc(doc.link)}</a></div>` : ''}
  </div>`;
}

/* ---------------------------------------------------------------- редактор карточки (блокнот) */
function folderSelects(kind, draft, root) {
  if (!SECT[kind].folders) return '';
  const f1s = foldersOf(kind).filter(f => !f.parentId);
  return `<div class="grid2">
    <label class="fld"><span>Папка</span><select id="deF1">
      <option value="">Корень</option>
      ${f1s.map(f => `<option value="${f.id}" ${f.id === draft.folderId ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}
    </select></label>
    <label class="fld"><span>Подпапка</span><select id="deF2"></select></label>
  </div>`;
}
function bindFolderSelects(kind, draft, root) {
  if (!SECT[kind].folders) return;
  const f1 = $('#deF1', root), f2 = $('#deF2', root);
  if (!f1 || !f2) return;
  const fill = () => {
    const subs = subFoldersOf(kind, f1.value);
    if (draft.subId && !subs.some(s => s.id === draft.subId)) draft.subId = '';
    f2.innerHTML = `<option value="">Без подпапки</option>` + subs.map(s => `<option value="${s.id}" ${s.id === draft.subId ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
  };
  fill();
  f1.onchange = () => { draft.folderId = f1.value; draft.subId = ''; fill(); };
  f2.onchange = () => { draft.subId = f2.value; };
}
function openDocEditor(kind, id = null, dayIso = null, ev = false) {
  const doc = id ? docsOf(kind).find(x => x.id === id) : null;
  const isCard = kind === 'card';
  if (isCard && !dayIso && doc) dayIso = doc.date || null;
  if (ev && !dayIso && doc && !isCard) dayIso = dayOfDoc(kind, doc.id);
  if (doc && doc.md && !ev) return openMdEditor(kind, id);
  const dir = fixDir(kind);
  const draft = doc ? {
    title: doc.title, subtitle: doc.subtitle, link: doc.link,
    folderId: doc.folderId, subId: doc.subId,
    blocks: (doc.blocks || []).map(b => ({ ...b, photos: (b.photos || []).slice() })),
    items: (doc.items || []).map(i => ({ ...i })),
    photos: (doc.photos || []).slice(),
    attachments: (doc.attachments || []).map(a => ({ ...a })),
    rem: (doc.rem || []).map(r => ({ ...r })),
    links: (doc.links || []).map(l => ({ ...l })),
  } : {
    title: '', subtitle: '', link: '',
    folderId: dayIso ? '' : (dir.f1 || ''), subId: dayIso ? '' : (dir.f2 || ''),
    blocks: [], items: [], photos: [], attachments: [], rem: [], links: [],
  };
  const newPhotos = [];
  const newFiles = [];
  const removedFiles = [];
  const body = () => `
    <label class="fld"><span>Заголовок</span><input id="deTitle" value="${esc(draft.title)}" placeholder="О чём заметка"></label>
    <label class="fld"><span>Описание</span><input id="deSub" value="${esc(draft.subtitle)}" placeholder="Коротко, покажется на карточке"></label>
    ${ev ? '' : folderSelects(kind, draft)}
    <div class="divider"></div>
    <div class="row" style="justify-content:space-between;margin-bottom:6px">
      <span class="small bold dim">БЛОКИ</span>
    </div>
    <div class="row wrap" style="gap:6px;margin-bottom:10px">
      <button class="btn sm ghost" data-add-blk="1">＋ Текст</button>
      <button class="btn sm ghost" data-add-blk="2">＋ Пункты</button>
      <button class="btn sm ghost" data-add-blk="3">＋ Глава</button>
    </div>
    <div id="deBlocks"></div>
    <div class="divider"></div>
    <div class="row" style="justify-content:space-between;margin-bottom:4px">
      <span class="small bold dim">ПУНКТЫ (ЧЕК-ЛИСТ)</span>
      <button class="btn sm ghost" id="deAddItem">＋ Пункт</button>
    </div>
    <div id="deItems"></div>
    <div class="divider"></div>
    <div class="row" style="justify-content:space-between;margin-bottom:6px">
      <span class="small bold dim">ФОТО · <span id="dePhotoCnt">${draft.photos.length}</span>/12</span>
      <button class="btn sm ghost" id="deAddPhoto" ${draft.photos.length >= 12 ? 'disabled' : ''}>＋ Фото</button>
    </div>
    <div class="photo-grid" id="dePhotos"></div>
    ${ev ? `
    <div class="divider"></div>
    <div class="row" style="justify-content:space-between;margin-bottom:6px">
      <span class="small bold dim">🔔 УВЕДОМЛЕНИЯ</span>
      <button class="btn sm ghost" id="deAddRem">＋ Уведомление</button>
    </div>
    <div id="deRems"></div>
    <div class="divider"></div>
    <div class="row" style="justify-content:space-between;margin-bottom:6px">
      <span class="small bold dim">🔗 ССЫЛКИ НА ЗАМЕТКИ</span>
      <button class="btn sm ghost" id="deAddLink">＋ Ссылка</button>
    </div>
    <div id="deLinks"></div>` : `
    <div class="divider"></div>
    <div class="row" style="justify-content:space-between;margin-bottom:6px">
      <span class="small bold dim">ФАЙЛЫ</span>
      <button class="btn sm ghost" id="deAddFile">＋ Файл</button>
    </div>
    <div id="deFiles"></div>`}`;
  const footer = `${doc ? `<button class="btn danger" id="deDel">Удалить</button>` : ''}
    <button class="btn ghost" data-mclose="x">Отмена</button>
    <button class="btn primary" id="deSave">Сохранить</button>`;
  openModal({
    title: isCard ? (doc ? 'Карточка' : 'Новая карточка') : (doc ? 'Заметка' : 'Новая заметка'), body: body(), footer, full: true,
    onClose: () => { for (const pid of newPhotos) photoDel(pid); for (const a of newFiles) deleteAttachment(a); },
    after: (root) => {
      bindFolderSelects(kind, draft, root);
      let _focusLast = false;
      const drawBlocks = () => {
        const box = $('#deBlocks', root); if (!box) return;
        box.innerHTML = draft.blocks.length ? draft.blocks.map(b => `
          <div class="blk">
            <div class="blk-top">
              <div class="blk-types">${[1, 2, 3].map(t => `<button class="blk-t ${b.type === t ? 'on' : ''}" data-blk-type="${t}" data-id="${b.id}">${t}</button>`).join('')}</div>
              <span class="blk-lbl">${BLOCK_TYPES[b.type]}</span>
              <button class="blk-x" data-blk-del="${b.id}" aria-label="Удалить">✕</button>
            </div>
            <textarea class="blk-in" data-blk-in="${b.id}" rows="2" placeholder="${b.type === 3 ? 'Название главы' : b.type === 2 ? 'Каждый пункт с новой строки' : 'Текст'}">${esc(b.text)}</textarea>
            <div class="blk-colors">${BLOCK_COLORS.map((c, i) => `<button class="blk-c ${b.color === i ? 'on' : ''}" data-blk-color="${i}" data-id="${b.id}" style="background:${c[0]}" aria-label="${c[1]}"></button>`).join('')}</div>
            <div class="blk-photos">
              ${b.photos.map(pid => `<div class="blk-ph"><img data-photo-id="${pid}" alt=""><button class="x" data-blk-pdel="${pid}" data-id="${b.id}">✕</button></div>`).join('')}
              ${b.photos.length < 4 ? `<button class="blk-padd" data-blk-padd="${b.id}">＋</button>` : ''}
            </div>
          </div>`).join('') : `<div class="tiny dim" style="padding:2px 0 6px">Пока пусто — добавь блок кнопкой выше</div>`;
        hydratePhotos(box);
        $$('[data-blk-in]', box).forEach(ta => {
          const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.max(40, ta.scrollHeight) + 'px'; };
          grow();
          ta.oninput = () => { const b = draft.blocks.find(x => x.id === ta.getAttribute('data-blk-in')); if (b) b.text = ta.value; grow(); };
        });
        $$('[data-blk-type]', box).forEach(el => el.onclick = () => {
          const b = draft.blocks.find(x => x.id === el.getAttribute('data-id')); if (!b) return;
          b.type = Number(el.getAttribute('data-blk-type')); drawBlocks();
        });
        $$('[data-blk-color]', box).forEach(el => el.onclick = () => {
          const b = draft.blocks.find(x => x.id === el.getAttribute('data-id')); if (!b) return;
          b.color = Number(el.getAttribute('data-blk-color')); drawBlocks();
        });
        $$('[data-blk-del]', box).forEach(el => el.onclick = () => {
          const bid = el.getAttribute('data-blk-del');
          const b = draft.blocks.find(x => x.id === bid);
          if (b) b.photos.forEach(pid => { const k = newPhotos.indexOf(pid); if (k >= 0) { newPhotos.splice(k, 1); photoDel(pid); } });
          draft.blocks = draft.blocks.filter(x => x.id !== bid); drawBlocks();
        });
        $$('[data-blk-padd]', box).forEach(el => el.onclick = () => addBlockPhoto(el.getAttribute('data-blk-padd')));
        $$('[data-blk-pdel]', box).forEach(el => el.onclick = async () => {
          const b = draft.blocks.find(x => x.id === el.getAttribute('data-id')); if (!b) return;
          const pid = el.getAttribute('data-blk-pdel');
          b.photos = b.photos.filter(x => x !== pid);
          const k = newPhotos.indexOf(pid); if (k >= 0) { newPhotos.splice(k, 1); await photoDel(pid); }
          drawBlocks();
        });
        if (_focusLast) {
          _focusLast = false;
          const tas = $$('[data-blk-in]', box); const last = tas[tas.length - 1]; if (last) last.focus();
        }
      };
      const addBlockPhoto = (bid) => {
        const b = draft.blocks.find(x => x.id === bid); if (!b) return;
        if (b.photos.length >= 4) { toast('Максимум 4 фото в блоке', 'info'); return; }
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.style.display = 'none';
        inp.onchange = async () => {
          const files = Array.from(inp.files || []).slice(0, 4 - b.photos.length);
          for (const f of files) {
            try { const url = await fileToDataUrl(f); const pid = await photoPut(url); newPhotos.push(pid); b.photos.push(pid); }
            catch (e) { toast('Не удалось обработать фото', 'error'); }
          }
          inp.remove(); drawBlocks();
        };
        document.body.appendChild(inp); inp.click();
      };
      $$('[data-add-blk]', root).forEach(el => el.onclick = () => {
        draft.blocks.push({ id: uid(), type: Number(el.getAttribute('data-add-blk')), color: 0, text: '', photos: [] });
        _focusLast = true; drawBlocks();
      });
      drawBlocks();

      const drawItems = () => {
        const box = $('#deItems', root);
        box.innerHTML = draft.items.length ? draft.items.map(it => `<div class="check-item ${it.done ? 'done' : ''}" data-item-toggle="${it.id}">
          <div class="todo-check ${it.done ? 'on' : ''}">✓</div>
          <div class="txt">${esc(it.text)}</div>
          <button class="btn sm ghost" data-item-edit="${it.id}" style="padding:2px 6px" aria-label="Изменить">✎</button>
          <button class="btn sm ghost" data-item-del="${it.id}" style="padding:2px 6px" aria-label="Удалить">✕</button>
        </div>`).join('') : `<div class="tiny dim" style="padding:4px 0">Пунктов пока нет</div>`;
        $$('[data-item-toggle]', box).forEach(el => el.onclick = (ev) => {
          if (ev.target.closest('[data-item-del]') || ev.target.closest('[data-item-edit]')) return;
          const it = draft.items.find(x => x.id === el.getAttribute('data-item-toggle')); if (it) { it.done = !it.done; drawItems(); }
        });
        $$('[data-item-edit]', box).forEach(el => el.onclick = (ev) => {
          ev.stopPropagation();
          const it = draft.items.find(x => x.id === el.getAttribute('data-item-edit')); if (!it) return;
          askInput({ title: 'Изменить пункт', value: it.text, okText: 'Сохранить' }, (v) => {
            const t = String(v || '').trim(); if (!t) return;
            it.text = t; drawItems();
          });
        });
        $$('[data-item-del]', box).forEach(el => el.onclick = (ev) => {
          ev.stopPropagation();
          draft.items = draft.items.filter(x => x.id !== el.getAttribute('data-item-del')); drawItems();
        });
      };
      drawItems();
      $('#deAddItem', root).onclick = () => askInput({ title: 'Новый пункт', placeholder: 'Текст пункта', okText: 'Добавить' }, (t) => {
        const v = String(t || '').trim(); if (!v) return;
        draft.items.push({ id: uid(), text: v, done: false }); drawItems();
      });

      const drawPhotos = () => {
        const box = $('#dePhotos', root);
        box.innerHTML = draft.photos.map(pid => `<div class="photo-cell"><img data-photo-id="${pid}" alt=""><button class="x" data-photo-del="${pid}">✕</button></div>`).join('')
          + (draft.photos.length < 12 ? `<button class="photo-add" id="dePhotoPlus"><span>＋</span><span class="tiny">фото</span></button>` : '');
        $('#dePhotoCnt', root).textContent = draft.photos.length;
        $('#deAddPhoto', root).disabled = draft.photos.length >= 12;
        hydratePhotos(box);
        $$('[data-photo-del]', box).forEach(el => el.onclick = async () => {
          const pid = el.getAttribute('data-photo-del');
          draft.photos = draft.photos.filter(x => x !== pid);
          const k = newPhotos.indexOf(pid); if (k >= 0) { newPhotos.splice(k, 1); await photoDel(pid); }
          drawPhotos();
        });
        const plus = $('#dePhotoPlus', box); if (plus) plus.onclick = addPhotos;
      };
      const addPhotos = () => {
        if (draft.photos.length >= 12) { toast('Максимум 12 фото', 'info'); return; }
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.style.display = 'none';
        inp.onchange = async () => {
          const files = Array.from(inp.files || []).slice(0, 12 - draft.photos.length);
          for (const f of files) {
            try { const url = await fileToDataUrl(f); const pid = await photoPut(url); newPhotos.push(pid); draft.photos.push(pid); }
            catch (e) { toast('Не удалось обработать фото', 'error'); }
          }
          inp.remove(); drawPhotos();
        };
        document.body.appendChild(inp); inp.click();
      };
      drawPhotos();
      $('#deAddPhoto', root).onclick = addPhotos;

      const drawFiles = () => {
        const box = $('#deFiles', root); if (!box) return;
        box.innerHTML = draft.attachments.length ? draft.attachments.map(a => `
          <div class="file-row">
            <button class="file-open" data-file-open="${a.id}">
              <span class="file-ico">📎</span><span class="file-nm">${esc(a.name)}</span><span class="file-sz">${esc(fmtSize(a.size))}</span>
            </button>
            <button class="btn sm ghost" data-file-del="${a.id}" style="padding:2px 8px" aria-label="Убрать">✕</button>
          </div>`).join('') : `<div class="tiny dim" style="padding:4px 0">Файлов нет</div>`;
        $$('[data-file-open]', box).forEach(el => el.onclick = () => {
          const a = draft.attachments.find(x => x.id === el.getAttribute('data-file-open'));
          if (a) openAttachment(a);
        });
        $$('[data-file-del]', box).forEach(el => el.onclick = () => {
          const fid = el.getAttribute('data-file-del');
          const att = draft.attachments.find(x => x.id === fid);
          draft.attachments = draft.attachments.filter(x => x.id !== fid);
          if (att) {
            const i = newFiles.indexOf(att);
            if (i >= 0) newFiles.splice(i, 1);
            else removedFiles.push(att);
          }
          drawFiles();
        });
      };
      if (!ev) {
        drawFiles();
        $('#deAddFile', root).onclick = () => {
          const inp = document.createElement('input');
          inp.type = 'file'; inp.multiple = true; inp.style.display = 'none';
          inp.onchange = async () => {
            for (const f of Array.from(inp.files || [])) {
              const att = await addAttachmentFile(f);
              if (att) { draft.attachments.push(att); newFiles.push(att); }
            }
            inp.remove(); drawFiles();
          };
          document.body.appendChild(inp); inp.click();
        };
      }

      /* уведомления и ссылки — только в событийной заметке */
      if (ev) {
        const drawRems = () => {
          const box = $('#deRems', root); if (!box) return;
          const list = draft.rem.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
          box.innerHTML = list.length ? `<div class="rem-list2">${list.map(r => `<div class="rem-item${remPast(r) ? ' past' : ''}" data-rem-open="${r.id}">
              <span class="rem-t">${esc(r.time)}</span>
              <span class="rem-b"><span class="tiny dim" style="margin-right:6px">${esc(fmtDateShort(r.date))}</span>${esc(r.text || 'Уведомление')}</span>
              ${remPast(r) ? '<span class="rem-past-tag">прошло</span>' : ''}
              <button class="rem-x" data-rem-rm="${r.id}" aria-label="Удалить">✕</button>
            </div>`).join('')}</div>` : `<div class="tiny dim" style="padding:2px 0 4px">Уведомлений нет</div>`;
          $$('[data-rem-open]', box).forEach(el => el.onclick = (e) => {
            if (e.target.closest('[data-rem-rm]')) return;
            const r = draft.rem.find(x => x.id === el.getAttribute('data-rem-open')); if (!r) return;
            docRemSheet(dayIso, r, (v) => { Object.assign(r, v, { notified: false }); drawRems(); });
          });
          $$('[data-rem-rm]', box).forEach(el => el.onclick = (e) => {
            e.stopPropagation();
            const id = el.getAttribute('data-rem-rm');
            draft.rem = draft.rem.filter(x => x.id !== id);
            drawRems();
          });
        };
        drawRems();
        $('#deAddRem', root).onclick = () => docRemSheet(dayIso, null, (v) => {
          draft.rem.push({ id: uid(), date: v.date, time: v.time, text: v.text, notifId: null, notified: false });
          drawRems();
        });

        const drawLinks = () => {
          const box = $('#deLinks', root); if (!box) return;
          box.innerHTML = draft.links.length ? `<div class="pick-list">${draft.links.map(l => {
            const d = docsOf(l.kind).find(x => x.id === l.id);
            return `<div class="pick-row"><span class="pick-ic">${esc(SECT[l.kind].icon)}</span>
              <span class="grow"><b>${esc(d ? d.title : 'Заметка удалена')}</b><span class="tiny dim">${esc(SECT[l.kind].title)}</span></span>
              <button class="btn sm ghost" data-link-rm="${esc(l.kind)}:${esc(l.id)}" style="padding:2px 8px" aria-label="Убрать">✕</button></div>`;
          }).join('')}</div>` : `<div class="tiny dim" style="padding:2px 0 4px">Ссылок нет</div>`;
          $$('[data-link-rm]', box).forEach(el => el.onclick = () => {
            const [k, id] = el.getAttribute('data-link-rm').split(':');
            draft.links = draft.links.filter(l => !(l.kind === k && l.id === id));
            drawLinks();
          });
        };
        drawLinks();
        $('#deAddLink', root).onclick = () => docLinkSheet(kind, doc ? doc.id : '', (k, id) => {
          if (draft.links.some(l => l.kind === k && l.id === id)) { toast('Уже прикреплено', 'info'); return; }
          draft.links.push({ kind: k, id });
          drawLinks();
        });
      }

      $('#deSave', root).onclick = () => {
        const f1El = $('#deF1', root), f2El = $('#deF2', root);
        const data = {
          title: $('#deTitle', root).value.trim() || 'Без названия',
          subtitle: $('#deSub', root).value.trim(), link: '',
          md: doc ? !!doc.md : false, mdText: doc ? String(doc.mdText || '') : '',
          folderId: f1El ? (f1El.value || '') : (doc ? doc.folderId || '' : ''),
          subId: f2El ? (f2El.value || '') : (doc ? doc.subId || '' : ''),
          blocks: draft.blocks.filter(b => String(b.text || '').trim() || (b.photos && b.photos.length)),
          items: draft.items, photos: draft.photos, attachments: draft.attachments,
          rem: draft.rem || [], links: draft.links || [],
          date: isCard ? (dayIso || (doc && doc.date) || todayIso()) : String((doc && doc.date) || ''),
        };
        let created = null;
        if (doc) { Object.assign(doc, data); doc.updatedAt = nowTs(); }
        else { created = { id: uid(), kind, ...data, createdAt: nowTs(), updatedAt: nowTs() }; docsOf(kind).push(created); }
        newPhotos.length = 0;
        for (const a of removedFiles) deleteAttachment(a);
        removedFiles.length = 0;
        newFiles.length = 0;
        if (created && dayIso && !isCard) { attachNoteToDay(dayIso, kind, created.id); state.selDate = dayIso; }
        if (isCard) state.selDate = dayIso || state.selDate;
        save();
        const saved = doc || created;
        if (saved) { cancelDocRems(saved).then(() => scheduleDocRems(saved)).then(() => syncKeepAlive()); }
        closeModal(true);
        toast('Сохранено');
        render();
      };
      const del = $('#deDel', root);
      if (del) del.onclick = () => confirmDialog('Удалить заметку?', `«${doc.title}» и её фото будут удалены.`, 'Удалить', () => {
        cancelDocRems(doc);
        for (const p of (doc.photos || [])) photoDel(p);
        for (const b of (doc.blocks || [])) for (const p of (b.photos || [])) photoDel(p);
        purgeDocFiles(doc);
        DB[kind].docs = docsOf(kind).filter(x => x.id !== doc.id);
        (DB.days || []).forEach(dy => {
          if (Array.isArray(dy.notes)) dy.notes = dy.notes.filter(n => !(n.kind === kind && n.id === doc.id));
        });
        if (Array.isArray(DB.pinned)) DB.pinned = DB.pinned.filter(p => !(p.kind === kind && p.id === doc.id));
        save(); closeModal(true); toast('Удалено'); render();
      });
    },
  });
}

/* ---------------------------------------------------------------- редактор md-карточки */
function openMdEditor(kind, id = null) {
  const doc = id ? docsOf(kind).find(x => x.id === id) : null;
  const dir = fixDir(kind);
  const draft = doc ? {
    title: doc.title, subtitle: doc.subtitle || '', folderId: doc.folderId, subId: doc.subId, mdText: doc.mdText || '',
  } : { title: '', subtitle: '', folderId: dir.f1 || '', subId: dir.f2 || '', mdText: '' };
  const body = () => `
    <label class="fld"><span>Заголовок</span><input id="mdTitle" value="${esc(draft.title)}" placeholder="Название"></label>
    <label class="fld"><span>Описание</span><input id="mdSub" value="${esc(draft.subtitle)}" placeholder="Коротко, покажется на карточке"></label>
    ${folderSelects(kind, draft)}
    <div class="fld"><span>Текст (md)</span>
      <textarea id="mdText" class="md-input" style="min-height:260px" placeholder="# Заголовок&#10;&#10;Текст в markdown">${esc(draft.mdText)}</textarea>
    </div>
    <div class="row" style="gap:8px;margin-bottom:6px">
      <button class="btn sm ghost" id="mdPreviewBtn">👁 Просмотр</button>
      <button class="btn sm ghost" id="mdImportBtn">⇩ Вставить .md</button>
    </div>
    <div id="mdPreview" class="md" style="display:none"></div>`;
  const footer = `${doc ? `<button class="btn danger" id="mdDel">Удалить</button>` : ''}
    <button class="btn ghost" data-mclose="x">Отмена</button>
    <button class="btn primary" id="mdSave">Сохранить</button>`;
  openModal({
    title: doc ? 'md-файл' : 'Новый md-файл', body: body(), footer, full: true,
    after: (root) => {
      bindFolderSelects(kind, draft, root);
      const ta = $('#mdText', root), pv = $('#mdPreview', root);
      let shown = false;
      $('#mdPreviewBtn', root).onclick = () => {
        shown = !shown;
        pv.style.display = shown ? 'block' : 'none';
        if (shown) pv.innerHTML = mdToHtml(ta.value);
      };
      $('#mdImportBtn', root).onclick = () => pickFile('.md,.markdown,.txt,text/markdown,text/plain', (text) => {
        ta.value = (ta.value ? ta.value + '\n\n' : '') + String(text || '');
        if (!$('#mdTitle', root).value) {
          const m = String(text || '').match(/^#\s+(.+)$/m);
          if (m) $('#mdTitle', root).value = m[1].trim();
        }
        if (shown) pv.innerHTML = mdToHtml(ta.value);
        toast('md добавлен');
      });
      $('#mdSave', root).onclick = () => {
        const data = {
          title: $('#mdTitle', root).value.trim() || 'md-файл',
          subtitle: ($('#mdSub', root) ? $('#mdSub', root).value.trim() : ''),
          folderId: SECT[kind].folders ? ($('#deF1', root).value || '') : '',
          subId: SECT[kind].folders ? ($('#deF2', root).value || '') : '',
          md: true, mdText: ta.value, blocks: [], items: [], photos: [],
        };
        if (doc) { Object.assign(doc, data); doc.updatedAt = nowTs(); }
        else docsOf(kind).push({ id: uid(), kind, ...data, createdAt: nowTs(), updatedAt: nowTs() });
        save(); closeModal(true); toast('Сохранено'); render();
      };
      const del = $('#mdDel', root);
      if (del) del.onclick = () => confirmDialog('Удалить файл?', `«${doc.title}» будет удалён.`, 'Удалить', () => {
        cancelDocRems(doc);
        DB[kind].docs = docsOf(kind).filter(x => x.id !== doc.id);
        save(); closeModal(true); toast('Удалено'); render();
      });
    },
  });
}
function mdImportFlow(kind) {
  if (!SECT[kind].md) { toast('Тут md не поддерживается', 'info'); return; }
  pickFile('.md,.markdown,.txt,text/markdown,text/plain', (text, fname) => {
    const src = String(text || '');
    if (!src.trim()) { toast('Файл пустой', 'info'); return; }
    const dir = fixDir(kind);
    const m = src.match(/^#\s+(.+)$/m);
    const title = (m ? m[1].trim() : String(fname || '').replace(/\.(md|markdown|txt)$/i, '')) || 'md-файл';
    docsOf(kind).push({
      id: uid(), kind, folderId: dir.f1 || '', subId: dir.f2 || '',
      title, subtitle: '', link: '', status: '', date: '',
      md: true, mdText: src, blocks: [], items: [], photos: [],
      createdAt: nowTs(), updatedAt: nowTs(),
    });
    save(); render(); toast('Импортировано: ' + title);
  });
}
function mdExportDoc(kind, id) {
  const doc = docsOf(kind).find(x => x.id === id); if (!doc) return;
  const text = docToMd(doc);
  const name = (doc.title || 'zim-note').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 60) + '.md';
  openModal({
    title: 'Экспорт .md',
    body: `<div class="tiny dim" style="margin-bottom:8px">Файл можно сохранить или скопировать.</div>
      <textarea id="expText" style="min-height:220px;font-family:ui-monospace,Consolas,monospace;font-size:11.5px">${esc(text)}</textarea>`,
    footer: `<button class="btn ghost" data-mclose="x">Закрыть</button><button class="btn" id="expCopy">Скопировать</button><button class="btn primary" id="expDl">Скачать</button>`,
    after: (root) => {
      $('#expCopy', root).onclick = async () => {
        try { await navigator.clipboard.writeText(text); toast('Скопировано'); }
        catch (e) { const ta = $('#expText', root); ta.select(); try { document.execCommand('copy'); toast('Скопировано'); } catch (e2) { toast('Выдели текст вручную', 'info'); } }
      };
      $('#expDl', root).onclick = () => { const ok = downloadFile(name, text, 'text/markdown'); toast(ok ? 'Файл сохранён' : 'Скачивание недоступно — скопируй текст', ok ? 'ok' : 'info'); };
    },
  });
}

/* ---------------------------------------------------------------- настройки / экспорт */
function purgeDocFiles(doc) {
  for (const a of (doc.attachments || [])) deleteAttachment(a);
}
function collectFileIds() {
  const ids = new Set();
  for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
    for (const d of docsOf(k)) (d.attachments || []).forEach(a => ids.add(a.id));
  }
  return [...ids];
}
function collectPhotoIds() {
  const ids = new Set();
  for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
    for (const d of docsOf(k)) {
      (d.photos || []).forEach(p => ids.add(p));
      for (const b of (d.blocks || [])) (b.photos || []).forEach(p => ids.add(p));
    }
  }
  return [...ids];
}
async function buildExportText(withPhotos) {
  const data = JSON.parse(JSON.stringify(DB));
  if (withPhotos) {
    const photos = {};
    for (const id of collectPhotoIds()) {
      const u = await photoGet(id);
      if (u) photos[id] = u;
    }
    data._photos = photos;
    const files = {};
    for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
      for (const d of docsOf(k)) {
        for (const a of (d.attachments || [])) {
          try {
            if (ZimNative.available && a.path) {
              const r = await ZimNative.call('readFile', { path: a.path });
              files[a.id] = { name: a.name, mime: a.mime || '', size: a.size || 0, base64: r.base64 };
            } else {
              const rec = await fileStoreGet(a.id);
              if (rec) files[a.id] = { name: rec.name, mime: rec.type || '', size: rec.size || 0, dataUrl: rec.dataUrl };
            }
          } catch (e) { }
        }
      }
    }
    data._files = files;
  }
  return JSON.stringify(data, null, 2);
}
async function importJsonText(text) {
  const raw = JSON.parse(text);
  const photos = raw._photos || null;
  const files = raw._files || null;
  delete raw._photos;
  delete raw._files;
  let data;
  if (raw.version === 2 && raw.notes && Array.isArray(raw.notes.docs)) data = normalizeData(raw);
  else if (raw.notes && Array.isArray(raw.notes.docs)) data = normalizeData(raw);
  else data = migrateV1(raw);
  DB = data;
  save();
  if (photos) {
    for (const [id, url] of Object.entries(photos)) { try { await photoPut(url, id); } catch (e) { } }
  }
  if (files) {
    for (const [id, rec] of Object.entries(files)) {
      try {
        if (ZimNative.available) {
          const r = await ZimNative.call('saveFile', {
            name: rec.name || 'file',
            base64: rec.base64 || rec.dataUrl || '',
            mime: rec.mime || '',
          });
          for (const k of ['notes', 'life', 'achieve', 'plans', 'card']) {
            for (const d of docsOf(k)) {
              for (const a of (d.attachments || [])) {
                if (a.id === id) { a.path = r.path; a.name = r.name || a.name; a.size = r.size || a.size; }
              }
            }
          }
        } else {
          await fileStorePut(rec, id);
        }
      } catch (e) { }
    }
    save();
  }
  applyTheme();
  return true;
}
function openGuide() {
  const sec = (ic, title, rows) => `<div class="card flat g-card">
      <div class="g-h">${ic} ${title}</div>
      ${rows.map(r => `<div class="g-row">${r}</div>`).join('')}
    </div>`;
  const body = `
    ${sec('🚀', 'Общее', [
      'Внизу — вкладки: <b>Главная</b>, <b>События</b>, <b>Блокнот</b>, <b>План жизни</b>, <b>Достижения</b>, <b>Планы</b>.',
      'Новая запись — зелёная кнопка <b>＋</b> справа внизу.',
      'Долгое нажатие на карточку или папку — перетащить в корзину.',
      'Зажми и перетащи карточку на папку — она переедет туда. Папку — на другую папку.',
      'Кнопка <b>⇄</b> в карточке — перенос в другой раздел или папку.',
      'На папке сверху справа <b>⋯</b> — открыть, переименовать, переместить, удалить.',
      'Всё хранится только на телефоне. Бэкап — ⚙ → «Экспорт всего» (один файл: данные + фото + файлы), вернуть — «Импорт».',
      'Автобэкап: приложение само пишет данные в папку ZimPlans/backup — даже после удаления приложения всё вернётся при установке. Там же хранится одна предыдущая версия (data.json.bak).',
      '«Очистить всё» стирает данные в приложении, но папку ZimPlans/backup не трогает — оттуда можно восстановить.',
    ])}
    ${sec('📅', 'События', [
      'Тапни день в календаре — ниже появятся карточки этого дня.',
      '<b>＋ Карточка</b> (или плюс внизу) — своя карточка дня: заголовок, описание, блоки, чек-лист, фото. В Блокнот она не попадает.',
      '<b>🔗 Прикрепить</b> — перетащи заметку из другого раздела на «События» внизу — привяжется к выбранному дню.',
      '✕ на своей карточке — удалить её; ✕ на прикреплённой — открепить от дня (сама заметка остаётся в разделе).',
      'На карточке видна самая ранняя уведомалка — 🔔 время и текст.',
      'На главной в «Ближайшее» — все заметки на 7 дней вперёд тонкими плашками, тап открывает заметку.',
      'Можно перетащить карточку на «События» внизу — прикрепится к выбранному дню.',
      '🔔 <b>Уведомление</b> — прямо в карточке: текст, день и время (свои колёсики, без системных окон). Время в прошлом поставить нельзя.',
      '🔗 <b>Ссылка на заметку</b> — прицепить другую заметку; тап по ссылке — открыть её.',
      'Проверка уведомлений: ⚙ → 🔔 Проверить.',
    ])}
    ${sec('📝', 'Блокнот', [
      '<b>＋ Заметка</b> — новая карточка. <b>＋ Папка</b> — папка, внутри неё можно создать ещё одну (только 2 уровня).',
      'Внутри заметки: <b>＋ Текст</b>, <b>＋ Пункты</b>, <b>＋ Глава</b> — это блоки.',
      'Кнопки <b>1 2 3</b> в блоке — тип: текст / пункты / глава.',
      'Цветные кружки под блоком — цвет всего блока. Нужны разные цвета — делай разные блоки.',
      '<b>＋ Фото</b> внизу (до 12) или <b>＋</b> внутри блока (до 4).',
      '<b>＋ Файл</b> — любые вложения (pdf, docx, zip…) до 40 МБ. Файлы лежат в памяти телефона в папке ZimPlans, тап — открыть через CX проводник.',
      '<b>Описание</b> — короткая строка, видна прямо на карточке.',
      '<b>＋ Пункт</b> — чек-лист. В просмотре тап — отметить, <b>✎</b> — исправить текст.',
      'Тап по карточке — чтение. Сверху: ⓘ содержание, ⇧ экспорт в .md, ✎ изменить, 🗑 удалить.',
    ])}
    ${sec('📄', 'MD-файлы', [
      '<b>Создать:</b> Планы или Достижения → <b>📄 .md</b> сверху справа (или <b>📄 Импорт .md</b> — вставить готовый текст). В Блокноте — <b>＋ Заметка</b> → внутри выбрать <b>📄</b>.',
      '<b>Редактировать:</b> открыть карточку → <b>✎</b> сверху. Пишешь текст — превью обновляется на ходу (кнопка переключает текст/превью).',
      'Разметка: <b># Заголовок</b>, <b>## Подзаголовок</b>, <b>**жирный**</b>, <b>*курсив*</b>, <b>`код`</b>, <b>~~зачёркнутый~~</b>.',
      'Списки: <b>- пункт</b> или <b>1. пункт</b>. Чек-лист: <b>- [ ] пункт</b>, готово — <b>- [x] пункт</b>.',
      'В просмотре <b>тапни любой пункт списка</b> — станет ☑ (готово, зачеркнётся), ещё тап — обратно ☐.',
      'Таблицы: <b>| a | b |</b> и строка <b>|---|---|</b>. Цитата — <b>&gt; текст</b>. Код — три обратные кавычки.',
      'Работает HTML: <b>&lt;p align="center"&gt;…&lt;/p&gt;</b>, <b>&lt;center&gt;</b>, <b>&lt;i&gt;</b>, <b>&lt;b&gt;</b>, <b>&lt;u&gt;</b>, <b>&lt;s&gt;</b>, <b>&lt;br&gt;</b>, <b>&lt;small&gt;</b>.',
      'Кнопка <b>⇧</b> — экспорт карточки в .md файл.',
    ])}
    ${sec('🌿', 'План жизни', [
      'Карточки без папок — всё в одном списке.',
      'Внутри — такой же полный блокнот: блоки, цвета, фото, чек-лист.',
    ])}
    ${sec('🏆', 'Достижения и 🎯 Планы', [
      'Папки (2 уровня) и карточки — как в блокноте.',
      '<b>📝 Своя карточка</b> — блокнот с блоками и фото.',
      '<b>📄 Импорт .md</b> — вставить готовый md-файл. Он редактируется как текст, в блоки не разбирается.',
      'В md работают заголовки, списки, цитаты, код и <b>таблицы</b> (| a | b | с строкой |---|). Подробнее — раздел «MD-файлы».',
    ])}
    ${sec('⚙', 'Настройки', [
      '🔒 Пароль — любые символы, минимум 4. После входа 30 минут не спрашивается, потом снова спрашивает.',
      '☝ Вход по отпечатку — включается там же; на экране замка можно войти отпечатком.',
      'Уведомления вкл/выкл, проверка и перепланирование.',
      '📋 Запланировано — список будильников, которые уже стоят в системе. Сработают даже при закрытом приложении.',
      'Удалил заметку — её напоминания снимаются сами, лишнего не придёт.',
      'Экспорт всего — один JSON со всем: данные, фото и файлы. Импорт — тем же файлом обратно.',
      'Импорт JSON — вернуть бэкап (фото восстановятся).',
    ])}
    <div class="tiny dim" style="text-align:center;margin:12px 0 2px">Гайд всегда под рукой — кнопка <b>?</b> в шапке</div>`;
  openModal({ title: 'Гайд', body, footer: `<button class="btn primary" data-mclose="x">Понятно</button>` });
}
/* ---------- пароль на приложение ---------- */
function hashPass(s) {
  let h = 5381;
  const str = 'zp:' + String(s);
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return 'p' + h.toString(36);
}
function passSet() { return !!DB.settings.pass; }
const LAST_KEY = 'zp_last_seen';   /* время последнего действия в приложении */
const LOCK_KEY = 'zp_force_lock';  /* ручная блокировка — держится до ввода пароля */
const SESSION_MS = 30 * 60 * 1000; /* 30 минут без действий — и снова пароль */
let seenCache = 0, lockCache = false, lastActWrite = 0;
/* сессия жива, пока с последнего действия прошло меньше 30 минут */
function sessionValid() {
  if (lockCache) return false;
  if (!seenCache) return true;
  return Date.now() - seenCache <= SESSION_MS;
}
/* пишем в два места: localStorage (быстро) и нативно в SharedPreferences (надёжно) */
function persistSession() {
  try {
    localStorage.setItem(LAST_KEY, String(seenCache));
    localStorage.setItem(LOCK_KEY, lockCache ? '1' : '0');
  } catch (e) { }
  if (ZimNative.available) {
    try { ZimNative.call('sessionSet', { lock: lockCache ? '1' : '', seen: seenCache }).catch(() => { }); } catch (e) { }
  }
}
async function hydrateSession() {
  if (ZimNative.available) {
    try {
      const r = await ZimNative.call('sessionGet');
      if (r) { lockCache = r.lock === '1'; seenCache = Number(r.seen || 0); return; }
    } catch (e) { }
  }
  try {
    lockCache = localStorage.getItem(LOCK_KEY) === '1';
    seenCache = Number(localStorage.getItem(LAST_KEY) || 0);
  } catch (e) { }
}
function markSeen(force) {
  const now = Date.now();
  if (!force && now - lastActWrite < 4000) return;
  lastActWrite = now;
  seenCache = now;
  persistSession();
}
function grantSession() { lockCache = false; markSeen(true); }
function dropSession() { lockCache = false; seenCache = 0; persistSession(); }
/* «Заблокировать сейчас» — замок держится, пока не введёшь пароль */
function forceLock() { lockCache = true; persistSession(); showLock(); }
let lockEl = null;
function showLock() {
  if (lockEl) return;
  const el = document.createElement('div');
  el.id = 'lockRoot';
  el.className = 'lock-root';
  el.innerHTML = `<div class="lock-box">
    <div class="lock-ico">🔒</div>
    <div class="lock-ttl">Zim Plans</div>
    <div class="lock-sub">Введи пароль</div>
    <div class="lock-field">
      <input id="lockPass" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Пароль">
      <button id="lockGo" class="lock-go">Войти</button>
    </div>
    <div class="lock-err" id="lockErr"></div>
    <button id="lockBio" class="lock-bio" style="display:none">☝ Войти по отпечатку</button>
  </div>`;
  document.body.appendChild(el);
  lockEl = el;
  const inp = $('#lockPass', el), err = $('#lockErr', el), bio = $('#lockBio', el);
  const done = () => {
    grantSession();
    el.classList.add('ok');
    setTimeout(() => { el.remove(); lockEl = null; }, 180);
  };
  const tryUnlock = () => {
    const v = inp.value;
    if (!v) return;
    if (hashPass(v) === DB.settings.pass) { done(); }
    else {
      err.textContent = 'Неверный пароль';
      inp.value = '';
      try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) { }
    }
  };
  $('#lockGo', el).onclick = tryUnlock;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); tryUnlock(); } });
  inp.addEventListener('input', () => { err.textContent = ''; });
  if (ZimNative.available && DB.settings.bio) {
    ZimNative.call('biometricAvailable').then(r => {
      if (!r || !r.available) return;
      bio.style.display = '';
      /* 'ok' | 'cancel' | 'fail' — ошибку показываем только когда палец прикладывал сам */
      const runBio = async (auto) => {
        try {
          const res = await ZimNative.call('biometricAuth', { title: 'Zim Plans', subtitle: 'Приложи палец' });
          if (res && res.ok) { done(); return 'ok'; }
          if (!auto && !(res && res.cancel)) err.textContent = 'Отпечаток не сработал';
          return 'cancel';
        } catch (e) {
          if (!auto) err.textContent = 'Отпечаток не сработал';
          return 'fail';
        }
      };
      bio.onclick = () => { err.textContent = ''; runBio(false); };
    }).catch(() => { });
  }
}
function setPin() {
  askInput({ title: 'Новый пароль', hint: 'Любые символы, минимум 4', placeholder: 'Пароль', okText: 'Далее', mask: true }, (v) => {
    const p = String(v || '');
    if (p.length < 4) { toast('Минимум 4 символа', 'error'); return; }
    askInput({ title: 'Повтори пароль', placeholder: 'Пароль', okText: 'Сохранить', mask: true }, (v2) => {
      if (String(v2 || '') !== p) { toast('Пароли не совпали', 'error'); return; }
      DB.settings.pass = hashPass(p);
      DB.settings.passLen = p.length;
      save(); markSeen(true); toast('Пароль установлен');
    });
  });
}
function openPassSheet() {
  const on = passSet();
  const bioOn = !!DB.settings.bio;
  openModal({
    title: '🔒 Пароль',
    body: `<div class="small dim" style="line-height:1.5;margin-bottom:10px">${on ? 'Пароль включён. Спросит, если ты не трогал приложение больше 30 минут — неважно, свёрнуто оно или просто лежит открытым.' : 'Пароль выключен. Поставь пароль — приложение будет спрашивать его после 30 минут без действий.'}</div>
      <div class="list-plain">
        <button class="li" data-pass="set"><span class="nm">${on ? '🔄 Сменить пароль' : '🔒 Установить пароль'}</span></button>
        ${on ? `<button class="li" data-pass="bio"><span class="nm">☝ Вход по отпечатку</span><span class="tiny dim">${bioOn ? 'вкл' : 'выкл'}</span></button>` : ''}
        ${on ? '<button class="li" data-pass="lock"><span class="nm">⏱ Заблокировать сейчас</span></button>' : ''}
        ${on ? '<button class="li" data-pass="off"><span class="nm red">🔓 Убрать пароль</span></button>' : ''}
      </div>`,
    footer: `<button class="btn ghost" data-mclose="x">Закрыть</button>`,
    after: (root) => {
      $$('[data-pass]', root).forEach(b => b.onclick = async () => {
        const a = b.getAttribute('data-pass');
        if (a === 'set') { closeModal(true); setTimeout(setPin, 60); }
        else if (a === 'bio') {
          if (DB.settings.bio) { DB.settings.bio = false; save(); toast('Вход по отпечатку выключен'); openPassSheet(); return; }
          if (!ZimNative.available) { toast('Отпечаток доступен только в приложении', 'info'); return; }
          try {
            const r = await ZimNative.call('biometricAvailable');
            if (!r || !r.available) { toast('На телефоне не настроен отпечаток', 'error'); return; }
            const res = await ZimNative.call('biometricAuth', { title: 'Включить вход по отпечатку', subtitle: 'Приложи палец' });
            if (res && res.ok) { DB.settings.bio = true; save(); toast('Вход по отпечатку включён'); openPassSheet(); }
          } catch (e) { toast('Отпечаток не сработал', 'error'); }
        }
        else if (a === 'off') { closeModal(true); setTimeout(() => { DB.settings.pass = ''; DB.settings.passLen = 0; DB.settings.bio = false; save(); dropSession(); toast('Пароль убран'); }, 60); }
        else if (a === 'lock') { closeModal(true); setTimeout(forceLock, 60); }
      });
    },
  });
}
function openSettings() {
  const s = DB.settings;
  const body = `
    <div class="card flat" style="padding:4px 12px">
      <div class="switch-row"><div class="grow"><div class="bold small">Уведомления</div><div class="tiny dim">Заметки дня и напоминания</div></div><input type="checkbox" id="setRem" ${s.reminders ? 'checked' : ''}></div>
    </div>
    <div class="card flat" style="padding:4px 12px;margin-top:10px">
      <div class="switch-row"><div class="grow"><div class="bold small">🛡 Держать напоминания живыми</div><div class="tiny dim">Тихая плашка в шторке — прошивка не съест будильники</div></div><input type="checkbox" id="setAlive" ${s.keepAlive !== false ? 'checked' : ''}></div>
    </div>
    <div class="row" style="gap:8px;margin-top:10px">
      <button class="btn sm" id="setTest">🔔 Проверить</button>
      <button class="btn sm" id="setResched">↻ Перепланировать</button>
      <button class="btn sm ghost" id="setPending">📋 Запланировано</button>
    </div>
    <div class="small bold dim" style="margin:16px 0 6px">БЕЗОПАСНОСТЬ</div>
    <div class="list-plain">
      <button class="li" id="setPass"><span class="nm">🔒 Пароль</span><span class="tiny dim">${s.pass ? 'включён' : 'выключен'}</span></button>
    </div>
    <div class="small bold dim" style="margin:16px 0 6px">ФАЙЛЫ</div>
    <div class="list-plain">
      <button class="li" id="setFilesDir"><span class="nm">📁 Папка файлов</span><span class="tiny dim" id="setFilesState">…</span></button>
    </div>
    <div class="small bold dim" style="margin:16px 0 6px">ЭКСПОРТ И ИМПОРТ</div>
    <div class="list-plain">
      <button class="li" id="setExportAll"><span class="nm">⇧ Экспорт всего</span><span class="tiny dim">данные + фото + файлы</span></button>
      <button class="li" id="setImport"><span class="nm">⇩ Импорт</span></button>
      <button class="li" id="setRestoreBk"><span class="nm">↺ Восстановить автобэкап</span><span class="tiny dim">из папки ZimPlans</span></button>
      <button class="li" id="setRestoreBak"><span class="nm">↺ Откатить на шаг назад</span><span class="tiny dim">предыдущая версия</span></button>
      <button class="li" id="setWipe"><span class="nm red">🗑 Очистить всё</span></button>
    </div>
    <div class="tiny dim" style="margin-top:14px;text-align:center">Zim Plans · всё хранится только на этом устройстве</div>`;
  openModal({
    title: 'Настройки', body, footer: `<button class="btn primary" data-mclose="x">Готово</button>`,
    after: (root) => {
      $('#setRem', root).onchange = async (e) => {
        DB.settings.reminders = e.target.checked; save();
        if (e.target.checked) { const ok = await ensureNotifPermission(); await rescheduleAllNotifs(); if (!ok) toast('Разреши уведомления в системе', 'info'); }
      };
      $('#setPass', root).onclick = () => openPassSheet();
      $('#setAlive', root).onchange = async (e) => {
        DB.settings.keepAlive = e.target.checked; save();
        await syncKeepAlive();
        toast(e.target.checked ? 'Защита включена' : 'Защита выключена');
      };
      $('#setTest', root).onclick = () => testNotification();
      $('#setResched', root).onclick = async () => { await rescheduleAllNotifs(); toast('Напоминания обновлены'); };
      $('#setPending', root).onclick = () => notifDiag();
      $('#setExportAll', root).onclick = async () => {
        toast('Готовлю экспорт…', 'info');
        const text = await buildExportText(true);
        await saveExportFile(text, `zim-plans-${todayIso()}.json`);
        /* экспорт обновляет и архив в папке ZimPlans/backup */
        try { await writeBackupNow(); } catch (e) { }
        try { backfillPhotosToDisk(); } catch (e) { }
      };
      const fsState = $('#setFilesState', root);
      if (fsState && ZimNative.available) {
        ZimNative.call('storageState').then(r => {
          if (!fsState) return;
          fsState.textContent = r.allFiles ? 'ZimPlans' : 'нет доступа';
          fsState.dataset.ok = r.allFiles ? '1' : '0';
        }).catch(() => { fsState.textContent = ''; });
      } else if (fsState) {
        fsState.textContent = 'только в приложении';
      }
      $('#setFilesDir', root).onclick = async () => {
        if (!ZimNative.available) { toast('На телефоне файлы лежат в папке ZimPlans', 'info'); return; }
        try {
          const r = await ZimNative.call('storageState');
          if (!r.allFiles) {
            toast('Разреши доступ к файлам — иначе они лежат внутри приложения', 'info');
            await ZimNative.call('requestAllFiles');
          } else {
            toast('Папка: ' + r.dir, 'info');
          }
        } catch (e) { toast('Не удалось проверить папку', 'error'); }
      };
      $('#setRestoreBk', root).onclick = async () => {
        const text = await readBackupData();
        if (!text) { toast('Автобэкап не найден', 'error'); return; }
        confirmDialog('Восстановить автобэкап?', 'Текущие данные будут заменены содержимым автобэкапа из папки ZimPlans.', 'Восстановить', () => {
          try { localStorage.setItem(LS_KEY, text); location.reload(); }
          catch (e) { toast('Не удалось восстановить', 'error'); }
        }, false);
      };
      $('#setRestoreBak', root).onclick = async () => {
        const text = await readBackupData(true);
        if (!text) { toast('Предыдущей версии нет', 'error'); return; }
        confirmDialog('Откатить на шаг назад?', 'Данные заменятся предыдущей версией автобэкапа (data.json.bak).', 'Откатить', () => {
          try { localStorage.setItem(LS_KEY, text); location.reload(); }
          catch (e) { toast('Не удалось восстановить', 'error'); }
        }, false);
      };
      $('#setImport', root).onclick = () => pickFile('.json,application/json', (text) => {
        try {
          JSON.parse(text);
        } catch (e) { toast('Не удалось прочитать JSON', 'error'); return; }
        confirmDialog('Импортировать данные?', 'Текущие данные будут заменены содержимым файла.', 'Импортировать', async () => {
          try {
            await importJsonText(text);
            closeModal(true); toast('Данные импортированы'); go('home');
          } catch (e) { toast('Ошибка импорта: ' + e.message, 'error'); }
        }, false);
      });
      $('#setWipe', root).onclick = () => confirmDialog('Очистить всё?', 'События, заметки, папки и карточки будут удалены. Папка ZimPlans/backup останется целой — оттуда можно будет восстановить.', 'Очистить', () => {
        DB = defaultData(); cancelScheduledBackup(); save(true); applyTheme(); closeModal(true); toast('Данные очищены, бэкап сохранён'); go('home');
      });
    },
  });
}
async function saveExportFile(text, name) {
  if (ZimNative.available) {
    try {
      const b64 = 'data:application/json;base64,' + btoa(unescape(encodeURIComponent(text)));
      const r = await ZimNative.call('saveFile', { name, base64: b64, mime: 'application/json', sub: '' });
      toast('Сохранено: ' + r.path);
      return;
    } catch (e) { toast('Не удалось сохранить: ' + (e && e.message ? e.message : e), 'error'); }
  }
  showExportModal(text, name);
}
function showExportModal(text, name) {
  openModal({
    title: 'Экспорт',
    body: `<div class="tiny dim" style="margin-bottom:8px">Скопируй текст или скачай файл — потом его можно импортировать в настройках.</div>
      <textarea id="expText" style="min-height:220px;font-family:ui-monospace,Consolas,monospace;font-size:11px">${esc(text)}</textarea>`,
    footer: `<button class="btn ghost" data-mclose="x">Закрыть</button><button class="btn" id="expCopy">Скопировать</button><button class="btn primary" id="expDl">Скачать</button>`,
    after: (root) => {
      $('#expCopy', root).onclick = async () => {
        try { await navigator.clipboard.writeText(text); toast('Скопировано'); }
        catch (e) { const ta = $('#expText', root); ta.select(); try { document.execCommand('copy'); toast('Скопировано'); } catch (e2) { toast('Выдели текст вручную', 'info'); } }
      };
      $('#expDl', root).onclick = () => {
        const ok = downloadFile(name, text, name.endsWith('.md') ? 'text/markdown' : 'application/json');
        toast(ok ? 'Файл сохранён' : 'Скачивание недоступно — скопируй текст', ok ? 'ok' : 'info');
      };
    },
  });
}

/* ---------------------------------------------------------------- действия */
const ACTIONS = {
  nav: (el) => go(el.getAttribute('data-view')),
  'open-settings': () => openSettings(),
  'open-folder': (el) => {
    const k = el.getAttribute('data-kind');
    const f = folderById(k, el.getAttribute('data-id'));
    if (!f) return;
    state.dir[k] = f.parentId ? { f1: f.parentId, f2: f.id } : { f1: f.id, f2: '' };
    state.docId = null;
    render(); window.scrollTo(0, 0);
  },
  'dir-root': (el) => { const k = el.getAttribute('data-kind'); state.dir[k] = { f1: '', f2: '' }; render(); window.scrollTo(0, 0); },
  'new-doc': (el) => { const k = el.getAttribute('data-kind'); closeModal(true); openDocEditor(k); },
  'new-folder': (el) => { const k = el.getAttribute('data-kind'); closeModal(true); newFolder(k); },
  'rename-folder': (el) => renameFolder(el.getAttribute('data-kind'), el.getAttribute('data-id')),
  'del-folder': (el) => deleteFolder(el.getAttribute('data-kind'), el.getAttribute('data-id')),
  'folder-menu': (el) => folderMenu(el.getAttribute('data-kind'), el.getAttribute('data-id')),
  'doc-move': (el) => openMoveSheet(el.getAttribute('data-kind') || state.view, el.getAttribute('data-id'), 'doc'),
  'open-file': (el) => {
    const k = el.getAttribute('data-kind') || state.view;
    const doc = docsOf(k).find(x => x.id === el.getAttribute('data-id')); if (!doc) return;
    const att = (doc.attachments || []).find(a => a.id === el.getAttribute('data-file'));
    if (att) openAttachment(att);
  },
  'edit-doc-item': (el) => {
    const k = el.getAttribute('data-kind') || state.view;
    const doc = docsOf(k).find(x => x.id === el.getAttribute('data-doc')); if (!doc) return;
    const it = (doc.items || []).find(i => i.id === el.getAttribute('data-id')); if (!it) return;
    askInput({ title: 'Изменить пункт', value: it.text, okText: 'Сохранить' }, (v) => {
      const t = String(v || '').trim(); if (!t) return;
      it.text = t; doc.updatedAt = nowTs(); save(); render();
    });
  },
  'open-doc': (el) => { state.docBack = null; state.hist = []; state.docId = el.getAttribute('data-id'); render(); window.scrollTo(0, 0); },
  'open-linked': (el) => {
    const k = el.getAttribute('data-kind'), i = el.getAttribute('data-id');
    if (!SECT[k] || !docsOf(k).some(z => z.id === i)) { toast('Заметки больше нет', 'info'); return; }
    /* откуда пришли — туда и вернёмся кнопкой «назад» */
    state.hist = [];
    state.docBack = (state.view === 'events' || state.view === 'home') ? state.view : null;
    state.view = k; state.docId = i; render(); window.scrollTo(0, 0);
  },
  'unpin': (el) => {
    const k = el.getAttribute('data-kind'), i = el.getAttribute('data-id');
    DB.pinned = (Array.isArray(DB.pinned) ? DB.pinned : []).filter(p => !(p.kind === k && p.id === i));
    save(); render(); toast('Откреплено');
  },
  'unlink-day': (el) => {
    const iso = el.getAttribute('data-date'), k = el.getAttribute('data-kind'), i = el.getAttribute('data-id');
    if (k === 'card') { deleteDocConfirm('card', i); return; }
    if (detachNoteFromDay(iso, k, i)) { render(); toast('Откреплено от дня'); }
  },
  'new-day-doc': (el) => openDocEditor('card', null, el.getAttribute('data-date') || state.selDate, true),
  'link-day': (el) => openLinkDaySheet(el.getAttribute('data-date') || state.selDate),
  'doc-back': () => {
    if (state.hist && state.hist.length) {
      const h = state.hist.pop();
      state.view = h.view; state.docId = h.docId; state.docBack = h.docBack;
      render(); window.scrollTo(0, 0); return;
    }
    state.docId = null;
    if (state.docBack) { state.view = state.docBack; state.docBack = null; }
    render();
  },
  'open-link-doc': (el) => {
    const k = el.getAttribute('data-kind'), i = el.getAttribute('data-id');
    if (!SECT[k]) return;
    if (!docsOf(k).some(z => z.id === i)) { toast('Заметки больше нет', 'info'); return; }
    state.hist = state.hist || [];
    state.hist.push({ view: state.view, docId: state.docId, docBack: state.docBack });
    if (state.hist.length > 12) state.hist.shift();
    state.view = k; state.docId = i; state.docBack = null;
    render(); window.scrollTo(0, 0);
  },
  'cp-toggle': (el) => { const id = el.getAttribute('data-id'); CP_OPEN[id] = !CP_OPEN[id]; render(); },
  'cp-open': () => { state.cpView = true; render(); window.scrollTo(0, 0); },
  'zs-open': () => { state.zsView = true; render(); window.scrollTo(0, 0); },
  'zs-close': () => { state.zsView = false; render(); },
  'cp-close': () => { state.cpView = false; render(); },
  'doc-edit': (el) => openDocEditor(state.view, el.getAttribute('data-id'), null, state.docBack === 'events' || state.view === 'card'),
  'doc-del': (el) => {
    deleteDocConfirm(state.view, el.getAttribute('data-id'));
  },
  'doc-toc': () => openToc($('#view')),
  'doc-export': (el) => mdExportDoc(state.view, el.getAttribute('data-id')),
  'toggle-doc-item': (el) => {
    const k = el.getAttribute('data-kind');
    const doc = docsOf(k).find(x => x.id === el.getAttribute('data-doc')); if (!doc) return;
    const it = (doc.items || []).find(i => i.id === el.getAttribute('data-id')); if (!it) return;
    it.done = !it.done; doc.updatedAt = nowTs(); save(); render();
  },
  'view-photo': (el) => viewPhoto(el.getAttribute('data-photo-id')),
  'md-import': (el) => { const k = el.getAttribute('data-kind'); closeModal(true); setTimeout(() => mdImportFlow(k), 50); },
  'cal-prev': () => { state.calM--; if (state.calM < 0) { state.calM = 11; state.calY--; } render(); },
  'cal-next': () => { state.calM++; if (state.calM > 11) { state.calM = 0; state.calY++; } render(); },
  'cal-today': () => { const d = new Date(); state.calY = d.getFullYear(); state.calM = d.getMonth(); state.selDate = todayIso(); render(); },
  'cal-day': (el) => {
    const d = el.getAttribute('data-date');
    state.selDate = d; state.calY = Number(d.slice(0, 4)); state.calM = Number(d.slice(5, 7)) - 1; render();
  },
  'day-open': (el) => {
    const d = el.getAttribute('data-date') || todayIso();
    state.selDate = d; state.calY = Number(d.slice(0, 4)); state.calM = Number(d.slice(5, 7)) - 1;
    go('events');
  },
};
function onAction(ev) {
  const closeEl = ev.target.closest('[data-mclose]');
  if (closeEl) {
    const kind = closeEl.getAttribute('data-mclose');
    if (kind === 'x' || (kind === 'back' && ev.target === closeEl)) { closeModal(); return; }
  }
  if (Date.now() < suppressClickUntil) { suppressClickUntil = 0; return; }
  /* тап по пункту списка в md — отметить готово */
  const mdLi = ev.target.closest ? ev.target.closest('.md li[data-line]') : null;
  if (mdLi && !(ev.target.closest && ev.target.closest('a'))) {
    const box = mdLi.closest('[data-md-doc]');
    if (box) {
      toggleMdLine(box.getAttribute('data-md-kind'), box.getAttribute('data-md-doc'), parseInt(mdLi.getAttribute('data-line'), 10));
      return;
    }
  }
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.getAttribute('data-act');
  const fn = ACTIONS[act];
  if (fn) { try { fn(el, ev); } catch (e) { console.error(e); toast('Ошибка: ' + e.message, 'error'); } }
}

/* ---------------------------------------------------------------- перетаскивание в корзину */
const CARD_DRAG = { active: false, el: null, hold: null, zone: null, rect: null, kind: '', id: '', type: 'doc', hot: false, offX: 0, offY: 0, fold: null };
let deckPressTimer = null, deckPressEl = null, deckPressXY = null, suppressClickUntil = 0;
function trashZone() {
  let z = document.getElementById('trashZone');
  if (!z) {
    z = document.createElement('div');
    z.id = 'trashZone';
    z.innerHTML = '<span class="tz-ico">🗑</span><span class="tz-lbl">удалить</span>';
    document.body.appendChild(z);
  }
  return z;
}
function cardDragStart(el, x, y) {
  const rect = el.getBoundingClientRect();
  const hold = document.createElement('div');
  hold.className = 'deck-hold';
  hold.style.width = Math.round(rect.width) + 'px';
  hold.style.height = Math.round(rect.height) + 'px';
  el.parentNode.insertBefore(hold, el);
  el.classList.add('dragging');
  el.style.position = 'fixed';
  el.style.margin = '0';
  el.style.left = Math.round(rect.left) + 'px';
  el.style.top = Math.round(rect.top) + 'px';
  el.style.width = Math.round(rect.width) + 'px';
  el.style.height = Math.round(rect.height) + 'px';
  el.style.zIndex = '9999';
  const zone = trashZone();
  zone.classList.add('on');
  const d = CARD_DRAG;
  d.active = true; d.el = el; d.hold = hold; d.zone = zone; d.rect = rect;
  d.kind = el.getAttribute('data-kind') || '';
  d.id = el.getAttribute('data-id') || '';
  d.type = el.classList.contains('folder-tile') ? 'folder' : 'doc';
  d.offX = x - rect.left; d.offY = y - rect.top; d.hot = false; d.fold = null; d.nav = null;
  d.lx = x; d.ly = y;
  const nb = document.getElementById('navBar'); if (nb) nb.classList.add('drag');
  try { if (navigator.vibrate) navigator.vibrate(16); } catch (e) { }
  cardDragMove(x, y);
}
function cardDragMove(x, y) {
  const d = CARD_DRAG; if (!d.active || !d.el) return;
  d.lx = x; d.ly = y;
  const dx = x - d.offX - d.rect.left, dy = y - d.offY - d.rect.top;
  /* карточка под пальцем, но не уезжает за край экрана */
  const vw = window.innerWidth, vh = window.innerHeight;
  const cdx = Math.min(Math.max(dx, -d.rect.left + 6), vw - d.rect.right - 6);
  const cdy = Math.min(Math.max(dy, -d.rect.top + 6), vh - d.rect.bottom - 6);
  d.el.style.transform = `translate(${cdx}px, ${cdy}px) scale(.8)`;
  d.el.style.opacity = '.55';
  /* зоны разведены: нижнее меню — отдельная полоса, корзина — выше неё */
  const nbEl = document.getElementById('navBar');
  const nbr = nbEl ? nbEl.getBoundingClientRect() : null;
  /* магнит: полоса меню ловит палец ещё и на 96 px выше и по краям */
  const NAV_PAD_X = 28, NAV_PAD_UP = 96;
  const inNav = !!(nbr && x >= nbr.left - NAV_PAD_X && x <= nbr.right + NAV_PAD_X && y >= nbr.top - NAV_PAD_UP && y <= nbr.bottom + NAV_PAD_X);
  const zr = d.zone.getBoundingClientRect();
  const cx = zr.left + zr.width / 2, cy = zr.top + zr.height / 2;
  const hot = !inNav && Math.hypot(x - cx, y - cy) < Math.max(34, zr.width * 0.64);
  if (hot !== d.hot) {
    d.hot = hot;
    d.el.classList.toggle('hot', hot);
    d.zone.classList.toggle('hot', hot);
    if (hot) { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { } }
  }
  /* папка: точное попадание важнее всего, иначе магнит к ближайшей */
  let ft = null;
  if (!hot) {
    const els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    let overCard = false;
    for (const e of els) {
      if (!e || !e.closest) continue;
      const c = e.closest('.folder-tile');
      if (c && c !== d.el) { ft = c; break; }
      const k = e.closest('.deck');
      if (k && k !== d.el) overCard = true;
    }
    if (!ft && !overCard) {
      /* палец на пустом месте — тянемся к ближайшей папке в радиусе */
      let best = null, bd = 1e9;
      $$('.folder-tile').forEach(t => {
        if (t === d.el) return;
        const r = t.getBoundingClientRect();
        const pad = 26;
        if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) return;
        const dist = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
        if (dist < bd) { bd = dist; best = t; }
      });
      ft = best;
    }
    if (ft) {
      const tid = ft.getAttribute('data-id');
      if (!tid || tid === d.id) ft = null;
      else if (d.type === 'folder' && subtreeIds(d.kind, d.id).has(tid)) ft = null;
    }
  }
  if (ft !== d.fold) {
    if (d.fold) d.fold.classList.remove('drop-target');
    d.fold = ft;
    if (ft) {
      ft.classList.add('drop-target');
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { }
    }
  }
  /* раздел в нижнем меню: магнит по горизонтали — ближайший ПОДХОДЯЩИЙ пункт */
  let nv = null;
  if (inNav && !hot && !ft) {
    const docNow = d.type === 'doc' ? docsOf(d.kind).find(z => z.id === d.id) : null;
    const okFor = (tv) => {
      if (!tv) return false;
      if (tv === 'home' || tv === 'events') return !!docNow;
      if (!SECT[tv]) return false;
      /* свой раздел тоже принимает: карточка переезжает в его корень */
      if (d.type === 'folder') return !!SECT[tv].folders;
      return true;
    };
    const cands = [];
    $$('#nav button[data-view]').forEach(b => {
      const r = b.getBoundingClientRect();
      if (!r.width) return;
      const tv = b.getAttribute('data-view') || '';
      cands.push({ b, tv, d2: Math.abs(x - (r.left + r.width / 2)) + Math.max(0, y - (r.top + r.height / 2)) * 0.3 });
    });
    cands.sort((a, b2) => a.d2 - b2.d2);
    for (const c of cands) { if (okFor(c.tv)) { nv = c.b; break; } }
  }
  if (nv !== d.nav) {
    if (d.nav) d.nav.classList.remove('drop-nav');
    d.nav = nv;
    if (nv) { nv.classList.add('drop-nav'); try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) { } }
  }
  /* над разделом карточка сжимается и приподнимается, чтобы было видно цель */
  if (d.nav) {
    d.el.style.transform = `translate(${cdx}px, ${Math.max(cdy - 112, -d.rect.top + 6)}px) scale(.68) rotate(-1deg)`;
    d.el.style.opacity = '.92';
    /* корзина уступает место разделу */
    if (d.zone) d.zone.classList.remove('on', 'hot');
  } else if (d.fold) {
    /* над папкой — ещё меньше и прозрачнее, чтобы папку было видно сквозь */
    d.el.style.transform = `translate(${cdx}px, ${cdy}px) scale(.62)`;
    d.el.style.opacity = '.4';
  } else if (d.hot) {
    /* над корзиной карточка тоже приподнимается, чтобы было видно цель */
    d.el.style.transform = `translate(${cdx}px, ${Math.max(cdy - 104, -d.rect.top + 6)}px) scale(.62) rotate(-2deg)`;
    d.el.style.opacity = '.95';
  } else {
    if (d.el.style.opacity) d.el.style.opacity = '';
    if (d.zone && !d.zone.classList.contains('on')) d.zone.classList.add('on');
  }
}
function cardDragEnd() {
  const d = CARD_DRAG; if (!d.active) return;
  d.active = false;
  const el = d.el, hold = d.hold, kind = d.kind, id = d.id, type = d.type;
  let fold = d.fold, nav = d.nav, hot = d.hot;
  /* страховка: цель действительна только если палец реально отпущен над ней */
  const lx = d.lx || 0, ly = d.ly || 0;
  if (hot && d.zone) {
    const zr = d.zone.getBoundingClientRect();
    const zcx = zr.left + zr.width / 2, zcy = zr.top + zr.height / 2;
    if (Math.hypot(lx - zcx, ly - zcy) > Math.max(34, zr.width * 0.64)) hot = false;
  }
  if (nav) {
    const r = nav.getBoundingClientRect();
    if (!(lx >= r.left - 30 && lx <= r.right + 30 && ly >= r.top - 110 && ly <= r.bottom + 30)) nav = null;
  }
  if (fold) {
    const r = fold.getBoundingClientRect();
    if (!(lx >= r.left - 34 && lx <= r.right + 34 && ly >= r.top - 34 && ly <= r.bottom + 34)) fold = null;
  }
  d.el = null; d.hold = null; d.fold = null; d.nav = null;
  if (nav) nav.classList.remove('drop-nav');
  const nb = document.getElementById('navBar'); if (nb) nb.classList.remove('drag');
  if (fold) fold.classList.remove('drop-target');
  suppressClickUntil = Date.now() + 700;
  if (d.zone) d.zone.classList.remove('on', 'hot');
  if (!el) return;
  el.classList.remove('dragging', 'hot');
  el.style.transition = 'transform .2s ease, opacity .2s ease';
  /* бросили на раздел в нижнем меню */
  if (nav && !hot) {
    const tv = nav.getAttribute('data-view') || '';
    /* Главная — закрепить, События — прикрепить к выбранному дню */
    if (tv === 'home' || tv === 'events') {
      const doc = type === 'doc' ? docsOf(kind).find(z => z.id === id) : null;
      let done = false, msg = 'Так нельзя';
      if (doc && tv === 'home') { done = pinToHome(kind, id); msg = done ? 'Закреплено на Главной' : 'Уже закреплено'; }
      if (doc && tv === 'events') {
        const iso = state.selDate || todayIso();
        done = attachNoteToDay(iso, kind, id);
        msg = done ? ('Прикреплено к ' + fmtDateLong(iso)) : 'Уже прикреплено к этому дню';
      }
      if (done) { vanishDragged(el, hold); setTimeout(() => render(), 150); }
      else unparkDragged(el, hold);
      toast(msg, done ? '' : 'info');
      return;
    }
    let ok = false, already = false;
    if (type === 'doc') {
      const doc = docsOf(kind).find(z => z.id === id);
      if (doc && SECT[tv]) {
        already = (doc.kind === tv && !doc.folderId && !doc.subId);
        ok = already ? true : moveDocTo(doc, tv, '', '');
      }
    } else if (SECT[tv] && SECT[tv].folders) {
      const f = folderById(kind, id);
      if (f) {
        already = (f.kind === tv && !f.parentId);
        ok = already ? true : moveFolderTo(kind, f, tv, '');
      }
    }
    if (ok) {
      state.docId = null;
      toast(already ? ('Уже в «' + SECT[tv].title + '»') : ('Перенесено в «' + SECT[tv].title + '»'), already ? 'info' : '');
      if (!already) {
        /* не возвращаем на старое место: карточка исчезает и появляется уже в новом разделе */
        vanishDragged(el, hold);
        setTimeout(() => { render(); window.scrollTo(0, 0); }, 150);
      } else unparkDragged(el, hold);
      return;
    }
    toast('Так нельзя', 'info');
    unparkDragged(el, hold);
    return;
  }
  if (hot && type === 'folder') {
    parkDragged(el, hold);
    setTimeout(() => deleteFolder(kind, id, { el, hold }), 40);
    return;
  }
  if (hot) {
    parkDragged(el, hold);
    setTimeout(() => deleteDocConfirm(kind, id, { el, hold }), 40);
    return;
  }
  if (fold) {
    /* перенос в папку */
    const tid = fold.getAttribute('data-id');
    const target = folderById(kind, tid);
    let moved = false;
    if (target) {
      if (type === 'doc') {
        const doc = docsOf(kind).find(x => x.id === id);
        if (doc) {
          if (target.parentId) { doc.folderId = target.parentId; doc.subId = target.id; }
          else { doc.folderId = target.id; doc.subId = ''; }
          doc.updatedAt = nowTs(); save(); moved = true;
        }
      } else if (target.parentId) {
        toast('В подпапку папку нельзя', 'info');
      } else {
        const f = folderById(kind, id);
        if (f) moved = moveFolderTo(kind, f, kind, target.id);
      }
    }
    if (moved) {
      /* сразу исчезает на старом месте и появляется в новой папке, без полёта назад */
      vanishDragged(el, hold);
      setTimeout(() => { toast('Перемещено в «' + (target ? target.name : 'папку') + '»'); render(); }, 150);
    } else unparkDragged(el, hold);
    return;
  }
  setTimeout(() => {
    ['position', 'left', 'top', 'width', 'height', 'zIndex', 'margin', 'transform', 'transition', 'opacity'].forEach(p => { el.style[p] = ''; });
    if (hold) hold.remove();
  }, 210);
}
function bindCardDrag() {
  const onDown = (ev) => {
    if (ev.button === 2) return;
    if (ev.target && ev.target.closest && ev.target.closest('.folder-more')) return;
    const el = ev.target && ev.target.closest ? ev.target.closest('.deck, .folder-tile') : null;
    if (!el || !el.getAttribute('data-id')) return;
    clearTimeout(deckPressTimer);
    deckPressEl = el; deckPressXY = { x: ev.clientX, y: ev.clientY };
    deckPressTimer = setTimeout(() => {
      deckPressTimer = null;
      if (!deckPressEl || !deckPressXY) return;
      cardDragStart(deckPressEl, deckPressXY.x, deckPressXY.y);
    }, 300);
  };
  const onMove = (ev) => {
    if (CARD_DRAG.active) { cardDragMove(ev.clientX, ev.clientY); return; }
    if (!deckPressEl || !deckPressXY) return;
    if (Math.hypot(ev.clientX - deckPressXY.x, ev.clientY - deckPressXY.y) > 18) {
      clearTimeout(deckPressTimer); deckPressTimer = null; deckPressEl = null; deckPressXY = null;
    }
  };
  const onUp = () => {
    clearTimeout(deckPressTimer); deckPressTimer = null; deckPressEl = null; deckPressXY = null;
    if (CARD_DRAG.active) cardDragEnd();
  };
  document.addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerup', onUp, { passive: true });
  document.addEventListener('pointercancel', onUp, { passive: true });
  window.addEventListener('blur', onUp);
  document.addEventListener('visibilitychange', () => { if (document.hidden) onUp(); });
  document.addEventListener('contextmenu', (ev) => {
    if (ev.target && ev.target.closest && ev.target.closest('.deck, .folder-tile')) ev.preventDefault();
  });
  document.addEventListener('touchmove', (ev) => { if (CARD_DRAG.active) ev.preventDefault(); }, { passive: false });
}

/* корень папки ZimPlans на телефоне */
async function zimDir() {
  if (!ZimNative.available) return '';
  try {
    const st = await ZimNative.call('storageState');
    if (!st || !st.allFiles || !st.dir) return '';
    return st.dir;
  } catch (e) { return ''; }
}

/* один раз переносим старые вложения из корня ZimPlans в ZimPlans/files */
async function migrateFilesOnce() {
  if (!ZimNative.available) return;
  if (DB.settings.fileMig === 2) return;
  const dir = await zimDir();
  if (!dir) return;
  const list = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (typeof node.path === 'string' && node.path) {
      const p = node.path;
      if (p.startsWith(dir + '/') && !p.startsWith(dir + '/files/') && !p.startsWith(dir + '/backup/')) list.push(node);
    }
    Object.keys(node).forEach(k => { const v = node[k]; if (v && typeof v === 'object') walk(v); });
  };
  walk(DB);
  for (const n of list) {
    const name = String(n.path).split('/').pop();
    try {
      const r = await ZimNative.call('moveFile', { from: n.path, to: dir + '/files/' + name });
      if (r && r.path) { n.path = r.path; if (r.name) n.name = r.name; }
    } catch (e) { }
  }
  DB.settings.fileMig = 2;
  save();
}

/* один раз перекладываем все фото из IndexedDB в настоящие файлы папки ZimPlans/photos */
async function migratePhotosOnce() {
  if (!ZimNative.available) return;
  if (DB.settings.photoMig === 2) return;
  try {
    const db = await photoDb();
    const keys = await new Promise((res, rej) => {
      const tx = db.transaction('photos', 'readonly');
      const r = tx.objectStore('photos').getAllKeys();
      r.onsuccess = () => res(r.result || []); r.onerror = () => rej(r.error);
    });
    for (const k of keys) {
      const u = await photoGet(k);
      if (u) await backupPhotoFile(k, u);
    }
    DB.settings.photoMig = 2;
    save();
  } catch (e) { }
}

function bootHide() {
  const b = document.getElementById('boot');
  if (!b || b.classList.contains('boot-out')) return;
  b.classList.add('boot-out');
  setTimeout(() => { try { b.remove(); } catch (e) { } }, 360);
}
/* ---------------------------------------------------------------- запуск */
/* одна заметка в корень Блокнота: диагноз CS2 (добавляется один раз, ничего не перезаписывает) */
function seedCheckpointNote() {
  try {
    if (!DB.notes) DB.notes = { folders: [], docs: [] };
    if (!Array.isArray(DB.notes.docs)) DB.notes.docs = [];
    const old = DB.notes.docs.find(d => d && d.id === 'cs2-diag');
    if (old) {
      /* у старых версий заметки в начале был дублирующий заголовок — убираем */
      const h1 = '# Диагноз: CS2 зависает на 5 минут при запуске\n\n';
      if (String(old.mdText || '').startsWith(h1)) { old.mdText = old.mdText.slice(h1.length); save(); }
      return;
    }
    DB.notes.docs.unshift(normDoc({
      id: 'cs2-diag',
      title: 'Диагноз CS2 и решение',
      subtitle: 'Почему CS2 грузился 5 минут · 27.11.2026',
      md: true, mdText: CS2_NOTE,
      folderId: '', subId: '',
    }, 'notes'));
    save();
  } catch (e) { }
}
function init() {
  runInit();
}
async function runInit() {
  load();
  seedCheckpointNote();
  nyRetireCheck();
  applyTheme();
  /* состояние сессии берём с диска ДО того, как уберём заставку — чтобы контент не мигнул */
  try { await hydrateSession(); } catch (e) { }
  if (passSet() && !sessionValid()) showLock();
  /* активность = любое действие в приложении; свёрнутость активностью не считается */
  const touchAct = () => { if (!document.hidden) markSeen(false); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, touchAct, { passive: true }));
  document.addEventListener('scroll', touchAct, { passive: true, capture: true });
  /* живой таймер: 30 минут без действий — запираем, не дожидаясь сворачивания */
  setInterval(() => {
    if (document.hidden || lockEl || !passSet()) return;
    if (!sessionValid()) showLock();
  }, 15000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (passSet() && !sessionValid()) showLock();
    tryRetrieveBackup();
    scheduleBackup();
  });
  document.addEventListener('click', onAction);
  bindCardDrag();
  const bs = $('#btnSettings'); if (bs) bs.onclick = openSettings;
  const bg = $('#btnGuide'); if (bg) bg.onclick = openGuide;
  const fab = $('#fab'); if (fab) fab.onclick = () => {
    const a = fab.getAttribute('data-fab');
    if (a === 'new-day-doc') openDocEditor('card', null, state.selDate, true);
    else if (a === 'create') openCreateSheet(state.view);
  };
  render();
  setInterval(() => { tickCountdown(); nyRetireCheck(); }, 1000);
  setInterval(checkDueNotifs, 20000);
  setTimeout(checkDueNotifs, 1500);
  setTimeout(migrateFilesOnce, 900);
  setTimeout(migratePhotosOnce, 1200);
  setTimeout(() => { renderChrome(); }, 200);
  setTimeout(bootHide, 40);
  backupBanner();
  scheduleBackup();
  setTimeout(() => { backfillPhotosToDisk(); }, 4000);
  setTimeout(() => { offerRestore(); }, 900);
  if (LN) {
    try {
      LN.addListener('localNotificationActionPerformed', (ev) => {
        const date = ev && ev.notification && ev.notification.extra && ev.notification.extra.day;
        if (date) { state.selDate = date; go('events'); }
      });
    } catch (e) { }
    setTimeout(() => { ensureChannel(); rescheduleAllNotifs(); }, 1200);
  }
}
document.addEventListener('DOMContentLoaded', init);
