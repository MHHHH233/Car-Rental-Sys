# BouziCars Frontend Developer Guide

> **Complete API reference for building the React 18 frontend.**
> Base URL (local): `http://localhost:8080/api`
> Base URL (production): `https://your-domain.com/api`

---

## Table of Contents

1. [How to Run the Backend](#1-how-to-run-the-backend)
2. [Configuration & API Keys](#2-configuration--api-keys)
3. [Authentication](#3-authentication)
4. [Standard Response Format](#4-standard-response-format)
5. [Public Endpoints](#5-public-endpoints)
6. [User Endpoints (requires JWT)](#6-user-endpoints-requires-jwt)
7. [Admin Endpoints (requires ADMIN JWT)](#7-admin-endpoints-requires-admin-jwt)
8. [Frontend Features Guide](#8-frontend-features-guide)
9. [Axios Setup Example](#9-axios-setup-example)

---

## 1. How to Run the Backend

> This is a **Jakarta Servlet** project. There is **no `main()` method**.
> The server is **Apache Tomcat 10**. You do NOT run it from your IDE like a Spring Boot app.

### Step 1 — Prepare SQL Server
In SQL Server Management Studio (SSMS), run the script:
```
src/main/resources/schema.sql
```

### Step 2 — Fill in your config
Open `src/main/resources/application.properties` and set your values (see Section 2).

### Step 3 — Build the WAR file
Open a terminal in the project root folder:
```bash
mvn clean package
```
This creates: `target/bouzicars-api-1.0-SNAPSHOT.war`

### Step 4 — Deploy to Tomcat 10
1. Download Apache Tomcat 10.1 from tomcat.apache.org
2. Extract it (e.g. `C:/tomcat10`)
3. Copy your WAR to `C:/tomcat10/webapps/` and **rename it `ROOT.war`**
4. Start Tomcat:
   ```bash
   # Windows:
   C:\tomcat10\bin\startup.bat
   ```
5. Test: open `http://localhost:8080/api/cars` — if you see JSON, the backend is running!

### Logs
All logs: `C:\tomcat10\logs\bouzicars.log`

---

## 2. Configuration & API Keys

All keys live in ONE file:
```
src/main/resources/application.properties
```

| Key | What it is | How to get it |
|-----|-----------|---------------|
| `db.password` | SQL Server password | Set during SQL Server installation |
| `jwt.secret` | Token signing key (Base64) | PowerShell: `[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes("your-32char-secret!!"))` |
| `jwt.expiration` | Token lifetime ms | `86400000` = 24h |
| `upload.dir` | Folder for uploaded files | Create the folder manually e.g. `C:/bouzicars/uploads` |
| `mail.user` | Your Gmail address | Your Gmail |
| `mail.password` | Gmail App Password | Google Account → Security → 2-Step → App Passwords → generate 16-char code |

> NEVER commit this file with real credentials to GitHub. Add to `.gitignore`.

---

## 3. Authentication

BouziCars uses **JWT Bearer Token** authentication.

**Flow:**
1. User calls `POST /api/login` → receives token string
2. Store the token in `localStorage`
3. Attach to every protected request:
   ```
   Authorization: Bearer <token>
   ```

**Roles:**
| Role | Access |
|------|--------|
| `USER` | Public + `/api/*` user endpoints |
| `ADMIN` | Everything + `/api/admin/*` endpoints |

**Token expires after 24 hours.**

**Decode the JWT client-side (no library needed):**
```js
const token = localStorage.getItem('token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log(payload.role);   // "USER" or "ADMIN"
console.log(payload.userId); // user ID number
```

---

## 4. Standard Response Format

Every API response follows this exact structure.

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "timestamp": "2024-05-10T21:00:00"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Email is already taken."],
  "timestamp": "2024-05-10T21:00:00"
}
```

### HTTP Status Codes
| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Validation error |
| 401 | Missing / invalid token |
| 403 | Valid token, wrong role |
| 404 | Not Found |
| 409 | Conflict (duplicate email, etc.) |
| 429 | Too Many Requests (rate limit) |
| 500 | Internal Server Error |

---

## 5. Public Endpoints

No authentication required.

---

### POST /api/register

**Request:**
```json
{
  "fullname": "Ahmed Bouzi",
  "email": "ahmed@example.com",
  "password": "SecurePass123",
  "phone": "+212612345678"
}
```

**Validation:** fullname >= 3 chars, valid email, password >= 8 chars

**Success (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "id": 1,
    "fullname": "Ahmed Bouzi",
    "email": "ahmed@example.com",
    "role": "USER",
    "isVerified": false,
    "loyaltyPoints": 0
  }
}
```

**Error (409 — duplicate email):**
```json
{ "success": false, "message": "Conflict", "errors": ["Email is already taken."] }
```

---

### POST /api/login

**Request:**
```json
{ "email": "ahmed@example.com", "password": "SecurePass123" }
```

**Success (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": { "token": "eyJhbGciOiJIUzI1NiJ9..." }
}
```

---

### GET /api/cars

Get all available cars.

**Success (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nom": "Dacia Logan",
      "brand": "Dacia",
      "matricule": "123-A-45",
      "kilometrage": 45000,
      "capacite": 5,
      "prixActuel": 250.00,
      "prixReduit": 200.00,
      "gearbox": "MANUAL",
      "airbag": true,
      "bluetooth": true,
      "climatisation": true,
      "disponible": true,
      "imagePath": "uuid-filename.jpg",
      "latitude": 33.5731,
      "longitude": -7.5898
    }
  ]
}
```

---

### GET /api/cars/{id}

Get single car by ID.

---

### GET /api/agences

Get all rental agencies.

**Success (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "city": "Casablanca",
      "description": "Main agency",
      "address": "123 Boulevard Mohamed V",
      "googleMapLink": "https://maps.google.com/?q=33.57,-7.58",
      "telephone": "+212522123456",
      "latitude": 33.5731,
      "longitude": -7.5898
    }
  ]
}
```

---

### GET /api/reviews

Get all approved (visible) reviews.

**Success (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "customerName": "Ahmed B.",
      "rating": 5,
      "comment": "Excellent service!",
      "createdAt": "2024-05-10T10:00:00"
    }
  ]
}
```

---

### POST /api/contact

Submit a contact form message.

**Request:**
```json
{
  "name": "Sara El Idrissi",
  "email": "sara@example.com",
  "phone": "+212600000000",
  "message": "I need information about long-term rentals."
}
```

**Success (201):**
```json
{ "success": true, "message": "Your message has been received. We will get back to you soon." }
```

---

## 6. User Endpoints (requires JWT)

All requests need: `Authorization: Bearer <token>`

---

### GET /api/profile

Get logged-in user's profile.

**Success (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "fullname": "Ahmed Bouzi",
    "email": "ahmed@example.com",
    "phone": "+212612345678",
    "role": "USER",
    "isVerified": true,
    "loyaltyPoints": 340,
    "cinRectoPath": "uuid-cin-recto.jpg",
    "cinVersoPath": "uuid-cin-verso.jpg",
    "passportPath": null,
    "permisPath": "uuid-permis.pdf"
  }
}
```

---

### PUT /api/profile

Update fullname and/or phone only.

**Request:**
```json
{ "fullname": "Ahmed Bouzi Updated", "phone": "+212699999999" }
```

---

### POST /api/reservations

Create a new car reservation.

**Request:**
```json
{
  "voitureId": 1,
  "dateDebut": "2024-06-10T09:00:00",
  "dateFin": "2024-06-15T09:00:00",
  "ville": "Casablanca",
  "fullname": "Ahmed Bouzi",
  "email": "ahmed@example.com",
  "phone": "+212612345678",
  "specialRequests": "Please have GPS ready."
}
```

**Business Rules:**
- Start date cannot be in the past
- Minimum 1 day, Maximum 30 days
- No overlapping reservations for the same car
- Total price calculated automatically
- Confirmation email sent automatically
- Initial status: `PENDING`

**Success (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "voitureId": 1,
    "dateDebut": "2024-06-10T09:00:00",
    "dateFin": "2024-06-15T09:00:00",
    "totalPrice": 1000.00,
    "orderStatus": "PENDING"
  }
}
```

---

### GET /api/reservations

Get all reservations for the logged-in user.

---

### GET /api/reservations/{id}

Get single reservation (only if it belongs to logged-in user).

---

### PUT /api/reservations/{id}/cancel

Cancel own reservation (only PENDING or CONFIRMED allowed).

**Success (200):**
```json
{ "success": true, "message": "Reservation cancelled successfully" }
```

---

### POST /api/reviews

Submit a review.

**Request:**
```json
{
  "reservationId": 1,
  "customerName": "Ahmed B.",
  "rating": 5,
  "comment": "Amazing experience!"
}
```

> Reviews are hidden by default. Admin must approve them.

---

### GET /api/loyalty/points

Get loyalty points balance and history.

**Success (200):**
```json
{
  "success": true,
  "data": {
    "totalPoints": 340,
    "history": [
      { "id": 1, "points": 100, "reason": "Reservation completed", "createdAt": "2024-05-01T10:00:00" }
    ]
  }
}
```

**Loyalty Rules:**
| Rule | Value |
|------|-------|
| Earn rate | 10 DH spent = 1 point |
| 100 points | 50 DH discount |
| 200 points | Free upgrade |
| 500 points | 1 free rental day |

---

### POST /api/upload/documents

Upload identity documents (multipart/form-data).

**Form fields:**
| Field | Type | Required | Values |
|-------|------|----------|--------|
| `document` | file | Yes | JPG, PNG, PDF (max 5MB) |
| `documentType` | text | Yes | `CIN_RECTO`, `CIN_VERSO`, `PASSPORT`, `PERMIS` |
| `reservationId` | text | No | Link to a reservation |

**Success (201):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "documentType": "CIN_RECTO",
      "filePath": "uuid-generated.jpg",
      "originalFilename": "cin.jpg",
      "fileSize": 204800,
      "verified": false
    }
  ]
}
```

---

### GET /api/notifications

Get all notifications.

**Success (200):**
```json
{
  "success": true,
  "data": {
    "unreadCount": 2,
    "notifications": [
      {
        "id": 1,
        "message": "Your reservation #5 has been CONFIRMED.",
        "isRead": false,
        "type": "RESERVATION",
        "createdAt": "2024-05-10T14:00:00"
      }
    ]
  }
}
```

---

### PUT /api/notifications/read

Mark ALL notifications as read.

---

### PUT /api/notifications/{id}

Mark single notification as read.

---

## 7. Admin Endpoints (requires ADMIN JWT)

---

### Cars

| Method | URL | Action |
|--------|-----|--------|
| GET | `/api/admin/cars` | All cars (including unavailable) |
| POST | `/api/admin/cars` | Create car |
| PUT | `/api/admin/cars/{id}` | Update car |
| DELETE | `/api/admin/cars/{id}` | Delete car |

**Create/Update car request body:**
```json
{
  "nom": "Dacia Sandero",
  "brand": "Dacia",
  "matricule": "456-B-78",
  "kilometrage": 15000,
  "capacite": 5,
  "prixActuel": 300.00,
  "prixReduit": 250.00,
  "gearbox": "AUTOMATIC",
  "airbag": true,
  "bluetooth": true,
  "climatisation": true,
  "disponible": true,
  "imagePath": "car-image-uuid.jpg",
  "latitude": 33.5731,
  "longitude": -7.5898
}
```

---

### Reservations

| Method | URL | Action |
|--------|-----|--------|
| GET | `/api/admin/reservations` | All reservations |
| PUT | `/api/admin/reservations/{id}/status` | Update status |

**Update status request:**
```json
{ "status": "CONFIRMED" }
```

**Status values:** `PENDING` → `CONFIRMED` → `ACTIVE` → `COMPLETED` | `CANCELLED`

> When status becomes `COMPLETED` → loyalty points awarded + email sent automatically.

---

### Users

| Method | URL | Action |
|--------|-----|--------|
| GET | `/api/admin/users?page=1&size=10` | All users (paginated) |
| PUT | `/api/admin/users/{id}/verify` | Verify/unverify user |
| DELETE | `/api/admin/users/{id}` | Delete user |

**Verify request:**
```json
{ "verified": true }
```

---

### Reviews

| Method | URL | Action |
|--------|-----|--------|
| PUT | `/api/admin/reviews/{id}/show` | Approve or hide review |

**Request:**
```json
{ "shows": true }
```

---

### Agencies

| Method | URL | Action |
|--------|-----|--------|
| GET | `/api/agences` | All agencies (public) |
| POST | `/api/admin/agences` | Create agency |
| PUT | `/api/admin/agences/{id}` | Update agency |
| DELETE | `/api/admin/agences/{id}` | Delete agency |

**Create/Update agency request:**
```json
{
  "city": "Marrakech",
  "description": "Southern Morocco hub",
  "address": "12 Rue de la Liberté",
  "googleMapLink": "https://maps.google.com/?q=31.63,-8.00",
  "telephone": "+212524000000",
  "latitude": 31.6295,
  "longitude": -7.9811
}
```

---

### Statistics

**GET /api/admin/statistics**

```json
{
  "success": true,
  "data": {
    "totalRevenue": 125000.00,
    "activeReservations": 12,
    "totalUsers": 348,
    "carAvailabilityRatePercentage": 73.5
  }
}
```

---

## 8. Frontend Features Guide

### Auth Pages
| Page | Endpoint | Notes |
|------|----------|-------|
| Register | `POST /api/register` | Show 409 error for duplicate email |
| Login | `POST /api/login` | Store JWT, decode role to redirect |
| Logout | Client-side only | Clear `localStorage`, redirect to `/login` |

---

### Car Listing Page
- `GET /api/cars` on mount
- Display: image, name, brand, price/day, gearbox, A/C, bluetooth, capacity
- Client-side filtering by brand, gearbox, price range
- `imagePath` is a filename — you need a file server to serve images from `upload.dir`

---

### Reservation Flow
1. User picks car → `/cars/{id}`
2. Date picker (recommend `react-datepicker`)
3. Client-side estimated price: `days × (prixReduit ?? prixActuel)`
4. `POST /api/reservations`
5. Show success + reservation ID

---

### My Reservations Page
- `GET /api/reservations`
- Status badge colors:
  - `PENDING` → yellow
  - `CONFIRMED` → blue
  - `ACTIVE` → green
  - `COMPLETED` → grey
  - `CANCELLED` → red
- Cancel button only for PENDING or CONFIRMED

---

### Document Upload Page
```js
const formData = new FormData();
formData.append('document', fileInput.files[0]);
formData.append('documentType', 'CIN_RECTO');

await api.post('/upload/documents', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
```
Implement 4 upload slots: `CIN_RECTO`, `CIN_VERSO`, `PASSPORT`, `PERMIS`

---

### Notification Bell (Header)
1. `GET /api/notifications` on auth → show unreadCount badge
2. Dropdown shows notification list
3. On open → `PUT /api/notifications/read`

---

### Loyalty Points Page
- `GET /api/loyalty/points`
- Show: balance, history table, reward tiers card

---

### Agencies Map Page
- `GET /api/agences`
- Use Leaflet.js or Google Maps with lat/lng markers
- Popup: name, address, phone, Google Maps link button

---

### Admin Dashboard
| Section | Endpoints | UI |
|---------|-----------|---|
| Stats | `GET /api/admin/statistics` | KPI cards |
| Cars | CRUD `/api/admin/cars` | Table + modal form |
| Reservations | `GET + PUT status` | Table + status dropdown |
| Users | `GET + verify + delete` | Table with actions |
| Reviews | `PUT show` | Cards with approve/hide toggle |
| Agencies | CRUD `/api/admin/agences` | Table + map preview |

---

## 9. Axios Setup Example

```js
// src/api/axios.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  timeout: 10000,
});

// Auto-attach JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bouzicars_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-handle 401 -> redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('bouzicars_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
```

---

## Appendix — Reservation Status Flow

```
POST /api/reservations
        |
        v
     PENDING   (default)
        |
   [Admin decision]
        |
   +----+----+
   |         |
CONFIRMED  CANCELLED
   |
[Admin activates]
   |
   v
 ACTIVE
   |
[Admin completes]
   |
   v
COMPLETED --> Loyalty points awarded + Email sent
```

---

*BouziCars Backend API v1.0*
