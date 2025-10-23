# Installment Debt Tracker - Architecture Design

## System Overview

A web-based dashboard application for tracking installment loans across multiple credit cards with persistent data storage.

## Technology Stack

### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: SQLite3
- **ORM**: Better-sqlite3 (synchronous, faster for local use)

### Frontend
- **HTML5**: Structure
- **CSS3**: Styling with modern features (Grid, Flexbox)
- **Vanilla JavaScript**: Interactivity
- **Chart.js**: Debt trend visualization

### Development Tools
- **nodemon**: Development server with auto-reload
- **cors**: Enable CORS for local development

## Database Schema

### Tables

#### 1. credit_cards
Stores credit card information
```sql
CREATE TABLE credit_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_name TEXT NOT NULL,
    card_last_four TEXT,
    bank_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. installment_loans
Stores installment loan details
```sql
CREATE TABLE installment_loans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    credit_card_id INTEGER NOT NULL,
    loan_name TEXT NOT NULL,
    total_amount REAL NOT NULL,
    monthly_payment REAL NOT NULL,
    number_of_months INTEGER NOT NULL,
    start_month INTEGER NOT NULL,
    start_year INTEGER NOT NULL,
    current_month INTEGER NOT NULL,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (credit_card_id) REFERENCES credit_cards(id) ON DELETE CASCADE
);
```

**Fields Explanation**:
- `credit_card_id`: Links to credit_cards table
- `loan_name`: Description/name of the loan
- `total_amount`: Original total amount borrowed
- `monthly_payment`: Fixed monthly payment amount
- `number_of_months`: Total installment period
- `start_month`: Month when loan started (1-12)
- `start_year`: Year when loan started
- `current_month`: Current installment month (tracks progress)
- `status`: 'active' or 'completed'

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              Frontend (SPA)                           │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │  │
│  │  │  Dashboard  │  │  Loan Form  │  │   Charts    │  │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │  │
│  │                                                       │  │
│  │              index.html + app.js + styles.css        │  │
│  └───────────────────────────────────────────────────────┘  │
│                           ↕ HTTP/REST                        │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                    Node.js Backend                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              Express.js Server                        │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │  │
│  │  │   Routes    │→ │ Controllers │→ │   Models    │  │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │  │
│  │                                            ↓          │  │
│  │                                     ┌─────────────┐  │  │
│  │                                     │  Database   │  │  │
│  │                                     │   Layer     │  │  │
│  │                                     └─────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
│                           ↕                                  │
│                    ┌─────────────┐                          │
│                    │   SQLite    │                          │
│                    │  debt.db    │                          │
│                    └─────────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

## API Endpoints

### Credit Cards
- `GET /api/cards` - Get all credit cards
- `POST /api/cards` - Create new credit card
- `PUT /api/cards/:id` - Update credit card
- `DELETE /api/cards/:id` - Delete credit card

### Installment Loans
- `GET /api/loans` - Get all loans with card info
- `GET /api/loans/:id` - Get specific loan
- `POST /api/loans` - Create new loan
- `PUT /api/loans/:id` - Update loan
- `DELETE /api/loans/:id` - Delete loan
- `PUT /api/loans/:id/pay` - Record monthly payment (increment current_month)

### Dashboard Analytics
- `GET /api/dashboard/summary` - Get overall statistics
  - Total outstanding across all loans
  - Number of active loans
  - Monthly payment total
  - Loans completing this month

- `GET /api/dashboard/timeline` - Get payment timeline
  - List of loans with completion dates
  - Monthly breakdown

- `GET /api/dashboard/trend` - Get debt trend data
  - Historical and projected outstanding amounts by month

## Core Features

### 1. Dashboard View
- **Total Outstanding**: Sum of remaining amounts across all active loans
- **Active Loans Count**: Number of loans still being paid
- **Monthly Payment Total**: Sum of all monthly payments
- **Cards Overview**: Cards with their loan counts

### 2. Individual Loan Cards
Each loan displays:
- Loan name
- Credit card name
- Total amount
- Monthly payment
- Progress bar (paid/remaining)
- Months completed / Total months
- Remaining amount
- Completion date (estimated)

### 3. Payment Timeline
Calendar view showing:
- Current month indicator
- Loans ending in each month
- Color-coded by credit card
- Quick view of which loans complete when

### 4. Debt Trend Chart
Line chart showing:
- X-axis: Months (past 6 months + future until all loans paid)
- Y-axis: Total outstanding amount
- Multiple lines for different cards (optional)
- Clear downward trend visualization

### 5. Loan Management
- Add new loan form
- Edit existing loans
- Delete loans (with confirmation)
- Mark monthly payments
- Auto-calculation of completion dates

## Calculations

### Outstanding Amount
```javascript
outstandingAmount = (number_of_months - current_month) * monthly_payment
```

### Completion Date
```javascript
remainingMonths = number_of_months - current_month
completionDate = startDate + remainingMonths
```

### Trend Data
```javascript
// For each month from now to end of last loan
monthlyOutstanding = sum of all (remaining_months * monthly_payment)
```

## UI/UX Design Principles

1. **Dark & Minimal Theme**: Clean, focused interface with dark backgrounds and calm colors
2. **Reduced Eye Strain**: Muted color palette perfect for extended viewing
3. **Color Coding**: Each credit card gets a unique, subtle color from muted palette
4. **Responsive**: Works on laptop screens (primary) with responsive design
5. **Quick Actions**: Easy access to add/edit/delete operations
6. **Visual Feedback**: Progress bars, charts, and status indicators
7. **Data Persistence**: All changes immediately saved to database
8. **Calming Experience**: Generous spacing, soft shadows, and smooth transitions

## Project Structure

```
installment_debt_tracking/
├── server/
│   ├── index.js              # Express server entry point
│   ├── database.js           # SQLite database setup
│   ├── routes/
│   │   ├── cards.js          # Credit card routes
│   │   ├── loans.js          # Loan routes
│   │   └── dashboard.js      # Dashboard analytics routes
│   └── models/
│       ├── Card.js           # Credit card model
│       └── Loan.js           # Loan model
├── public/
│   ├── index.html            # Main HTML file
│   ├── css/
│   │   └── styles.css        # Application styles
│   └── js/
│       ├── app.js            # Main application logic
│       ├── api.js            # API client
│       ├── dashboard.js      # Dashboard components
│       └── charts.js         # Chart rendering
├── debt.db                   # SQLite database (auto-created)
├── package.json              # Node.js dependencies
└── README.md                 # Project documentation
```

## Implementation Notes

1. **Database Initialization**: Auto-create tables on first run
2. **Seed Data**: Optional seed data for testing
3. **Error Handling**: Comprehensive error handling for all API calls
4. **Data Validation**: Validate input on both client and server
5. **Auto-save**: All changes persist immediately
6. **Backup**: Consider adding export/import functionality

## Future Enhancements (Optional)

- Export data to CSV/Excel
- Import from bank statements
- Email/notification reminders
- Multiple user support with authentication
- Mobile responsive optimization
- Dark mode theme
- Interest calculation support
- Payment history tracking