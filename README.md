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

---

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

---

## BOM Upload System & Implementation Details

The BOM (Bill of Materials) system features complete backend, database, and frontend integration for change requests.

### Workflow
1. User uploads PDF (supports drag-and-drop or file browser)
2. System creates upload request automatically
3. File sent to Redmine OR local storage
4. Request appears in Pending Approvals
5. Manager approves/rejects
6. Approved uploads show in BOM List

### Backend Architecture
Models are located in `backend/src/main/java/com/alphaxine/model/`:
- **BOMChangeRequest**, **BOMComponent**, **Part**, **Material**, **Usage**

REST Controllers are available under `/api/bom/`:
- `POST /api/bom/create` (Create new BOM request)
- `GET /api/bom/{id}` (Get BOM by ID)
- `GET /api/bom/list` (Get all BOMs)

### Frontend Architecture
- **State Management**: Zustand `useBOMStore.js`
- **API Integration**: `bomAPI.js`
- **Views**: `/bom/create` (4-step form flow), `/bom/upload`, `/bom/list`

### Configuration Options
**Development Mode (Default)**: Files stored locally.
```yaml
redmine:
  api:
    key: your-redmine-api-key-here  # Leave as is
```
**Production Mode**: Files stored in Redmine. See Redmine Setup below.

---

## Redmine Setup (Optional for BOM Uploads)

If you wish to use Redmine for BOM upload storage instead of local storage, follow these steps.

### Quick Setup (Docker)
1. Start Redmine using the provided batch script or Docker Compose:
   ```bash
   setup-redmine.bat
   # OR
   docker-compose up -d
   ```
2. Wait 30 seconds for Redmine to initialize and open `http://localhost:3000`. Log in with `admin` / `admin`.
3. Go to **My account** (top-right) -> **API access key** tab and copy the 40-character API key.
4. Go to **Administration** -> **Projects** -> **New project**.
   - Project name: `BOM Uploads`
   - Identifier: `bom-uploads` (Must be exactly this)
   - Click Create.
5. Configure Backend by editing `backend/src/main/resources/application.yml`:
   ```yaml
   redmine:
     url: http://localhost:3000
     api:
       key: YOUR-40-CHARACTER-API-KEY-HERE
     project:
       id: bom-uploads
   ```
6. Restart the backend. Your files will now be routed to Redmine storage.

*(Note: For Linux/Mac or manual Windows installations, refer to the official Redmine documentation for configuring Ruby and MySQL).*

---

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

---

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

---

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

### Redmine Upload Errors
- Verify API key is correct and Project Identifier is exactly `bom-uploads`.
- Check `docker-compose logs redmine`.

---

## Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [React Router Documentation](https://reactrouter.com)

## License

This project is part of the AlphaXine initiative.
