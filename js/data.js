/* =========================================================
   ДАНІ САЙТУ — редагуйте тільки цей файл
   • SITE.ACC     — основний акаунт Minecraft Education
   • SITE.BACKUP  — резервні акаунти [логін, пароль]
   • SITE.CONTACT — куди писати, якщо щось не виходить
   • SITE.D       — пристрої: посилання, попередження, вимоги
     dl:   [[текст кнопки, посилання], ...]  — перша кнопка головна
     call: [текст кроку 3 (Zoom), посилання, текст кнопки]
   • SITE.ZOOM_TEST — тестова конференція Zoom (перевірка камери/мікрофона)
   ========================================================= */
window.SITE = {};

// ▼▼▼ ВСТАВТЕ СЮДИ СВОЇ ЛОГІНИ Й ПАРОЛІ ▼▼▼
SITE.ACC = { login: 'student1@kymu.onmicrosoft.com', pass: '01student.435' };
SITE.BACKUP = [
  ['student2@kymu.onmicrosoft.com', '02student.346'],
  ['student3@kymu.onmicrosoft.com', '03student.619'],
  ['student4@kymu.onmicrosoft.com', '04student.378'],
  ['student5@kymu.onmicrosoft.com', '05student.167'],
];
// ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲

// ▼▼▼ ВІДЕОІНСТРУКЦІЯ ZOOM ▼▼▼
// Відео відкривається у вікні прямо на сайті.
// Рекомендовано: файл у папці video/, напр. 'video/zoom.mp4' (MP4, до ~30 МБ)
// Також можна посилання YouTube ('https://youtu.be/XXXX') — але на claude.ai
// вбудований YouTube заблоковано, тому там працюватиме лише файл MP4.
// Поки порожньо — на сайті показується картка «Відео скоро з’явиться».
SITE.ZOOM_VIDEO = {
  src: '',
  title: 'Як встановити Zoom і зайти на урок',
  duration: ''        // напр. '3 хв'
};

SITE.CONTACT = {
  text: 'Напишіть вашому менеджеру або викладачу IT Академії МаЯПа — допоможемо все встановити до уроку.',
  link: '',          // напр. 'https://t.me/your_manager' — тоді з’явиться кнопка
  linkText: 'Написати нам'
};

const ZOOM_PC = 'https://zoom.us/download';
SITE.ZOOM_TEST = 'https://zoom.us/test';
SITE.D = {
  windows: {
    name: 'Комп’ютер Windows', sub: 'Windows 10 і новіші', ic: 'win',
    dl: [['Microsoft Store', 'https://apps.microsoft.com/detail/9nblggh4r2r6?hl=uk-UA&gl=UA'],
         ['Пряме посилання', 'https://aka.ms/downloadmee-desktopApp']],
    call: ['Урок проходить у Zoom. Встановіть програму Zoom і перевірте камеру й мікрофон на тестовій конференції.', ZOOM_PC, 'Завантажити Zoom'],
    warn: ['Windows 7 і Linux не підтримуються', 'Після встановлення перезавантажте комп’ютер'],
    req: ['Windows 10 або новіша', 'Процесор від 1,6 ГГц', 'Оперативна пам’ять від 2 ГБ', '16–20 ГБ вільного місця', 'DirectX 9']
  },
  mac: {
    name: 'Комп’ютер Mac', sub: 'macOS 10.11 і новіші', ic: 'mac',
    dl: [['Завантажити для Mac', 'https://aka.ms/meeclientmacos']],
    call: ['Урок проходить у Zoom. Встановіть програму Zoom і перевірте камеру й мікрофон на тестовій конференції.', ZOOM_PC, 'Завантажити Zoom'],
    warn: ['Якщо Mac не дає відкрити програму: Системні параметри → Конфіденційність і безпека → «Все одно відкрити»', 'Після встановлення перезавантажте Mac'],
    req: ['macOS 10.11 або новіша', 'Процесор від 1,6 ГГц', 'Оперативна пам’ять від 2 ГБ', '16–20 ГБ вільного місця']
  },
  android: {
    name: 'Планшет Android', sub: 'Android 9 і новіші', ic: 'tab',
    dl: [['Відкрити в Google Play', 'https://play.google.com/store/apps/details?id=com.mojang.minecraftedu']],
    call: ['На планшеті урок проходить у застосунку Zoom — встановіть його заздалегідь і дозвольте доступ до камери й мікрофона.', 'https://play.google.com/store/apps/details?id=us.zoom.videomeetings&hl=uk', 'Zoom у Google Play'],
    warn: ['Версія Android — не нижче 9', 'Оберіть тихе місце для уроку'],
    req: ['Android 9 або новіший', 'Стабільний Wi‑Fi', 'Заряджений планшет або зарядка поруч']
  },
  ipad: {
    name: 'Планшет iPad', sub: 'iPadOS 13 і новіші', ic: 'tab',
    dl: [['Відкрити в App Store', 'https://apps.apple.com/ua/app/minecraft-education-edition/id1196524622?l=uk']],
    call: ['На iPad урок проходить у застосунку Zoom — встановіть його заздалегідь і дозвольте доступ до камери й мікрофона.', 'https://apps.apple.com/ua/app/zoom-workplace/id546505307?l=uk', 'Zoom в App Store'],
    warn: ['Версія iPadOS — не нижче 13', 'Оберіть тихе місце для уроку'],
    req: ['iPadOS 13 або новіша', 'Стабільний Wi‑Fi', 'Заряджений планшет або зарядка поруч']
  }
};
