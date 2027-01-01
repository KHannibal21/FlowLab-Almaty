/**
 * FlowLab Almaty — i18n (kk / ru / en).
 *
 * Senior-notes:
 * 1. `ru` — source of truth: `TranslationKey` выводится из него, поэтому
 *    словари `kk` и `en` обязаны содержать ВСЕ ключи (compile-time гарантия).
 * 2. Fallback-цепочка: запрошенный язык → ru → en → сам ключ.
 * 3. Локаль персистится в AsyncStorage; при первом запуске берётся язык устройства.
 * 4. `useI18n()` — для React-компонентов (реактивно), `t()` — для кода вне React.
 * 5. Интерполяция: t('common.reportsCount', { count: 12 }).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, Platform } from 'react-native';
import { useCallback } from 'react';
import { create } from 'zustand';

/* -------------------------------------------------------------------------- */
/*                                   Локали                                   */
/* -------------------------------------------------------------------------- */

export type AppLocale = 'kk' | 'ru' | 'en';

export const SUPPORTED_LOCALES: readonly AppLocale[] = ['kk', 'ru', 'en'] as const;

export const DEFAULT_LOCALE: AppLocale = 'kk';

const STORAGE_KEY = 'flowlab.locale';

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/* -------------------------------------------------------------------------- */
/*                                Русский словарь                             */
/* -------------------------------------------------------------------------- */

