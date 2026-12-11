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
  navGifts: string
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
  giftsTag: string
  giftsTitle: string
  giftsBalance: string
  giftsGiveBtn: string
  giftsNotEnough: string
  giftsPhoneTitle: string
  giftsPhoneDesc: string
  giftsPhonePlaceholder: string
  giftsSendBtn: string
  giftsSuccessTitle: string
  giftsSuccessDesc: string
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
      'Ertalab 08:00 va kechqurun 20:00 da ochiladigan audio podkastlar, jonli matn kuzatuvi, so‘z yodlash va sovg‘alar.',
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
    onboardingStep3Title: 'Coinlar yig‘ing va sovg‘a oling',
    onboardingStep3Body:
      'Har bir tugatilgan podkast uchun +1 coin beriladi. So‘z boyligingizni oshiring va Sovg‘alar bo‘limidan buyurtma bering.',
    onboardingNext: 'Keyingisi',
    onboardingStart: 'Boshlash',
    navPodcasts: 'Podkastlar',
    navTests: 'Testlar',
    navVocabulary: 'So‘zlar',
    navGifts: 'Sovg‘alar',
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
    playerNoVideoDesc: 'Admin hali audio fayl yuklamagan bo‘lsa ham, matn va dars taymeri bilan mashqni bajarishingiz mumkin.',
    playerDemoStart: 'Darsni ijro etish',
    playerFinishPass: 'Bosqichni yakunlash',
    playerMustFinishWarning: 'So‘zlarni yodlamasdan turib boshqa darslarga o‘ta olmaysiz.',
    vocabBannerTitle: 'PODKAST SO‘ZLARI',
    vocabInstruction: 'Barcha so‘zlarni yodlab «Yodladim» tugmasini bosing. Shundan so‘ng dars 1× tezlikda qayta ochiladi.',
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
    giftsTag: 'MUKOFOTLAR',
    giftsTitle: 'Sovg‘alar',
    giftsBalance: 'Sizning balansingiz',
    giftsGiveBtn: 'Berish',
    giftsNotEnough: 'Coin yetmaydi',
    giftsPhoneTitle: 'Telefon raqamingizni kiriting',
    giftsPhoneDesc: 'Telefon raqamingizni kiriting, biz siz bilan bog‘lanamiz.',
    giftsPhonePlaceholder: '+998 90 123 45 67',
    giftsSendBtn: 'Yuborish',
    giftsSuccessTitle: 'Buyurtma yuborildi!',
    giftsSuccessDesc: 'Ma’lumotlaringiz adminga yuborildi. Tez orada siz bilan bog‘lanamiz.',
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
      'Утренние (08:00) и вечерние (20:00) аудио-подкасты с текстом, автоматическое ускорение, запоминание слов и подарки.',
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
    onboardingStep3Title: 'Собирайте монеты и подарки',
    onboardingStep3Body:
      'За каждый завершённый подкаст начисляется +1 коин. Учите слова и заказывайте подарки.',
    onboardingNext: 'Далее',
    onboardingStart: 'Начать',
    navPodcasts: 'Подкасты',
    navTests: 'Тесты',
    navVocabulary: 'Словарь',
    navGifts: 'Подарки',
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
    playerNoVideoDesc: 'Даже если аудио ещё не загружено админом, можно пройти урок по тексту и встроенному таймеру.',
    playerDemoStart: 'Воспроизвести урок',
    playerFinishPass: 'Завершить этап',
    playerMustFinishWarning: 'Нельзя открыть другие уроки, пока не выучены слова этого урока.',
    vocabBannerTitle: 'СЛОВА ПОДКАСТА',
    vocabInstruction: 'Отметьте все слова как выученные. После этого урок откроется ещё раз на скорости 1×.',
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
    giftsTag: 'НАГРАДЫ',
    giftsTitle: 'Подарки',
    giftsBalance: 'Ваш баланс',
    giftsGiveBtn: 'Заказать',
    giftsNotEnough: 'Недостаточно',
    giftsPhoneTitle: 'Введите номер телефона',
    giftsPhoneDesc: 'Телефонный номер нужен, чтобы мы могли связаться с вами.',
    giftsPhonePlaceholder: '+998 90 123 45 67',
    giftsSendBtn: 'Отправить',
    giftsSuccessTitle: 'Заказ отправлен!',
    giftsSuccessDesc: 'Данные переданы администратору. Мы скоро свяжемся с вами.',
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
      'Morning (08:00) and evening (20:00) audio podcasts with live text tracking, automatic speed stages, word mastery, and rewards.',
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
    onboardingStep3Title: 'Earn coins & Claim gifts',
    onboardingStep3Body:
      'Every completed podcast rewards +1 coin. Build your vocabulary and order gifts.',
    onboardingNext: 'Next',
    onboardingStart: 'Start journey',
    navPodcasts: 'Podcasts',
    navTests: 'Tests',
    navVocabulary: 'Vocabulary',
    navGifts: 'Gifts',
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
    playerNoVideoDesc: 'Even before an audio file is uploaded by admin, you can read the script and complete the guided timer.',
    playerDemoStart: 'Play lesson',
    playerFinishPass: 'Finish stage',
    playerMustFinishWarning: 'You cannot open other lessons until you mark all words memorized.',
    vocabBannerTitle: 'LESSON VOCABULARY',
    vocabInstruction: 'Mark every word as memorized. Afterward, the lesson replays once more at 1× speed.',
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
    giftsTag: 'REWARDS',
    giftsTitle: 'Gifts',
    giftsBalance: 'Your balance',
    giftsGiveBtn: 'Order',
    giftsNotEnough: 'Not enough coins',
    giftsPhoneTitle: 'Enter your phone number',
    giftsPhoneDesc: 'Enter your phone number and we will contact you shortly.',
    giftsPhonePlaceholder: '+998 90 123 45 67',
    giftsSendBtn: 'Send',
    giftsSuccessTitle: 'Order submitted!',
    giftsSuccessDesc: 'Your order has been sent to the admin. We will contact you soon.',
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
      'Sabah 08:00 ve akşam 20:00 sesli dersleri, canlı metin takibi, otomatik hız aşamaları, kelime ezberleme ve hediyeler.',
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
    onboardingStep3Title: 'Coin biriktirin ve hediye alın',
    onboardingStep3Body:
      'Tamamlanan her podcast +1 coin kazandırır. Kelime bankanızı büyütün ve hediyeler sipariş edin.',
    onboardingNext: 'İleri',
    onboardingStart: 'Başla',
    navPodcasts: 'Podcastler',
    navTests: 'Testler',
    navVocabulary: 'Kelimeler',
    navGifts: 'Hediyeler',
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
    playerNoVideoDesc: 'Yönetici henüz ses yüklemediyse bile metin ve zamanlayıcı ile devam edebilirsiniz.',
    playerDemoStart: 'Dersi oynat',
    playerFinishPass: 'Aşamayı tamamla',
    playerMustFinishWarning: 'Kelimeleri ezberlemeden diğer derslere geçemezsiniz.',
    vocabBannerTitle: 'DERS KELİMELERİ',
    vocabInstruction: 'Tüm kelimeleri ezberledim olarak işaretleyin. Sonrasında ders 1× hızında tekrar açılır.',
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
    giftsTag: 'ÖDÜLLER',
    giftsTitle: 'Hediyeler',
    giftsBalance: 'Bakiyeniz',
    giftsGiveBtn: 'Al',
    giftsNotEnough: 'Coin yetersiz',
    giftsPhoneTitle: 'Telefon numaranızı girin',
    giftsPhoneDesc: 'Telefon numaranızı girin, sizinle iletişime geçeceğiz.',
    giftsPhonePlaceholder: '+998 90 123 45 67',
    giftsSendBtn: 'Gönder',
    giftsSuccessTitle: 'Sipariş alındı!',
    giftsSuccessDesc: 'Bilgileriniz yöneticiye iletildi. En kısa sürede size ulaşacağız.',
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
