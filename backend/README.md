# Hippocrates Dental - Backend API

## 🚀 Быстрый старт

```bash
# Из корня проекта: зависимости, общий .env, миграции, тестовые данные
pnpm run setup

# Запуск dev сервера (http://localhost:4000)
pnpm run dev
```

## 📁 Структура проекта

```
backend/
├── src/
│   ├── config/         # Конфигурация
│   ├── controllers/    # Контроллеры (тонкие)
│   ├── services/       # Сервисы (бизнес-логика)
│   ├── middlewares/    # Middleware
│   ├── routes/         # API маршруты
│   ├── validators/     # Joi schemas
│   ├── utils/          # Утилиты
│   ├── app.js          # Express app
│   └── server.js       # Server entry point
├── prisma/
│   └── schema.prisma   # Database schema
├── (../.env)           # Общий .env в корне проекта
└── package.json
```

## 🛠️ Команды

```bash
# Development
pnpm run dev              # Запустить dev сервер (nodemon)
pnpm start               # Запустить production сервер

# Database
pnpm run prisma:generate  # Генерация Prisma Client
pnpm run prisma:migrate   # Применить миграции
pnpm run prisma:studio    # Открыть Prisma Studio

# Code Quality
pnpm run lint             # Проверить код
pnpm run lint:fix         # Исправить код автоматически
pnpm run format           # Форматирование (Prettier)
```

## 🔑 Переменные окружения

См. `../.env.example` (в корне проекта) для списка всех переменных.

**Критичные:**
- `DATABASE_URL` - путь к SQLite файлу
- `JWT_SECRET` - секрет для JWT (минимум 32 символа)

## 🗄️ База данных

Проект использует **SQLite** с **Prisma ORM**.

**Основные модели:**
- `Clinic` - клиника
- `User` - сотрудники (admin, doctor, assistant)
- `Patient` - пациенты
- `Appointment` - приёмы

## 📚 Документация

См. `Documentation/` в корне проекта:
- `TECHNICAL-SPEC.md` - техническое задание
- `ARCHITECTURE.md` - архитектура
- `CODING-RULES.md` - правила кодирования
- `API.md` - API документация

## 🔐 Безопасность

- JWT аутентификация
- bcrypt для паролей
- Helmet security headers
- CORS whitelist
- Rate limiting

## 📝 Логирование

Логи в development режиме включают Prisma queries.
В production логируются только ошибки.

---

**Версия:** 1.0.0 (MVP)  
**Дата:** 12.11.2025