const ru = {
  'app.name': 'FlowLab Almaty',
  'app.tagline': 'Сначала понять причину. Затем менять город.',

  'tabs.home': 'Главная',
  'tabs.map': 'Карта',
  'tabs.history': 'История',
  'tabs.analytics': 'Аналитика',
  'tabs.settings': 'Настройки',

  'settings.title': 'Настройки',
  'settings.languageDesc': 'Выберите язык приложения',
  'settings.theme': 'Тема оформления',
  'settings.themeDesc': 'Настройте внешний вид приложения',
  'settings.themeSystem': 'Системная тема',
  'settings.themeLight': 'Светлая тема',
  'settings.themeDark': 'Тёмная тема',
  'settings.demoData': 'Демонстрационные данные',
  'settings.demoDataDesc': 'Управление тестовыми сообщениями',
  'settings.resetDemo': 'Сбросить демо-данные',
  'settings.resetDemoConfirm': 'Все текущие сообщения будут заменены демонстрационными. Продолжить?',
  'settings.cache': 'Кэш и хранилище',
  'settings.cacheDesc': 'Очистить сохранённые AI-результаты',
  'settings.clearCache': 'Очистить AI-кэш',
  'settings.clearCacheSuccess': 'AI-кэш очищен ✅',
  'settings.wipe': 'Очистить все данные',
  'settings.wipeDesc': 'Удалить все сообщения, кластеры и AI-анализ',
  'settings.wipeConfirm': 'Все данные будут удалены безвозвратно. Продолжить?',
  'settings.version': 'Версия приложения',
  'settings.about': 'О проекте',
  'settings.aboutText': 'FlowLab Almaty — мобильный прототип для выявления повторяющихся транспортных проблем города.',

  'common.loading': 'Загрузка…',
  'common.retry': 'Повторить',
  'common.refresh': 'Обновить',
  'common.cancel': 'Отмена',
  'common.save': 'Сохранить',
  'common.delete': 'Удалить',
  'common.edit': 'Изменить',
  'common.close': 'Закрыть',
  'common.back': 'Назад',
  'common.apply': 'Применить',
  'common.reset': 'Сбросить',
  'common.search': 'Поиск',
  'common.filter': 'Фильтр',
  'common.all': 'Все',
  'common.details': 'Подробнее',
  'common.category': 'Категория',
  'common.description': 'Описание',
  'common.location': 'Местоположение',
  'common.date': 'Дата',
  'common.time': 'Время',
  'common.today': 'Сегодня',
  'common.yesterday': 'Вчера',
  'common.status': 'Статус',
  'common.photo': 'Фото',
  'common.demoBadge': '🧪 Демонстрационные данные',
  'common.offline': 'Нет подключения',
  'common.error': 'Ошибка',
  'common.confirm': 'Подтвердить',
  'common.success': 'Успешно',
  'common.reportsCount': 'Сообщений: {count}',
  'common.notAvailable': '—',

  'home.greeting': 'Здравствуйте! 👋',
  'home.subtitle': 'Улучшаем транспортную среду Алматы вместе',
  'home.totalReports': 'Всего сообщений',
  'home.problemZones': 'Проблемные зоны',
  'home.reports7d': 'Последние 7 дней',
  'home.topCategory': 'Частая категория',
  'home.latest': 'Последние сообщения',
  'home.empty': 'Пока нет сообщений. Добавьте первое! 🚦',
  'home.create': 'Создать сообщение',
  'home.viewMap': 'Открыть карту',
  'home.viewAnalytics': 'Открыть аналитику',

  'report.title': 'Новое сообщение',
  'report.detailsTitle': 'Сообщение',
  'report.notFound': 'Сообщение не найдено',
  'report.aiSection': 'ИИ-анализ зоны',
  'report.aiNeedsCluster': 'Для анализа нужно, чтобы сообщение входило в кластер.',
  'report.categoryPlaceholder': 'Выберите категорию *',
  'report.descriptionPlaceholder': 'Опишите проблему (необязательно)',
  'report.locationTitle': 'Местоположение *',
  'report.detectLocation': 'Определить по GPS',
  'report.locating': 'Определяем координаты…',
  'report.manualHint': 'Уточните точку, нажав на карте',
  'report.addPhoto': 'Добавить фото',
  'report.takePhoto': 'Камера',
  'report.fromGallery': 'Галерея',
  'report.removePhoto': 'Убрать фото',
  'report.submit': 'Отправить',
  'report.submitting': 'Отправка…',
  'report.success': 'Сообщение сохранено ✅',
  'report.errorCategory': 'Выберите категорию',
  'report.errorLocation': 'Укажите координаты',

  'map.title': 'Карта проблем',
  'map.showDemo': 'Показывать демо-данные',
  'map.hideDemo': 'Скрыть демо-данные',
  'map.dateFrom': 'Начало',
  'map.dateTo': 'Конец',
  'map.empty': 'По выбранным фильтрам ничего не найдено',
  'map.zone': 'Проблемная зона',
  'map.singleReports': 'Одиночные сообщения',
  'map.myLocation': 'Моё местоположение',
  'map.openCluster': 'Открыть карточку зоны',

  'history.title': 'История сообщений',
  'history.searchPlaceholder': 'Поиск по описанию',
  'history.empty': 'Сообщений нет',
  'history.filterAll': 'Все',
  'history.filterDemo': 'Только демо',
  'history.filterReal': 'Реальные',

  'analytics.title': 'Аналитика',
  'analytics.total': 'Всего сообщений',
  'analytics.real': 'Реальные сообщения',
  'analytics.zones': 'Уникальные зоны',
  'analytics.repeats': 'Повторные сообщения',
  'analytics.byCategory': 'По категориям',
  'analytics.byDay': 'Динамика по дням',
  'analytics.byHour': 'По часам',
  'analytics.topZones': 'Приоритетные зоны',
  'analytics.noData': 'Недостаточно данных для аналитики',

  'cluster.title': 'Карточка зоны',
  'cluster.reports': 'Количество сообщений',
  'cluster.authors': 'Уникальные авторы',
  'cluster.priority': 'Приоритет',
  'cluster.lastUpdate': 'Последнее обновление',
  'cluster.radius': 'Радиус зоны',
  'cluster.meters': 'м',
  'cluster.aiAnalyze': 'Запустить AI-анализ',
  'cluster.aiLoading': 'AI анализирует данные…',
  'cluster.aiRetry': 'Повторить запрос',
  'cluster.aiUnavailable': 'AI недоступен: не задан API-ключ',
  'cluster.aiOffline': 'Нет сети. Для AI-анализа нужен интернет',
  'cluster.aiDisclaimer': '⚠️ Это гипотеза, а не доказанный вывод.',
  'cluster.summary': 'Краткое описание',
  'cluster.causes': 'Возможные причины',
  'cluster.recommendations': 'Рекомендации',
  'cluster.confidence': 'Уверенность',
  'cluster.limitations': 'Ограничения',
  'cluster.model': 'Модель ИИ',

  'confidence.low': 'Низкая',
  'confidence.medium': 'Средняя',
  'confidence.high': 'Высокая',

  'categories.regular_jam': 'Регулярные заторы',
  'categories.wrong_parking': 'Неправильная парковка',
  'categories.blocked_lane': 'Заблокированные полосы',
  'categories.public_stop': 'Проблемные остановки',
  'categories.hard_turn': 'Сложные повороты и выезды',
  'categories.road_works': 'Дорожные работы',
  'categories.accident': 'ДТП и временные препятствия',
  'categories.other': 'Другие проблемы',

  'status.new': 'Новое',
  'status.in_review': 'На проверке',
  'status.confirmed': 'Подтверждено',
  'status.archived': 'В архиве',

  'errors.generic': 'Что-то пошло не так. Попробуйте ещё раз.',
  'errors.network': 'Сетевая ошибка. Проверьте подключение.',
  'errors.timeout': 'Превышено время запроса.',
  'errors.locationPermission': 'Нет разрешения на геолокацию.',
  'errors.photoPermission': 'Нет разрешения на доступ к фото.',
  'errors.db': 'Не удалось открыть базу данных.',
  'errors.allModelsFailed': 'Все модели ИИ недоступны. Попробуйте позже.',

  'language.title': 'Язык',
  'language.kk': 'Қазақша',
  'language.ru': 'Русский',
  'language.en': 'English',

  'placeholder.screen': '🚧 Экран будет реализован следующим шагом',
} as const;

