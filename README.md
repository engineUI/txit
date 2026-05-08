# TXit 🐦

> Социальная сеть — аналог Twitter (X.com), написанная на Node.js

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6.x-52B0E7?style=flat-square&logo=sequelize&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

---

## 📸 Скриншоты

> Тёмная тема · iOS emoji · Боковая навигация

---

## ✨ Возможности

### Основные
- 🔐 **Регистрация и вход** — JWT в httpOnly cookie, bcrypt хэширование паролей
- 📝 **Посты** — до 280 символов, лента в реальном времени
- ❤️ **Лайки** — AJAX без перезагрузки страницы
- 💬 **Комментарии** — обсуждение под каждым постом
- 👁️ **Просмотры** — счётчик уникальных просмотров (1 раз в 24ч)
- 👤 **Профили** — страница пользователя с постами и статистикой
- ✅ **Верификация** — синяя галочка в стиле Twitter/X

### TXit Premium 👑
- 📏 Длинные посты — до **500 символов**
- 🎨 **Уникальный цвет ника** (6 цветов на выбор)
- 💎 **Статус возле ника** — короткая подпись
- 🖼️ **Баннер профиля** с кроппером (соотношение 3:1)
- 🗳️ **Голосования** в постах (до 4 вариантов)
- ✏️ **Рисование** — canvas-редактор прямо в браузере
- 📷 **Прикрепление фото** к постам

### Аватар
- 📸 Загрузка своего фото с **кроппером** (соотношение 1:1)
- Перетаскивание рамки, изменение размера за углы
- Сетка правила третей

### Дизайн
- 🌙 **Тёмная / светлая тема** (сохраняется в localStorage)
- 🍎 **iOS emoji** — настоящие Apple PNG через jsDelivr CDN
- ❄️ **Фоновые эффекты** — снег, листья, звёзды, пузыри
- 📱 **Адаптивный дизайн** — боковая панель на десктопе, нижняя навигация на мобильных

### Админ панель
- 👑 Выдача / снятие **верификации**
- ⭐ Выдача / снятие **Premium**
- 👥 Установка количества **подписчиков**
- 👁️ Установка **просмотров** постов
- ❤️ Установка **лайков** постов

---

## 🛠️ Стек технологий

| Категория | Технология |
|-----------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express 4 |
| База данных | MySQL 8 |
| ORM | Sequelize 6 |
| Шаблоны | EJS |
| Аутентификация | JWT + bcrypt |
| Загрузка файлов | Multer |
| Emoji | emoji-datasource-apple (jsDelivr CDN) |

---

## 🚀 Быстрый старт

### Требования
- Node.js 18+
- MySQL 8+
- npm

### 1. Клонируй репозиторий

```bash
git clone https://github.com/ТВО_ИМЯ/txit.git
cd txit
```

### 2. Установи зависимости

```bash
npm install
```

### 3. Настрой окружение

```bash
cp .env.example .env
```

Открой `.env` и заполни:

```env
PORT=3000

# MySQL
DB_HOST=localhost
DB_PORT=3306
DB_NAME=txit_db
DB_USER=root
DB_PASSWORD=твой_пароль

# JWT (придумай длинную случайную строку)
JWT_SECRET=super_secret_key_minimum_32_chars
SESSION_SECRET=another_secret_key
```

### 4. Создай базу данных

```sql
CREATE DATABASE txit_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Запусти

```bash
# Продакшн
npm start

# Разработка (авто-перезапуск)
npm run dev
```

Таблицы создадутся **автоматически** при первом запуске.

Открой: **http://localhost:3000**

---

## 👑 Как стать администратором

После регистрации выполни:

```bash
node scripts/make-admin.js твой_username
```

После этого в боковой панели появится кнопка **⚙️ Админ**.

---

## 📁 Структура проекта

```
txit/
├── app.js                        # Точка входа, Express + миграции
├── scripts/
│   └── make-admin.js             # Скрипт выдачи прав администратора
├── public/
│   ├── css/style.css             # Все стили (iOS-дизайн, темы)
│   ├── js/
│   │   ├── apple-emoji.js        # Утилиты Apple emoji
│   │   ├── emoji-picker.js       # Пикер эмодзи
│   │   ├── image-crop.js         # Кроппер изображений
│   │   ├── effects.js            # Фоновые эффекты (снег, листья...)
│   │   └── main.js               # Лайки, счётчик, rich-editor
│   └── uploads/                  # Загруженные файлы (в .gitignore)
└── src/
    ├── config/
    │   └── database.js           # Подключение к MySQL
    ├── controllers/
    │   ├── authController.js     # Регистрация, вход, выход
    │   ├── postController.js     # Посты, лайки, комментарии, голосования
    │   ├── profileController.js  # Профили пользователей
    │   ├── premiumController.js  # TXit Premium
    │   └── adminController.js    # Админ панель
    ├── helpers/
    │   └── emoji.js              # Серверный рендер Apple emoji
    ├── middleware/
    │   ├── auth.js               # JWT middleware
    │   ├── admin.js              # Проверка прав администратора
    │   └── upload.js             # Multer конфигурация
    ├── models/
    │   ├── User.js               # Пользователи
    │   ├── Post.js               # Посты
    │   ├── Like.js               # Лайки
    │   ├── Comment.js            # Комментарии
    │   ├── Poll.js               # Голосования
    │   └── index.js              # Связи между моделями
    ├── routes/
    │   ├── auth.js               # /login, /register, /logout
    │   ├── posts.js              # /posts/*
    │   ├── profile.js            # /profile/*
    │   ├── polls.js              # /polls/*
    │   ├── premium.js            # /premium/*
    │   ├── settings.js           # /settings
    │   └── admin.js              # /admin/*
    └── views/
        ├── partials/
        │   ├── header.ejs        # Боковая навигация
        │   ├── footer.ejs        # Скрипты, нижняя навигация
        │   ├── post-card.ejs     # Карточка поста
        │   └── poll-card.ejs     # Карточка голосования
        ├── feed.ejs              # Главная лента
        ├── post.ejs              # Страница поста
        ├── profile.ejs           # Профиль пользователя
        ├── premium.ejs           # Страница TXit Premium
        ├── settings.ejs          # Настройки
        ├── error.ejs             # Страница ошибки
        ├── auth/
        │   ├── login.ejs
        │   └── register.ejs
        └── admin/
            ├── panel.ejs         # Управление пользователями
            └── posts.ejs         # Управление постами
