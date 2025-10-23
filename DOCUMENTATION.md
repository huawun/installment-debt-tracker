# Installment Debt Tracker - Technical Documentation

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Database Schema](#database-schema)
3. [API Reference](#api-reference)
4. [Frontend Components](#frontend-components)
5. [Business Logic](#business-logic)
6. [Deployment Guide](#deployment-guide)
7. [Troubleshooting](#troubleshooting)

## Architecture Overview

### Technology Stack
- **Backend**: Node.js + Express.js
- **Database**: SQLite3 with better-sqlite3
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Charts**: Chart.js
- **Architecture**: MVC pattern with RESTful API

### Project Structure
```
installment_debt_tracking/
├── server/
│   ├── index.js              # Express server entry point
│   ├── database.js           # SQLite database setup
│   ├── models/               # Data models
│   │   ├── Card.js          # Credit card model
│   │   └── Loan.js          # Installment loan model
│   └── routes/              # API route handlers
│       ├── cards.js         # Credit card endpoints
│       ├── loans.js         # Loan management endpoints
│       └── dashboard.js     # Dashboard data endpoints
├── public/                  # Static frontend files
│   ├── index.html          # Main HTML page
│   ├── css/
│   │   └── styles.css      # Application styles
│   └── js/
│       ├── app.js          # Main application logic
│       ├── api.js          # API client wrapper
│       ├── dashboard.js    # Dashboard management
│       └── charts.js       # Chart rendering
├── debt.db                 # SQLite database file
└── package.json           # Dependencies and scripts
```

## Database Schema

### Credit Cards Table (`credit_cards`)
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

### Installment Loans Table (`installment_loans`)
```sql
CREATE TABLE installment_loans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  credit_card_id INTEGER NOT NULL,
  loan_name TEXT NOT NULL,
  original_amount REAL NOT NULL,
  current_outstanding REAL NOT NULL,
  monthly_payment REAL,              -- Optional: for fixed payment loans
  number_of_months INTEGER,          -- Optional: for known duration loans
  start_month INTEGER NOT NULL,
  start_year INTEGER NOT NULL,
  status TEXT DEFAULT 'active',      -- 'active' or 'completed'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (credit_card_id) REFERENCES credit_cards(id) ON DELETE CASCADE
);
```

### Payment History Table (`payment_history`)
```sql
CREATE TABLE payment_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  loan_id INTEGER NOT NULL,
  payment_amount REAL NOT NULL,
  payment_date DATE NOT NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (loan_id) REFERENCES installment_loans(id) ON DELETE CASCADE
);
```

## API Reference

### Credit Cards API

#### GET /api/cards
Get all credit cards.
```json
Response: [
  {
    "id": 1,
    "card_name": "Visa Platinum",
    "card_last_four": "1234",
    "bank_name": "Bangkok Bank",
    "created_at": "2024-12-19T10:00:00.000Z",
    "updated_at": "2024-12-19T10:00:00.000Z"
  }
]
```

#### GET /api/cards/:id
Get a specific credit card.

#### POST /api/cards
Create a new credit card.
```json
Request Body: {
  "card_name": "Visa Platinum",
  "card_last_four": "1234",
  "bank_name": "Bangkok Bank"
}
```

#### PUT /api/cards/:id
Update a credit card.

#### DELETE /api/cards/:id
Delete a credit card and all associated loans.

### Loans API

#### GET /api/loans
Get all loans with enriched data.
```json
Response: [
  {
    "id": 1,
    "credit_card_id": 1,
    "loan_name": "iPhone 15",
    "original_amount": 50000,
    "current_outstanding": 30000,
    "monthly_payment": 5000,
    "number_of_months": 12,
    "start_month": 1,
    "start_year": 2024,
    "status": "active",
    "card_name": "Visa Platinum",
    "total_paid": 20000,
    "outstanding_amount": 30000,
    "progress_percentage": 40,
    "estimated_months_remaining": 6,
    "estimated_completion_month": 6,
    "estimated_completion_year": 2024,
    "is_completed": false,
    "has_fixed_payment": true,
    "has_known_duration": true
  }
]
```

#### GET /api/loans/active
Get only active loans.

#### GET /api/loans/:id
Get a specific loan.

#### POST /api/loans
Create a new loan.
```json
Request Body: {
  "credit_card_id": 1,
  "loan_name": "iPhone 15",
  "original_amount": 50000,
  "monthly_payment": 5000,
  "number_of_months": 12,
  "start_month": 1,
  "start_year": 2024
}
```

#### PUT /api/loans/:id
Update a loan.

#### DELETE /api/loans/:id
Delete a loan and all payment history.

#### POST /api/loans/:id/pay
Record a payment.
```json
Request Body: {
  "amount": 5000,
  "date": "2024-12-19",
  "notes": "Monthly payment"
}
```

#### GET /api/loans/:id/payments
Get payment history for a loan.

### Dashboard API

#### GET /api/dashboard/summary
Get dashboard summary statistics.
```json
Response: {
  "total_outstanding": 75000,
  "total_monthly_payment": 15000,
  "active_loan_count": 3,
  "total_loan_count": 5,
  "card_count": 2
}
```

#### GET /api/dashboard/timeline
Get payment timeline showing when loans will be completed.
```json
Response: [
  {
    "year": 2025,
    "month": 6,
    "loans": [
      {
        "id": 1,
        "loan_name": "iPhone 15",
        "card_name": "Visa Platinum",
        "outstanding_amount": 30000,
        "monthly_payment": 5000
      }
    ]
  }
]
```

#### GET /api/dashboard/trend
Get debt trend data for chart visualization.
```json
Response: [
  {
    "year": 2024,
    "month": 12,
    "month_label": "Dec 2024",
    "total_outstanding": 75000
  },
  {
    "year": 2025,
    "month": 1,
    "month_label": "Jan 2025",
    "total_outstanding": 60000
  }
]
```

## Frontend Components

### App Class (`app.js`)
Main application controller handling:
- Modal management (cards, loans, payments, delete confirmations)
- Form submissions and validation
- Toast notifications
- Loading states

Key Methods:
- `openLoanModal(loanId)` - Opens loan form for create/edit
- `handleLoanSubmit()` - Processes loan form submission
- `loadLoanData(loanId)` - Loads existing loan data for editing
- `showToast(message, type)` - Shows user notifications

### Dashboard Class (`dashboard.js`)
Manages dashboard data and rendering:
- Summary cards display
- Loan cards with progress bars
- Timeline visualization
- Data refresh coordination

Key Methods:
- `refresh()` - Refreshes all dashboard data
- `renderLoansList()` - Renders loan cards with progress
- `loadTimeline()` - Loads and renders payment timeline

### API Class (`api.js`)
HTTP client wrapper for backend communication:
- RESTful API calls
- Error handling
- JSON request/response processing

### ChartManager Class (`charts.js`)
Handles Chart.js integration:
- Debt trend line chart
- Responsive chart rendering
- Empty state handling

## Business Logic

### Loan Calculations

#### Outstanding Amount
```javascript
outstanding = current_outstanding - total_payments_made
```

#### Progress Percentage
```javascript
progress = (total_paid / original_amount) * 100
```

#### Estimated Completion
The system uses two approaches:
1. **Fixed Duration**: If `number_of_months` is specified, uses that value
2. **Payment-Based**: If only `monthly_payment` is specified, calculates: `Math.ceil(outstanding / monthly_payment)`

```javascript
// Priority: number_of_months > calculated from payments
if (loan.number_of_months && loan.number_of_months > 0) {
  estimatedMonthsRemaining = loan.number_of_months;
} else if (loan.monthly_payment && loan.monthly_payment > 0) {
  estimatedMonthsRemaining = Math.ceil(outstanding / loan.monthly_payment);
}
```

#### Debt Trend Projection
For each future month:
- **Fixed Payment Loans**: `remaining = original_amount - (total_paid + (months_elapsed * monthly_payment))`
- **Variable Payment Loans**: Outstanding amount remains constant (unpredictable)

### Payment Processing
When recording a payment:
1. Insert payment record into `payment_history`
2. Update `current_outstanding = current_outstanding - payment_amount`
3. If outstanding reaches 0, set status to 'completed'
4. Recalculate all derived fields

## Deployment Guide

### Local Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

### Environment Variables
```bash
PORT=3000                    # Server port (default: 3000)
NODE_ENV=production         # Environment mode
```

### Database Setup
The application automatically creates the SQLite database and tables on first run. No manual setup required.

### Production Deployment

#### Using PM2
```bash
npm install -g pm2
pm2 start server/index.js --name "debt-tracker"
pm2 startup
pm2 save
```

#### Using Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Troubleshooting

### Common Issues

#### Database Locked Error
```bash
# Stop all instances
pkill -f "node.*index.js"

# Remove lock files
rm -f debt.db-wal debt.db-shm

# Restart application
npm start
```

#### Port Already in Use
```bash
# Find process using port 3000
lsof -ti:3000

# Kill the process
kill -9 $(lsof -ti:3000)

# Or change port in server/index.js
const PORT = process.env.PORT || 3001;
```

#### Form Fields Not Saving
- Check for duplicate HTML element IDs
- Verify form field names match API expectations
- Check browser console for JavaScript errors

#### Chart Not Displaying
- Verify Chart.js is loaded
- Check for JavaScript errors in console
- Ensure canvas element exists in DOM

### Debug Mode
Enable debug logging by adding to `server/index.js`:
```javascript
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`, req.body);
    next();
  });
}
```

### Data Backup
```bash
# Backup database
cp debt.db debt_backup_$(date +%Y%m%d).db

# Restore database
cp debt_backup_20241219.db debt.db
```

### Performance Optimization
- Database indexes are automatically created by SQLite
- Consider adding pagination for large datasets
- Implement caching for dashboard summary data
- Use database transactions for bulk operations

### Security Considerations
- Input validation is implemented on both frontend and backend
- SQL injection protection via parameterized queries
- No authentication system (single-user application)
- Consider adding HTTPS in production
- Implement rate limiting for API endpoints

### Browser Compatibility
- Chrome 80+ (recommended)
- Firefox 75+
- Safari 13+
- Edge 80+

### Mobile Responsiveness
The application is responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## Contributing

### Code Style
- Use 2 spaces for indentation
- Follow ESLint configuration
- Use meaningful variable names
- Add comments for complex logic

### Testing
```bash
# Run manual tests
npm test

# Test API endpoints
curl -X GET http://localhost:3000/api/health
```

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "Add new feature"

# Push and create PR
git push origin feature/new-feature
```