# 🦷 Hippocrates Dental - SaaS Platform

> Облачная CRM-система для стоматологических клиник с multi-tenancy и публичными лендингами

---

## 🎯 О проекте

**Hippocrates Dental** — это SaaS-платформа, объединяющая:

1. **Админ-панель (Dashboard)** — управление клиникой, врачами, пациентами, расписанием
2. **Публичный веб-сайт** — каталог клиник + индивидуальные лендинги для онлайн-записи

### Для кого:
- Малые и средние стоматологические клиники (1-10 врачей)
- Администраторы и врачи
- Пациенты (онлайн-запись без звонков)

---

## 🚀 Быстрый старт

### Требования

- **Node.js 20 LTS**
- **pnpm 10+** (`npm i -g pnpm` или `corepack enable`)
- **SQLite** (встроенная, не требует установки)

### Установка и запуск (одна команда)

```bash
pnpm run setup  # зависимости, общий .env в корне (со случайным JWT_SECRET), миграции, тестовые данные
pnpm run dev    # backend (http://localhost:4001) + frontend (http://localhost:5173)
```

Полезные команды:

| Команда | Что делает |
|---|---|
| `pnpm run db:seed` | Пересоздать тестовые данные (все данные в dev.db удаляются) |
| `pnpm run db:studio` | Prisma Studio — просмотр БД |
| `pnpm run dev:backend` / `pnpm run dev:frontend` | Запуск по отдельности |

### Переменные окружения

Один общий файл **`.env` в корне проекта** — его читают и backend, и frontend
(шаблон: `.env.example`). Backend — порт `4001`, `VITE_API_URL` автоматически следует за `PORT`.
В браузер попадают только переменные с префиксом `VITE_`.

### Проверка работы

1. Backend: http://localhost:4001/health
2. Frontend: http://localhost:5173

### Тестовые аккаунты (только для разработки)

Создаются командой `pnpm run db:seed` (`backend/prisma/seed.js`).

| Роль | Email | Пароль | Что внутри |
|---|---|---|---|
| ADMIN | admin@hippocrates.am | `Admin@2026` | Администратор платформы, одобрение партнёров |
| CLINIC | clinic@smiledental.am | `Clinic@2026` | Smile Dental Center, Ереван (4 врача) |
| CLINIC | clinic@dentex.am | `Clinic@2026` | Dentex Clinic, Гюмри (3 врача) |
| CLINIC | clinic@whitetooth.am | `Clinic@2026` | White Tooth, Ванадзор (2 врача) |
| DOCTOR | anna.sargsyan@smiledental.am | `Doctor@2026` | Терапевт, Smile Dental |
| DOCTOR | david.hakobyan@smiledental.am | `Doctor@2026` | Хирург-имплантолог, Smile Dental |
| DOCTOR | mariam.grigoryan@smiledental.am | `Doctor@2026` | Ортодонт, Smile Dental |
| DOCTOR | karen.mkrtchyan@smiledental.am | `Doctor@2026` | Ортопед, Smile Dental |
| DOCTOR | gor.avetisyan@dentex.am | `Doctor@2026` | Стоматолог общей практики, Dentex |
| DOCTOR | narine.ghazaryan@dentex.am | `Doctor@2026` | Хирург, Dentex |
| DOCTOR | tigran.ohanyan@dentex.am | `Doctor@2026` | Ортопед, Dentex — **в отпуске** (SUSPENDED) |
| DOCTOR | ani.martirosyan@whitetooth.am | `Doctor@2026` | Эстетист, White Tooth |
| DOCTOR | vahan.harutyunyan@whitetooth.am | `Doctor@2026` | Ортодонт, White Tooth |
| PATIENT | patient@hippocrates.am | `Patient@2026` | Пациент двух клиник (Smile + Dentex), есть чат |
| PATIENT | elena@hippocrates.am | `Patient@2026` | Пациент Smile Dental |
| PATIENT | artashes@hippocrates.am | `Patient@2026` | Пациент White Tooth |
| PARTNER | partner@pharmalife.am | `Partner@2026` | Аптека PharmaLife (активен) |
| PARTNER | lab@dentalab.am | `Partner@2026` | Лаборатория — **ожидает одобрения**, вход невозможен до одобрения ADMIN |

Также в базе: ~490 приёмов (45 дней назад → 14 дней вперёд, с суммами в AMD), категории лечения,
расписания врачей, уведомления, чаты и ежедневные советы на все 365 дней.

---

## 📁 Структура проекта