```

---

## 🔑 Переменные окружения

| Переменная | Описание | Пример |
|-----------|----------|--------|
| `PORT` | Порт сервера | `3000` |
| `DB_HOST` | Хост MySQL | `localhost` |
| `DB_PORT` | Порт MySQL | `3306` |
| `DB_NAME` | Имя базы данных | `txit_db` |
| `DB_USER` | Пользователь MySQL | `root` |
| `DB_PASSWORD` | Пароль MySQL | `password` |
| `JWT_SECRET` | Секрет для JWT токенов | `random_32+_chars` |
| `SESSION_SECRET` | Секрет сессии | `random_32+_chars` |

---

## 📡 API эндпоинты

### Аутентификация
| Метод | URL | Описание |
|-------|-----|----------|
| `GET` | `/register` | Страница регистрации |
| `POST` | `/register` | Создать аккаунт |
| `GET` | `/login` | Страница входа |
| `POST` | `/login` | Войти |
| `POST` | `/logout` | Выйти |

### Посты
| Метод | URL | Описание |
|-------|-----|----------|
| `GET` | `/` | Лента постов |
| `POST` | `/posts` | Создать пост |
| `GET` | `/posts/:id` | Страница поста |
| `POST` | `/posts/:id/like` | Лайк / анлайк (JSON) |
| `POST` | `/posts/:id/comments` | Добавить комментарий |
| `POST` | `/posts/:id/delete` | Удалить пост |
| `POST` | `/posts/comments/:id/delete` | Удалить комментарий |

### Профиль
| Метод | URL | Описание |
|-------|-----|----------|
| `GET` | `/profile/:username` | Профиль пользователя |
| `POST` | `/profile/avatar` | Загрузить аватар (base64) |
| `POST` | `/profile/banner` | Загрузить баннер (Premium) |

### Голосования
| Метод | URL | Описание |
|-------|-----|----------|
| `POST` | `/polls/:id/vote` | Проголосовать (JSON) |

### Админ
| Метод | URL | Описание |
|-------|-----|----------|
| `GET` | `/admin` | Панель пользователей |
| `GET` | `/admin/posts` | Панель постов |
| `POST` | `/admin/users/:id/verify` | Верификация |
| `POST` | `/admin/users/:id/premium` | Premium |
| `POST` | `/admin/users/:id/followers` | Подписчики |
| `POST` | `/admin/posts/:id/views` | Просмотры |
| `POST` | `/admin/posts/:id/likes` | Лайки |

---

## 🎨 Настройки интерфейса

Все настройки хранятся в `localStorage` браузера:

| Ключ | Значение | Описание |
|------|----------|----------|
| `txit_theme` | `dark` / `light` | Тема оформления |
| `txit_effect` | `none` / `snow` / `leaves` / `stars` / `bubbles` | Фоновый эффект |
| `txit_emoji_recent` | JSON массив | Недавние эмодзи в пикере |

---

## 📱 Адаптивность

| Ширина экрана | Навигация |
|--------------|-----------|
| > 860px | Полная боковая панель с текстом |
| 600–860px | Компактная боковая панель (только иконки) |
| < 600px | Топбар + нижняя навигация (iOS-стиль) |

---

## 🔒 Безопасность

- Пароли хэшируются через **bcrypt** (12 раундов)
- JWT токены хранятся в **httpOnly cookie** (недоступны JS)
- Все HTML-выводы экранируются через EJS
- Загрузка файлов ограничена по типу (только изображения) и размеру (10MB)
- Маршруты админки защищены двойной проверкой (`requireAuth` + `requireAdmin`)

---

## 📦 Зависимости

```json
{
  "bcryptjs": "^2.4.3",
  "cookie-parser": "^1.4.6",
  "dotenv": "^16.4.5",
  "ejs": "^3.1.10",
  "express": "^4.19.2",
  "jsonwebtoken": "^9.0.2",
  "multer": "^1.4.5",
  "mysql2": "^3.9.7",
  "sequelize": "^6.37.3"
}
```

---

## 📄 Лицензия

MIT © 2025

---

<div align="center">
  Сделано с ❤️ на Node.js
</div>
