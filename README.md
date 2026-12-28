# Карточки слов для IELTS

Мобильное веб-приложение: 1700 английских слов уровня B1–C1 в 17 темах, по 100 в каждой. Работает без сервера и без регистрации. После первого открытия доступно без интернета.

## Запуск

Нужен Node.js 22.18 или новее.

```bash
npm install
npm run dev      # разработка, http://localhost:3000
npm run build    # готовый сайт в папке out/
npm start        # раздать out/ на http://localhost:3000
```

Содержимое `out/` можно выложить на любой статический хостинг. Для установки на телефон и работы без интернета сайт должен открываться по HTTPS: браузеры разрешают service worker только там и на `localhost`.

В режиме `npm run dev` service worker не создаётся, поэтому работу без интернета проверяйте после `npm run build` и `npm start`.

## Проверки

```bash
npm run check:words   # слова: 100 в теме, все поля, нет повторов
npm run typecheck
npm run lint
npm test              # логика занятия и выделение слова в примере
npm run test:e2e      # свайпы, отмена, прогресс, офлайн (сначала npm run build, нужен Chrome)
```

`npm run check:words education travel` проверит только указанные темы.

## Слова

Файлы лежат в `data/words/{slug}.json`, список тем в `lib/topics.ts`. Одно слово:

```json
{
  "id": "education-001",
  "word": "curriculum",
  "partOfSpeech": "noun",
  "translation": "учебная программа",
  "transcription": "/kəˈrɪkjələm/",
  "example": "…",
  "exampleTranslation": "…",
  "level": "B2"
}
```

Слово должно встречаться в примере, можно в другой форме: приложение находит и выделяет его само.

## Как устроено занятие

- `lib/session.ts`: очередь, ответы, возврат слова через 5–10 карточек, отмена. Чистые функции без React.
- `lib/progress.ts`: статусы `new`, `learning`, `known` в localStorage, ключ `ielts-cards:progress:v1`.
- `components/study/`: карточка, свайпы, закладки, экран итога.
- `scripts/build-sw.ts`: после сборки записывает `out/sw.js` со списком всех файлов.

Прогресс хранится в браузере на устройстве. Если очистить данные сайта, он пропадёт.

## Установка на телефон

- **iPhone:** открыть в Safari, «Поделиться», «На экран „Домой“».
- **Android:** открыть в Chrome, меню, «Установить приложение».