```
hippocrate/
├── backend/           # Express API + Prisma + SQLite
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   └── config/
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
│
├── frontend/          # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── store/
│   └── package.json
│
└── mdfiles/           # 📚 Документация
    ├── TECHNICAL-SPEC.md    # Полное техническое задание
    ├── ARCHITECTURE.md      # Архитектура проекта
    ├── CODING-RULES.md      # Стандарты кодирования
    ├── PLAN.md              # План разработки
    ├── PROGRESS.md          # Прогресс
    ├── ENVIRONMENT.md       # Окружение и запреты
    └── README.md            # Обзор документации
```

---

## 🛠️ Технологии

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS
- React Query (data fetching)
- Zustand (state management)
- React Router

### Backend
- Node.js 20 + Express
- JavaScript (ES6 modules)
- Prisma ORM
- **SQLite** (база данных)
- JWT (аутентификация)
- bcrypt (хеширование паролей)

### Инфраструктура (Production)
- Backend: Render
- Frontend: Vercel
- Database: SQLite (file)

---

## 📚 Документация

**🔥 Для разработчиков (читать по порядку):**

1. **[TECHNICAL-SPEC.md](mdfiles/TECHNICAL-SPEC.md)** — Полное техническое задание
2. **[ENVIRONMENT.md](mdfiles/ENVIRONMENT.md)** 🔥 — Что установлено, что запрещено
3. **[ARCHITECTURE.md](mdfiles/ARCHITECTURE.md)** — Структура проекта
4. **[CODING-RULES.md](mdfiles/CODING-RULES.md)** — Стандарты кодирования
5. **[PLAN.md](mdfiles/PLAN.md)** — План разработки по этапам
6. **[PROGRESS.md](mdfiles/PROGRESS.md)** — Текущий прогресс

---

## ✅ Статус проекта

### 🎉 **MVP ПОЛНОСТЬЮ ГОТОВ!** 

**Все этапы завершены за 1 день!**

- ✅ **Этап 1:** Инфраструктура (100%)
- ✅ **Этап 2:** Backend Auth & Multi-tenancy (100%)
- ✅ **Этап 3:** Backend CRUD API (100%)
- ✅ **Этап 4:** Public API (100%)
- ✅ **Этап 5:** Frontend Dashboard (100%)
- ✅ **Этап 6:** Frontend Public Site (100%)

### 📊 Итоговые цифры:

| Метрика | Значение |
|---------|----------|
| API Endpoints | **26** ✅ |
| Frontend страниц | **12** ✅ |
| Backend файлов | **34** ✅ |
| Frontend файлов | **31** ✅ |
| Строк кода | **~5500+** ✅ |
| База данных | SQLite ✅ |

---

## 🔑 Основные фичи (MVP)

### Dashboard (Админ-панель)
✅ Авторизация и регистрация клиники  
✅ CRUD сотрудников (врачи, ассистенты)  
✅ CRUD пациентов  
✅ CRUD приёмов (appointments)  
✅ Календарь расписания врачей  
✅ Настройки клиники  
✅ Статистика приёмов

### Public Website
✅ Главная страница Hippocrates  
✅ Каталог клиник с фильтром по городу  
✅ Индивидуальный лендинг клиники  
✅ Форма онлайн-записи к врачу  
✅ Адаптивный дизайн (mobile-first)

### Multi-tenancy
✅ Полная изоляция данных по клиникам  
✅ Каждая клиника видит только свои данные

---

## 🤝 Для разработчиков

### Правила кодирования

1. **Backend:** Thin controllers, fat services
2. **ВСЕГДА** фильтровать по `clinicId` в запросах к БД
3. **Только Prisma** для работы с БД (no raw SQL)
4. **React Query** для API calls (frontend)
5. **Zustand** для UI state (frontend)

Подробнее: [CODING-RULES.md](mdfiles/CODING-RULES.md)

### Команды

```bash
# Backend
cd backend
pnpm run dev              # Dev сервер
pnpm run prisma:studio    # Prisma Studio (GUI для БД)
pnpm run lint             # Проверить код

# Frontend
cd frontend
pnpm run dev              # Dev сервер
pnpm run build            # Production build
pnpm run lint             # Проверить код
```

---

## 🔐 Безопасность

- JWT аутентификация (HS256, 7 дней)
- bcrypt для паролей (saltRounds=12)
- HTTPS обязательно (production)
- Multi-tenancy isolation (строгая изоляция данных)
- Rate limiting (100 req/min/IP)
- CORS whitelist
- Validation всех входных данных (Joi/Zod)

---

## 📞 Контакты

**Email:** info@hippocrates.am  
**Support:** support@hippocrates.am

---

## 📄 Лицензия

Proprietary — Все права защищены.

---

**Версия:** 1.0.0 (MVP)  
**Дата:** 12.11.2025  
**Статус:** ✅ **MVP ГОТОВ** (Все 6 этапов завершены!)

---

**Команда:**
- Product Owner: Neetreino Specialist
- AI Assistant: Claude (Anthropic)

