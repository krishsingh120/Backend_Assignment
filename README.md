# Task Manager - Full Stack App

A simple, beginner-friendly REST API + React frontend for task management. Perfect for learning full-stack development basics.

## Quick Start

### Prerequisites

- Node.js v18+
- MongoDB (local or cloud)

### Backend Setup

```bash
cd server
npm install

# Create .env file
cat > .env << EOF
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=your_secret_key_here
JWT_EXPIRES=7d
CLIENT_URL=http://localhost:5173
EOF

# Start development server
npm run dev
```

Server runs on `http://localhost:5000`  
API docs: `http://localhost:5000/api/docs`

### Frontend Setup

```bash
cd client
npm install

# Create .env file
cat > .env << EOF
VITE_API_URL=http://localhost:5000
EOF

# Start dev server
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## Architecture

### Backend (Node.js + Express + MongoDB)

**Simplified Structure:**

- **Modules**: `auth/`, `tasks/`, `admin/` - each has controller + routes
- **Middleware**: `auth.js`, `role.js`, `error.js` - simple try-catch based
- **Models**: User, Task - Mongoose schemas with basic validation
- **Config**: Direct `dotenv` usage, MongoDB connection setup

**Single JWT Token:**

- 7-day expiration
- Stored in `localStorage` on frontend
- Sent as `Authorization: Bearer <token>` header

**Response Format** (all endpoints):

```json
{
  "success": true|false,
  "message": "Human-readable message",
  "data": { /* actual data */ }
}
```

### Frontend (React + Vite + Tailwind)

**Core Components:**

- `AuthContext` - Manages user + token state globally
- `ProtectedRoute` - Redirects unauthenticated users to login
- `axios.js` - HTTP client with token interceptor
- Pages: Login, Register, Dashboard (task management)

**API Integration:**

- All API calls through `apiClient` (Axios instance)
- Token auto-attached to requests
- 401 responses clear localStorage and redirect to login

---

## API Endpoints

### Auth

| Method | Route                   | Auth | Body                      |
| ------ | ----------------------- | ---- | ------------------------- |
| POST   | `/api/v1/auth/register` | ❌   | `{name, email, password}` |
| POST   | `/api/v1/auth/login`    | ❌   | `{email, password}`       |

### Tasks

| Method | Route               | Auth | Body                           |
| ------ | ------------------- | ---- | ------------------------------ |
| POST   | `/api/v1/tasks`     | ✅   | `{title, description}`         |
| GET    | `/api/v1/tasks`     | ✅   | -                              |
| PUT    | `/api/v1/tasks/:id` | ✅   | `{title, description, status}` |
| DELETE | `/api/v1/tasks/:id` | ✅   | -                              |

### Admin (requires admin role)

| Method | Route                          | Auth | Body     |
| ------ | ------------------------------ | ---- | -------- |
| GET    | `/api/v1/admin/users`          | ✅   | -        |
| DELETE | `/api/v1/admin/users/:id`      | ✅   | -        |
| PATCH  | `/api/v1/admin/users/:id/role` | ✅   | `{role}` |

---

## Database Models

### User

```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed with bcryptjs),
  role: String (enum: ['user', 'admin'], default: 'user'),
  createdAt: Date,
  updatedAt: Date
}
```

### Task

```javascript
{
  title: String,
  description: String,
  status: String (enum: ['todo', 'in-progress', 'done'], default: 'todo'),
  owner: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

---

## Security Features

✅ **Password Hashing** - bcryptjs (10 rounds)  
✅ **JWT Authentication** - Stateless token-based auth  
✅ **CORS** - Configured for `CLIENT_URL`  
✅ **Helmet** - Security headers (XSS, clickjacking protection)  
✅ **Rate Limiting** - 100 req/15min general, 5 req/15min for auth  
✅ **Input Validation** - express-validator on routes

---

## Development Notes

**Why Simple?**
This is an intern assignment project designed for learning. Key design choices:

- Single JWT token (not separate access/refresh) - simpler to understand
- No service layer abstraction - logic visible in controllers
- No custom error classes - standard try-catch with JSON responses
- No complex middleware chains - straightforward middleware
- Context API only (no Redux) - easier to follow

**File Structure** keeps everything organized but minimal:

```
server/src/
├── modules/
│   ├── auth/ → register, login logic
│   ├── tasks/ → CRUD operations
│   └── admin/ → user management
├── middleware/ → auth, role, error
└── config/ → database setup
```

---

## Scalability Notes

When this app grows, consider:

1. **Authentication**
   - Add refresh token rotation for better security
   - Implement OAuth2/third-party auth
   - Add 2FA support

2. **Database**
   - Add database indexing for frequently queried fields
   - Implement database caching (Redis)
   - Add pagination for large datasets

3. **API**
   - Implement GraphQL alongside REST
   - Add request/response logging
   - Version your API endpoints

4. **Frontend**
   - Move to state management (Redux, Zustand)
   - Add error boundary components
   - Implement proper form validation library

5. **DevOps**
   - Setup CI/CD pipeline (GitHub Actions)
   - Containerize with Docker
   - Deploy to cloud (AWS, Azure, Heroku)

6. **Performance**
   - Add database query optimization
   - Implement frontend code splitting
   - Setup CDN for static assets

---

## Testing

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test

# E2E tests
npm run e2e
```

---

## Deployment

### Docker

```bash
docker-compose up -d
```

### Manual

1. Setup Node environment on server
2. Setup MongoDB (Atlas cloud recommended)
3. Install dependencies: `npm install`
4. Create `.env` with production values
5. Start: `npm start`
6. Setup reverse proxy (Nginx) for frontend

---

## Troubleshooting

**MongoDB connection fails**

- Ensure MongoDB is running locally: `mongod`
- Or update `MONGO_URI` to cloud MongoDB (Atlas)

**CORS errors**

- Check `CLIENT_URL` in `.env` matches frontend origin
- Frontend must be on `http://localhost:5173` for local dev

**JWT token invalid**

- Ensure `JWT_SECRET` is same on backend
- Token expires after 7 days, user must re-login

**Port already in use**

- Backend: `PORT=3001 npm run dev`
- Frontend: `npm run dev -- --port 5173`

---

## License

MIT - Open source learning project

---

## Author Notes

Built as a teaching tool for interns and junior developers. Keep it simple, understand each part, then expand!

├── package.json
├── .env.example
├── Dockerfile
└── docker-compose.yml

```

### Frontend (`client/`)
```

client/
├── src/
│ ├── api/ # Axios instance with interceptors
│ ├── context/ # AuthContext for state management
│ ├── pages/ # Login, Register, Dashboard, Admin
│ ├── components/ # Navbar, TaskCard, ProtectedRoute, Toast
│ ├── hooks/ # useAuth, useTasks custom hooks
│ ├── App.jsx # Main app component
│ ├── main.jsx # React entry point
│ └── index.css # Tailwind base styles
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── .env.example

````

---

## Getting Started

### Prerequisites
- Node.js 18+ or Docker/Docker Compose
- MongoDB (local or Atlas)

### Option 1: Local Setup

#### 1. Clone and setup backend
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secrets
npm install
npm run dev
````

#### 2. Setup frontend (new terminal)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

**Frontend:** http://localhost:5173  
**Backend:** http://localhost:5000  
**API Docs:** http://localhost:5000/api/docs

### Option 2: Docker Compose (Recommended)

```bash
docker-compose -f server/docker-compose.yml up --build
```

Services start on:

- **API:** http://localhost:5000
- **Frontend:** http://localhost:5173 (run separately with `npm run dev`)
- **MongoDB:** localhost:27017
- **Redis:** localhost:6379

---

## API Endpoints

### Authentication

| Method | Route                   | Auth | Description                 |
| ------ | ----------------------- | ---- | --------------------------- |
| POST   | `/api/v1/auth/register` | ✗    | Register new user           |
| POST   | `/api/v1/auth/login`    | ✗    | Login, returns access token |
| POST   | `/api/v1/auth/refresh`  | ✗    | Refresh access token        |
| POST   | `/api/v1/auth/logout`   | ✓    | Logout user                 |

### Users

| Method | Route              | Auth | Role | Description              |
| ------ | ------------------ | ---- | ---- | ------------------------ |
| GET    | `/api/v1/users/me` | ✓    | any  | Get current user profile |
| PATCH  | `/api/v1/users/me` | ✓    | any  | Update profile           |

### Tasks

| Method | Route               | Auth | Owner/Admin | Description       |
| ------ | ------------------- | ---- | ----------- | ----------------- |
| POST   | `/api/v1/tasks`     | ✓    | -           | Create task       |
| GET    | `/api/v1/tasks`     | ✓    | -           | List user's tasks |
| GET    | `/api/v1/tasks/:id` | ✓    | ✓           | Get single task   |
| PUT    | `/api/v1/tasks/:id` | ✓    | ✓           | Update task       |
| DELETE | `/api/v1/tasks/:id` | ✓    | ✓           | Delete task       |

### Admin

| Method | Route                          | Auth | Role  | Description      |
| ------ | ------------------------------ | ---- | ----- | ---------------- |
| GET    | `/api/v1/admin/users`          | ✓    | admin | List all users   |
| DELETE | `/api/v1/admin/users/:id`      | ✓    | admin | Delete user      |
| PATCH  | `/api/v1/admin/users/:id/role` | ✓    | admin | Update user role |

---

## Request/Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "role": "user" },
    "accessToken": "eyJhbGc..."
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "email": "Email already registered"
  }
}
```

---

## Security Features

- **Password Hashing:** bcryptjs with 12 salt rounds
- **JWT Tokens:**
  - Access Token: 15 minutes (in-memory on frontend)
  - Refresh Token: 7 days (httpOnly cookie)
- **Security Headers:** Helmet.js
- **Rate Limiting:** 100 requests/15min per IP (5 for auth endpoints)
- **CORS:** Restricted to frontend URL
- **Input Validation:** express-validator on all inputs
- **Error Handling:** No stack traces in production

---

## Environment Variables

### Backend (`.env`)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/taskmanager
JWT_ACCESS_SECRET=your_access_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLIENT_URL=http://localhost:5173
REDIS_URL=redis://localhost:6379
```

