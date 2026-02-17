# Products Tables

Веб-приложение для тестового задания: авторизация пользователя и работа с таблицей товаров.

## Что делает проект

- Показывает экран авторизации.
- Выполняет вход через DummyJSON Auth.
- Сохраняет сессию в зависимости от состояния чекбокса «Запомнить данные»:
  - включен: `localStorage` (сессия сохраняется после закрытия браузера);
  - выключен: `sessionStorage` (сессия сбрасывается после закрытия вкладки/браузера).
- После входа отображает таблицу товаров из DummyJSON Products.
- Поддерживает:
  - поиск товаров через API;
  - сортировку по рейтингу и цене;
  - пагинацию;
  - визуальные состояния строк/чекбоксов по макету;
  - локальное добавление товара через форму (без отправки в API) + toast-уведомление.

## Используемые сервисы

- **DummyJSON Auth**: [https://dummyjson.com/docs/auth](https://dummyjson.com/docs/auth)
  - `POST /auth/login`
  - `GET /auth/me`
- **DummyJSON Products**: [https://dummyjson.com/docs/products](https://dummyjson.com/docs/products)
  - `GET /products`
  - `GET /products/search`

## Технологии

- React 18+
- TypeScript (strict)
- Vite
- Redux Toolkit + React Redux
- Axios
- Material UI
- Tailwind CSS

## Архитектура (кратко)

- `src/features/auth` — логика и компоненты авторизации
- `src/features/products` — логика и компоненты таблицы товаров
- `src/shared/api/http.ts` — централизованный axios instance
- `src/shared/lib/authStorage.ts` — работа с токенами
- `src/app/store.ts` — конфигурация Redux Store

## Как запустить

```bash
cd /Users/artem.kalinin2503/Desktop/products-tables
yarn install
yarn dev
```

После запуска откройте: [http://localhost:5173](http://localhost:5173)

## Полезные команды

```bash
yarn lint      # проверка eslint
yarn build     # production-сборка
yarn preview   # локальный просмотр production-сборки
```

## Тестовые данные для входа

Можно использовать тестовый пользователь DummyJSON (актуальные данные см. в документации Auth).

Пример:
- login: `emilys`
- password: `emilyspass`
