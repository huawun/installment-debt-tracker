# Implementation Plan - Installment Debt Tracker

## Phase 1: Project Setup and Database

### Step 1.1: Initialize Node.js Project
```bash
npm init -y
npm install express better-sqlite3 cors
npm install --save-dev nodemon
```

### Step 1.2: Project Structure Setup
Create the following directory structure:
```
installment_debt_tracking/
├── server/
│   ├── index.js
│   ├── database.js
│   ├── routes/
│   └── models/
├── public/
│   ├── index.html
│   ├── css/
│   └── js/
├── package.json
└── README.md
```

### Step 1.3: Database Schema Implementation
Create tables and initialize database connection.

## Phase 2: Backend API Development

### API Flow Diagram

```mermaid
flowchart TD
    A[Client Request] --> B{Route Handler}
    B -->|/api/cards| C[Card Controller]
    B -->|/api/loans| D[Loan Controller]
    B -->|/api/dashboard| E[Dashboard Controller]
    
    C --> F[Card Model]
    D --> G[Loan Model]
    E --> H[Calculate Analytics]
    
    F --> I[SQLite Database]
    G --> I
    H --> I
    
    I --> J[Return Data]
    J --> K[JSON Response]
    K --> A
```

### Step 2.1: Database Layer
Create [`database.js`](server/database.js) with:
- Database initialization
- Table creation
- Connection management

### Step 2.2: Models
Create model files for data operations:
- [`Card.js`](server/models/Card.js): CRUD for credit cards
- [`Loan.js`](server/models/Loan.js): CRUD for loans with calculations

### Step 2.3: Routes
Implement REST API endpoints:
- [`cards.js`](server/routes/cards.js): Credit card endpoints
- [`loans.js`](server/routes/loans.js): Loan endpoints
- [`dashboard.js`](server/routes/dashboard.js): Analytics endpoints

### Step 2.4: Express Server
Set up [`index.js`](server/index.js) with:
- Express configuration
- CORS middleware
- Route mounting
- Static file serving
- Error handling

## Phase 3: Frontend Development

### Component Architecture

```mermaid
flowchart TB
    A[index.html] --> B[App Entry Point]
    B --> C[Dashboard Component]
    B --> D[Loan Form Component]
    B --> E[Card Management]
    
    C --> F[Summary Cards]
    C --> G[Loan List]
    C --> H[Charts]
    
    F --> I[Total Outstanding]
    F --> J[Monthly Payment]
    F --> K[Active Loans]
    
    G --> L[Individual Loan Card]
    L --> M[Progress Bar]
    L --> N[Actions]
    
    H --> O[Trend Chart]
    H --> P[Timeline View]
```

### Step 3.1: HTML Structure
Create [`index.html`](public/index.html) with:
- Dashboard layout
- Loan form modal
- Card management modal
- Loading states
- Empty states

### Step 3.2: CSS Styling
Create [`styles.css`](public/css/styles.css) with:
- Modern card-based layout
- Responsive grid system
- Color scheme for credit cards
- Progress bars and charts
- Modal styles
- Animation and transitions

### Step 3.3: JavaScript Modules

#### API Client: [`api.js`](public/js/api.js)
```javascript
// Handles all HTTP requests to backend
class API {
  async getCards()
  async createCard()
  async updateCard()
  async deleteCard()
  
  async getLoans()
  async createLoan()
  async updateLoan()
  async deleteLoan()
  async recordPayment()
  
  async getDashboardSummary()
  async getTimeline()
  async getTrendData()
}
```

#### Dashboard Logic: [`dashboard.js`](public/js/dashboard.js)
```javascript
// Main dashboard functionality
class Dashboard {
  async loadSummary()
  renderSummaryCards()
  renderLoanList()
  renderTimeline()
  updateTotals()
}
```

#### Chart Rendering: [`charts.js`](public/js/charts.js)
```javascript
// Chart.js integration
class ChartManager {
  renderTrendChart()
  renderTimelineChart()
  updateCharts()
}
```

#### Main App: [`app.js`](public/js/app.js)
```javascript
// Application initialization and coordination
class App {
  async init()
  setupEventListeners()
  handleLoanForm()
  handleCardForm()
  handleDelete()
  handlePayment()
}
```

## Phase 4: Key Features Implementation

### Feature 1: Dashboard Summary

