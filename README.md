# TravelBlog — фронтенд

Фронтенд travel-блога: публикация историй о путешествиях, просмотр постов других пользователей, комментарии и личный кабинет.

## Технологии

- **Vue 3** (Composition API, `<script setup>`) + **TypeScript**
- **Vite 7** — сборка и dev-сервер
- **Pinia** — состояние (auth-стор)
- **Vue Router** — маршрутизация с guard'ами авторизации
- **TanStack Vue Query** — кэширование и загрузка данных
- **Axios** — HTTP-клиент с JWT-интерцепторами
- **Vee-validate + Yup** — валидация форм
- **Vitest + Vue Test Utils + jsdom** — тесты
- **CSS Modules** — стилизация

## Требования

- Node.js `^20.19.0 || >=22.12.0` (см. `engines` в `package.json`)

## Установка и запуск

```sh
npm install
```

### Dev-режим (с hot-reload)

```sh
npm run dev
```

Запросы к `/api/*` проксируются на базовый URL из `VITE_API_BASE_URL` (см. ниже), поэтому CORS-настройка на бэкенде для разработки не требуется.

### Production-сборка

```sh
npm run build      # type-check + сборка в dist/
npm run preview    # локальный предпросмотр собранного приложения
```

## Переменные окружения

Файл `.env` в корне проекта:

| Переменная          | Значение по умолчанию              | Назначение                                             |
| ------------------- | ---------------------------------- | ------------------------------------------------------ |
| `VITE_API_BASE_URL` | `https://travelblog.skillbox.cc`   | Базовый URL API (прокси в dev, URL картинок в prod)    |

## Скрипты

| Команда                 | Действие                                 |
| ----------------------- | ---------------------------------------- |
| `npm run dev`           | Dev-сервер Vite                          |
| `npm run build`         | Проверка типов + production-сборка       |
| `npm run build-only`    | Только сборка Vite (без type-check)      |
| `npm run preview`       | Предпросмотр production-сборки           |
| `npm run type-check`    | Проверка типов (`vue-tsc --build`)       |
| `npm test`              | Тесты в watch-режиме (Vitest)            |
| `npm run test:ui`       | Тесты с UI-интерфейсом                   |
| `npm run test:coverage` | Тесты с отчётом о покрытии               |

## Структура проекта

```
src/
├── api/
│   ├── client.ts        # axios-клиент: JWT-интерцепторы, очистка токена при 401
│   └── modules/         # auth.ts, posts.ts, users.ts — функции-обёртки над API
├── components/
│   ├── Header.vue       # шапка: логотип, меню пользователя, выход
│   ├── Modal.vue        # модальное окно (закрытие по клику/Escape)
│   ├── PostCard.vue     # карточка поста для главной страницы
│   └── CharCounter.vue  # счётчик символов
├── composables/
│   └── useCharCounter.ts # подсчёт остатка символов
├── router/
│   └── index.ts         # маршруты + guard'ы requiresAuth / guestOnly
├── stores/
│   └── auth.ts          # Pinia-стор: user, login, register, logout, fetchUser
├── types/
│   └── index.ts         # User, Post, Comment, AuthResponse
├── utils/
│   └── image.ts         # построение полного URL картинки
├── views/               # страницы (HomePage, LoginPage, PostPage, ...)
└── tests/
    └── setup.ts         # настройка тестового окружения (jsdom, localStorage)
```

## Маршруты

| Путь                     | Страница           | Доступ       |
| ------------------------ | ------------------ | ------------ |
| `/`                      | Главная (посты)    | все          |
| `/authorized`            | Главная            | авторизован  |
| `/login`                 | Вход               | только гости |
| `/register`              | Регистрация        | только гости |
| `/posts/:id`             | Пост + комментарии | все          |
| `/posts/:id/add-comment` | Добавление отзыва  | авторизован  |
| `/create-post`           | Новый пост         | авторизован  |
| `/profile`               | Профиль            | авторизован  |
| `/profile/edit`          | Редактирование     | авторизован  |
| `*`                      | 404                | все          |

## Используемое API

Базовый путь — `/api` (в dev проксируется на `VITE_API_BASE_URL`):

- `POST /api/login` — вход, возвращает `{ token, user }`
- `POST /api/register` — регистрация
- `GET /api/logout` — выход
- `GET /api/user` — текущий пользователь
- `POST /api/user` — обновление профиля (multipart/form-data)
- `PATCH /api/user/password` — смена пароля
- `GET /api/posts` — список постов
- `GET /api/posts/:id` — пост с комментариями
- `POST /api/posts` — создание поста (multipart/form-data)
- `POST /api/posts/:id/comments` — добавление комментария

Токен хранится в `localStorage` и автоматически подставляется в заголовок `Authorization: Bearer <token>`; при ответе `401` токен удаляется.

## Тесты

В проекте 24 теста (5 файлов): auth-стор, страница логина, модальное окно, счётчик символов и композабл `useCharCounter`.

```sh
npm test
```

Обратите внимание: в тестовом окружении (`src/tests/setup.ts`) `localStorage` подменяется in-memory реализацией — это нужно, потому что в Node.js 22+ нативный `localStorage` без флага `--localstorage-file` возвращает `undefined` и затеняет реализацию jsdom.

## Рекомендуемая настройка IDE

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (и отключите Vetur).
