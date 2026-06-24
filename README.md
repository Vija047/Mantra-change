# PBL Program Intelligence & Grant Reporting Assistant

Welcome to the **Mantra4Change Project-Based Learning (PBL) Program Intelligence & Grant Reporting Assistant** codebase. This full-stack application enables education administrators, program coordinators, and leadership teams to ingest school-level implementation data, extract deterministic analytics, classify geographical risk levels, and generate traceably verified, donor-ready grant narratives.

---

## 🏗️ Architecture & Component Overview

The application is structured as a decoupled monorepo containing a React frontend and a Node.js/Express backend:

```mermaid
graph TD
    subgraph Frontend [React Single Page App]
        App[App.jsx] --> FilterBar[FilterBar.jsx]
        App --> Sidebar[Sidebar.jsx]
        App --> Toast[Toast.jsx]
        App --> DashboardTab[DashboardTab.jsx]
        App --> GeographiesTab[GeographiesTab.jsx]
        App --> GrantsTab[GrantsTab.jsx]
        App --> ActionsTab[ActionsTab.jsx]
        App --> useAppData[hooks/useAppData.js]
    end

    subgraph Backend [Express API Server]
        Server[server.js] --> Routes[route/dataimportroute.js]
        Routes --> Controller[controller/dataImportController.js]
        Controller --> Service[services/dataService.js]
        Service --> CSVData[(CSV Data Files)]
        Service --> GeminiAPI[Google Gemini API]
    end

    useAppData -- HTTP Request (Filters) --> Routes
    GrantsTab -- Gemini Generate --> Controller
```

### 1. Backend (`/backend`)
*   **`server.js`**: Bootstraps the Express server (listening on port `3000`), enables CORS, serves static evidence images from the central evidence repository, and mounts the API routes.
*   **`route/dataimportroute.js`**: Registers endpoints mapping dashboard needs (`/districts`, `/blocks`, `/grants`, `/metrics`, `/geographies`, `/grants/details`, `/actions`).
*   **`controller/dataImportController.js`**: Handles request-response cycles, extracting query parameters and routing requests to the service layer with robust error handling.
*   **`services/dataService.js`**: The core operational intelligence of the backend. It ingests CSV files asynchronously on startup, parses and normalizes schemas, runs deterministic KPIs/MoM trends, classifies risk statuses, and integrates with the Google Gemini API to generate narratives.

### 2. Frontend (`/frontend`)
*   **`src/App.jsx`**: Main layout orchestrator. Integrates the Sidebar navigation, FilterBar controls, Toast notifications, and dynamic page tabs.
*   **`src/hooks/useAppData.js`**: Custom state hook managing side-effects. It handles API requests, filter states, table sorting/searching, toast notifications, action-status persistence (in-memory toggling), and interactive highlight states.
*   **Tabs Component Layer**:
    *   `DashboardTab`: High-level metrics showing total/participating schools, participation %, evidence submission %, total enrollment, overall attendance %, and MoM trends.
    *   `GeographiesTab`: Table displaying district-level/block-level performance breakdown with search and column sorting.
    *   `GrantsTab`: Dynamic grant summary interface featuring budget utilization tables, M&E report milestone timelines, media galleries, and report narrators.
    *   `ActionsTab`: Task checklist recommending specific operational interventions (e.g. audits or mentoring visits) when attendance, participation, or evidence drops below target values.

---

## 🔄 End-to-End Application Flow

### 1. Ingestion Phase
Upon running `node server.js`, the backend performs an ingestion process:
*   Parses monthly PBL responses for July, August, and September 2025 (`PBL_School_Response_Data_*.csv`).
*   Parses grant financial profiles (`01_Grant_Profile_and_Finance.csv`), performance milestones (`02_Grant_Performance_and_Report_Material.csv`), and media listings (`03_Evidence_and_Media_Index.csv`).
*   Normalizes dates, formats, and structural gaps. The data is cached in-memory inside the `dataService.js` global stores (`pblRecords`, `grantFinance`, etc.).

### 2. Analytical Filtering & Calculation
As users toggle filters (Month, District, Block, Grade, Subject) on the React dashboard:
*   An API request is dispatched with active query parameters to `/api/metrics`.
*   The backend filters rows matching geographical bounds (District/Block) and temporal bounds (Month).
*   **Attendance KPI Aggregation Logic**:
    *   *If `Grade = All` & `Subject = All`*: Enrollment base sums Classes 6-8, and attendance sums science & math across all three grades. The session multiplier is $3\text{ grades} \times 2\text{ subjects} = 6$.
    *   *If specific Grade or Subject is selected*: The enrollment and attendance calculations narrow down only to the target parameters, scaling the attendance base appropriately.
*   Month-over-Month (MoM) variance compares current metrics against the previous month (e.g., September vs August).

### 3. Risk & Gap Classification
The application classifies risk levels purely via code-based thresholds, ensuring complete determinism:
*   **On Track**: Attendance Rate $\ge 75\%$ (Green)
*   **Behind**: $60\% \le \text{Attendance Rate} < 75\%$ (Amber)
*   **At Risk**: $35\% \le \text{Attendance Rate} < 60\%$ (Orange)
*   **Critical**: Attendance Rate $< 35\%$ (Red)

