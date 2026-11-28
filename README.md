# Calculator (Flask + Express + Docker)

```
Browser  ->  Express (port 3000)  ->  Flask API (port 5000, internal)
```

- `frontend/`: Express serves the UI and proxies `POST /api/calculate` to Flask.
- `backend/`: Flask evaluates expressions safely (AST-based, no `eval`) and runs under gunicorn.

## Run

```bash
docker compose up --build
```

Open http://localhost:3000

## Run without Docker

```bash
# terminal 1
cd backend && pip install -r requirements.txt && python app.py

# terminal 2
cd frontend && npm install && BACKEND_URL=http://localhost:5000 npm start
```

## API

`POST /calculate` with `{"expression": "2+3*4"}` returns `{"expression": "2+3*4", "result": "14"}`.
Errors return `400` with `{"error": "..."}`.
