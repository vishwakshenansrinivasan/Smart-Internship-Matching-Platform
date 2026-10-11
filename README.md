# 🎯 Smart Internship Matching Platform

A full-stack intelligent web application that matches students with internships based on their verified skills, career interests, and company requirements. Students receive a **deterministic, weighted match score (0–100%)** alongside a transparent breakdown of matched skills, missing skills to upskill in, and human-readable fit reasons. Recruiters receive **candidate pools pre-ranked by match score**, and platform administrators have full system oversight.

---

## 🌟 Key Highlights & Engineering Features

1. **Deterministic 5-Factor Matching Engine (`matchingService.js`)**:
   - **Required Skills Overlap (50%)**: Normalized intersection against mandatory prerequisites.
   - **Preferred Skills Overlap (15%)**: Bonus points for nice-to-have capabilities.
   - **Interest & Domain Alignment (15%)**: Semantic alignment with role industry.
   - **Academic Eligibility (10%)**: Minimum CGPA fulfillment and eligible graduation years.
   - **Location & Duration Preferences (10%)**: Remote compatibility and duration alignment.
2. **Skill Normalization & Canonical Aliasing**:
   - Automatically canonicalizes synonyms and shorthand: `js` $\rightarrow$ `javascript`, `reactjs` $\rightarrow$ `react`, `k8s` $\rightarrow$ `kubernetes`, `py` $\rightarrow$ `python`, etc.
3. **Hard Eligibility Gating**:
   - Excludes roles where student fails minimum CGPA or graduation year requirements (with transparent explanation).
4. **Role-Based Access Control (RBAC)**:
   - Dedicated workflows for **Student**, **Company / Recruiter**, and **Administrator**.
5. **Zero-Config Standalone Fallback**:
   - Dual-mode database connector (`db.js`): Automatically connects to local/remote MongoDB (`MONGODB_URI`), or falls back to an in-memory MongoDB instance with auto-seeding if local MongoDB is not running!

---

## 👥 Demo Credentials (1-Click Viva Presets)

The login page includes 1-click preset buttons for instant evaluation:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Student** | `student@example.com` | `password123` | **Aarav Sharma** (9.2 CGPA, 3rd Year IIT Bombay, React, Node, TS, Mongo) |
| **Recruiter** | `recruiter@example.com` | `password123` | **Nexus AI Technologies** (6 active postings, ranked applicant pools) |
| **Admin** | `admin@example.com` | `password123` | **Platform Administrator** (Metrics, user governance, moderation) |

---

## 🛠️ Technology Stack

- **Frontend**: React 18 (Vite) + Tailwind CSS + React Router v7 + Axios + Lucide Icons
- **Backend**: Node.js + Express.js (REST API, MVC Architecture)
- **Database**: MongoDB with Mongoose ODM (Indexes + Relations + Standalone Fallback)
- **Authentication**: JWT (JSON Web Tokens) + bcryptjs password hashing
- **Testing**: Built-in `node:test` suite for matching service and auth

---

## 📐 Database Architecture & Entity Relationship Summary

```mermaid
erDiagram
    User ||--o| StudentProfile : "has 1:1"
    User ||--o| CompanyProfile : "has 1:1"
    User ||--o{ Internship : "posts (as company)"
    User ||--o{ Application : "submits (as student)"
    User ||--o{ SavedInternship : "bookmarks (as student)"
    Internship ||--o{ Application : "receives"
    Internship ||--o{ SavedInternship : "saved in"

    User {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role "student | company | admin"
        string status "active | blocked"
    }

    StudentProfile {
        ObjectId _id PK
        ObjectId user FK
        string college
        string degree
        number year
        number cgpa
        string_array skills
        string_array interests
        string preferredLocation
        boolean preferredRemote
        number preferredDuration
        string resumeLink
    }

    CompanyProfile {
        ObjectId _id PK
        ObjectId user FK
        string companyName
        string industry
        string location
        string website
        string verificationStatus
    }

    Internship {
        ObjectId _id PK
        ObjectId company FK
        string title
        string domain
        string description
        string_array requiredSkills
        string_array preferredSkills
        number minCgpa
        number_array eligibleYears
        number stipend
        boolean isRemote
        string status "active | closed"
    }

    Application {
        ObjectId _id PK
        ObjectId internship FK
        ObjectId student FK
        string status "Applied | Shortlisted | Rejected | Selected"
        number matchScore "0-100"
        object matchBreakdown
        string coverNote
        string reviewerNotes
    }

    SavedInternship {
        ObjectId _id PK
        ObjectId student FK
        ObjectId internship FK
        date savedAt
    }
```

---

## 🚀 Quick Setup & Running Locally

### Prerequisites
- Node.js v18+ (tested on Node v25)
- npm v9+

### 1. Install Dependencies
```bash
# In server directory:
cd server
npm install

# In client directory:
cd ../client
npm install
```

