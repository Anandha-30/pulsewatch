# PulseWatch

PulseWatch is a service health-monitoring backend that tracks the availability and response time of HTTP and HTTPS endpoints. Users can create monitors, configure check intervals and expected HTTP statuses, run manual checks, view result history and 24-hour statistics, and pause or resume monitoring.

The current implementation provides the REST API and MongoDB monitoring engine. A React frontend has not been added to this repository yet.

## 1. Features and functionality

- Create, read, update, delete, and toggle monitors.
- Configure monitor name, URL, HTTP method, check interval, and expected status code.
- Filter monitors by status or search by name.
- Automatically check active monitors every minute.
- Support GET and HEAD requests with a five-second timeout.
- Run an immediate manual check for a monitor.
- Store check status, HTTP status code, response time, error message, and timestamp.
- Retain check results for seven days through a MongoDB TTL index.
- View the latest check results and 24-hour uptime statistics.
- Get dashboard totals for active, up, down, and paused monitors.
- Prevent duplicate monitor URLs and invalid ObjectIds or request values.
- Use centralized validation and JSON error responses.
- Stop scheduled checks and close server resources during shutdown.

## 2. Technologies used

| Area | Technology |
|---|---|
| Language | JavaScript (Node.js CommonJS) |
| Runtime | Node.js 18 or newer |
| Web server | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| HTTP requests | Axios |
| Scheduling | node-cron |
| Request validation | express-validator |
| Security and middleware | Helmet, CORS |
| Logging | Morgan |
| Configuration | dotenv |
| Testing | Jest and Supertest |
| Development | nodemon |

## 3. Application architecture

PulseWatch uses an MVC-style REST API architecture under the `server` directory.

```text
server/
  app.js                 Express application and middleware
  server.js              Startup, database connection, scheduler, and shutdown
  config/db.js           MongoDB connection
  models/                Monitor and CheckResult schemas
  controllers/           CRUD, manual checks, results, statistics, and dashboard logic
  routes/                REST API route definitions
  services/checkService.js
                         HTTP health checks and result persistence
  jobs/scheduler.js      Minute-based scheduler with concurrency control
  middleware/            Validation and centralized error handling
  tests/                 API tests
```

The data flow is:

```text
Client
  -> Express routes
  -> Validation middleware
  -> Controllers
  -> Mongoose models
  -> MongoDB

node-cron scheduler
  -> Due monitor selection
  -> Check service (Axios)
  -> CheckResult and Monitor updates
```

## 4. Setup and installation

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB running locally or a MongoDB connection URI

### Installation

```powershell
git clone https://github.com/Anandha-30/pulsewatch.git
cd pulsewatch\server
npm install
Copy-Item .env.example .env
```

Update `server/.env` if needed:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/pulsewatch
```

Make sure MongoDB is available at `MONGO_URI` before starting the application.

## 5. Instructions to run the application

### Development mode

```powershell
cd pulsewatch\server
npm run dev
```

### Production-style mode

```powershell
cd pulsewatch\server
npm start
```

The API will normally be available at `http://localhost:5000`.

Verify it with:

```powershell
curl http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "PulseWatch API is healthy"
}
```

### Run tests

```powershell
cd pulsewatch\server
npm test
```

## 6. API demonstration

No screenshots are currently stored in the repository because the project is backend-only. The following API calls provide a short demonstration.

### Create a monitor

```powershell
curl -X POST http://localhost:5000/api/monitors `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"Example Site\",\"url\":\"https://example.com\",\"method\":\"GET\",\"intervalMinutes\":5,\"expectedStatus\":200}'
```

### Run a manual check

```powershell
curl -X POST http://localhost:5000/api/monitors/<monitor-id>/check
```

### View results

```powershell
curl "http://localhost:5000/api/monitors/<monitor-id>/results?limit=50"
```

### View 24-hour statistics

```powershell
curl http://localhost:5000/api/monitors/<monitor-id>/stats
```

### View dashboard summary

```powershell
curl http://localhost:5000/api/dashboard
```

## 7. Screenshots or short demonstration

Screenshots will be added after a frontend or API documentation interface is connected. Until then, use the health endpoint and the curl examples above as a short demonstration.

The main API endpoints are:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/monitors` | List and filter monitors |
| POST | `/api/monitors` | Create a monitor |
| GET | `/api/monitors/:id` | Get a monitor |
| PUT | `/api/monitors/:id` | Update a monitor |
| DELETE | `/api/monitors/:id` | Delete a monitor and its results |
| PATCH | `/api/monitors/:id/toggle` | Activate or pause a monitor |
| POST | `/api/monitors/:id/check` | Run a manual check |
| GET | `/api/monitors/:id/results` | Get recent results |
| GET | `/api/monitors/:id/stats` | Get 24-hour statistics |
| GET | `/api/dashboard` | Get dashboard totals |

## 8. AI development experience – using Code0

Code0 was used as an AI coding assistant to accelerate implementation, inspect project behavior, and generate complete documentation. I used it in an assistant-and-review role: I described the desired behavior, inspected the generated changes, and ran the project checks rather than accepting code without validation.

Code0 helped with backend structure, service logic, validation, testing, and setup documentation. Generated code was checked against the repository's actual routes and scripts, and the README was kept aligned with the implemented API.

## 9. Specific Code0-assisted development tasks

1. **Created the Express and MongoDB structure**: Used Code0 to organize the server entry point, application middleware, database configuration, controllers, routes, models, and test setup.

2. **Implemented the monitor health-check engine**: Used Code0 to design Axios-based GET/HEAD checks, timeouts, expected-status handling, response-time capture, and MongoDB result updates.

3. **Built the scheduling system**: Used Code0 to implement a minute-based node-cron job that finds due monitors and limits concurrent checks.

4. **Added API validation and error handling**: Used Code0 to add ObjectId, body, and query validation plus centralized status-code and JSON error responses.

5. **Added tests and documentation**: Used Code0 to create the health endpoint test and produce the setup, architecture, API demonstration, and run instructions in this README.

## License

MIT