```mermaid
flowchart LR
    A[Load Dashboard] --> B[Fetch All Loans]
    B --> C[Calculate Totals]
    C --> D{For Each Loan}
    D --> E[Calculate Outstanding]
    E --> F[Sum Total Outstanding]
    E --> G[Sum Monthly Payments]
    E --> H[Count Active Loans]
    F --> I[Display Summary]
    G --> I
    H --> I
```

**Calculations:**
```javascript
// Outstanding per loan
outstanding = (totalMonths - currentMonth) * monthlyPayment

// Total outstanding
totalOutstanding = sum of all loan.outstanding

// Completion date
monthsRemaining = totalMonths - currentMonth
completionDate = new Date(startYear, startMonth + monthsRemaining)
```

### Feature 2: Individual Loan Cards

Each loan card displays:
```
┌─────────────────────────────────────┐
│ Loan Name            [Edit] [Delete]│
│ Credit Card: Card Name               │
├─────────────────────────────────────┤
│ Progress: ████████░░░░ 67%          │
│                                      │
│ Paid: 8/12 months                    │
│ Monthly: ฿5,000                      │
│ Outstanding: ฿20,000                 │
│                                      │
│ Completes: March 2026                │
│ [Record Payment] button              │
└─────────────────────────────────────┘
```

### Feature 3: Payment Timeline

```mermaid
gantt
    title Payment Timeline
    dateFormat YYYY-MM
    section Card 1
    Loan A :2024-01, 2024-12
    Loan B :2024-03, 2025-06
    section Card 2
    Loan C :2024-06, 2025-03
    Loan D :2024-01, 2024-08
```

### Feature 4: Debt Trend Chart

Shows declining debt over time:
```
Total Outstanding (฿)
200,000 ┤        ╭─
        │       ╱
150,000 ┤      ╱
        │     ╱
100,000 ┤    ╱
        │   ╱
 50,000 ┤  ╱
        │ ╱
      0 ┼─────────────────
        Jan Feb Mar Apr May
```

## Phase 5: Data Persistence and State Management

### Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant D as Database
    
    U->>F: Add New Loan
    F->>F: Validate Form
    F->>A: POST /api/loans
    A->>D: INSERT loan
    D-->>A: Return created loan
    A-->>F: JSON response
    F->>F: Update UI
    F->>U: Show success message
    
    U->>F: Record Payment
    F->>A: PUT /api/loans/:id/pay
    A->>D: UPDATE current_month
    D-->>A: Return updated loan
    A-->>F: JSON response
    F->>F: Recalculate outstanding
    F->>F: Update progress bar
    F->>U: Show updated state
```

### State Management Strategy
1. **Load on Init**: Fetch all data when app loads
2. **Optimistic Updates**: Update UI immediately, sync with DB
3. **Error Handling**: Rollback UI on failure
4. **Auto-refresh**: Recalculate totals after any change

## Phase 6: UI/UX Polish - Dark Theme

### Design Philosophy
- **Dark & Minimal**: Clean, focused interface with dark backgrounds
- **Calm Colors**: Muted, easy-on-eyes color palette
- **Visual Hierarchy**: Clear separation using subtle contrasts
- **Reduced Eye Strain**: Perfect for extended viewing sessions

### Dark Theme Color Scheme
```css
:root {
  /* Background Colors */
  --background: #0f172a;       /* Deep dark blue-gray */
  --surface: #1e293b;          /* Card/container background */
  --surface-elevated: #334155; /* Elevated elements */
  
  /* Text Colors */
  --text-primary: #f1f5f9;     /* Primary text - light gray */
  --text-secondary: #94a3b8;   /* Secondary text - muted gray */
  --text-tertiary: #64748b;    /* Tertiary text - subtle gray */
  
  /* Accent Colors - Muted & Calm */
  --primary: #60a5fa;          /* Soft blue */
  --success: #4ade80;          /* Soft green */
  --warning: #fbbf24;          /* Soft amber */
  --danger: #f87171;           /* Soft red */
  
  /* UI Elements */
  --border: #334155;           /* Subtle borders */
  --border-hover: #475569;     /* Hover state borders */
  --shadow: rgba(0, 0, 0, 0.3); /* Soft shadows */
  
  /* Progress & Charts */
  --progress-bg: #1e293b;      /* Progress bar background */
  --progress-fill: #60a5fa;    /* Progress bar fill */
}
```

### Card Colors - Muted Palette
Each credit card gets a subtle, calming color:
```javascript
const CARD_COLORS = [
  '#60a5fa', // Soft blue
  '#4ade80', // Soft green
  '#a78bfa', // Soft purple
  '#f472b6', // Soft pink
  '#2dd4bf', // Soft teal
  '#fb923c', // Soft orange
  '#fbbf24', // Soft amber
  '#94a3b8', // Soft gray
];
```

### Typography
```css
/* Calm, readable fonts */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Font sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
```

### Spacing & Layout
```css
/* Generous spacing for calm feel */
--space-xs: 0.25rem;   /* 4px */
--space-sm: 0.5rem;    /* 8px */
--space-md: 1rem;      /* 16px */
--space-lg: 1.5rem;    /* 24px */
--space-xl: 2rem;      /* 32px */
--space-2xl: 3rem;     /* 48px */