### 2. Configure Environment Variables
- `server/.env.example` is provided. Copy to `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/internship_matching
JWT_SECRET=super_secret_jwt_key_smart_internship_matching_2026_dev_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
*(If local MongoDB is not running, the server automatically starts the standalone in-memory database and seeds it!)*

### 3. Run Database Seed (Optional - auto-seeds on first launch)
```bash
cd server
npm run seed
```
Seeds:
- 1 Administrator account
- 5 Tech Companies (Nexus AI, CloudScale Systems, FinPulse, HealthCore, CyberShield)
- 16 Student Profiles across various skills, CGPAs (6.8 to 9.6), and graduation years
- 22+ Realistic Internships across diverse domains
- 18+ Applications with match scores and status workflows

### 4. Run Unit Tests
```bash
cd server
npm test
```
Runs 9 comprehensive unit tests verifying skill normalizer, alias mapping, high-fit candidates, CGPA disqualification, year disqualification, ranking order, and JWT authentication.

### 5. Start Development Servers
In two separate terminals:

**Terminal 1 (Backend Server):**
```bash
cd server
npm run dev
# Running on http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
# Running on http://localhost:5173
```

Open **`http://localhost:5173`** in your browser.

---

## 📡 RESTful API Documentation (`/api/v1`)

### Authentication (`/api/v1/auth`)
- `POST /register`: Create new student or company account
- `POST /login`: Authenticate and return JWT token
- `GET  /me`: Get current authenticated user profile (`[Bearer Token]`)

### Students (`/api/v1/students`)
- `GET  /profile`: Get student profile with skills, CGPA, interests
- `PUT  /profile`: Update student academic details and matching preferences

### Internships (`/api/v1/internships`)
- `GET  /`: List internships with search, domain, skills, remote filter, and pagination
- `GET  /:id`: View single internship (annotated with match score if student)
- `POST /`: Create internship posting (`[Company]`)
- `PUT  /:id`: Update internship (`[Company / Admin]`)
- `DELETE /:id`: Delete internship (`[Company / Admin]`)
- `GET  /my-postings`: View recruiter's postings with applicant count (`[Company]`)

### Recommendations (`/api/v1/recommendations`)
- `GET  /`: Get ranked internships (0-100%) for authenticated student with 5-factor breakdown (`[Student]`)

### Applications (`/api/v1/applications`)
- `POST /`: Apply to an internship with cover note (`[Student]`)
- `GET  /my-applications`: Get student's application tracking timeline (`[Student]`)
- `GET  /internship/:internshipId`: Get applicants ranked by match score (`[Company / Admin]`)
- `PATCH /:id/status`: Update status (Shortlisted, Rejected, Selected) + reviewer note (`[Company / Admin]`)

### Bookmarks (`/api/v1/saved-internships`)
- `GET  /`: Get saved internships (`[Student]`)
- `POST /`: Bookmark an internship (`[Student]`)
- `DELETE /:internshipId`: Remove bookmark (`[Student]`)

### Administration (`/api/v1/admin`)
- `GET  /stats`: Global telemetry (student, company, posting, application counts)
- `GET  /users`: User management table with role filter and search
- `PATCH /users/:id/status`: Toggle user status (active / blocked)
- `PATCH /companies/:id/status`: Approve or block company profiles
- `DELETE /internships/:id`: Moderate / remove inappropriate posting

---

## 📱 User Interface Pages Overview

1. **Landing Page (`/`)**: Hero section, interactive fit score simulation widget, role pillars, and featured postings.
2. **Sign In (`/login`) & Register (`/register`)**: 1-click test login presets, role switcher tabs (Student / Company).
3. **Student Recommendations (`/student/recommendations`)**: AI match ranking, minimum fit score filter (50%+, 70%+, 85%+), breakdown modal.
4. **Browse Internships (`/internships`)**: Search by query, filter by domain, remote, stipend, duration.
5. **Role Detail (`/internships/:id`)**: Comprehensive role specification, fit score breakdown card, and cover note apply modal.
6. **Student Profile (`/student/profile`)**: Interactive skill tagger, interest tags, CGPA, graduation year, resume URL, bio.
7. **Application Tracker (`/student/applications`)**: Lifecycle stage tracker (Applied $\rightarrow$ Shortlisted $\rightarrow$ Selected), recruiter feedback notes.
8. **Saved Internships (`/student/saved`)**: Bookmark collection with quick apply.
9. **Company Dashboard (`/company/dashboard`)**: Metric cards, postings list with applicant count.
10. **Ranked Applicants View (`/company/internships/:id/applicants`)**: Candidates ranked by fit score, student academic background, status switcher with reviewer feedback modal.
11. **Post Internship (`/company/post-internship`)**: Title, domain, required skills, preferred skills, CGPA cutoff, eligible years.
12. **Admin Dashboard (`/admin/dashboard`)**: Platform counts, application status breakdown, user management table (Active/Block), company approvals, and moderation.
