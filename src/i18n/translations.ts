import type { Language } from '../types/models'

export type TranslationKeys = {
  appName: string
  eyebrowJourney: string
  authHeadline: string
  authSubtitle: string
  authPrompt: string
  authLegal: string
  authConfigMissing: string
  onboardingTag: string
  onboardingStep1Title: string
  onboardingStep1Body: string
  onboardingStep2Title: string
  onboardingStep2Body: string
  onboardingStep3Title: string
  onboardingStep3Body: string
  onboardingNext: string
  onboardingStart: string
  navPodcasts: string
  navTests: string
  navVocabulary: string
  navGames: string
  navProfile: string
  greeting: string
  daysUnit: string
  streakLabel: string
  todayLessons: string
  morningLabel: string
  eveningLabel: string
  dayLabel: string
  unlockedStatus: string
  lockedStatus: string
  completedStatus: string
  inProgressStatus: string
  opensAt: string
  resumeLesson: string
  startLesson: string
  reminderMorning: string
  reminderEvening: string
  reminderActiveBanner: string
  playerSpeedLocked: string
  playerStage1: string
  playerStage2: string
  playerStage3: string
  playerStage4: string
  playerStageVocab: string
  playerStageFinal: string
  countdownGetReady: string
  audioListeningHint: string
  audioNoTextHint: string
  playerNoVideoTitle: string
  playerNoVideoDesc: string
  playerDemoStart: string
  playerFinishPass: string
  playerMustFinishWarning: string
  vocabBannerTitle: string
  vocabInstruction: string
  vocabMarkWord: string
  vocabMarkedWord: string
  vocabAllMemorized: string
  finalReplayHint: string
  lessonCompletedCoin: string
  testsTag: string
  testsTitle: string
  testsEmpty: string
  testsSubmit: string
  testsCorrect: string
  testsWrong: string
  testsScore: string
  vocabTag: string
  vocabTitle: string
  vocabSearch: string
  vocabTotalWords: string
  vocabMemorized: string
  vocabLessonsDone: string
  vocabEmpty: string
  gamesTag: string
  gamesTitle: string
  gamesSubtitle: string
  gamesLearnedPool: string
  gamesStarterPool: string
  gamesWordsCount: string
  gamesBestStreak: string
  gamesRoundsDone: string
  gamesNeedWordsTitle: string
  gamesNeedWordsDesc: string
  gamesGoPodcasts: string
  gamesTryStarter: string
  gamesBackHub: string
  gamesPlayBtn: string
  gamesRandomBtn: string
  gamesCatAll: string
  gamesCatTranslation: string
  gamesCatMemory: string
  gamesCatWriting: string
  gamesCatSpeed: string
  gamesCatListening: string
  gamesQuizTitle: string
  gamesQuizDesc: string
  gamesReverseTitle: string
  gamesReverseDesc: string
  gamesMatchTitle: string
  gamesMatchDesc: string
  gamesHiddenMatchTitle: string
  gamesHiddenMatchDesc: string
  gamesScrambleTitle: string
  gamesScrambleDesc: string
  gamesFillBlankTitle: string
  gamesFillBlankDesc: string
  gamesTypingTitle: string
  gamesTypingDesc: string
  gamesDictationTitle: string
  gamesDictationDesc: string
  gamesListenTitle: string
  gamesListenDesc: string
  gamesBlitzTitle: string
  gamesBlitzDesc: string
  gamesOddOneTitle: string
  gamesOddOneDesc: string
  gamesHangmanTitle: string
  gamesHangmanDesc: string
  gamesFlipTitle: string
  gamesFlipDesc: string
  gamesMarathonTitle: string
  gamesMarathonDesc: string
  gamesMixedTitle: string
  gamesMixedDesc: string
  gamesHintBtn: string
  gamesCheckBtn: string
  gamesClearBtn: string
  gamesListenBtn: string
  gamesSlowBtn: string
  gamesTrueBtn: string
  gamesFalseBtn: string
  gamesFlipRevealBtn: string
  gamesKnewItBtn: string
  gamesStudyAgainBtn: string
  gamesTypePlaceholder: string
  gamesLivesLabel: string
  gamesPromptPickTranslation: string
  gamesPromptPickWord: string
  gamesPromptBuildWord: string
  gamesPromptListenPick: string
  gamesPromptIsCorrect: string
  gamesPromptFillBlank: string
  gamesPromptTypeWord: string
  gamesPromptDictation: string
  gamesPromptOddOne: string
  gamesPromptHangman: string
  gamesPromptFlip: string
  gamesPromptMarathon: string
  gamesMovesLabel: string
  gamesStreakLabel: string
  gamesFinishTitle: string
  gamesFinishGood: string
  gamesFinishRetry: string
  gamesAccuracyLabel: string
  gamesScoreLabel: string
  gamesCoinEarned: string
  gamesReviewTitle: string
  gamesPlayAgain: string
  gamesOtherGames: string
  profileTag: string
  profileTitle: string
  profileReadOnlyNote: string
  profileLanguage: string
  profileTheme: string
  profileThemeLight: string
  profileThemeDark: string
  profileGuide: string
  profileAdmin: string
  profileLogout: string
  screenShieldNotice: string
}

