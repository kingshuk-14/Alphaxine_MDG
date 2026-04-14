# AlphaXine Project

A full-stack web application with Spring Boot backend, React + Vite frontend, and MySQL database.

## Project Structure

```
alphaxine_mdg/
├── backend/          # Spring Boot 3.3.13 application
├── frontend/         # React 19.1.0 + Vite 6.3.5 application
├── database/         # MySQL 8.0 setup and scripts
└── README.md         # This file
```

## Technology Stack

### Backend
- **Framework**: Spring Boot 3.3.13
- **Java Version**: OpenJDK 17
- **Build Tool**: Maven
- **Servlet Container**: Tomcat 10.1 (included in Spring Boot)
- **Database**: MySQL 8.0
- **Port**: 8080 (API context path: `/api`)

### Frontend
- **Framework**: React 19.1.0
- **Build Tool**: Vite 6.3.5
- **Router**: React Router 7.6.2
- **State Management**: Zustand 5.0.7
- **Styling**: Tailwind CSS 3.4.3
- **Port**: 5173

### Database
- **Type**: MySQL 8.0
- **Deployment**: Docker Compose
- **Port**: 3306

## Prerequisites

- Java Development Kit (JDK) 17 or higher
- Node.js 18 or higher (for frontend)
- Maven 3.8.1 or higher
- Docker & Docker Compose (for database)
- npm or yarn (for frontend dependency management)

## Quick Start

### 1. Database Setup

```bash
cd database
docker-compose up -d
```

This will start a MySQL container at `localhost:3306` with:
- **Database**: alphaxine
- **Root User**: root
- **App User**: alphaxine_user / alphaxine_pass

### 2. Backend Setup

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend will be available at `http://localhost:8080/api`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Development

### Backend Development
- Edit Java source files in `backend/src/main/java/com/alphaxine/`
- Configuration available in `backend/src/main/resources/application.yml`
- Tests go in `backend/src/test/java/`

### Frontend Development
- Components in `frontend/src/components/`
- Pages in `frontend/src/pages/`
- Global state (Zustand stores) in `frontend/src/store/`
- Styling with Tailwind CSS in `frontend/src/styles/`

### Database Management
- SQL scripts in `database/scripts/`
- Database migrations in `database/migrations/`
- Docker Compose configuration in `database/docker-compose.yml`

## Building for Production

### Backend
```bash
cd backend
mvn clean package
java -jar target/alphaxine-1.0.0.jar
```

### Frontend
```bash
cd frontend
npm run build
# dist/ folder contains production-ready files
```

## Configuration

### Backend Database Connection
Edit `backend/src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/alphaxine
    username: root
    password: your_password
```

### Frontend API Proxy
Edit `frontend/vite.config.js` to update API proxy settings if needed.

## Stopping Services

### Stop Database
```bash
cd database
docker-compose down
```

### Stop Backend
Press `Ctrl+C` in the terminal running the backend

### Stop Frontend
Press `Ctrl+C` in the terminal running the frontend

## Troubleshooting

### Port Already in Use
- Backend (8080): Change `server.port` in `application.yml`
- Frontend (5173): Change `server.port` in `vite.config.js`
- Database (3306): Change port mapping in `docker-compose.yml`

### Database Connection Issues
- Verify MySQL container is running: `docker-compose ps`
- Check credentials in `application.yml` match `docker-compose.yml`
- Ensure database name is created before running migrations

### Node Modules Issues
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [React Router Documentation](https://reactrouter.com)

## License

This project is part of the AlphaXine initiative.