/* -------------------------------------------------------------------------- */
/*                               Қазақша словарь                              */
/* -------------------------------------------------------------------------- */

export type TranslationKey = keyof typeof ru;

const kk: Record<TranslationKey, string> = {
  'app.name': 'FlowLab Almaty',
  'app.tagline': 'Алдымен себебін түсінеміз. Содан кейін қаланы өзгертеміз.',

  'tabs.home': 'Басты бет',
  'tabs.map': 'Карта',
  'tabs.history': 'Тарих',
  'tabs.analytics': 'Аналитика',
  'tabs.settings': 'Баптаулар',

  'settings.title': 'Баптаулар',
  'settings.languageDesc': 'Қолданбаның тілін таңдаңыз',
  'settings.theme': 'Тақырып',
  'settings.themeDesc': 'Қолданбаның көрінісін баптау',
  'settings.themeSystem': 'Жүйелік тақырып',
  'settings.themeLight': 'Ашық тақырып',
  'settings.themeDark': 'Қараңғы тақырып',
  'settings.demoData': 'Демо-деректер',
  'settings.demoDataDesc': 'Тестілік хабарламаларды басқару',
  'settings.resetDemo': 'Демо-деректерді қайта орнату',
  'settings.resetDemoConfirm': 'Барлық ағымдағы хабарламалар демонстрациялықтарға ауыстырылады. Жалғастыру?',
  'settings.cache': 'Кэш және қойма',
  'settings.cacheDesc': 'Сақталған AI-нәтижелерді тазалау',
  'settings.clearCache': 'AI-кэшті тазалау',
  'settings.clearCacheSuccess': 'AI-кэш тазаланды ✅',
  'settings.wipe': 'Барлық деректерді тазалау',
  'settings.wipeDesc': 'Барлық хабарламаларды, кластерлерді және AI-талдауды жою',
  'settings.wipeConfirm': 'Барлық деректер қайтымсыз жойылады. Жалғастыру?',
  'settings.version': 'Қолданба нұсқасы',
  'settings.about': 'Жоба туралы',
  'settings.aboutText': 'FlowLab Almaty — қаланың қайталанатын көлік мәселелерін анықтауға арналған мобильді прототип.',

  'common.loading': 'Жүктелуде…',
  'common.retry': 'Қайталау',
  'common.refresh': 'Жаңарту',
  'common.cancel': 'Болдырмау',
  'common.save': 'Сақтау',
  'common.delete': 'Жою',
  'common.edit': 'Өңдеу',
  'common.close': 'Жабу',
  'common.back': 'Артқа',
  'common.apply': 'Қолдану',
  'common.reset': 'Қалпына келтіру',
  'common.search': 'Іздеу',
  'common.filter': 'Сүзгі',
  'common.all': 'Барлығы',
  'common.details': 'Толығырақ',
  'common.category': 'Санат',
  'common.description': 'Сипаттама',
  'common.location': 'Орналасқан жері',
  'common.date': 'Күні',
  'common.time': 'Уақыты',
  'common.today': 'Бүгін',
  'common.yesterday': 'Кеше',
  'common.status': 'Мәртебе',
  'common.photo': 'Фото',
  'common.demoBadge': '🧪 Демо-деректер',
  'common.offline': 'Байланыс жоқ',
  'common.error': 'Қате',
  'common.confirm': 'Растау',
  'common.success': 'Сәтті',
  'common.reportsCount': 'Хабарламалар: {count}',
  'common.notAvailable': '—',

  'home.greeting': 'Сәлеметсіз бе! 👋',
  'home.subtitle': 'Алматының көлік ортасын бірге жақсартамыз',
  'home.totalReports': 'Барлық хабарламалар',
  'home.problemZones': 'Проблемалық аймақтар',
  'home.reports7d': 'Соңғы 7 күн',
  'home.topCategory': 'Жиі кездесетін санат',
  'home.latest': 'Соңғы хабарламалар',
  'home.empty': 'Әзірге хабарлама жоқ. Алғашқысын қосыңыз! 🚦',
  'home.create': 'Хабарлама қосу',
  'home.viewMap': 'Картаға өту',
  'home.viewAnalytics': 'Аналитиканы көру',

  'report.title': 'Жаңа хабарлама',
  'report.detailsTitle': 'Хабарлама',
  'report.notFound': 'Хабарлама табылмады',
  'report.aiSection': 'Аймақтың ЖИ талдауы',
  'report.aiNeedsCluster': 'Талдау үшін хабарлама кластерге кіруі керек.',
  'report.categoryPlaceholder': 'Санатты таңдаңыз *',
  'report.descriptionPlaceholder': 'Мәселені сипаттаңыз (міндетті емес)',
  'report.locationTitle': 'Орналасқан жері *',
  'report.detectLocation': 'GPS арқылы анықтау',
  'report.locating': 'Координаталар анықталуда…',
  'report.manualHint': 'Нүктені картада басып нақтылаңыз',
  'report.addPhoto': 'Фото қосу',
  'report.takePhoto': 'Камера',
  'report.fromGallery': 'Галерея',
  'report.removePhoto': 'Фотоны жою',
  'report.submit': 'Жіберу',
  'report.submitting': 'Жіберілуде…',
  'report.success': 'Хабарлама сақталды ✅',
  'report.errorCategory': 'Санатты таңдаңыз',
  'report.errorLocation': 'Координаталарды көрсетіңіз',

  'map.title': 'Мәселелер картасы',
  'map.showDemo': 'Демо-деректерді көрсету',
  'map.hideDemo': 'Демо-деректерді жасыру',
  'map.dateFrom': 'Басталуы',
  'map.dateTo': 'Аяғы',
  'map.empty': 'Таңдалған сүзгілер бойынша ештеңе табылмады',
  'map.zone': 'Проблемалық аймақ',
  'map.singleReports': 'Жеке хабарламалар',
  'map.myLocation': 'Менің орным',
  'map.openCluster': 'Аймақ карточкасын ашу',

  'history.title': 'Хабарламалар тарихы',
  'history.searchPlaceholder': 'Сипаттама бойынша іздеу',
  'history.empty': 'Хабарламалар жоқ',
  'history.filterAll': 'Барлығы',
  'history.filterDemo': 'Тек демо',
  'history.filterReal': 'Нақты',

  'analytics.title': 'Аналитика',
  'analytics.total': 'Барлық хабарламалар',
  'analytics.real': 'Нақты хабарламалар',
  'analytics.zones': 'Бірегей аймақтар',
  'analytics.repeats': 'Қайталанған хабарламалар',
  'analytics.byCategory': 'Санаттар бойынша',
  'analytics.byDay': 'Күндер бойынша динамика',
  'analytics.byHour': 'Сағаттар бойынша',
  'analytics.topZones': 'Приоритетті аймақтар',
  'analytics.noData': 'Аналитикаға деректер жеткіліксіз',

  'cluster.title': 'Аймақ карточкасы',
  'cluster.reports': 'Хабарламалар саны',
  'cluster.authors': 'Бірегей авторлар',
  'cluster.priority': 'Приоритет',
  'cluster.lastUpdate': 'Соңғы жаңарту',
  'cluster.radius': 'Аймақ радиусы',
  'cluster.meters': 'м',
  'cluster.aiAnalyze': 'AI-талдау жасау',
  'cluster.aiLoading': 'AI деректерді талдауда…',
  'cluster.aiRetry': 'Сұранысты қайталау',
  'cluster.aiUnavailable': 'AI қолжетімсіз: API кілті берілмеген',
  'cluster.aiOffline': 'Желі жоқ. AI-талдауға интернет қажет',
  'cluster.aiDisclaimer': '⚠️ Бұл — гипотеза, дәлелденген қорытынды емес.',
  'cluster.summary': 'Қысқаша сипаттама',
  'cluster.causes': 'Мүмкін себептер',
  'cluster.recommendations': 'Ұсынымдар',
  'cluster.confidence': 'Сенімділік',
  'cluster.limitations': 'Шектеулер',
  'cluster.model': 'AI моделі',

  'confidence.low': 'Төмен',
  'confidence.medium': 'Орта',
  'confidence.high': 'Жоғары',

  'categories.regular_jam': 'Тұрақты кептелістер',
  'categories.wrong_parking': 'Дұрыс емес тұрақ',
  'categories.blocked_lane': 'Бөгелген жолақтар',
  'categories.public_stop': 'Проблемалық аялдамалар',
  'categories.hard_turn': 'Күрделі бұрылыстар мен шығулар',
  'categories.road_works': 'Жол жұмыстары',
  'categories.accident': 'ЖКО және уақытша кедергілер',
  'categories.other': 'Басқа мәселелер',

  'status.new': 'Жаңа',
  'status.in_review': 'Тексеруде',
  'status.confirmed': 'Расталған',
  'status.archived': 'Мұрағатта',

  'errors.generic': 'Бірдеңе дұрыс болмады. Қайталап көріңіз.',
  'errors.network': 'Желі қатесі. Байланысты тексеріңіз.',
  'errors.timeout': 'Сұраныс уақыты бітті.',
  'errors.locationPermission': 'Геолокацияға рұқсат берілмеген.',
  'errors.photoPermission': 'Фотоға рұқсат берілмеген.',
  'errors.db': 'Дерекқорды ашу мүмкін болмады.',
  'errors.allModelsFailed': 'Барлық AI модельдері қолжетімсіз. Кейінірек қайталап көріңіз.',

  'language.title': 'Тіл',
  'language.kk': 'Қазақша',
  'language.ru': 'Русский',
  'language.en': 'English',

  'placeholder.screen': '🚧 Экран келесі қадамда жүзеге асырылады',
};

