# AlphaXine Create BOM Implementation Guide

## Overview
Complete implementation of the Create BOM Change Request page with full backend, database, and frontend integration.

---

## Backend Architecture

### Models & Entities
All entities are located in `backend/src/main/java/com/alphaxine/model/`

#### 1. **BOMChangeRequest.java**
Main entity for BOM change requests
- `id`: Primary key
- `requestId`: Unique identifier (e.g., BOM-3026-135)
- `description`: Text description
- `type`: BOM Change Request, Minor Change, Major Change
- `dueDate`: Due date as string
- `priority`: Low, Medium, High, Critical
- `reason`: Reason for change
- `part_id`: Foreign key to Part
- `usage_id`: Foreign key to Usage
- `material_id`: Foreign key to Material
- `changeExplanation`: Detailed explanation
- `status`: SUBMITTED, IN_REVIEW, APPROVED, COMPLETED
- `components`: List of BOMComponent items
- `createdAt`, `updatedAt`: Timestamps

#### 2. **BOMComponent.java**
Individual components/items in a BOM request
- `id`: Primary key
- `bomChangeRequest_id`: Foreign key to BOMChangeRequest
- `componentNumber`: Component identifier
- `description`: Component description
- `quantity`: Quantity value
- `unitOfMeasure`: EA, KG, L, M, etc.

#### 3. **Part.java**
Reference table for available parts
- `id`: Primary key
- `partNumber`: Unique part number
- `partName`: Part name
- `description`: Part description
- `isActive`: Active status flag
- `createdAt`: Creation timestamp

#### 4. **Material.java**
Reference table for materials
- `id`: Primary key
- `materialCode`: Unique material code
- `materialName`: Material name
- `description`: Material description
- `materialType`: Type classification
- `isActive`: Active status flag
- `createdAt`: Creation timestamp

#### 5. **Usage.java**
Reference table for usage types
- `id`: Primary key
- `usageCode`: Unique usage code
- `usageName`: Usage name
- `description`: Usage description
- `isActive`: Active status flag
- `createdAt`: Creation timestamp

### Repositories
All repositories extend `JpaRepository` located in `backend/src/main/java/com/alphaxine/repository/`

```
BOMChangeRequestRepository
BOMComponentRepository
PartRepository
MaterialRepository
UsageRepository
```

Custom query methods:
- `findByIsActiveTrue()`: Get all active records
- `findByMaterialNameContainingIgnoreCaseAndIsActiveTrue()`: Search materials by name
- `findByMaterialCodeContainingIgnoreCaseAndIsActiveTrue()`: Search materials by code
- `findByRequestId()`: Find BOM by request ID

### Data Transfer Objects (DTOs)
All DTOs located in `backend/src/main/java/com/alphaxine/dto/`

```
BOMChangeRequestDTO
BOMComponentDTO
PartDTO
MaterialDTO
UsageDTO
```

### Services & Business Logic
Located in `backend/src/main/java/com/alphaxine/service/`

#### BomService Interface
```java
// Create and retrieve methods
BOMChangeRequestDTO createBom(BOMChangeRequestDTO bomDTO)
BOMChangeRequestDTO getBomById(Long id)
BOMChangeRequestDTO getBomByRequestId(String requestId)
List<BOMChangeRequestDTO> getBomList()

// Dropdown data methods
List<PartDTO> getAllParts()
List<MaterialDTO> getAllMaterials()
List<MaterialDTO> searchMaterials(String query)
List<UsageDTO> getAllUsages()
```

#### BomServiceImpl
- Auto-generates unique request IDs (BOM-XXXXXXX format)
- Converts entities to DTOs automatically
- Handles component creation and association
- Supports material search by name and code
- Transaction management for data consistency

### REST Controllers
Located in `backend/src/main/java/com/alphaxine/controller/`

#### BomController Endpoints

**Create & Retrieve:**
```
POST   /api/bom/create                    - Create new BOM request
GET    /api/bom/{id}                      - Get BOM by ID
GET    /api/bom/request/{requestId}       - Get BOM by request ID
GET    /api/bom/list                      - Get all BOMs
```

**Dropdown Data:**
```
GET    /api/bom/dropdown/parts            - Get all active parts
GET    /api/bom/dropdown/materials        - Get all active materials
GET    /api/bom/dropdown/materials/search - Search materials (query param)
GET    /api/bom/dropdown/usages           - Get all active usages
```

---

## Database Schema

### Tables Created
All tables created in `database/scripts/mdg.sql`

```sql
-- Reference tables
CREATE TABLE parts                          -- Available parts
CREATE TABLE materials                      -- Available materials  
CREATE TABLE usages                         -- Usage types

-- BOM tables
CREATE TABLE bom_change_requests            -- Main BOM requests
CREATE TABLE bom_components                 -- Components in BOMs
```

### Key Features
- Foreign key relationships with ON DELETE CASCADE
- Proper indexing on frequently queried columns
- UTF-8 character encoding for international support
- Timestamp fields for audit trail
- Status tracking for workflow management

