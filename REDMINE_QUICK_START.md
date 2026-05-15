# Redmine Setup - Quick Reference (Windows)

## Quickest Setup (5 minutes)

### Step 1: Start Redmine with Docker
```bash
# Make sure Docker Desktop is running, then:
cd alphaxine_mdg
docker-compose up -d
```

Or run the batch script:
```bash
setup-redmine.bat
```

Wait 30 seconds for Redmine to initialize.

---

### Step 2: Get API Key from Redmine

1. Open browser: **http://localhost:3000**
2. Login:
   - Username: `admin`
   - Password: `admin`
3. Click **My account** (top-right menu)
4. Click **API access key** tab
5. Copy the 40-character API key
   - Example: `1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0`

---

### Step 3: Create BOM-Uploads Project

1. In Redmine, click **Administration** → **Projects**
2. Click **New project** button
3. Fill in:
   - Project name: `BOM Uploads`
   - Identifier: `bom-uploads` ← **Must be exactly this**
   - Description: `Storage for BOM file uploads`
4. Leave other settings default
5. Click **Create**

---

### Step 4: Configure Backend

Edit: `backend/src/main/resources/application.yml`

Find this section:
```yaml
redmine:
  url: http://localhost:3000
  api:
    key: your-redmine-api-key-here
  project:
    id: bom-uploads
```

Replace `your-redmine-api-key-here` with the API key from Step 2.

**Example:**
```yaml
redmine:
  url: http://localhost:3000
  api:
    key: 1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0
  project:
    id: bom-uploads
```

---

### Step 5: Restart Backend

```bash
cd backend
mvn clean compile
mvn spring-boot:run
```

Wait for Spring Boot to start (look for "Started AlphaxineApplication").

---

### Step 6: Test Upload

1. Go to: **http://localhost:5173/bom/upload**
2. Enter description: "Test Upload"
3. Click **Create Upload Request**
4. Upload any PDF file
5. Check console log for: `[REDMINE] File uploaded successfully`
6. Go to Redmine (**http://localhost:3000**) → **BOM Uploads** project
7. You should see the file in the **Files** section

---

## Docker Commands

```bash
# Start containers
docker-compose up -d

# Stop containers
docker-compose down

# View logs
docker-compose logs -f redmine

# Restart containers
docker-compose restart

# See running containers
docker ps

# Remove everything (fresh start)
docker-compose down -v
docker-compose up -d
```

---

## Verify Setup

### Check Docker containers running:
```bash
docker ps
```
Should show:
- `alphaxine-redmine` (Redmine app)
- `alphaxine-redmine-db` (MySQL database)

### Check Redmine is responding:
```bash
curl http://localhost:3000
```

### Check backend logs:
```bash
cd backend
mvn spring-boot:run
```
Look for:
- `[REDMINE] File uploaded successfully` ← Files going to Redmine
- `[DEV MODE] Using local storage` ← API key not configured

---

## Troubleshooting

### "Connection refused" when uploading
- **Problem:** Redmine not responding
- **Fix:** 
  ```bash
  docker-compose logs redmine
  docker restart alphaxine-redmine
  ```

### "Unauthorized (401)" error
- **Problem:** API key is wrong or expired
- **Fix:** 
  1. Go to http://localhost:3000
  2. Login as admin
  3. My account → API access key
  4. Copy fresh key and update application.yml

### "Project not found" error
- **Problem:** Project identifier is wrong
- **Fix:**
  1. Go to Redmine → Administration → Projects
  2. Find "BOM Uploads" project
  3. Click to open
  4. Check identifier in URL (should be `bom-uploads`)
  5. Update application.yml if different

### Files still going to local storage instead of Redmine
- **Problem:** API key still has placeholder text
- **Check:** Open application.yml, verify:
  - `api.key` does NOT contain "your-"
  - `api.key` is exactly 40 characters
  - No typos in URL (should be `http://localhost:3000`)
- **Fix:** Update all values, save file, restart backend

### Backend won't start after Redmine changes
- **Problem:** YAML syntax error in application.yml
- **Fix:**
  ```bash
  cd backend
  mvn clean compile -q
  ```
  Look for syntax errors, fix indentation

---

## File Storage Flow

```
User uploads PDF
    ↓
[Backend] Checks if Redmine configured
    ↓
If API key valid & Redmine running:
    → Sends to Redmine /uploads.json
    → Gets token back
    → Stores token in database
    ↓
If API key missing/invalid/Redmine down:
    → Falls back to local storage
    → Generates local file ID
    → Stores ID in database
```

---

## Production Deployment

When ready for production:

1. Deploy Redmine to cloud (AWS, Azure, DigitalOcean, etc.)
2. Update `application.yml`:
   ```yaml
   redmine:
     url: https://your-production-redmine.com
     api:
       key: your-production-api-key
     project:
       id: bom-uploads
   ```
3. Restart backend
4. Files now stored in production Redmine

---

## Next Steps

✅ Redmine running
✅ API key configured
✅ Backend connected
✅ Files storing in Redmine

Now test the complete workflow:

1. Go to `/bom/upload` → Upload PDF
2. Go to `/workflow/pending-approvals` → Approve upload
3. Go to `/bom/list` → See approved upload
4. Open Redmine → Verify file exists

All working? 🎉 You're done!

