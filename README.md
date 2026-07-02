# Todo App — Docker Assignment 1

A simple Spring Boot + MongoDB Todo web app, containerized with Docker and orchestrated using Docker Compose.

> **Submission for Docker Assignment 1.** Hands-on evidence for every task (install verification, container lifecycle, logs/inspect, Compose multi-service stack, Docker Hub push/pull) is captured in **`docker_assignment2_learning_evidences.pdf`** at the repo root.

## Tech Stack

- **Backend:** Spring Boot 3.5 (Java 21), Spring Data MongoDB
- **Frontend:** Vanilla HTML / CSS / JS (bundled inside the jar)
- **Database:** MongoDB (with Mongo Express UI)
- **Container:** Multi-stage `Dockerfile` + `docker-compose.yaml`

## Project Structure

```
TodoApp/
├── Dockerfile                                # Multi-stage build: Maven → JRE runtime
├── docker-compose.yaml                       # mongo + mongo-express + todoapp services
├── pom.xml, mvnw, mvnw.cmd                   # Maven build files
├── src/main/                                 # Java source + static UI
└── docker_assignment1_learning_evidences.pdf # Learning notes & screenshots
```

## Configuration

Inside Compose, the app uses `SPRING_DATA_MONGODB_URI`. For local runs without Docker, override:

| Variable     | Default     |
| ------------ | ----------- |
| `MONGO_HOST` | `localhost` |
| `MONGO_PORT` | `27017`     |
| `MONGO_DB`   | `todo_db`   |

## REST API (base `/api/todos`)

| Method | Path                        | Description       |
| ------ | --------------------------- | ----------------- |
| GET    | `/api/todos`                | List              |
| POST   | `/api/todos`                | Create            |
| PUT    | `/api/todos/{id}`           | Update            |
| PATCH  | `/api/todos/{id}/toggle`    | Toggle completed  |
| DELETE | `/api/todos/{id}`           | Delete            |

## Requirements

- Docker 20.10+
- Docker Compose v2 (or 1.29+)
- Java 21 (only if running outside Docker)