/* Rounded corners for softer look */
--radius-sm: 0.375rem; /* 6px */
--radius-md: 0.5rem;   /* 8px */
--radius-lg: 0.75rem;  /* 12px */
--radius-xl: 1rem;     /* 16px */
```

### Visual Effects
```css
/* Subtle animations */
transition: all 0.2s ease-in-out;

/* Soft shadows for depth */
box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.3);

/* Hover states - subtle glow */
box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3),
            0 2px 4px -1px rgba(0, 0, 0, 0.2);

/* Glass effect for modals */
backdrop-filter: blur(12px);
background: rgba(30, 41, 59, 0.8);
```

### Responsive Breakpoints
```css
/* Mobile first approach */
@media (min-width: 768px) { /* Tablet */ }
@media (min-width: 1024px) { /* Laptop */ }
@media (min-width: 1280px) { /* Desktop */ }
```

## Phase 7: Testing Checklist

### Functional Testing
- [ ] Add credit card
- [ ] Edit credit card
- [ ] Delete credit card
- [ ] Add loan with all fields
- [ ] Edit loan details
- [ ] Delete loan
- [ ] Record monthly payment
- [ ] Calculate outstanding correctly
- [ ] Show completion dates accurately
- [ ] Timeline displays all loans
- [ ] Chart shows correct trend
- [ ] Total calculations accurate

### Edge Cases
- [ ] Zero loans (empty state)
- [ ] Single loan
- [ ] Multiple loans on one card
- [ ] Loan completing this month
- [ ] Already completed loan
- [ ] Very large amounts
- [ ] Long loan periods (>24 months)
- [ ] Delete card with loans (cascade)

### UI/UX Testing
- [ ] Forms validate input
- [ ] Error messages display
- [ ] Success feedback shown
- [ ] Loading states work
- [ ] Responsive on different sizes
- [ ] Smooth animations
- [ ] Accessible keyboard navigation

### Data Persistence
- [ ] Data survives page reload
- [ ] Database file created correctly
- [ ] Concurrent access handled
- [ ] Database errors caught

## Deployment Instructions

### Running Locally

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Server**:
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

3. **Access Application**:
   ```
   http://localhost:3000
   ```

### Files Generated
- `debt.db` - SQLite database (auto-created on first run)
- `package-lock.json` - Dependency lock file

### Backup Data
```bash
# Copy database file
cp debt.db debt_backup_$(date +%Y%m%d).db
```

## Success Criteria

The application will be considered complete when:

1. ✅ User can add multiple credit cards
2. ✅ User can add loans linked to cards
3. ✅ Dashboard shows accurate total outstanding
4. ✅ Individual loan cards show progress
5. ✅ Payment timeline displays correctly
6. ✅ Trend chart visualizes debt reduction
7. ✅ User can record monthly payments
8. ✅ All data persists in SQLite database
9. ✅ UI is responsive and user-friendly
10. ✅ Application runs smoothly on laptop

## Timeline Estimate

- **Phase 1** (Setup): 30 minutes
- **Phase 2** (Backend): 2 hours
- **Phase 3** (Frontend Structure): 2 hours
- **Phase 4** (Features): 3 hours
- **Phase 5** (Persistence): 1 hour
- **Phase 6** (Polish): 1.5 hours
- **Phase 7** (Testing): 1 hour

**Total Estimated Time**: ~11 hours

## Next Steps

After reviewing this plan, we should:

1. Confirm the architecture and approach
2. Switch to Code mode to begin implementation
3. Start with Phase 1 (Project Setup)
4. Proceed iteratively through each phase
5. Test thoroughly at each milestone

Would you like to proceed with this implementation plan?