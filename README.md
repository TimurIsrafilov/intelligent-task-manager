# Интеллектуальный менеджер задач

<p align="center">
  <strong>Full-stack To-Do Manager с встроенным ИИ-ассистентом на базе LLM</strong><br>
  Node.js · React · PostgreSQL · Groq LLM
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" />
  <img src="https://img.shields.io/badge/Groq_LLM-llama--3.3--70b-FF6B35" />
</p>

---

## Скриншоты

| Плитки (с иерархией подзадач)       | Список                              | Граф (zoom + pan)                       |
| ----------------------------------- | ----------------------------------- | --------------------------------------- |
| ![Tile view](docs/screens/tile.png) | ![List view](docs/screens/list.png) | ![Canvas view](docs/screens/canvas.png) |

| Детали задачи (drawer + комментарии) | Сводка нагрузки (ИИ)                   | Тёмная тема                    |
| ------------------------------------ | -------------------------------------- | ------------------------------ |
| ![Drawer](docs/screens/drawer.png)   | ![Workload](docs/screens/workload.png) | ![Dark](docs/screens/dark.png) |

> Чтобы добавить скриншоты: создайте папку `docs/screens/`, сделайте снимки экрана и сохраните их с именами выше.

---

## Реализованный функционал

### Обязательные требования ✅

| ID   | Функция                                                                                                                              | Статус |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| US-1 | **CRUD задач** — название, описание, приоритет (LOW/MEDIUM/HIGH), статус (PENDING/IN_PROGRESS/DONE), срок выполнения, время создания | ✅     |
| US-2 | **Фильтрация и поиск** — по статусу, приоритету, полнотекстовый поиск; фильтры комбинируются; логика на стороне сервера              | ✅     |

### LLM-функции (все реализованы) ✅

| ID   | Функция                    | Описание                                                  |
| ---- | -------------------------- | --------------------------------------------------------- |
| US-3 | **Умная категоризация**    | LLM предлагает категорию/тег → принять или отклонить      |
| US-4 | **Декомпозиция задачи**    | LLM разбивает на 3–7 подзадач → редактировать и применить |
| US-5 | **Предложение приоритета** | LLM рекомендует приоритет с учётом описания и срока       |
| US-6 | **Сводка нагрузки**        | ИИ-сводка на языке интерфейса с точной статистикой        |

### Дополнительный функционал (сверх задания)

- **Три режима просмотра**: Плитки (с группировкой родитель/подзадачи), Список (дерево с раскрытием), Граф (SVG-дерево с анимированными рёбрами)
- **Canvas: zoom + pan + мини-карта** — колёсо мыши для масштаба, drag для перемещения, viewport-индикатор
- **Иерархия задач** — подзадачи связаны с родителем через `parentId` в БД (после Декомпозиции связи создаются автоматически)
- **Drawer с деталями задачи** — слайд-панель со списком подзадач, навигацией, AI-инструментами и комментариями
- **Комментарии** — добавление/удаление комментариев к каждой задаче
- **Тёмная/светлая тема** — сохраняется в localStorage
- **Двуязычный интерфейс** — русский и английский (авто-определение языка браузера)
- **Строка статистики** — счётчики активных, выполненных, просроченных, приоритетных задач
- **Авто-сводка** — при создании задачи автоматически обновляется сводка нагрузки

---

## Архитектура

```
task-manager/
├── backend/                    Node.js · Express · TypeScript
│   ├── prisma/
│   │   └── schema.prisma       Схема БД (Task, Comment, иерархия)
│   └── src/
│       ├── api/v1/routes/      tasks.routes.ts · llm.routes.ts
│       ├── services/           task.service.ts · (DI-совместимый слой)
│       ├── repositories/       task.repository.ts · Prisma ORM
│       ├── llm/                client.ts · prompts.ts · llm.service.ts
│       ├── middleware/         Обработка ошибок · логирование
│       └── utils/              AppError · Winston logger
│
├── frontend/                   React 18 · TypeScript · Vite · Tailwind 3
│   └── src/
│       ├── api/                axios-клиент + типизированные запросы
│       ├── components/
│       │   ├── tasks/          TaskCard · TaskList · TaskForm · Filters
│       │   │                   GroupedTaskGrid · HierarchyList · HierarchyView
│       │   │                   TaskDetailDrawer · TaskComments
│       │   ├── llm/            LLMPanel · WorkloadSummary
│       │   └── ui/             DrawerPanel · Modal · ConfirmDialog · Spinner
│       ├── contexts/           ThemeContext · LanguageContext (i18n)
│       ├── hooks/              useTasks · useCreateTask · useAddComment …
│       └── types/              Task · Comment · TaskDetail · API types
│
├── docker-compose.yml
├── .env.example
└── README.md
```