export const translations: Record<Language, TranslationKeys> = {
  UZ: {
    appName: 'lemo',
    eyebrowJourney: '30 kunlik o‘yinli podkast',
    authHeadline: 'Har kuni bir oz yaxshiroq.',
    authSubtitle:
      'Ertalab 08:00 va kechqurun 20:00 da ochiladigan audio podkastlar, jonli matn kuzatuvi, so‘z yodlash va 15 xil o‘yin.',
    authPrompt: 'Davom etish uchun Google hisobingiz bilan kiring',
    authLegal: 'Kirish orqali foydalanish shartlari va maxfiylik siyosatiga rozilik bildirasiz.',
    authConfigMissing: 'Google Client ID sozlanmagan. .env faylini tekshiring.',
    onboardingTag: 'LEMO QO‘LLANMA',
    onboardingStep1Title: 'Ertalab 08:00 va kechqurun 20:00',
    onboardingStep1Body:
      'Har kuni ikkita yangi audio dars navbatma-navbat ochiladi. Bir darsni tugatmasdan keyingisiga o‘tib bo‘lmaydi.',
    onboardingStep2Title: '5..1 sanoq, tezlik va so‘z yodlash',
    onboardingStep2Body:
      'Dars 5 dan 0 gacha sanab boshlanadi: audio matn bilan 1× → 1.5× → 2× → 2.5× tezlikda qo‘yiladi. Keyin so‘zlarni «Yodladim» qilasiz va dars 1× tezlikda qayta eshitiladi.',
    onboardingStep3Title: '15 xil o‘yin bilan mustahkamlang',
    onboardingStep3Body:
      'Yodlagan so‘zlaringiz asosida 15 xil o‘yin o‘ynang: tarjima, xotira, yozish, diktant, blitz, marafon va miks. Har bir muvaffaqiyatli raund uchun +1 coin beriladi.',
    onboardingNext: 'Keyingisi',
    onboardingStart: 'Boshlash',
    navPodcasts: 'Podkastlar',
    navTests: 'Testlar',
    navVocabulary: 'So‘zlar',
    navGames: 'O‘yinlar',
    navProfile: 'Profil',
    greeting: 'Xush kelibsiz',
    daysUnit: 'kun',
    streakLabel: 'tugallangan dars',
    todayLessons: 'Darslar xaritasi',
    morningLabel: 'Ertalab • 08:00',
    eveningLabel: 'Kechqurun • 20:00',
    dayLabel: 'Kun',
    unlockedStatus: 'Ochiq',
    lockedStatus: 'Yopiq',
    completedStatus: 'Tugallandi',
    inProgressStatus: 'Jarayonda',
    opensAt: 'Ochilish vaqti',
    resumeLesson: 'Darsni davom ettirish',
    startLesson: 'Darsni boshlash',
    reminderMorning: 'Ertalabki podkast ochildi! Bugungi birinchi darsni tinglashingiz mumkin.',
    reminderEvening: 'Kechki podkast ochildi (20:00)! Kechki darsni tinglang.',
    reminderActiveBanner: 'Tugallanmagan dars mavjud: avval joriy dars va so‘zlarni yakunlang.',
    playerSpeedLocked: 'Avtomatik tezlik (o‘zgartirib bo‘lmaydi)',
    playerStage1: '1-bosqich • 1× oddiy tezlik',
    playerStage2: '2-bosqich • 1.5× tezlik',
    playerStage3: '3-bosqich • 2× tezlik',
    playerStage4: '4-bosqich • 2.5× tezlik',
    playerStageVocab: '5-bosqich • So‘zlarni yodlang',
    playerStageFinal: 'Yakuniy bosqich • 1× qayta tinglash',
    countdownGetReady: 'Tayyorlaning, podkast boshlanmoqda...',
    audioListeningHint: 'Ovozni tinglab, matnni kuzatib boring',
    audioNoTextHint: 'Admin bu dars uchun matn kiritmagan.',
    playerNoVideoTitle: 'Audio podkast darsi',
    playerNoVideoDesc:
      'Admin hali audio fayl yuklamagan bo‘lsa ham, matn va dars taymeri bilan mashqni bajarishingiz mumkin.',
    playerDemoStart: 'Darsni ijro etish',
    playerFinishPass: 'Bosqichni yakunlash',
    playerMustFinishWarning: 'So‘zlarni yodlamasdan turib boshqa darslarga o‘ta olmaysiz.',
    vocabBannerTitle: 'PODKAST SO‘ZLARI',
    vocabInstruction:
      'Barcha so‘zlarni yodlab «Yodladim» tugmasini bosing. Shundan so‘ng dars 1× tezlikda qayta ochiladi.',
    vocabMarkWord: 'Yodlang',
    vocabMarkedWord: 'Yodladim',
    vocabAllMemorized: 'Barchasini yodladim → 1× qayta tinglash',
    finalReplayHint: 'Yodlangan so‘zlarni mustahkamlash uchun darsni 1× tezlikda qayta tinglang.',
    lessonCompletedCoin: 'Tabriklaymiz! +1 coin qo‘shildi',
    testsTag: 'BILIM SINOVI',
    testsTitle: 'Testlar',
    testsEmpty: 'Hozircha admin tomonidan test qo‘shilmagan.',
    testsSubmit: 'Javobni tekshirish',
    testsCorrect: 'To‘g‘ri javob!',
    testsWrong: 'Noto‘g‘ri javob',
    testsScore: 'To‘g‘ri javoblar',
    vocabTag: 'YODLANGAN SO‘ZLAR',
    vocabTitle: 'Vocabulary',
    vocabSearch: 'So‘z qidirish...',
    vocabTotalWords: 'Yodlangan',
    vocabMemorized: 'Darslar',
    vocabLessonsDone: 'Coinlar',
    vocabEmpty: 'Podkastlarni tinglab so‘zlarni yodlaganingizda, ular shu yerda saqlanadi.',
    gamesTag: 'SO‘Z MASHQLARI • 15 O‘YIN',
    gamesTitle: 'O‘yinlar',
    gamesSubtitle: 'Yodlagan so‘zlaringizni 15 xil usulda mustahkamlang',
    gamesLearnedPool: 'Yodlagan so‘zlarim',
    gamesStarterPool: 'Dars so‘zlari bilan mashq',
    gamesWordsCount: 'So‘zlar',
    gamesBestStreak: 'Eng uzun seriya',
    gamesRoundsDone: 'O‘yinlar',
    gamesNeedWordsTitle: 'Hali yodlangan so‘zlar yetarli emas',
    gamesNeedWordsDesc:
      'Avval podkast darsini yakunlab so‘zlarni yodlang yoki hozircha dars so‘zlari bilan mashq qilib ko‘ring.',
    gamesGoPodcasts: 'Podkastlarga o‘tish',
    gamesTryStarter: 'Dars so‘zlari bilan o‘ynash',
    gamesBackHub: 'O‘yinlar',
    gamesPlayBtn: 'O‘ynash',
    gamesRandomBtn: 'Tasodifiy o‘yin',
    gamesCatAll: 'Hammasi (15)',
    gamesCatTranslation: 'Tarjima',
    gamesCatMemory: 'Xotira',
    gamesCatWriting: 'Yozish',
    gamesCatSpeed: 'Tezlik',
    gamesCatListening: 'Eshitish',
    gamesQuizTitle: '1. Tarjima Quiz',
    gamesQuizDesc: 'Inglizcha ↔ O‘zbekcha tarjimani 4 variantdan toping',
    gamesReverseTitle: '2. Teskari Tarjima',
    gamesReverseDesc: 'O‘zbekcha ma’noga mos inglizcha so‘zni tanlang',
    gamesMatchTitle: '3. Juftlikni Top',
    gamesMatchDesc: 'So‘z va tarjima ustunlarini tezda juftlang',
    gamesHiddenMatchTitle: '4. Yopiq Xotira',
    gamesHiddenMatchDesc: 'Yopiq kartochkalarni ochib mos juftliklarni toping',
    gamesScrambleTitle: '5. Harflardan Yig‘',
    gamesScrambleDesc: 'Aralashtirilgan harflardan inglizcha so‘z tuzing',
    gamesFillBlankTitle: '6. Yashirin Harflar',
    gamesFillBlankDesc: 'So‘zdagi tushib qolgan harflarni to‘ldiring',
    gamesTypingTitle: '7. So‘zni Yoz',
    gamesTypingDesc: 'Tarjimaga qarab inglizcha so‘zni o‘zingiz yozing',
    gamesDictationTitle: '8. Audio Diktant',
    gamesDictationDesc: 'Talaffuzni tinglang va inglizcha so‘zni yozib chiqing',
    gamesListenTitle: '9. Eshitib Top',
    gamesListenDesc: 'Talaffuzni tinglang va 4 variantdan tarjimani tanlang',
    gamesBlitzTitle: '10. Tezkor Blitz',
    gamesBlitzDesc: '10 soniya ichida tarjima to‘g‘ri yoki xatoligini ayting',
    gamesOddOneTitle: '11. Xato Juftlikni Top',
    gamesOddOneDesc: '4 juftlik orasidan noto‘g‘ri tarjimani aniqlang',
    gamesHangmanTitle: '12. So‘z Qutqarish',
    gamesHangmanDesc: '6 ta jon bilan harf tanlab yashirin so‘zni oching',
    gamesFlipTitle: '13. Tez Flashcard',
    gamesFlipDesc: 'Kartochkani ag‘darib o‘zingizni tekshiring',
    gamesMarathonTitle: '14. 45s Marafon',
    gamesMarathonDesc: '45 soniya ichida iloji boricha ko‘p so‘z toping',
    gamesMixedTitle: '15. Katta Miks',
    gamesMixedDesc: 'Quiz, blitz, harf yig‘ish va eshitish aralash sinovi',
    gamesHintBtn: 'Yordam',
    gamesCheckBtn: 'Tekshirish',
    gamesClearBtn: 'Tozalash',
    gamesListenBtn: 'Tinglash',
    gamesSlowBtn: 'Sekin (0.75×)',
    gamesTrueBtn: 'To‘g‘ri',
    gamesFalseBtn: 'Noto‘g‘ri',
    gamesFlipRevealBtn: 'Tarjimasini ko‘rish',
    gamesKnewItBtn: 'Bildim',
    gamesStudyAgainBtn: 'Qaytaraman',
    gamesTypePlaceholder: 'Inglizcha so‘zni yozing...',
    gamesLivesLabel: 'Jon',
    gamesPromptPickTranslation: 'To‘g‘ri tarjimasini tanlang',
    gamesPromptPickWord: 'Inglizcha so‘zni toping',
    gamesPromptBuildWord: 'Ushbu tarjimaning inglizcha so‘zini yig‘ing',
    gamesPromptListenPick: 'Eshitgan so‘zingizning tarjimasini tanlang',
    gamesPromptIsCorrect: 'Bu tarjima to‘g‘rimi?',
    gamesPromptFillBlank: 'Tushib qolgan harflarni to‘ldiring',
    gamesPromptTypeWord: 'Ushbu tarjimaning inglizcha so‘zini yozing',
    gamesPromptDictation: 'Eshitgan so‘zingizni yozing',
    gamesPromptOddOne: 'Qaysi juftlik NOTO‘G‘RI?',
    gamesPromptHangman: 'Harflarni tanlab so‘zni oching',
    gamesPromptFlip: 'Ma’nosini eslang, so‘ng kartochkani ag‘daring',
    gamesPromptMarathon: 'Vaqt tugashidan oldin tez javob bering!',
    gamesMovesLabel: 'Urinish',
    gamesStreakLabel: 'Seriya',
    gamesFinishTitle: 'Raund yakunlandi!',
    gamesFinishGood: 'Ajoyib natija! So‘zlar yaxshi mustahkamlandi.',
    gamesFinishRetry: 'Yaxshi urinish! Xato so‘zlarni yana bir bor mashq qiling.',
    gamesAccuracyLabel: 'Aniqlik',
    gamesScoreLabel: 'Ball',
    gamesCoinEarned: '+1 coin qo‘shildi!',
    gamesReviewTitle: 'Mashq qilingan so‘zlar',
    gamesPlayAgain: 'Yana o‘ynash',
    gamesOtherGames: 'Barcha o‘yinlar',
    profileTag: 'GOOGLE PROFIL',
    profileTitle: 'Profil',
    profileReadOnlyNote: 'Profil ma’lumotlari Google’dan olingan va tahrirlanmaydi.',
    profileLanguage: 'Ilova tili',
    profileTheme: 'Ko‘rinish rejimi',
    profileThemeLight: 'Kunduzgi oq',
    profileThemeDark: 'Tungi rejim',
    profileGuide: 'Ilova qo‘llanmasi',
    profileAdmin: 'Admin panel',
    profileLogout: 'Profildan chiqish',
    screenShieldNotice: 'Himoyalangan rejim faol',
  },
  RU: {
    appName: 'lemo',
    eyebrowJourney: '30-дневный игровой подкаст',
    authHeadline: 'Каждый день немного лучше.',
    authSubtitle:
      'Утренние (08:00) и вечерние (20:00) аудио-подкасты с текстом, автоматическое ускорение, запоминание слов и 15 игр.',
    authPrompt: 'Войдите через Google аккаунт для начала',
    authLegal: 'Продолжая, вы принимаете условия использования и политику конфиденциальности.',
    authConfigMissing: 'Google Client ID не настроен. Проверьте файл .env.',
    onboardingTag: 'ГИД ПО LEMO',
    onboardingStep1Title: 'Утро 08:00 и Вечер 20:00',
    onboardingStep1Body:
      'Каждый день открываются два аудио-урока строго по очереди. Нельзя перейти к следующему уроку, не завершив текущий.',
    onboardingStep2Title: 'Отсчёт 5..1, скорость и слова',
    onboardingStep2Body:
      'Урок начинается с отсчёта от 5 до 0: аудио с текстом звучит на 1× → 1.5× → 2× → 2.5×. Затем вы учите слова и снова слушаете на 1×.',
    onboardingStep3Title: 'Закрепляйте слова в 15 играх',
    onboardingStep3Body:
      'Играйте в 15 разных игр по выученным словам: переводы, память, письмо, диктант, блиц, марафон и микс. За успешный раунд начисляется +1 коин.',
    onboardingNext: 'Далее',
    onboardingStart: 'Начать',
    navPodcasts: 'Подкасты',
    navTests: 'Тесты',
    navVocabulary: 'Словарь',
    navGames: 'Игры',
    navProfile: 'Профиль',
    greeting: 'Привет',
    daysUnit: 'дней',
    streakLabel: 'уроков пройдено',
    todayLessons: 'Карта уроков',
    morningLabel: 'Утро • 08:00',
    eveningLabel: 'Вечер • 20:00',
    dayLabel: 'День',
    unlockedStatus: 'Открыт',
    lockedStatus: 'Закрыт',
    completedStatus: 'Завершён',
    inProgressStatus: 'В процессе',
    opensAt: 'Откроется в',
    resumeLesson: 'Продолжить урок',
    startLesson: 'Начать урок',
    reminderMorning: 'Утренний подкаст открылся! Можете послушать первый урок.',
    reminderEvening: 'Вечерний подкаст открылся (20:00)! Послушайте вечерний урок.',
    reminderActiveBanner: 'Есть незавершённый урок: сначала закончите его и выучите слова.',
    playerSpeedLocked: 'Автоскорость (менять вручную нельзя)',
    playerStage1: 'Этап 1 • 1× обычная скорость',
    playerStage2: 'Этап 2 • 1.5× скорость',
    playerStage3: 'Этап 3 • 2× скорость',
    playerStage4: 'Этап 4 • 2.5× скорость',
    playerStageVocab: 'Этап 5 • Выучите слова',
    playerStageFinal: 'Финал • 1× повторное прослушивание',
    countdownGetReady: 'Приготовьтесь, подкаст начинается...',
    audioListeningHint: 'Слушайте аудио и следите за текстом',
    audioNoTextHint: 'Администратор пока не добавил текст к этому уроку.',
    playerNoVideoTitle: 'Аудио-урок подкаста',
    playerNoVideoDesc:
      'Даже если аудио ещё не загружено админом, можно пройти урок по тексту и встроенному таймеру.',
    playerDemoStart: 'Воспроизвести урок',
    playerFinishPass: 'Завершить этап',
    playerMustFinishWarning: 'Нельзя открыть другие уроки, пока не выучены слова этого урока.',
    vocabBannerTitle: 'СЛОВА ПОДКАСТА',
    vocabInstruction:
      'Отметьте все слова как выученные. После этого урок откроется ещё раз на скорости 1×.',
    vocabMarkWord: 'Учить',
    vocabMarkedWord: 'Выучено',
    vocabAllMemorized: 'Всё выучено → повтор 1×',
    finalReplayHint: 'Прослушайте урок ещё раз на скорости 1× для закрепления новых слов.',
    lessonCompletedCoin: 'Поздравляем! Начислен +1 коин',
    testsTag: 'ПРОВЕРКА ЗНАНИЙ',
    testsTitle: 'Тесты',
    testsEmpty: 'Администратор пока не добавил тесты.',
    testsSubmit: 'Проверить ответ',
    testsCorrect: 'Правильно!',
    testsWrong: 'Неправильно',
    testsScore: 'Верных ответов',
    vocabTag: 'ВЫУЧЕННЫЕ СЛОВА',
    vocabTitle: 'Словарь',
    vocabSearch: 'Поиск слова...',
    vocabTotalWords: 'Выучено',
    vocabMemorized: 'Уроков',
    vocabLessonsDone: 'Коины',
    vocabEmpty: 'После изучения слов в подкастах они появятся здесь.',
    gamesTag: 'ТРЕНИРОВКА СЛОВ • 15 ИГР',
    gamesTitle: 'Игры',
    gamesSubtitle: 'Закрепляйте выученные слова в 15 разных форматах',
    gamesLearnedPool: 'Мои выученные слова',
    gamesStarterPool: 'Слова из уроков',
    gamesWordsCount: 'Слов',
    gamesBestStreak: 'Лучшая серия',
    gamesRoundsDone: 'Игр',
    gamesNeedWordsTitle: 'Пока недостаточно выученных слов',
    gamesNeedWordsDesc:
      'Сначала пройдите урок и выучите слова или потренируйтесь на словах из доступных уроков.',
    gamesGoPodcasts: 'К подкастам',
    gamesTryStarter: 'Играть со словами уроков',
    gamesBackHub: 'Игры',
    gamesPlayBtn: 'Играть',
    gamesRandomBtn: 'Случайная игра',
    gamesCatAll: 'Все (15)',
    gamesCatTranslation: 'Перевод',
    gamesCatMemory: 'Память',
    gamesCatWriting: 'Письмо',
    gamesCatSpeed: 'Скорость',
    gamesCatListening: 'Слух',
    gamesQuizTitle: '1. Перевод-квиз',
    gamesQuizDesc: 'Выберите верный перевод из 4 вариантов (EN ↔ UZ)',
    gamesReverseTitle: '2. Обратный перевод',
    gamesReverseDesc: 'Найдите английское слово по его переводу',
    gamesMatchTitle: '3. Найди пару',
    gamesMatchDesc: 'Соедините столбцы английских слов и переводов',
    gamesHiddenMatchTitle: '4. Закрытая память',
    gamesHiddenMatchDesc: 'Открывайте закрытые карточки и ищите пары',
    gamesScrambleTitle: '5. Собери слово',
    gamesScrambleDesc: 'Составьте английское слово из перемешанных букв',
    gamesFillBlankTitle: '6. Пропуски букв',
    gamesFillBlankDesc: 'Вставьте пропущенные буквы в английское слово',
    gamesTypingTitle: '7. Напиши слово',
    gamesTypingDesc: 'Напечатайте английское слово по его переводу',
    gamesDictationTitle: '8. Аудио-диктант',
    gamesDictationDesc: 'Прослушайте произношение и запишите слово',
    gamesListenTitle: '9. На слух',
    gamesListenDesc: 'Прослушайте слово и выберите правильный перевод',
    gamesBlitzTitle: '10. Быстрый блиц',
    gamesBlitzDesc: 'Определите за 10 секунд, правильный ли перевод',
    gamesOddOneTitle: '11. Найди ошибку',
    gamesOddOneDesc: 'Выберите 1 неверную пару среди 4 вариантов',
    gamesHangmanTitle: '12. Спаси слово',
    gamesHangmanDesc: 'Откройте слово по буквам, имея 6 жизней',
    gamesFlipTitle: '13. Флеш-карты',
    gamesFlipDesc: 'Переворачивайте карточки и проверяйте себя',
    gamesMarathonTitle: '14. Марафон 45с',
    gamesMarathonDesc: 'Дайте максимум верных ответов за 45 секунд',
    gamesMixedTitle: '15. Большой микс',
    gamesMixedDesc: 'Смешанный раунд из квиза, блица, букв и слуха',
    gamesHintBtn: 'Подсказка',
    gamesCheckBtn: 'Проверить',
    gamesClearBtn: 'Очистить',
    gamesListenBtn: 'Слушать',
    gamesSlowBtn: 'Медленно (0.75×)',
    gamesTrueBtn: 'Верно',
    gamesFalseBtn: 'Неверно',
    gamesFlipRevealBtn: 'Показать перевод',
    gamesKnewItBtn: 'Знаю',
    gamesStudyAgainBtn: 'Повторить',
    gamesTypePlaceholder: 'Введите английское слово...',
    gamesLivesLabel: 'Жизни',
    gamesPromptPickTranslation: 'Выберите правильный перевод',
    gamesPromptPickWord: 'Найдите английское слово',
    gamesPromptBuildWord: 'Соберите слово по переводу',
    gamesPromptListenPick: 'Выберите перевод услышанного слова',
    gamesPromptIsCorrect: 'Этот перевод правильный?',
    gamesPromptFillBlank: 'Заполните пропущенные буквы',
    gamesPromptTypeWord: 'Напишите английское слово для перевода',
    gamesPromptDictation: 'Запишите услышанное слово',
    gamesPromptOddOne: 'Какая пара НЕВЕРНАЯ?',
    gamesPromptHangman: 'Угадайте слово по буквам',
    gamesPromptFlip: 'Вспомните перевод и переверните карту',
    gamesPromptMarathon: 'Отвечайте быстро, пока не вышло время!',
    gamesMovesLabel: 'Попыток',
    gamesStreakLabel: 'Серия',
    gamesFinishTitle: 'Раунд завершён!',
    gamesFinishGood: 'Отличный результат! Слова отлично закреплены.',
    gamesFinishRetry: 'Хорошая попытка! Повторите слова с ошибками.',
    gamesAccuracyLabel: 'Точность',
    gamesScoreLabel: 'Счёт',
    gamesCoinEarned: '+1 коин начислен!',
    gamesReviewTitle: 'Слова в раунде',
    gamesPlayAgain: 'Играть снова',
    gamesOtherGames: 'Все игры',
    profileTag: 'GOOGLE ПРОФИЛЬ',
    profileTitle: 'Профиль',
    profileReadOnlyNote: 'Данные профиля получены из Google и не подлежат изменению.',
    profileLanguage: 'Язык приложения',
    profileTheme: 'Тема оформления',
    profileThemeLight: 'Светлая белая',
    profileThemeDark: 'Тёмная',
    profileGuide: 'Руководство по приложению',
    profileAdmin: 'Админ панель',
    profileLogout: 'Выйти из аккаунта',
    screenShieldNotice: 'Режим защиты активен',
  },
  EN: {
    appName: 'lemo',
    eyebrowJourney: '30-day gamified podcast',
    authHeadline: 'A little better every day.',
    authSubtitle:
      'Morning (08:00) and evening (20:00) audio podcasts with live text tracking, automatic speed stages, word mastery, and 15 games.',
    authPrompt: 'Sign in with your Google account to begin',
    authLegal: 'By continuing you agree to our Terms of Use and Privacy Policy.',
    authConfigMissing: 'Google Client ID is not configured. Check your .env file.',
    onboardingTag: 'LEMO GUIDE',
    onboardingStep1Title: 'Morning 08:00 & Evening 20:00',
    onboardingStep1Body:
      'Two audio lessons unlock daily in strict sequence. You must complete the current lesson before opening the next one.',
    onboardingStep2Title: '5..1 countdown, speed & words',
    onboardingStep2Body:
      'Each lesson counts down 5 to 0, then plays audio with text at 1× → 1.5× → 2× → 2.5×. After memorizing words, replay at 1×.',
    onboardingStep3Title: 'Reinforce with 15 games',
    onboardingStep3Body:
      'Play 15 distinct games with your memorized words: translation, memory, spelling, dictation, blitz, marathon, and mixed mode. Earn +1 coin per successful round.',
    onboardingNext: 'Next',
    onboardingStart: 'Start journey',
    navPodcasts: 'Podcasts',
    navTests: 'Tests',
    navVocabulary: 'Vocabulary',
    navGames: 'Games',
    navProfile: 'Profile',
    greeting: 'Welcome back',
    daysUnit: 'days',
    streakLabel: 'lessons completed',
    todayLessons: 'Journey map',
    morningLabel: 'Morning • 08:00',
    eveningLabel: 'Evening • 20:00',
    dayLabel: 'Day',
    unlockedStatus: 'Open',
    lockedStatus: 'Locked',
    completedStatus: 'Completed',
    inProgressStatus: 'In progress',
    opensAt: 'Opens at',
    resumeLesson: 'Resume lesson',
    startLesson: 'Start lesson',
    reminderMorning: 'Morning podcast is open! Your morning lesson is ready.',
    reminderEvening: 'Evening podcast is open (20:00)! Listen to your evening lesson.',
    reminderActiveBanner: 'Unfinished lesson in progress: finish memorizing words to unlock the next.',
    playerSpeedLocked: 'Automatic speed (manual change disabled)',
    playerStage1: 'Stage 1 • 1× normal speed',
    playerStage2: 'Stage 2 • 1.5× speed',
    playerStage3: 'Stage 3 • 2× speed',
    playerStage4: 'Stage 4 • 2.5× speed',
    playerStageVocab: 'Stage 5 • Memorize words',
    playerStageFinal: 'Final stage • 1× clear replay',
    countdownGetReady: 'Get ready, starting lesson...',
    audioListeningHint: 'Listen to the audio and follow the text',
    audioNoTextHint: 'No script text has been added to this lesson yet.',
    playerNoVideoTitle: 'Audio podcast lesson',
    playerNoVideoDesc:
      'Even before an audio file is uploaded by admin, you can read the script and complete the guided timer.',
    playerDemoStart: 'Play lesson',
    playerFinishPass: 'Finish stage',
    playerMustFinishWarning: 'You cannot open other lessons until you mark all words memorized.',
    vocabBannerTitle: 'LESSON VOCABULARY',
    vocabInstruction:
      'Mark every word as memorized. Afterward, the lesson replays once more at 1× speed.',
    vocabMarkWord: 'Memorize',
    vocabMarkedWord: 'Memorized',
    vocabAllMemorized: 'All memorized → 1× replay',
    finalReplayHint: 'Listen one final time at 1× speed to reinforce the words you learned.',
    lessonCompletedCoin: 'Well done! +1 coin added',
    testsTag: 'KNOWLEDGE CHECK',
    testsTitle: 'Tests',
    testsEmpty: 'No tests have been published by the admin yet.',
    testsSubmit: 'Submit answer',
    testsCorrect: 'Correct!',
    testsWrong: 'Incorrect',
    testsScore: 'Correct answers',
    vocabTag: 'MEMORIZED WORDS',
    vocabTitle: 'Vocabulary',
    vocabSearch: 'Search words...',
    vocabTotalWords: 'Memorized',
    vocabMemorized: 'Lessons',
    vocabLessonsDone: 'Coins',
    vocabEmpty: 'Words you memorize after finishing podcasts will appear here.',
    gamesTag: 'WORD PRACTICE • 15 GAMES',
    gamesTitle: 'Games',
    gamesSubtitle: 'Strengthen your memorized vocabulary in 15 distinct ways',
    gamesLearnedPool: 'My memorized words',
    gamesStarterPool: 'Lesson word pool',
    gamesWordsCount: 'Words',
    gamesBestStreak: 'Best streak',
    gamesRoundsDone: 'Rounds',
    gamesNeedWordsTitle: 'Not enough memorized words yet',
    gamesNeedWordsDesc:
      'Complete a podcast lesson and memorize its words first, or practice with the starter lesson vocabulary.',
    gamesGoPodcasts: 'Go to Podcasts',
    gamesTryStarter: 'Practice lesson words',
    gamesBackHub: 'Games',
    gamesPlayBtn: 'Play',
    gamesRandomBtn: 'Random game',
    gamesCatAll: 'All (15)',
    gamesCatTranslation: 'Translation',
    gamesCatMemory: 'Memory',
    gamesCatWriting: 'Writing',
    gamesCatSpeed: 'Speed',
    gamesCatListening: 'Listening',
    gamesQuizTitle: '1. Translation Quiz',
    gamesQuizDesc: 'Pick the right translation from 4 options (EN ↔ UZ)',
    gamesReverseTitle: '2. Reverse Quiz',
    gamesReverseDesc: 'See the meaning and pick the right English word',
    gamesMatchTitle: '3. Memory Match',
    gamesMatchDesc: 'Pair each English word with its matching translation',
    gamesHiddenMatchTitle: '4. Hidden Pairs',
    gamesHiddenMatchDesc: 'Flip hidden cards to uncover matching word pairs',
    gamesScrambleTitle: '5. Word Builder',
    gamesScrambleDesc: 'Assemble scrambled letters into the right word',
    gamesFillBlankTitle: '6. Missing Letters',
    gamesFillBlankDesc: 'Fill in the missing letters of each English word',
    gamesTypingTitle: '7. Type the Word',
    gamesTypingDesc: 'Type the English word yourself from its translation',
    gamesDictationTitle: '8. Audio Dictation',
    gamesDictationDesc: 'Listen to the pronunciation and spell the word',
    gamesListenTitle: '9. Audio Pick',
    gamesListenDesc: 'Listen to the pronunciation and choose the meaning',
    gamesBlitzTitle: '10. Speed Blitz',
    gamesBlitzDesc: 'Decide within 10 seconds if the translation is true or false',
    gamesOddOneTitle: '11. Spot the Mistake',
    gamesOddOneDesc: 'Find the 1 mismatched word pair among 4 options',
    gamesHangmanTitle: '12. Word Rescue',
    gamesHangmanDesc: 'Guess letters from A–Z before 6 lives run out',
    gamesFlipTitle: '13. Flashcards',
    gamesFlipDesc: 'Flip cards to test recall and mark words to review',
    gamesMarathonTitle: '14. 45s Marathon',
    gamesMarathonDesc: 'Answer as many words as possible in 45 seconds',
    gamesMixedTitle: '15. Grand Mix',
    gamesMixedDesc: 'A dynamic mix of quiz, blitz, scramble, and audio',
    gamesHintBtn: 'Hint',
    gamesCheckBtn: 'Check',
    gamesClearBtn: 'Clear',
    gamesListenBtn: 'Listen',
    gamesSlowBtn: 'Slow (0.75×)',
    gamesTrueBtn: 'True',
    gamesFalseBtn: 'False',
    gamesFlipRevealBtn: 'Reveal translation',
    gamesKnewItBtn: 'Got it',
    gamesStudyAgainBtn: 'Review again',
    gamesTypePlaceholder: 'Type the English word...',
    gamesLivesLabel: 'Lives',
    gamesPromptPickTranslation: 'Choose the correct translation',
    gamesPromptPickWord: 'Find the English word',
    gamesPromptBuildWord: 'Build the English word for this translation',
    gamesPromptListenPick: 'Select the translation of the word you heard',
    gamesPromptIsCorrect: 'Is this translation correct?',
    gamesPromptFillBlank: 'Fill in the missing letters',
    gamesPromptTypeWord: 'Type the English word for this translation',
    gamesPromptDictation: 'Type the word you heard',
    gamesPromptOddOne: 'Which pair is WRONG?',
    gamesPromptHangman: 'Pick letters to reveal the word',
    gamesPromptFlip: 'Recall the meaning, then flip the card',
    gamesPromptMarathon: 'Answer quickly before the timer hits zero!',
    gamesMovesLabel: 'Moves',
    gamesStreakLabel: 'Streak',
    gamesFinishTitle: 'Round complete!',
    gamesFinishGood: 'Great job! Your vocabulary recall is getting stronger.',
    gamesFinishRetry: 'Nice try! Review any missed words and play again.',
    gamesAccuracyLabel: 'Accuracy',
    gamesScoreLabel: 'Score',
    gamesCoinEarned: '+1 coin earned!',
    gamesReviewTitle: 'Words practiced',
    gamesPlayAgain: 'Play again',
    gamesOtherGames: 'All games',
    profileTag: 'GOOGLE PROFILE',
    profileTitle: 'Profile',
    profileReadOnlyNote: 'Profile details come from Google and cannot be edited.',
    profileLanguage: 'App language',
    profileTheme: 'Appearance',
    profileThemeLight: 'Light white',
    profileThemeDark: 'Dark mode',
    profileGuide: 'App walkthrough',
    profileAdmin: 'Admin panel',
    profileLogout: 'Sign out',
    screenShieldNotice: 'Protected mode active',
  },
  TR: {
    appName: 'lemo',
    eyebrowJourney: '30 günlük oyunlu podcast',
    authHeadline: 'Her gün biraz daha iyi.',
    authSubtitle:
      'Sabah 08:00 ve akşam 20:00 sesli dersleri, canlı metin takibi, otomatik hız aşamaları, kelime ezberleme ve 15 oyun.',
    authPrompt: 'Başlamak için Google hesabınızla giriş yapın',
    authLegal: 'Devam ederek Kullanım Şartları ve Gizlilik Politikasını kabul etmiş olursunuz.',
    authConfigMissing: 'Google Client ID ayarlanmamış. .env dosyasını kontrol edin.',
    onboardingTag: 'LEMO REHBERİ',
    onboardingStep1Title: 'Sabah 08:00 ve Akşam 20:00',
    onboardingStep1Body:
      'Her gün sırayla iki yeni sesli ders açılır. Mevcut dersi bitirmeden diğer derslere geçemezsiniz.',
    onboardingStep2Title: '5..1 geri sayım, hız ve kelimeler',
    onboardingStep2Body:
      'Ders 5’ten 0’a sayarak başlar: ses ve metin 1× → 1.5× → 2× → 2.5× hızında oynar. Kelimeleri ezberledikten sonra 1× hızında tekrar dinlersiniz.',
    onboardingStep3Title: '15 oyunla kelimeleri pekiştirin',
    onboardingStep3Body:
      'Ezberlediğiniz kelimelerle 15 farklı oyun oynayın: çeviri, hafıza, yazım, dikte, blitz, maraton ve karma mod. Başarılı her tur +1 coin kazandırır.',
    onboardingNext: 'İleri',
    onboardingStart: 'Başla',
    navPodcasts: 'Podcastler',
    navTests: 'Testler',
    navVocabulary: 'Kelimeler',
    navGames: 'Oyunlar',
    navProfile: 'Profil',
    greeting: 'Hoş geldiniz',
    daysUnit: 'gün',
    streakLabel: 'tamamlanan ders',
    todayLessons: 'Ders haritası',
    morningLabel: 'Sabah • 08:00',
    eveningLabel: 'Akşam • 20:00',
    dayLabel: 'Gün',
    unlockedStatus: 'Açık',
    lockedStatus: 'Kilitli',
    completedStatus: 'Tamamlandı',
    inProgressStatus: 'Devam ediyor',
    opensAt: 'Açılış saati',
    resumeLesson: 'Derse devam et',
    startLesson: 'Dersi başlat',
    reminderMorning: 'Sabah podcasti açıldı! İlk dersinizi dinleyebilirsiniz.',
    reminderEvening: 'Akşam podcasti açıldı (20:00)! Akşam dersini dinleyin.',
    reminderActiveBanner: 'Tamamlanmamış ders var: devam etmek için kelimeleri ezberleyin.',
    playerSpeedLocked: 'Otomatik hız (elle değiştirilemez)',
    playerStage1: '1. Aşama • 1× normal hız',
    playerStage2: '2. Aşama • 1.5× hız',
    playerStage3: '3. Aşama • 2× hız',
    playerStage4: '4. Aşama • 2.5× hız',
    playerStageVocab: '5. Aşama • Kelimeleri ezberle',
    playerStageFinal: 'Son aşama • 1× tekrar dinle',
    countdownGetReady: 'Hazırlanın, ders başlıyor...',
    audioListeningHint: 'Sesi dinleyin ve metni takip edin',
    audioNoTextHint: 'Yönetici henüz bu ders için metin eklemedi.',
    playerNoVideoTitle: 'Sesli podcast dersi',
    playerNoVideoDesc:
      'Yönetici henüz ses yüklemediyse bile metin ve zamanlayıcı ile devam edebilirsiniz.',
    playerDemoStart: 'Dersi oynat',
    playerFinishPass: 'Aşamayı tamamla',
    playerMustFinishWarning: 'Kelimeleri ezberlemeden diğer derslere geçemezsiniz.',
    vocabBannerTitle: 'DERS KELİMELERİ',
    vocabInstruction:
      'Tüm kelimeleri ezberledim olarak işaretleyin. Sonrasında ders 1× hızında tekrar açılır.',
    vocabMarkWord: 'Ezberle',
    vocabMarkedWord: 'Ezberledim',
    vocabAllMemorized: 'Hepsini ezberledim → 1× tekrar',
    finalReplayHint: 'Öğrendiğiniz kelimeleri pekiştirmek için dersi son kez 1× hızında dinleyin.',
    lessonCompletedCoin: 'Tebrikler! +1 coin eklendi',
    testsTag: 'BİLGİ TESTİ',
    testsTitle: 'Testler',
    testsEmpty: 'Yönetici tarafından henüz test eklenmedi.',
    testsSubmit: 'Cevabı kontrol et',
    testsCorrect: 'Doğru cevap!',
    testsWrong: 'Yanlış cevap',
    testsScore: 'Doğru sayısı',
    vocabTag: 'EZBERLENEN KELİMELER',
    vocabTitle: 'Kelimeler',
    vocabSearch: 'Kelime ara...',
    vocabTotalWords: 'Ezberlenen',
    vocabMemorized: 'Dersler',
    vocabLessonsDone: 'Coinler',
    vocabEmpty: 'Podcastlerden ezberlediğiniz kelimeler burada birikir.',
    gamesTag: 'KELİME PRATİĞİ • 15 OYUN',
    gamesTitle: 'Oyunlar',
    gamesSubtitle: 'Ezberlediğiniz kelimeleri 15 farklı oyunla pekiştirin',
    gamesLearnedPool: 'Ezberlediğim kelimeler',
    gamesStarterPool: 'Ders kelimeleriyle pratik',
    gamesWordsCount: 'Kelime',
    gamesBestStreak: 'En iyi seri',
    gamesRoundsDone: 'Oyun',
    gamesNeedWordsTitle: 'Henüz yeterli ezberlenen kelime yok',
    gamesNeedWordsDesc:
      'Önce bir podcast dersini tamamlayıp kelimeleri ezberleyin veya ders kelimeleriyle pratik yapın.',
    gamesGoPodcasts: 'Podcastlere git',
    gamesTryStarter: 'Ders kelimeleriyle oyna',
    gamesBackHub: 'Oyunlar',
    gamesPlayBtn: 'Oyna',
    gamesRandomBtn: 'Rastgele oyun',
    gamesCatAll: 'Tümü (15)',
    gamesCatTranslation: 'Çeviri',
    gamesCatMemory: 'Hafıza',
    gamesCatWriting: 'Yazım',
    gamesCatSpeed: 'Hız',
    gamesCatListening: 'Dinleme',
    gamesQuizTitle: '1. Çeviri Testi',
    gamesQuizDesc: '4 seçenek arasından doğru çeviriyi bulun (EN ↔ UZ)',
    gamesReverseTitle: '2. Ters Çeviri',
    gamesReverseDesc: 'Anlama bakarak doğru İngilizce kelimeyi seçin',
    gamesMatchTitle: '3. Eşleştirme',
    gamesMatchDesc: 'İngilizce kelimeleri doğru anlamlarıyla eşleştirin',
    gamesHiddenMatchTitle: '4. Gizli Hafıza',
    gamesHiddenMatchDesc: 'Kapalı kartları açarak eşleşen çiftleri bulun',
    gamesScrambleTitle: '5. Harf Dizme',
    gamesScrambleDesc: 'Karışık harflerden doğru İngilizce kelimeyi oluşturun',
    gamesFillBlankTitle: '6. Eksik Harfler',
    gamesFillBlankDesc: 'Kelimedeki eksik harfleri tamamlayın',
    gamesTypingTitle: '7. Kelimeyi Yaz',
    gamesTypingDesc: 'Anlamına bakarak İngilizce kelimeyi kendiniz yazın',
    gamesDictationTitle: '8. Sesli Dikte',
    gamesDictationDesc: 'Telaffuzu dinleyin ve duyduğunuz kelimeyi yazın',
    gamesListenTitle: '9. Dinle ve Bul',
    gamesListenDesc: 'Telaffuzu dinleyin ve doğru çeviriyi seçin',
    gamesBlitzTitle: '10. Hızlı Blitz',
    gamesBlitzDesc: '10 saniye içinde çevirinin doğru olup olmadığını seçin',
    gamesOddOneTitle: '11. Hatayı Bul',
    gamesOddOneDesc: '4 çift arasından yanlış eşleşeni bulun',
    gamesHangmanTitle: '12. Kelime Kurtar',
    gamesHangmanDesc: '6 canla harf seçerek gizli kelimeyi açın',
    gamesFlipTitle: '13. Flashcard',
    gamesFlipDesc: 'Kartları çevirip bilginizi test edin',
    gamesMarathonTitle: '14. 45sn Maraton',
    gamesMarathonDesc: '45 saniye içinde olabildiğince çok kelime bilin',
    gamesMixedTitle: '15. Büyük Karma',
    gamesMixedDesc: 'Test, blitz, harf dizme ve dinleme karışık turu',
    gamesHintBtn: 'İpucu',
    gamesCheckBtn: 'Kontrol et',
    gamesClearBtn: 'Temizle',
    gamesListenBtn: 'Dinle',
    gamesSlowBtn: 'Yavaş (0.75×)',
    gamesTrueBtn: 'Doğru',
    gamesFalseBtn: 'Yanlış',
    gamesFlipRevealBtn: 'Çeviriyi gör',
    gamesKnewItBtn: 'Bildim',
    gamesStudyAgainBtn: 'Tekrar et',
    gamesTypePlaceholder: 'İngilizce kelimeyi yazın...',
    gamesLivesLabel: 'Can',
    gamesPromptPickTranslation: 'Doğru çeviriyi seçin',
    gamesPromptPickWord: 'İngilizce kelimeyi bulun',
    gamesPromptBuildWord: 'Bu anlamın İngilizce kelimesini kurun',
    gamesPromptListenPick: 'Duyduğunuz kelimenin çevirisini seçin',
    gamesPromptIsCorrect: 'Bu çeviri doğru mu?',
    gamesPromptFillBlank: 'Eksik harfleri doldurun',
    gamesPromptTypeWord: 'Bu anlamın İngilizce kelimesini yazın',
    gamesPromptDictation: 'Duyduğunuz kelimeyi yazın',
    gamesPromptOddOne: 'Hangi eşleşme YANLIŞ?',
    gamesPromptHangman: 'Harfleri seçerek kelimeyi açın',
    gamesPromptFlip: 'Anlamını hatırlayın, sonra kartı çevirin',
    gamesPromptMarathon: 'Süre dolmadan hızlıca yanıtlayın!',
    gamesMovesLabel: 'Hamle',
    gamesStreakLabel: 'Seri',
    gamesFinishTitle: 'Tur tamamlandı!',
    gamesFinishGood: 'Harika! Kelimeler hafızanızda daha da güçlendi.',
    gamesFinishRetry: 'Güzel deneme! Hatalı kelimeleri tekrar edin.',
    gamesAccuracyLabel: 'Doğruluk',
    gamesScoreLabel: 'Puan',
    gamesCoinEarned: '+1 coin eklendi!',
    gamesReviewTitle: 'Çalışılan kelimeler',
    gamesPlayAgain: 'Tekrar oyna',
    gamesOtherGames: 'Tüm oyunlar',
    profileTag: 'GOOGLE PROFİLİ',
    profileTitle: 'Profil',
    profileReadOnlyNote: 'Profil bilgileri Google üzerinden alınır ve düzenlenemez.',
    profileLanguage: 'Uygulama dili',
    profileTheme: 'Görünüm modu',
    profileThemeLight: 'Gündüz beyaz',
    profileThemeDark: 'Gece modu',
    profileGuide: 'Uygulama rehberi',
    profileAdmin: 'Admin paneli',
    profileLogout: 'Çıkış yap',
    screenShieldNotice: 'Korumalı mod aktif',
  },
}