### Frontend (`.env`)

```env
VITE_API_URL=http://localhost:5000
```

---

## Development Commands

### Backend

```bash
npm run dev       # Start with nodemon
npm start         # Start production
```

### Frontend

```bash
npm run dev       # Start Vite dev server
npm run build     # Build for production
npm run preview   # Preview production build
```

---

## 📈 Scalability Architecture

### Current Architecture

- **Modular structure**: Each domain (auth, tasks, users) is self-contained with no coupling
- **Stateless JWT**: Any server instance can verify tokens independently
- **Horizontal-ready**: No server-side sessions

### Scaling Roadmap

| Scale                    | Strategy                                                 |
| ------------------------ | -------------------------------------------------------- |
| **Small**                | Single server (current)                                  |
| **Medium (3-5 servers)** | PM2 cluster mode + Nginx load balancer                   |
| **Large (10+ servers)**  | Kubernetes + MongoDB Atlas + Redis cluster               |
| **Enterprise**           | Microservices (Auth, Tasks, Notifications) + API Gateway |

### Performance Optimizations

- **Caching**: Redis for token blacklist and frequent queries
- **Job Queue**: Bull/BullMQ for async tasks (emails, notifications)
- **Database**: MongoDB indexes on frequently queried fields
- **CDN**: Serve frontend assets via Cloudflare/AWS CloudFront

