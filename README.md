# StudyFlow — Student Productivity & Study Planner

StudyFlow is a MERN stack application that helps students organize subjects, plan study tasks, manage deadlines, and track their academic progress.

## Technology Stack

- **Frontend:** React, JavaScript, CSS
- **Backend:** Node.js and Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT) and bcrypt
- **API style:** REST

This project is built with the MERN stack only. It does not use Firebase, Python, Django, Flask, Next.js, or alternative backend frameworks.

## Planned Features

- User registration and login
- JWT-protected routes and user-specific data
- Subject creation, editing, listing, and deletion
- Study task creation, editing, filtering, and deletion
- Task priorities, due dates, and completion status
- Dashboard summaries for pending, completed, and overdue tasks
- Responsive React interface with reusable components
- Input validation and consistent API error handling

## Repository Structure

```
StudyFlow/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── services/
│       └── styles/
├── server/                 # Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js LTS and npm
- MongoDB local instance or MongoDB Atlas connection string
- Git

## Running Locally

Installation and environment configuration instructions will be added alongside the implementation so that the commands match the actual project structure.

## Development Status

The project is being developed incrementally. This README will be updated as features are implemented and verified.

## License

For educational use.
