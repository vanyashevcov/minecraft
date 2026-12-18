/* =========================================================
   ДАНІ САЙТУ BLENDER — редагуйте тільки цей файл
   • SITE.D          — пристрої: посилання, як встановити, попередження, вимоги
     dl:   [[текст кнопки, посилання], ...]  — перша кнопка головна
     install: текст кроку «Встановіть і запустіть»
     cmd:  команда, яку можна скопіювати (необов’язково)
   • SITE.LANG       — крок з українською мовою (show: false — прибрати крок)
   • SITE.ZOOM_VIDEO — відеоінструкція Zoom
   • SITE.CONTACT    — куди писати, якщо щось не виходить
   ========================================================= */
window.SITE = {};

SITE.LANG = {
  show: true,
  path: ['Edit', 'Preferences', 'Interface', 'Translation', 'Language: Українська'],
  note: 'Якщо викладач веде урок англійською — цей крок можна пропустити.'
};

// ▼▼▼ ВІДЕОІНСТРУКЦІЯ ZOOM ▼▼▼
// Файл MP4 відкривається у вікні прямо на сайті. Порожньо — картка «Скоро з’явиться».
SITE.ZOOM_VIDEO = {
  src: '../video/zoom.mp4',
  title: 'Як встановити Zoom і зайти на урок',
  duration: '2,5 хв'
};
SITE.ZOOM_TEST = 'https://zoom.us/test';

SITE.CONTACT = {
  text: 'Напишіть вашому менеджеру або викладачу IT Академії МаЯПа — допоможемо все встановити до уроку.',
  link: '',          // напр. 'https://t.me/your_manager' — тоді з’явиться кнопка
  linkText: 'Написати нам'
};

const BLENDER_DL = 'https://www.blender.org/download/';
const ZOOM_PC = 'https://zoom.us/download';
const ZOOM_CALL = 'Урок проходить у Zoom. Встановіть програму Zoom і перевірте камеру й мікрофон на тестовій конференції.';

SITE.D = {
  windows: {
    name: 'Комп’ютер Windows', sub: 'Windows 10 і 11', ic: 'pc',
    dl: [['Завантажити з blender.org', BLENDER_DL],
         ['Microsoft Store', 'https://apps.microsoft.com/search?query=blender']],
    install: 'Відкрийте завантажений файл .msi і натискайте «Next» → «Install» → «Finish». Blender з’явиться в меню «Пуск» — запустіть його.',
    call: [ZOOM_CALL, ZOOM_PC, 'Завантажити Zoom'],
    warn: ['Потрібна миша з колесиком — на тачпаді працювати дуже незручно', 'Windows 7 і 8 не підтримуються'],
    req: ['Windows 10 або 11, 64-біт', 'Процесор з 4 ядрами', 'Оперативна пам’ять від 8 ГБ', 'Відеокарта з OpenGL 4.3', 'Екран від 1920×1080', '5 ГБ вільного місця']
  },
  mac: {
    name: 'Комп’ютер Mac', sub: 'macOS 11 і новіші', ic: 'mac',
    dl: [['Завантажити з blender.org', BLENDER_DL]],
    install: 'Відкрийте файл .dmg і перетягніть Blender у папку «Програми». Під час першого запуску натисніть на значок правою кнопкою → «Відкрити».',
    call: [ZOOM_CALL, ZOOM_PC, 'Завантажити Zoom'],
    warn: ['Оберіть версію для свого Mac: Apple Silicon (M1–M4) або Intel. Перевірити:  → «Про цей Mac» → «Чип»', 'Потрібна миша з колесиком — на тачпаді працювати незручно'],
    req: ['macOS 11 Big Sur або новіша', 'Apple Silicon (M1–M4) або Intel', 'Оперативна пам’ять від 8 ГБ', 'Екран від 1920×1080', '5 ГБ вільного місця']
  },
  linux: {
    name: 'Комп’ютер Linux', sub: 'Ubuntu, Mint, Fedora…', ic: 'pc',
    dl: [['Завантажити з blender.org', BLENDER_DL],
         ['Snap Store', 'https://snapcraft.io/blender'],
         ['Flathub', 'https://flathub.org/apps/org.blender.Blender']],
    install: 'Найпростіше — встановити через Snap: скопіюйте команду нижче й вставте її в Термінал. Або розпакуйте архів з blender.org і запустіть файл blender.',
    cmd: 'sudo snap install blender --classic',
    call: [ZOOM_CALL, 'https://zoom.us/download?os=linux', 'Завантажити Zoom'],
    warn: ['Потрібна миша з колесиком — на тачпаді працювати незручно', 'Оновіть драйвер відеокарти, якщо Blender не запускається'],
    req: ['64-бітний Linux (glibc 2.28+)', 'Процесор з 4 ядрами', 'Оперативна пам’ять від 8 ГБ', 'Відеокарта з OpenGL 4.3', 'Екран від 1920×1080']
  }
};
