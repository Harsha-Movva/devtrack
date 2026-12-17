# DevTrack – Developer Issue & Task Management System

DevTrack is a MERN-stack application designed to help developers organize projects, track tasks, and manage bugs in one place. It provides a React-based interface backed by an Express REST API and MongoDB database.

The application includes user authentication, project management, task tracking, and bug management, with validation and access-control checks across its API.

## Features

- **User Authentication:** Register and log in using secure password hashing and JWT-based authentication.
- **Project Management:** Create, view, update, and delete projects.
- **Task Management:** Organize project tasks and manage their details and status.
- **Bug Tracking:** Report, view, update, and delete bugs associated with projects.
- **Access Control:** Protect authenticated routes and enforce project membership authorization.
- **Input Validation:** Validate incoming API data using Zod.
- **Error Handling:** Centralized API error handling and consistent responses.
- **Responsive Interface:** React-based interface with authentication and protected routes.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, HttpOnly cookies, bcrypt |
| Validation | Zod |
| Security | Helmet, CORS, login rate limiting |
| Testing | Vitest, Supertest, MongoDB Memory Server |

## Project Structure

```text
devtrack/
├── client/
│   ├── src/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── test/
│   ├── package.json
│   └── .env.example
│
├── .env.example
├── .gitignore
└── README.md
```

## Architecture

DevTrack follows a client-server architecture.

1. **React client:** Handles the user interface, navigation, authentication state, and user interactions.
2. **Express API:** Receives HTTP requests, applies authentication and validation middleware, and delegates operations to controllers.
3. **MongoDB and Mongoose:** Store user accounts, projects, tasks, and bugs using document models and references.
4. **Security middleware:** Protects API routes, validates input, and enforces access permissions.

The frontend communicates with the backend through REST API endpoints.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB Atlas account or local MongoDB instance

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Harsha-Movva/devtrack.git
cd devtrack
```

### 2. Install dependencies

```bash
npm install --prefix server
npm install --prefix client
```

### 3. Configure environment variables

Copy the server example file:

```bash
cd server
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Configure the following values in `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_long_random_secret
```

Replace the example values with your own configuration.

**Important:** Never commit `.env` files, database credentials, or authentication secrets to GitHub.

### 4. Start the backend

From the project root:

```bash
npm run dev --prefix server
```

The API runs on:

```text
http://localhost:5000
```

Health check:

```text
GET http://localhost:5000/api/health
```

### 5. Start the frontend

Open another terminal:

```bash
npm run dev --prefix client
```

Open the application:

```text
http://localhost:5173
```

## API Overview

The backend exposes REST API endpoints for authentication, projects, tasks, and bugs.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Retrieve the current session |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/:projectId` | Retrieve a project |
| PUT | `/api/projects/:projectId` | Update a project |
| DELETE | `/api/projects/:projectId` | Delete a project |
| GET | `/api/projects/:projectId/tasks` | List project tasks |
| POST | `/api/projects/:projectId/tasks` | Create a task |
| GET/PUT/DELETE | `/api/tasks/:taskId` | Retrieve, update, or delete a task |
| GET | `/api/projects/:projectId/bugs` | List project bugs |
| POST | `/api/projects/:projectId/bugs` | Create a bug |
| GET/PUT/DELETE | `/api/bugs/:bugId` | Retrieve, update, or delete a bug |

## Testing

The project includes automated tests for authentication, API workflows, validation, and frontend behavior.

Run backend tests:

```bash
npm test --prefix server
```

Run frontend tests:

```bash
npm test --prefix client
```

Build the frontend:

```bash
npm run build --prefix client
```

Check dependency vulnerabilities:

```bash
npm audit --prefix server
npm audit --prefix client
```

### Verified Results

- Backend: 4 tests passed.
- Frontend: 1 test passed.
- Frontend production build: successful.
- Client dependency audit: 0 vulnerabilities.
- Server dependency audit: 0 vulnerabilities.
- Manual application workflows: tested locally.

## Code0 AI-Assisted Development

Code0, the Frigga Labs VS Code extension, was used during development to assist with implementation and development tasks.

The development work was organized into the following tasks:

1. **Project Foundation:** Set up the MERN project structure, package configuration, and development environment.
2. **Data Models and Validation:** Implemented Mongoose models, request validation, and shared middleware.
3. **Authentication and Projects:** Developed authentication and project-related API workflows with access control.
4. **Tasks and Bugs:** Implemented task and bug management endpoints and their associated workflows.
5. **Frontend and Testing:** Developed React application workflows and performed testing and build verification.

### Independent Verification

AI-generated changes were not treated as automatically correct. The implementation was checked through:

- Reviewing the generated project structure and source code.
- Running backend and frontend automated tests.
- Building the frontend for production.
- Testing registration, login, project, task, and bug workflows manually.
- Running dependency security audits.
- Verifying that environment secrets were excluded from version control.

## Known Limitations

- The application is currently configured for local development and has not been presented as a production deployment.
- A MongoDB database connection and environment configuration are required to run the backend.
- The frontend development setup uses a local API proxy.


## Application Screenshots

### Login
![DevTrack Login](screenshots/01-login.png)

### Projects Dashboard
![Projects Dashboard](screenshots/02-projects-dashboard.png)

### Project Workspace
![Project Workspace](screenshots/03-project-workspace.png)

### Task Editing
![Task Editing](screenshots/04-task-edit.png)

### Bug Editing
![Bug Editing](screenshots/05-bug-edit.png)

### Task & Bug Editing
![Task & Bug Editing](screenshots/06-task-and-bug-edit.png)


## Repository

GitHub: https://github.com/Harsha-Movva/devtrack

---

**Developed as part of the Frigga Cloud Labs Software Developer Intern assessment.**