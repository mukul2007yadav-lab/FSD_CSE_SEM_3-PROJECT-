# StudyFlow — Student Productivity & Study Planner

StudyFlow is a full-stack MERN application that helps students organize subjects, manage study tasks, and track their academic workload from one dashboard.

## Features

### Accounts
- Student registration and login.
- Password hashing with bcrypt.
- JWT-based authentication and protected API routes.
- Each student's subjects and tasks are isolated by account.

### Subjects
- Create, view, update, and delete subjects.
- Optional subject descriptions and selectable color labels.
- Subject names are unique per account.
- Rename and delete subjects from the dashboard.
- Deleting a subject keeps its tasks and removes only the subject association.

### Study tasks
- Create, view, update, and delete tasks.
- Optional subject and due date.
- Low, medium, and high priorities.
- Pending, in-progress, and completed statuses.
- Search by task title, filter by status and priority, and sort by due date, priority, or creation time.
- Edit task details directly from the dashboard.

### Dashboard
- Total, completed, in-progress, and overdue task counts.
- Task list with due dates, priorities, and status controls.
- Responsive layout for desktop and mobile screens.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, JavaScript, CSS |
| Build tool | Vite |
| Routing | React Router |
| Icons | Lucide React |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Validation | express-validator |

## Project structure

```text
FSD_CSE_SEM_3-PROJECT-/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── server/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── server.js
└── README.md
```

## Prerequisites

- Node.js 18 or later and npm.
- MongoDB Community Server running locally, or a MongoDB Atlas connection string.

## Run locally

### 1. Clone the repository

```bash
git clone https://github.com/mukul2007yadav-lab/FSD_CSE_SEM_3-PROJECT-.git
cd FSD_CSE_SEM_3-PROJECT-
```

### 2. Configure the backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set a strong, private `JWT_SECRET`. Set `MONGODB_URI` to your local MongoDB URL or Atlas connection string.

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health` for the health response.

### 3. Start the frontend

Open a second terminal from the repository root:

```bash
cd client
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to the backend.

## API overview

All request and response bodies use JSON.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | API health check |
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/auth/me` | Authenticated | Get current account |
| GET | `/api/subjects` | Authenticated | List subjects |
| POST | `/api/subjects` | Authenticated | Create a subject |
| PATCH | `/api/subjects/:id` | Authenticated | Update a subject |
| DELETE | `/api/subjects/:id` | Authenticated | Delete a subject |
| GET | `/api/tasks` | Authenticated | List tasks; supports status, priority, and subject filters |
| POST | `/api/tasks` | Authenticated | Create a task |
| PATCH | `/api/tasks/:id` | Authenticated | Update a task |
| DELETE | `/api/tasks/:id` | Authenticated | Delete a task |
| GET | `/api/tasks/summary` | Authenticated | Get dashboard counts |

For protected endpoints, send the token returned by registration or login:

```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

### Example registration body

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "a-strong-password"
}
```

### Example task body

```json
{
  "title": "Revise binary search trees",
  "description": "Review insertion, deletion, and traversal",
  "subject": "YOUR_SUBJECT_OBJECT_ID",
  "dueDate": "2027-01-15",
  "priority": "high"
}
```

## Security notes

- Never commit the real `.env` file or share your JWT secret.
- Passwords are stored as bcrypt hashes, not plain text.
- Protected database operations include the authenticated user's ID in their queries.
- Helmet adds standard HTTP security headers, and authentication endpoints are rate-limited.
- This project is an educational application. Before production deployment, add rate limiting, stronger operational logging, automated tests, HTTPS, and a production-grade secret-management process.

## Continuous integration

GitHub Actions runs a production build of the React frontend and checks the syntax of backend JavaScript files on pushes and pull requests targeting `main`. These checks do not replace full API integration tests against a running MongoDB instance.

## Development status

The main frontend and backend workflows are implemented. Run the application locally, configure MongoDB, and exercise registration, login, subject management, and task management before presenting the application as production-ready.

## License

This project is provided for educational and academic use.