---

## Frontend Architecture

### State Management
**File:** `frontend/src/store/useBOMStore.js`

Zustand store with methods:
```javascript
formData              // Form data object
submittedData         // Data after successful submission
setFormData()         // Update single field
setFormObject()       // Replace entire form
addComponent()        // Add component to list
removeComponent()     // Remove component by ID
updateComponent()     // Update component data
setSubmittedData()    // Store successful response
resetForm()           // Clear all form data
```

### API Integration
**File:** `frontend/src/utils/bomAPI.js`

Async functions for backend communication:
```javascript
bomAPI.createBom()              // POST request
bomAPI.getBomList()             // GET all BOMs
bomAPI.getBomById()             // GET by ID
bomAPI.getBomByRequestId()      // GET by request ID
bomAPI.getParts()               // GET parts dropdown
bomAPI.getMaterials()           // GET materials dropdown
bomAPI.searchMaterials(query)   // Search materials
bomAPI.getUsages()              // GET usages dropdown
```

### Form Components

#### 1. **GeneralInformation.jsx**
Collects:
- Description (textarea)
- Type (dropdown)
- Due Date (date picker)
- Priority (dropdown)
- Reason (textarea)

#### 2. **MaterialInformation.jsx**
Collects:
- Part (searchable dropdown)
- Usage (dropdown)
- Material (autocomplete search field)

Auto-loads dropdown data on component mount.

#### 3. **ChangeExplanation.jsx**
Collects:
- Change Explanation (textarea for detailed reason)

#### 4. **ComponentsSection.jsx**
Features:
- Add component button
- Component form (inline)
- Components table with delete action
- Import Components button (placeholder)
- Displays component count

#### 5. **SuccessPage.jsx**
Shows after successful submission:
- Success checkmark icon
- Request ID (in red)
- Status indicator (In Review)
- Workflow progress timeline
- Navigation buttons (View My Requests, Back to Dashboard)

### Main Page Component

**File:** `frontend/src/pages/bom/CreateBOM.jsx`

4-Step Form Flow:
1. **General Information** - Basic form data
2. **Reason for Changes** - Material & explanation
3. **Components/Items** - Add BOM components
4. **Review & Submit** - Confirm and submit

Features:
- Step indicator with progress visualization
- Form validation before proceeding
- Error handling and display
- Loading state during submission
- Success page on completion
- Form data persistence via Zustand store

---

## Data Flow

### Creating a BOM Request

```
User fills form
    ↓
Form data stored in Zustand store
    ↓
User clicks Submit (Step 4)
    ↓
Frontend validates all required fields
    ↓
POST /api/bom/create with JSON payload
    ↓
Backend validates and creates BOMChangeRequest entity
    ↓
Auto-generates unique requestId
    ↓
Creates associated BOMComponent records
    ↓
Database saves all data with timestamps
    ↓
Returns success response with generated ID
    ↓
Frontend displays SuccessPage
```

### Dropdown Data Loading

```
ComponentMounts (MaterialInformation.jsx)
    ↓
useEffect triggers on mount
    ↓
Parallel API calls to backend
    ├─ GET /api/bom/dropdown/parts
    ├─ GET /api/bom/dropdown/materials
    └─ GET /api/bom/dropdown/usages
    ↓
Backend returns active items only
    ↓
State updated, dropdowns rendered
```

---

## Running the Application

### 1. Start Database
```bash
cd database
docker-compose up -d
```

### 2. Start Backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs on: `http://localhost:8080`

### 3. Start Frontend
```bash
cd frontend
npm install  # if not already done
npm run dev
```
Frontend runs on: `http://localhost:5173`

---

## Testing the Implementation

### 1. Verify Dropdown Data
Open browser console and test:
```javascript
fetch('/api/bom/dropdown/parts').then(r => r.json()).then(d => console.log(d))
fetch('/api/bom/dropdown/materials').then(r => r.json()).then(d => console.log(d))
```

### 2. Fill Form & Submit
1. Navigate to `/bom/create`
2. Fill all required fields
3. Add at least one component
4. Submit form
5. View success page with generated request ID

### 3. Verify Data in Database
```sql
SELECT * FROM bom_change_requests;
SELECT * FROM bom_components WHERE bom_change_request_id = <id>;
```

---

## Future Enhancements

- [ ] Add user authentication & authorization
- [ ] Implement workflow approval steps
- [ ] Add file upload for BOM templates
- [ ] Add bulk import from CSV/Excel
- [ ] Add email notifications
- [ ] Add change history tracking
- [ ] Add dashboard analytics
- [ ] Add advanced filtering & search

---

## Notes

- No hardcoded data in backend or frontend
- Full REST API integration
- Form validation on client-side
- Error handling for API failures
- Responsive Tailwind CSS styling
- Clean separation of concerns
- Reusable components
- Proper database indexing