### 4. Interactive Report Generation & Traceability
On the **Grants Tab**:
*   The user selects a Grant ID and Month.
*   The backend retrieves financial utilization rows, milestone statuses, and linked media index rows.
*   **Gemini Narrative AI**: If Gemini AI is toggled `ON`, the backend sends the compiled facts (e.g. overall status, exact completion rates, expenditures, linked media titles) as context to the `gemini-2.5-flash` model. The prompt restricts the LLM from hallucinating and requires it to cite reference IDs.
*   **Traceability Mapping**:
    *   The generated markdown report is rendered on the frontend.
    *   References formatted as `[Ref: ID]` (e.g., `[Ref: IMG_01]`) become interactive links. Clicking them triggers a highlight on the corresponding media thumbnail card in the gallery.
    *   Bold numeric statistics (e.g. `**75.0%**`) become clickable fact indicators. Clicking them highlights the corresponding KPI card on the main dashboard to establish data provenance.
*   **Deterministic Fallback**: If Gemini AI is toggled `OFF` or if the `GEMINI_API_KEY` is not provided in `.env`, the system falls back to a rule-based markdown template (`generateReportNarrative` function) to ensure reports are generated under all circumstances.

---

## 🛠️ Setup & Installation Instructions

### Prerequisites
*   **Node.js** (v18.x or higher recommended)
*   **npm** (Node Package Manager)

### Step 1: Clone and Navigate
Ensure you have the codebase locally and navigate to the project directory:
```bash
cd "d:\Internships Assignment\Mantra4Change_PBL_AI_Prework_Candidate_Package\assigent-of-school"
```

---

### Step 2: Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables. A `.env` file should be located in the `/backend` directory. Check its contents:
   ```env
   # Gemini API Configuration
   GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE

   # Frontend Origin URL for CORS (Vite default is http://localhost:5173)
   FRONTEND_URL=http://localhost:5173
   ```
   > [!NOTE]
   > Replace `YOUR_GEMINI_API_KEY_HERE` with your actual Google Gemini API key to enable runtime AI narrative generation. If you do not have a key, the backend will gracefully fallback to the deterministic, rule-based template.

4. Start the backend server:
   ```bash
   node server.js
   ```
   The backend will start and log:
   ```text
   Loading datasets...
   Ingested 446 PBL responses, 42 Finance lines, 6 Grant milestones, and 12 Media items.
   Server is running on http://localhost:3000
   ```

---

### Step 3: Frontend Setup

1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables. An `.env.example` file is provided. You can rename it to `.env` or check if one is configured:
   ```env
   # To point to your local backend, ensure this is set:
   VITE_BACKEND_URL=http://localhost:3000
   ```
4. Run the frontend development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to the local address output by Vite (typically `http://localhost:5173`).

---

## 📝 Assumptions & Limitations

1.  **In-Memory Storage**: Data is parsed from CSV files on server startup and stored in memory. This is optimized for fast read operations and simple setups but is not designed for write operations, concurrent transaction consistency, or massive scaling.
2.  **Stateless Actions**: Toggling the completion status of recommended actions in the "Actions" tab persists only in the active React frontend state and will reset upon page reload.
3.  **Static Data Directory Paths**: The backend expects data files to reside at relative paths:
    *   PBL Responses: `backend/data/csv_exports`
    *   Grant CSVs: `../../03_Grant_Reporting_Evidence/csv`
    *   Media Images: `../../03_Grant_Reporting_Evidence/images`
4.  **CORS Restrictions**: Ensure your frontend address matches the `FRONTEND_URL` specified in `backend/.env` to prevent browser CORS blockages during API fetches.

---

## 🚀 Production-Readiness & Future Roadmap

To scale this application for enterprise deployment, the following enhancements are recommended:

*   **Database Migration**: Migrate from flat CSV files to a relational database like **PostgreSQL** or a managed database like **Supabase**. This will allow indexing, advanced SQL aggregations, and support transactions when writing back actions or uploading new CSVs.
*   **Authentication & Access Control**: Implement secure user authentication (e.g. JWT-based login or OAuth) to segregate views between school teachers (who input data), program coordinators (who review geographies), and leadership/donors (who analyze grants).
*   **Action Plan Database Schema**: Implement a database table for action items (e.g., `id`, `description`, `owner`, `due_date`, `status`, `created_by`, `assigned_to`, `linked_metric`) so users can assign, edit, and save actions permanently.
*   **Robust Image Storage**: Move static files from the local filesystem to an object storage provider (e.g., AWS S3, Google Cloud Storage, or Supabase Storage) to ensure durability and high-performance CDN caching.
*   **LLM Guardrails & Formatting Parser**: Implement structures like LangChain or direct JSON schema prompts to enforce strict output formatting on the Gemini API response, ensuring flawless Markdown compilation under all edge cases.
