# BouziCars - Enterprise Backend API

Welcome to the BouziCars Backend API. This is a robust, production-ready backend built with Pure Java (Jakarta Servlets 6.0), JDBC, and MS SQL Server. It follows strict MVC architecture and Data Access Object (DAO) patterns without relying on heavy frameworks like Spring Boot or Hibernate.

## 🏗 Architecture
- **Servlets:** Handles HTTP requests and responses (`@WebServlet`).
- **Filters:** Manages security (JWT Validation) and CORS (`@WebFilter`).
- **Services:** Contains all business logic (Loyalty Calculation, Date overlaps).
- **DAOs:** Data Access Objects perform raw JDBC `PreparedStatements` to interact with SQL Server.
- **DTOs:** Standardized wrapper classes (`ApiResponse`, `ApiErrorResponse`).

## ⚙️ Tech Stack
- **Java 17+**
- **Apache Tomcat 10.1+** (Requires Jakarta EE 10 support)
- **Microsoft SQL Server 2022**
- **HikariCP** (High-performance connection pooling)
- **jBCrypt** (Password Hashing)
- **jjwt** (JSON Web Tokens)
- **Jakarta Mail** (Email dispatch)

---

## 🚀 Setup & Deployment Guide (Tomcat 10)

### 1. Database Setup
1. Open Microsoft SQL Server Management Studio (SSMS).
2. Execute the `src/main/resources/schema.sql` script to create the `db_bouzicars` database and all required tables.
3. Ensure the SQL Server TCP/IP protocol is enabled in SQL Server Configuration Manager (default port 1433).

### 2. Environment Configuration
Open `src/main/resources/application.properties` and configure:
- **Database:** Update `db.password` with your SA password.
- **JWT:** Change `jwt.secret` to a secure Base64 encoded string.
- **Uploads:** Set `upload.dir` to an absolute path on your server (e.g., `C:/bouzicars/uploads` or `/var/www/bouzicars/uploads`). Ensure Tomcat has write permissions to this directory.
- **Email:** Update `mail.user` and `mail.password` (use an App Password if using Gmail).

### 3. Build the WAR File
Navigate to the project root directory and run Maven:
```bash
mvn clean package
```
This will generate `target/bouzicars-api-1.0-SNAPSHOT.war`.

### 4. Deploy to Apache Tomcat 10
1. Download and extract **Apache Tomcat 10**.
2. Rename the generated WAR file to `ROOT.war` (this ensures your API is served at `http://localhost:8080/api/` instead of `http://localhost:8080/bouzicars-api-1.0-SNAPSHOT/api/`).
3. Copy `ROOT.war` into the Tomcat `webapps/` directory.
4. Start Tomcat:
   - Windows: `bin\startup.bat`
   - Linux/Mac: `sh bin/startup.sh`

---

## 🔒 Security & Production Recommendations

1. **Reverse Proxy:** Do not expose Tomcat directly to the internet. Use **Nginx** as a reverse proxy to handle HTTPS (SSL/TLS termination).
2. **File Uploads:** The `upload.dir` must **never** be inside the Tomcat `webapps/ROOT` folder to prevent remote code execution vulnerabilities. Nginx can be configured to serve these images statically.
3. **CORS:** Before going to production, change the `Access-Control-Allow-Origin` in `CorsFilter.java` from `*` to your actual React frontend domain (e.g., `https://bouzicars.com`).
4. **Environment Variables:** For strict enterprise security, replace hardcoded properties in `application.properties` with System Environment Variables (`System.getenv()`) inside `PropertiesLoader.java`.

---

## 📝 Example API Usage (Postman)

### 1. Register User
**POST** `/api/register`
```json
{
  "fullname": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123!",
  "phone": "+212600000000"
}
```

### 2. Login
**POST** `/api/login`
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```
*(Copy the returned JWT token)*

### 3. Create Reservation
**POST** `/api/reservations`
**Headers:** `Authorization: Bearer <your_jwt_token>`
```json
{
  "voitureId": 1,
  "dateDebut": "2024-06-01T10:00:00",
  "dateFin": "2024-06-05T10:00:00",
  "ville": "Casablanca"
}
```

### 4. Upload Document
**POST** `/api/upload/documents`
**Headers:** `Authorization: Bearer <your_jwt_token>`
**Body (form-data):**
- `documentType`: `CIN_RECTO`
- `document`: *(Select File)*
# Rentel-car-Projet