### Observability

- Centralized logging: Winston → ELK Stack or Datadog
- Performance monitoring: New Relic or Datadog APM
- Error tracking: Sentry for production errors
- CI/CD: GitHub Actions for automated testing and deployment

---

## Testing

```bash
# Backend tests (setup required)
npm test

# Frontend tests (setup required)
npm test
```

---

## Deployment

### Docker

#### Build image

```bash
cd server
docker build -t task-manager-api:latest .
```

#### Run container

```bash
docker run -e NODE_ENV=production \
  -e MONGO_URI=<your-mongo-uri> \
  -e JWT_ACCESS_SECRET=<secret> \
  -e JWT_REFRESH_SECRET=<secret> \
  -p 5000:5000 \
  task-manager-api:latest
```

### Cloud Deployment

#### Heroku

```bash
git push heroku main
```

#### AWS/Vercel/Railway

1. Create account and link repository
2. Set environment variables
3. Deploy

---

## Troubleshooting

### MongoDB Connection Failed

- Ensure MongoDB is running: `mongod` or `docker ps`
- Check `MONGO_URI` in `.env`
- Verify network connectivity

### CORS Errors

- Frontend URL must match `CLIENT_URL` in backend `.env`
- Frontend `.env` `VITE_API_URL` must match backend URL

### Port Already in Use

```bash
# Find process on port 5000
lsof -i :5000
kill -9 <PID>

# Or change port in .env
PORT=5001
```

### 401 Unauthorized

- Token may have expired, refresh using `/auth/refresh`
- Clear browser localStorage if token is corrupted
- Check JWT secrets match between backend and token

---

## Contributing

1. Create feature branch: `git checkout -b feature/new-feature`
2. Commit changes: `git commit -m "feat: add new feature"`
3. Push branch: `git push origin feature/new-feature`
4. Open Pull Request

---

## License

MIT License - feel free to use for learning and projects.

---

## Support

For issues, questions, or suggestions:

- Open an issue on GitHub
- Check existing documentation
- Review error messages in `/api/docs`

---

**Built with ❤️ for scalable, production-grade REST APIs**
