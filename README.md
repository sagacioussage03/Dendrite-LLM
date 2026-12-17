# 🌿 Dendrite-LLM

A self-hosted LLM chat application built for **Android (Termux)**, powered by **Ollama** and **PostgreSQL**. It can be started and stopped from the [Synapse](../Synapse) dashboard.

---

## Architecture

```
┌──────────────┐    HTTP     ┌──────────────────┐    HTTP    ┌──────────────┐
│   Frontend   │ ──────────► │     Backend      │ ─────────► │    Ollama    │
│  React/Vite  │  :3000      │  FastAPI/Python  │  :8001     │   llama3.2   │
│  Tailwind    │ ◄────────── │  SQLAlchemy      │ ◄───────── │   :11434     │
└──────────────┘    JSON     └────────┬─────────┘    JSON    └──────────────┘
                                      │
                                      │ SQL
                                      ▼
                              ┌──────────────┐
                              │  PostgreSQL   │
                              │    :5432      │
                              └──────────────┘
```

## Tech Stack

| Layer    | Technology                                                       |
|----------|------------------------------------------------------------------|
| Frontend | React 19, Vite 6, Tailwind CSS v4, Axios, react-markdown + syntax highlighting |
| Backend  | Python 3.13, FastAPI, SQLAlchemy, psycopg2, pydantic-settings, httpx |
| Database | PostgreSQL                                                       |
| LLM      | Ollama (`llama3.2:3b`, configurable)                             |
| Platform | Android Termux (aarch64)                                         |

---

## Setup (Termux)

### Prerequisites

```bash
pkg install python postgresql nodejs-lts
```

Ensure **Ollama** is installed, running and has the model:

```bash
ollama serve &
ollama pull llama3.2:3b
```

(Or start Ollama from the Synapse Services page.)

### 1. Initialise PostgreSQL

```bash
initdb $PREFIX/var/lib/postgresql
pg_ctl -D $PREFIX/var/lib/postgresql start
createdb dendrite-llm-db
```

### 2. Clone & configure

```bash
cd ~/projects
git clone <your-repo-url> Dendrite-LLM
cd Dendrite-LLM
```

`backend/.env` and `frontend/.env` are checked into this repo. Review them and adjust to your setup (see [Configuration](#configuration)). There is no `.env.example`.

### 3. Start everything

```bash
chmod +x start.sh stop.sh
./start.sh
```

`start.sh` will:
- create `backend/venv-Dendrite-LLM` and install requirements if it does not exist,
- run `npm install` if `frontend/node_modules` is missing,
- start the backend on **:8001** and the frontend on **:3000** in the background,
- write PIDs and logs to `.pids/` (`backend.pid`, `frontend.pid`, `backend.log`, `frontend.log`).

### 4. Stop

```bash
./stop.sh
```

Kills the PIDs in `.pids/` (SIGTERM, then SIGKILL after 1 s).

### 5. Open it

```
http://<phone-ip>:3000
```

---

## Configuration

### Backend — `backend/.env`

Loaded by `backend/config.py` (pydantic-settings). Defaults shown:

| Variable              | Default                                | Description                         |
|-----------------------|----------------------------------------|-------------------------------------|
| `DATABASE_URL`        | `postgresql://localhost/dendrite-llm-db` | PostgreSQL connection string      |
| `OLLAMA_BASE_URL`     | `http://localhost:11434`               | Ollama server URL                   |
| `OLLAMA_MODEL`        | `llama3.2:3b`                          | Model used for chat                 |
| `OLLAMA_TIMEOUT`      | `120`                                  | Request timeout (seconds)           |
| `CONTEXT_WINDOW_SIZE` | `10`                                   | Past messages sent as context       |
| `HOST`                | `0.0.0.0`                              | Bind address                        |
| `PORT`                | `8001`                                 | Backend port                        |

### Frontend — `frontend/.env`

```
VITE_API_BASE_URL=http://<phone-ip-or-hostname>:8001
```

If unset, the client falls back to `http://localhost:8001`, which only works when the browser runs on the phone itself. Because the browser (not the phone) makes this request, the value must be an address your **browser's device** can reach. See the [server README](../Termux-Server-Document/README.md#-network--ip-addresses) for how to stop it going stale.

> ⚠️ `backend/.env` is tracked by git (the `.env` ignore line is commented out in `.gitignore`). Do not put real secrets in it, or re-enable the ignore and untrack the file.

---

## API Endpoints

| Method   | Path                         | Description                        |
|----------|------------------------------|------------------------------------|
| `GET`    | `/`                          | Health check                       |
| `POST`   | `/conversations/`            | Create a new conversation          |
| `GET`    | `/conversations/`            | List all conversations             |
| `GET`    | `/conversations/{id}`        | Get a conversation with messages   |
| `DELETE` | `/conversations/{id}`        | Delete a conversation (cascades to messages) |
| `POST`   | `/chat/`                     | Send a message and get the AI response |

Interactive docs: `http://<phone-ip>:8001/docs`

### Data model

- **Conversation** — UUID `id`, `title`, `created_at`.
- **Message** — integer `id`, `conversation_id` (FK, cascade delete), role, content, `timestamp`.

Tables are created on startup by `init_db()`.

---

## Project Structure

```
Dendrite-LLM/
├── backend/
│   ├── .env                # settings (tracked)
│   ├── config.py           # Settings from env vars
│   ├── database.py         # SQLAlchemy engine/session, init_db()
│   ├── models.py           # Conversation, Message
│   ├── schemas.py          # Pydantic schemas
│   ├── main.py             # FastAPI entry point
│   ├── requirements.txt
│   ├── routers/
│   │   ├── conversations.py
│   │   └── chat.py
│   └── services/
│       └── ollama.py       # Ollama API client (httpx)
├── frontend/
│   ├── .env
│   └── src/
│       ├── api/client.js        # Axios API layer
│       ├── components/          # ChatInput, ChatWindow, MarkdownRenderer, MessageBubble, Sidebar
│       └── pages/Home.jsx       # Main page
├── start.sh                # Launch backend + frontend (background)
├── stop.sh                 # Stop both
└── README.md
```

---

## License

MIT