### Ключевые архитектурные решения

| Аспект                  | Решение                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| **Разделение слоёв**    | Route → Service → Repository — каждый слой независим и тестируем                              |
| **Версионирование API** | Все маршруты под префиксом `/api/v1/`                                                         |
| **ORM и схема**         | Prisma с `db push`; модели `Task` (self-referential `parentId`) и `Comment`                   |
| **Обработка ошибок**    | `AppError` на бэкенде, структурированный JSON; глобальный axios-перехватчик + toast на фронте |
| **Надёжность LLM**      | `response_format: json_object`, явная валидация, graceful degradation                         |
| **Состояние**           | TanStack Query — кэш, инвалидация, оптимистичные обновления                                   |
| **i18n**                | Кастомный Context без внешних библиотек; переключение без перезагрузки                        |
| **Иерархия**            | Авто-создание `parentId` при AI Decompose; отражается в Граф-вью мгновенно                    |

---

## Стек технологий

| Слой                  | Технология               | Назначение                                     |
| --------------------- | ------------------------ | ---------------------------------------------- |
| **Runtime**           | Node.js 20 LTS           | Серверный JavaScript                           |
| **Backend framework** | Express 4 + TypeScript   | REST API, middleware                           |
| **ORM**               | Prisma 5                 | Типобезопасный доступ к БД, auto-migrations    |
| **Database**          | PostgreSQL 16            | Хранение задач, иерархии, комментариев         |
| **Frontend**          | React 18 + TypeScript    | SPA, компонентная архитектура                  |
| **Bundler**           | Vite 5                   | Dev-server, HMR, production build              |
| **CSS**               | Tailwind CSS 3           | Utility-first, dark mode class-strategy        |
| **HTTP client**       | Axios                    | Типизированные запросы, интерцепторы           |
| **Server state**      | TanStack Query v5        | Кэш, инвалидация, loading states               |
| **LLM**               | Groq API (llama-3.3-70b) | Категоризация, декомпозиция, приоритет, сводка |
| **Контейнеризация**   | Docker + Docker Compose  | Единая команда запуска всех сервисов           |

---

## Быстрый старт (Docker)

**Шаг 1. Клонировать репозиторий**

```bash
git clone https://github.com/TimurIsrafilov/intelligent-task-manager.git
cd intelligent-task-manager
```

**Шаг 2. Создать `.env` из шаблона**

```bash
cp .env.example .env
```

Открыть `.env` и вставить свой ключ:

```env
OPENAI_API_KEY=gsk_ваш_ключ_здесь   # console.groq.com — бесплатно
```

> Остальные значения уже настроены для Docker-запуска и менять не нужно.

**Шаг 3. Запустить**

```bash
docker compose up --build
```

| Сервис       | URL                          |
| ------------ | ---------------------------- |
| Приложение   | http://localhost:5173        |
| API          | http://localhost:3001        |
| Health check | http://localhost:3001/health |

---

## Локальная разработка (без Docker)

**Требования:** Node.js 20+, PostgreSQL 16

**1. База данных**

```bash
docker compose up postgres -d   # только PostgreSQL через Docker
```

**2. Backend**

```bash
cd backend
cp .env.example .env            # заполнить DATABASE_URL и OPENAI_API_KEY
npm install
npm run db:push                 # применить схему
npm run dev                     # http://localhost:3001
```

> Переменные для локального запуска в `backend/.env`:
>
> ```env
> DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskmanager"
> PORT=3001
> NODE_ENV=development
> OPENAI_API_KEY=gsk_ваш_ключ_здесь
> OPENAI_BASE_URL=https://api.groq.com/openai/v1
> OPENAI_MODEL=llama-3.3-70b-versatile
> CORS_ORIGIN=http://localhost:5173
> ```

