# Redmine Setup Guide for BOM Upload Storage

## Option 1: Docker Setup (Recommended for Development)

### Step 1: Create Docker Compose File

Create `docker-compose.yml` in your project root:

```yaml
version: '3.8'

services:
  redmine:
    image: redmine:5.0-alpine
    container_name: alphaxine-redmine
    ports:
      - "3000:3000"
    environment:
      REDMINE_DB_MYSQL: db
      REDMINE_DB_USERNAME: redmine
      REDMINE_DB_PASSWORD: redmine_password
      REDMINE_DB_DATABASE: redmine
    depends_on:
      - db
    volumes:
      - redmine_files:/usr/src/redmine/files
    restart: unless-stopped

  db:
    image: mysql:8.0
    container_name: alphaxine-redmine-db
    environment:
      MYSQL_DATABASE: redmine
      MYSQL_USER: redmine
      MYSQL_PASSWORD: redmine_password
      MYSQL_ROOT_PASSWORD: root_password
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped

volumes:
  redmine_files:
  mysql_data:
```

### Step 2: Start Redmine with Docker

```bash
# Start services
docker-compose up -d

# Wait for initialization (about 30 seconds)
# Check logs
docker-compose logs -f redmine
```

### Step 3: Access Redmine

- URL: `http://localhost:3000`
- Default Admin Username: `admin`
- Default Admin Password: `admin`

### Step 4: Create Redmine API Token

1. Log in to Redmine with admin credentials
2. Click **My account** (top-right menu)
3. Click **API access key** tab
4. Click **Show** or generate new key
5. Copy the API token (40-character string)

### Step 5: Create BOM-Uploads Project

1. Go to **Administration** → **Projects**
2. Click **New project**
3. Fill in:
   - Project name: `BOM Uploads`
   - Identifier: `bom-uploads` (important - use exactly this)
   - Description: `File storage for BOM uploads`
4. Click **Create**

---

## Option 2: Linux/Mac Installation

### Prerequisites
```bash
# Ruby 2.7+, Rails, MySQL, and Git
ruby --version  # Should be 2.7+
rails --version
mysql --version
git --version
```

### Installation Steps

```bash
# 1. Clone Redmine
cd /opt
git clone https://github.com/redmine/redmine.git
cd redmine

# 2. Checkout stable branch
git checkout 5.0-stable

# 3. Create database
mysql -u root -p
CREATE DATABASE redmine CHARACTER SET utf8mb4;
CREATE USER 'redmine'@'localhost' IDENTIFIED BY 'redmine_password';
GRANT ALL PRIVILEGES ON redmine.* TO 'redmine'@'localhost';
FLUSH PRIVILEGES;
exit

# 4. Configure Redmine
cd /opt/redmine
cp config/database.yml.example config/database.yml
```

### Edit `config/database.yml`

```yaml
production:
  adapter: mysql2
  database: redmine
  host: localhost
  username: redmine
  password: redmine_password
  encoding: utf8mb4
```

### Setup Redmine

```bash
# Install dependencies
bundle install --without development test

# Initialize database
bundle exec rake db:migrate RAILS_ENV=production
bundle exec rake redmine:load_default_data RAILS_ENV=production

# Start Redmine
bundle exec rails server -e production -b 0.0.0.0 -p 3000
```

---

## Option 3: Windows Installation

### Prerequisites
- Ruby 2.7+ with DevKit
- MySQL Server
- Git

### Installation

```powershell
# 1. Clone repository
git clone https://github.com/redmine/redmine.git
cd redmine
git checkout 5.0-stable

# 2. Create MySQL database
mysql -u root -p
CREATE DATABASE redmine CHARACTER SET utf8mb4;
CREATE USER 'redmine'@'localhost' IDENTIFIED BY 'redmine_password';
GRANT ALL PRIVILEGES ON redmine.* TO 'redmine'@'localhost';
FLUSH PRIVILEGES;
exit

# 3. Configure Redmine
copy config\database.yml.example config\database.yml
```

### Edit `config/database.yml`

```yaml
production:
  adapter: mysql2
  database: redmine
  host: localhost
  username: redmine
  password: redmine_password
  encoding: utf8mb4
```

### Setup and Run

```powershell
# Install gems
bundle install --without development test

# Initialize database
bundle exec rake db:migrate RAILS_ENV=production
bundle exec rake redmine:load_default_data RAILS_ENV=production

# Start Redmine
bundle exec rails server -e production -b 0.0.0.0 -p 3000
```

---

## Get API Token (All Platforms)

1. Start Redmine and access `http://localhost:3000`
2. Login with default credentials:
   - Username: `admin`
   - Password: `admin`
3. Navigate to **My account** (top-right)
4. Click **API access key** tab
5. Generate or copy API key

---

## Create BOM-Uploads Project

1. Go to **Administration** → **Projects**
2. Click **New project**
3. Enter:
   - Project name: `BOM Uploads`
   - Identifier: `bom-uploads`
   - Description: `Storage for BOM file uploads`
4. Keep other settings default
5. Click **Create**

---

## Configure Application

Update `backend/src/main/resources/application.yml`:

```yaml
redmine:
  url: http://localhost:3000
  api:
    key: YOUR-40-CHARACTER-API-KEY-HERE
  project:
    id: bom-uploads
```

**Example:**
```yaml
redmine:
  url: http://localhost:3000
  api:
    key: 1234567890abcdef1234567890abcdef12345678
  project:
    id: bom-uploads
```

---

## Test Redmine Integration

### Step 1: Restart Backend

```bash
cd backend
mvn spring-boot:run
```

### Step 2: Test Upload

```bash
# Create upload request
curl -X POST http://localhost:8080/api/bom/uploads \
  -d "description=Test Upload" \
  -d "requestedBy=TestUser"

# Response should include id and requestId
```

### Step 3: Upload a PDF

```bash
# Replace {id} with id from previous response
curl -X POST http://localhost:8080/api/bom/uploads/{id}/files \
  -F "file=@test.pdf" \
  -F "uploadedBy=TestUser"
```

### Step 4: Verify in Redmine

1. Open Redmine: `http://localhost:3000`
2. Go to **BOM Uploads** project
3. Check **Files** section to see uploaded PDFs

---

## Troubleshooting

### "Connection refused" error
- Verify Redmine is running on port 3000
- Check firewall rules
- Verify URL in `application.yml`

### "Unauthorized (401)" error
- Check API key is correct (40 characters)
- Verify API key is enabled in Redmine
- Check user account still has API access

### "Project not found" error
- Verify project identifier is `bom-uploads` (lowercase, hyphens)
- Check project exists in Redmine
- Go to Project Settings and verify identifier

### Files not uploading
- Check Redmine storage permissions
- Verify `/usr/src/redmine/files` directory exists (Docker)
- Check Redmine logs: `docker logs alphaxine-redmine`

---

## Docker Cheat Sheet

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f redmine

# Access container shell
docker exec -it alphaxine-redmine sh

# Remove and restart
docker-compose down -v
docker-compose up -d
```

---

## Production Checklist

- [ ] Change default admin password
- [ ] Configure SMTP for email notifications
- [ ] Enable HTTPS/SSL
- [ ] Set up regular backups
- [ ] Configure firewall rules
- [ ] Update Redmine to latest patch version
- [ ] Restrict API access by IP if needed
- [ ] Monitor disk space for file uploads

---

## Next Steps

1. Set up Redmine using Option 1 (Docker) or your preferred method
2. Get the API key from Redmine
3. Create the `bom-uploads` project
4. Update `application.yml` with credentials
5. Restart backend
6. Test upload functionality
7. Remove local storage fallback (optional)

