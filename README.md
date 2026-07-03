# Todo App — Docker Assignment 2

A Spring Boot + MongoDB Todo application, extended from Assignment 1 to demonstrate **Dockerfile optimization**, **volume management (backup / restore)**, **networking**, and **security best practices** (least privilege, image scanning, environment auditing).

> Hands-on evidence (commands, terminal outputs, screenshots, before/after comparisons) for every task is captured in **`docker_assignment2_learning_evidences.pdf`** at the repo root.

## Tech Stack

- **Backend:** Spring Boot 3.5 (Java 21), Spring Data MongoDB
- **Frontend:** Vanilla HTML / CSS / JS (bundled inside the jar)
- **Database:** MongoDB (with Mongo Express UI)
- **Container:** Multi-stage `Dockerfile` + `docker-compose.yaml`

## Project Structure

```
TodoApp_Assignment2/
├── Dockerfile                                    # Multi-stage, cache-mounted, non-root
├── docker-compose.yaml                           # mongo + mongo-express + todoapp
├── .dockerignore                                 # Exclude unneeded files from build context
├── mongo-backup.tar.gz                           # Volume backup artefacts
├── mongo-backup_new.tar.gz
├── trivy-config-report.txt                       # Security audit report
├── mongodb/                                      # Bind-mounted volume evidence
├── volumes/                                      # Volume experiments
├── src/main/                                     # Java source + static UI
├── pom.xml, mvnw, mvnw.cmd                       # Maven build files
└── docker_assignment2_learning_evidences.pdf     # Learning notes & screenshots
```

## Quick Start

```bash
docker build -t todoapp .
docker compose -f docker-compose.yaml up -d
```

- App: http://localhost:8080
- Mongo Express UI: http://localhost:8081

Stop:
```bash
docker compose -f docker-compose.yaml down
```

## 1. Dockerfile Optimization

Techniques used in `Dockerfile` to improve **build speed** and **image size**:

| Technique | Where | Benefit |
|---|---|---|
| **Multi-stage build** | `FROM maven:... AS build` → `FROM eclipse-temurin:21-jre-alpine AS runner` | Runtime image excludes Maven / JDK / source (~1 GB → ~100 MB) |
| **Layer ordering for cache reuse** | `COPY pom.xml` → `dependency:go-offline` → `COPY src` → `mvn package` | Dependencies re-download only when `pom.xml` changes |
| **BuildKit cache mounts** | `RUN --mount=type=cache,target=/root/.m2 ...` | Maven `.m2` cache persists across builds, even `--no-cache` rebuilds |
| **Alpine JRE base** | `eclipse-temurin:21-jre-alpine` | ~230 MB → ~170 MB image size |
| **`-B` batch mode** | `mvn -B ...` | Cleaner CI logs, prevents interactive prompts hanging the build |
| **`-DskipTests`** | `mvn -B package -DskipTests` | Faster image build; tests run separately in CI |
| **`.dockerignore`** | `.git`, `.idea`, `target`, `*.md`, `*.pdf`, `*.iml` | Small context transfer → dramatically faster warm builds |

### Measured impact (from evidence PDF)

| Build | Before optimization | After optimization |
|---|---|---|
| Cold (`--no-cache`) | ~42 s | ~15 s (2nd cold run, thanks to cache mount) |
| Warm | ~9 s | ~2 s |

## 2. Networking

- All three services (`mongo`, `mongo-express`, `todoapp`) run on the **default Compose network** (`todoapp_default`), so they resolve each other by service name (`mongodb:27017`).
- Only ports the developer needs are exposed to the host:
  - `8080` → todoapp
  - `8081` → mongo-express UI
  - `27017` → mongo (exposed for direct client access during the assignment; removed in production)

Inspect the network:
```bash
docker network ls
docker network inspect todoapp_default
```

## 3. Security Best Practices

### 3.1 Least privilege (in `docker-compose.yaml`)

Each service is restricted to the minimum privileges it needs:

| Setting | Applied to | Why |
|---|---|---|
| `security_opt: [no-new-privileges:true]` | all three services | Blocks privilege escalation via setuid inside the container |
| `mem_limit` (`1g` / `256m` / `512m`) | all three services | Prevents a compromised or leaking container from starving the host |
| `read_only: true` + `tmpfs: [/tmp]` | `todoapp` | Immutable root filesystem; attackers cannot drop files. `/tmp` remains writable via tmpfs for Java's temporary files |

### 3.2 Non-root container user (in `Dockerfile`)

```dockerfile
FROM eclipse-temurin:21-jre-alpine AS runner
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /TodoApp/target/*.jar todoapp.jar
USER app
ENTRYPOINT ["java","-jar","todoapp.jar"]
```

Verify:
```bash
docker exec todoapp-todoapp-1 id
# uid=100(app) gid=101(app) groups=101(app)   ← not root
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

- Docker 20.10+ (BuildKit enabled)
- Docker Compose v2
- Java 17+ (only if running outside Docker)

## Assignment Deliverables

| Task | Where |
|---|---|
| Dockerfile optimization | `Dockerfile`, `.dockerignore`, evidence PDF |
| Volume backup & restore | `mongo-backup.tar.gz`, `mongo-backup_new.tar.gz`, evidence PDF |
| Networking commands | Evidence PDF |
| Least privilege | `docker-compose.yaml`, `Dockerfile`, evidence PDF |
| Image scanning | Trivy outputs in evidence PDF |
| Config audit | `trivy-config-report.txt`, evidence PDF |
