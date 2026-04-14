# AlphaXine Database

This folder contains all database-related configurations and scripts for the AlphaXine project.

## Structure

- **scripts/**: SQL scripts for database initialization and setup
  - `01-init.sql`: Initial database schema and seed data
- **migrations/**: Database migration scripts (future use)
- **docker-compose.yml**: Docker Compose configuration for MySQL 8.0

## Setup Instructions

### Using Docker Compose

1. Navigate to the database folder:
   ```bash
   cd database
   ```

2. Start the MySQL container:
   ```bash
   docker-compose up -d
   ```

3. Verify the container is running:
   ```bash
   docker-compose ps
   ```

4. Connect to MySQL:
   ```bash
   docker-compose exec mysql mysql -u root -p
   ```

### Connection Details

- **Host**: localhost
- **Port**: 3306
- **Root Password**: root
- **Database**: alphaxine
- **Username**: alphaxine_user
- **Password**: alphaxine_pass

## Schema Update

Add your SQL table definitions to `scripts/01-init.sql` before starting the container.

## Stop the Container

```bash
docker-compose down
```

## Remove Volume (Clean Database)

```bash
docker-compose down -v
```