**3. Frontend**

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173
```

---

## API Reference

| Метод    | Эндпоинт                               | Описание                                                               |
| -------- | -------------------------------------- | ---------------------------------------------------------------------- |
| `GET`    | `/api/v1/tasks`                        | Список задач (`status`, `priority`, `search`, `dueBefore`, `dueAfter`) |
| `GET`    | `/api/v1/tasks/:id`                    | Задача с подзадачами и комментариями                                   |
| `POST`   | `/api/v1/tasks`                        | Создать задачу                                                         |
| `PATCH`  | `/api/v1/tasks/:id`                    | Обновить задачу                                                        |
| `DELETE` | `/api/v1/tasks/:id`                    | Удалить задачу                                                         |
| `GET`    | `/api/v1/tasks/:id/comments`           | Комментарии задачи                                                     |
| `POST`   | `/api/v1/tasks/:id/comments`           | Добавить комментарий                                                   |
| `DELETE` | `/api/v1/tasks/:id/comments/:cid`      | Удалить комментарий                                                    |
| `POST`   | `/api/v1/llm/categorize/:id`           | ИИ: предложить категорию                                               |
| `POST`   | `/api/v1/llm/categorize/:id/apply`     | Применить категорию                                                    |
| `POST`   | `/api/v1/llm/decompose/:id`            | ИИ: предложить подзадачи                                               |
| `POST`   | `/api/v1/llm/decompose/:id/apply`      | Создать подзадачи (с `parentId`)                                       |
| `POST`   | `/api/v1/llm/priority/:id`             | ИИ: предложить приоритет                                               |
| `POST`   | `/api/v1/llm/priority/:id/apply`       | Применить приоритет                                                    |
| `GET`    | `/api/v1/llm/workload-summary?lang=ru` | ИИ: сводка нагрузки (en/ru)                                            |

---

## Тестирование

Интеграционные тесты на бэкенде (Vitest + supertest, реальная БД) и unit-тесты на фронтенде (Vitest + React Testing Library).

### Backend — 25 тестов (CRUD через HTTP)

**Требование:** запущен PostgreSQL (Docker или локальный).

```bash
cd backend
npm test
```

### Frontend — 22 теста (утилиты + компоненты)

```bash
cd frontend
npm test
```

Ожидаемый результат:

```
# Backend
✓ src/__tests__/tasks.crud.test.ts (25 tests) ~200ms
Tests  25 passed (25)

# Frontend
✓ src/__tests__/frontend.test.tsx (22 tests) ~100ms
Tests  22 passed (22)
```

### Что покрыто

| Слой         | Группа                                                                 | Тестов |
| ------------ | ---------------------------------------------------------------------- | ------ |
| **Backend**  | `POST /tasks` — создание, валидация                                    | 5      |
| **Backend**  | `GET /tasks` — список, фильтры по status/priority/search               | 5      |
| **Backend**  | `GET /tasks/:id` — детали, 404                                         | 2      |
| **Backend**  | `PATCH /tasks/:id` — title, status, priority, dueDate, null-clear, 422 | 7      |
| **Backend**  | Comments — добавление, список, валидация                               | 3      |
| **Backend**  | `DELETE /tasks/:id` — 204 + 404                                        | 2      |
| **Backend**  | `GET /health`                                                          | 1      |
| **Frontend** | `formatDate()` — null, ISO, date-only                                  | 3      |
| **Frontend** | `isOverdue()` — null, DONE, прошлое, будущее                           | 4      |
| **Frontend** | `PRIORITY_LABELS`, `STATUS_LABELS` — полнота                           | 2      |
| **Frontend** | `PRIORITY_COLORS`, `STATUS_COLORS` — цветовые классы                   | 5      |
| **Frontend** | `<TaskCard />` — рендер, click-события, overdue-стили                  | 8      |

---

## Известные ограничения

- **Нет аутентификации** — приложение однопользовательское; задачи общие.
- **Нет пагинации** — все задачи возвращаются одним запросом; для больших объёмов нужна cursor-based пагинация.
- **Задержка LLM** — Groq отвечает за 1–4 с; спиннеры есть, стриминга нет.
- **Только PostgreSQL** — Prisma-схема рассчитана на PG; SQLite потребует доработки.

---

## Что добавил бы при наличии времени

1. **Аутентификация** — JWT + задачи привязаны к пользователю
2. **Cursor-based пагинация** — с сортировкой по дате/приоритету
3. **Стриминг LLM-ответов** — SSE для живого вывода текста
4. **Kanban-доска** — drag-and-drop смена статуса
5. **Уведомления о дедлайнах** — push/email за N дней
6. **Тесты** — Vitest unit + Playwright E2E
7. **Rate limiting** — защита LLM-эндпоинтов
8. **Redis-кэш** — кэирование LLM-ответов по хэшу контента задачи