/* -------------------------------------------------------------------------- */
/*                               English словарь                              */
/* -------------------------------------------------------------------------- */

const en: Record<TranslationKey, string> = {
  'app.name': 'FlowLab Almaty',
  'app.tagline': 'Understand the cause first. Then change the city.',

  'tabs.home': 'Home',
  'tabs.map': 'Map',
  'tabs.history': 'History',
  'tabs.analytics': 'Analytics',
  'tabs.settings': 'Settings',

  'settings.title': 'Settings',
  'settings.languageDesc': 'Choose the application language',
  'settings.theme': 'Appearance',
  'settings.themeDesc': 'Configure the application appearance',
  'settings.themeSystem': 'System theme',
  'settings.themeLight': 'Light theme',
  'settings.themeDark': 'Dark theme',
  'settings.demoData': 'Demo data',
  'settings.demoDataDesc': 'Manage test reports',
  'settings.resetDemo': 'Reset demo data',
  'settings.resetDemoConfirm': 'All current reports will be replaced with demo data. Continue?',
  'settings.cache': 'Cache & storage',
  'settings.cacheDesc': 'Clear cached AI results',
  'settings.clearCache': 'Clear AI cache',
  'settings.clearCacheSuccess': 'AI cache cleared ✅',
  'settings.wipe': 'Wipe all data',
  'settings.wipeDesc': 'Delete all reports, clusters and AI analysis',
  'settings.wipeConfirm': 'All data will be permanently deleted. Continue?',
  'settings.version': 'App version',
  'settings.about': 'About',
  'settings.aboutText': 'FlowLab Almaty — a mobile prototype for identifying recurring transportation issues in the city.',

  'common.loading': 'Loading…',
  'common.retry': 'Retry',
  'common.refresh': 'Refresh',
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'common.delete': 'Delete',
  'common.edit': 'Edit',
  'common.close': 'Close',
  'common.back': 'Back',
  'common.apply': 'Apply',
  'common.reset': 'Reset',
  'common.search': 'Search',
  'common.filter': 'Filter',
  'common.all': 'All',
  'common.details': 'Details',
  'common.category': 'Category',
  'common.description': 'Description',
  'common.location': 'Location',
  'common.date': 'Date',
  'common.time': 'Time',
  'common.today': 'Today',
  'common.yesterday': 'Yesterday',
  'common.status': 'Status',
  'common.photo': 'Photo',
  'common.demoBadge': '🧪 Demo data',
  'common.offline': 'Offline',
  'common.error': 'Error',
  'common.confirm': 'Confirm',
  'common.success': 'Success',
  'common.reportsCount': 'Reports: {count}',
  'common.notAvailable': '—',

  'home.greeting': 'Hello! 👋',
  'home.subtitle': 'Improving Almaty mobility together',
  'home.totalReports': 'Total reports',
  'home.problemZones': 'Problem zones',
  'home.reports7d': 'Last 7 days',
  'home.topCategory': 'Top category',
  'home.latest': 'Latest reports',
  'home.empty': 'No reports yet. Add the first one! 🚦',
  'home.create': 'New report',
  'home.viewMap': 'Open map',
  'home.viewAnalytics': 'Open analytics',

  'report.title': 'New report',
  'report.detailsTitle': 'Report details',
  'report.notFound': 'Report not found',
  'report.aiSection': 'AI analysis for this zone',
  'report.aiNeedsCluster': 'This report needs to belong to a cluster before it can be analyzed.',
  'report.categoryPlaceholder': 'Select a category *',
  'report.descriptionPlaceholder': 'Describe the issue (optional)',
  'report.locationTitle': 'Location *',
  'report.detectLocation': 'Detect via GPS',
  'report.locating': 'Getting coordinates…',
  'report.manualHint': 'Tap the map to adjust the point',
  'report.addPhoto': 'Add photo',
  'report.takePhoto': 'Camera',
  'report.fromGallery': 'Gallery',
  'report.removePhoto': 'Remove photo',
  'report.submit': 'Submit',
  'report.submitting': 'Submitting…',
  'report.success': 'Report saved ✅',
  'report.errorCategory': 'Please select a category',
  'report.errorLocation': 'Please provide coordinates',

  'map.title': 'Issues map',
  'map.showDemo': 'Show demo data',
  'map.hideDemo': 'Hide demo data',
  'map.dateFrom': 'From',
  'map.dateTo': 'To',
  'map.empty': 'Nothing found for the selected filters',
  'map.zone': 'Problem zone',
  'map.singleReports': 'Single reports',
  'map.myLocation': 'My location',
  'map.openCluster': 'Open zone card',

  'history.title': 'Report history',
  'history.searchPlaceholder': 'Search by description',
  'history.empty': 'No reports',
  'history.filterAll': 'All',
  'history.filterDemo': 'Demo only',
  'history.filterReal': 'Real',

  'analytics.title': 'Analytics',
  'analytics.total': 'Total reports',
  'analytics.real': 'Real reports',
  'analytics.zones': 'Unique zones',
  'analytics.repeats': 'Repeated reports',
  'analytics.byCategory': 'By category',
  'analytics.byDay': 'Daily dynamics',
  'analytics.byHour': 'By hour',
  'analytics.topZones': 'Priority zones',
  'analytics.noData': 'Not enough data for analytics',

  'cluster.title': 'Zone card',
  'cluster.reports': 'Reports count',
  'cluster.authors': 'Unique authors',
  'cluster.priority': 'Priority',
  'cluster.lastUpdate': 'Last update',
  'cluster.radius': 'Zone radius',
  'cluster.meters': 'm',
  'cluster.aiAnalyze': 'Run AI analysis',
  'cluster.aiLoading': 'AI is analyzing…',
  'cluster.aiRetry': 'Retry request',
  'cluster.aiUnavailable': 'AI unavailable: API key is not set',
  'cluster.aiOffline': 'Offline. AI analysis requires internet',
  'cluster.aiDisclaimer': '⚠️ This is a hypothesis, not a proven conclusion.',
  'cluster.summary': 'Summary',
  'cluster.causes': 'Possible causes',
  'cluster.recommendations': 'Recommendations',
  'cluster.confidence': 'Confidence',
  'cluster.limitations': 'Limitations',
  'cluster.model': 'AI model',

  'confidence.low': 'Low',
  'confidence.medium': 'Medium',
  'confidence.high': 'High',

  'categories.regular_jam': 'Regular congestion',
  'categories.wrong_parking': 'Wrong parking',
  'categories.blocked_lane': 'Blocked lanes',
  'categories.public_stop': 'Problematic stops',
  'categories.hard_turn': 'Hard turns & exits',
  'categories.road_works': 'Road works',
  'categories.accident': 'Accidents & obstacles',
  'categories.other': 'Other issues',

  'status.new': 'New',
  'status.in_review': 'In review',
  'status.confirmed': 'Confirmed',
  'status.archived': 'Archived',

  'errors.generic': 'Something went wrong. Please try again.',
  'errors.network': 'Network error. Check your connection.',
  'errors.timeout': 'Request timed out.',
  'errors.locationPermission': 'Location permission denied.',
  'errors.photoPermission': 'Photo permission denied.',
  'errors.db': 'Failed to open the database.',
  'errors.allModelsFailed': 'All AI models are unavailable. Please try again later.',

  'language.title': 'Language',
  'language.kk': 'Қазақша',
  'language.ru': 'Русский',
  'language.en': 'English',

  'placeholder.screen': '🚧 Screen coming in the next step',
};

