# Mini Library Management System

Full-stack library module: **Spring Boot** (Java 17) + **MySQL** + **Angular 19** (TypeScript) + **Bootstrap 5**.

## Project structure

```
library-system/
├── backend/     # Spring Boot REST API
└── frontend/    # Angular SPA
```

## Prerequisites

- Java 17+
- Maven 3.8+
- MySQL 8+ (running locally)
- Node.js 18+ and npm

## Backend setup

1. Create MySQL database (optional — dev profile can auto-create):

   ```sql
   CREATE DATABASE IF NOT EXISTS library_db;
   ```

2. Update credentials in `backend/src/main/resources/application.yml` (`dev` profile) if needed:

   - URL: `jdbc:mysql://localhost:3306/library_db`
   - Username: `root`
   - Password: `root`

3. Run the API:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

4. Verify:

   - Health: http://localhost:8080/api/v1/health
   - Swagger UI: http://localhost:8080/swagger-ui.html
   - Actuator: http://localhost:8080/actuator/health

Flyway runs `V1__init_schema.sql` on startup (tables: `books`, `members`, `book_transactions`).

## Frontend setup

```bash
cd frontend
npm install
npm start
```

Open http://localhost:4200 — the dashboard calls the backend health endpoint.

Production build:

```bash
npm run build
```

## What's implemented

### Backend

- Book, Member, and Transaction CRUD/issue/return APIs
- Layered architecture: Controller → Service → Repository
- JPA entities, DTOs, mappers, validation, global exception handling
- Soft delete for books, business rules for lending
- Flyway schema, Swagger, CORS, profile-based config

### Frontend

- Dashboard, Books (list + form), Members (list + form)
- Issue/Return screen with open loans
- Transaction history with filters
- Reactive forms, loading states, error/success alerts

See **[frontend/FRONTEND_ARCHITECTURE.md](./frontend/FRONTEND_ARCHITECTURE.md)** for UI structure details.

## Assumptions

- No authentication in the initial scaffold (can add Spring Security roles later)
- Default loan period: 14 days (`library.default-due-days`)
- Book delete: soft delete via `deleted_at` (schema ready)