const translations: Record<AppLocale, Record<TranslationKey, string>> = { ru, kk, en };

/* -------------------------------------------------------------------------- */
/*                              Детект устройства                             */
/* -------------------------------------------------------------------------- */

function detectDeviceLocale(): AppLocale | null {
  try {
    const raw: unknown =
      Platform.OS === 'ios'
        ? (NativeModules.SettingsManager?.settings?.AppleLanguages?.[0] ??
          NativeModules.SettingsManager?.settings?.AppleLocale)
        : (NativeModules.I18nManager?.localeIdentifier ?? null);

    if (typeof raw !== 'string') return null;

    const normalized = raw.toLowerCase();

    if (normalized.startsWith('kk')) return 'kk';
    if (normalized.startsWith('ru')) return 'ru';
    if (normalized.startsWith('en')) return 'en';

    return null;
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/*                                 Интерполяция                               */
/* -------------------------------------------------------------------------- */

export type TranslateParams = Record<string, string | number>;

function interpolate(value: string, params?: TranslateParams): string {
  if (!params) return value;
  return value.replace(/\{(\w+)\}/g, (match, key: string) =>
    params[key] !== undefined ? String(params[key]) : match,
  );
}

function translate(locale: AppLocale, key: TranslationKey, params?: TranslateParams): string {
  const value =
    translations[locale]?.[key] ?? translations.ru[key] ?? translations.en[key] ?? key;
  return interpolate(value, params);
}

/* -------------------------------------------------------------------------- */
/*                                   Store                                    */
/* -------------------------------------------------------------------------- */

interface I18nState {
  locale: AppLocale;
  initialized: boolean;
  init: () => Promise<void>;
  setLocale: (locale: AppLocale) => Promise<void>;
  t: (key: TranslationKey, params?: TranslateParams) => string;
}

export const useI18n = create<I18nState>()((set, get) => ({
  locale: DEFAULT_LOCALE,
  initialized: false,

  async init() {
    if (get().initialized) return;

    let locale: AppLocale = detectDeviceLocale() ?? DEFAULT_LOCALE;

    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (isAppLocale(stored)) {
        locale = stored;
      }
    } catch {
      /* noop */
    }

    set({ locale, initialized: true });
  },

  async setLocale(locale: AppLocale) {
    set({ locale });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* noop */
    }
  },

  t: (key, params) => translate(get().locale, key, params),
}));

export function useTranslation() {
  const locale = useI18n((state) => state.locale);
  const t = useCallback(
    (key: TranslationKey, params?: TranslateParams) => translate(locale, key, params),
    [locale],
  );

  return { locale, t };
}

/* -------------------------------------------------------------------------- */
/*                            API вне React-компонентов                       */
/* -------------------------------------------------------------------------- */

export function t(key: TranslationKey, params?: TranslateParams): string {
  return useI18n.getState().t(key, params);
}

export function getLocale(): AppLocale {
  return useI18n.getState().locale;
}