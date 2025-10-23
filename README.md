# Installment Debt Tracker

A web-based dashboard application for tracking installment loans across multiple credit cards with persistent data storage.

## Overview

This application helps you track and visualize your credit card installment loans, providing a clear dashboard view of your outstanding debt, payment schedules, and projected payoff timeline.

## Features

### ✨ Core Features
- **Multi-Card Support**: Track installment loans across multiple credit cards
- **Dashboard View**: See total outstanding debt at a glance
- **Individual Loan Cards**: Detailed view of each loan with progress tracking
- **Payment Timeline**: Visual calendar showing when each loan will be paid off
- **Debt Trend Chart**: Visualize your debt reduction over time
- **Persistent Storage**: All data saved in SQLite database

### 📊 Dashboard Metrics
- Total outstanding amount across all loans
- Number of active loans
- Total monthly payment amount
- Loans completing soon

### 💳 Loan Management
- Add new installment loans
- Edit existing loans
- Delete loans (with confirmation)
- Record monthly payments
- Track payment progress with visual indicators

### 📈 Visualizations
- Progress bars showing loan completion percentage
- Line chart displaying debt trend over time
- Payment timeline calendar
- Color-coded credit cards for easy identification

## Technology Stack

### Backend
- **Node.js** with Express.js
- **SQLite3** for persistent database storage
- **better-sqlite3** for synchronous database operations

### Frontend
- **HTML5/CSS3** with modern responsive design
- **Vanilla JavaScript** for interactivity
- **Chart.js** for data visualization

## Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm (Node Package Manager)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the application:
```bash
npm start
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

### Development Mode

For development with auto-reload:
```bash
npm run dev
```

## Database Schema

### Credit Cards Table
- `id`: Unique identifier
- `card_name`: Name/description of the card
- `card_last_four`: Last 4 digits
- `bank_name`: Issuing bank
- Timestamps for creation and updates

### Installment Loans Table
- `id`: Unique identifier
- `credit_card_id`: Foreign key to credit card
- `loan_name`: Description of the loan
- `total_amount`: Original loan amount
- `monthly_payment`: Fixed monthly payment
- `number_of_months`: Total installment period
- `start_month` & `start_year`: Loan start date
- `current_month`: Current payment progress
- `status`: Active or completed
- Timestamps for creation and updates

## API Endpoints

### Credit Cards
- `GET /api/cards` - Get all credit cards
- `POST /api/cards` - Create new card
- `PUT /api/cards/:id` - Update card
- `DELETE /api/cards/:id` - Delete card

### Loans
- `GET /api/loans` - Get all loans
- `POST /api/loans` - Create new loan
- `PUT /api/loans/:id` - Update loan
- `DELETE /api/loans/:id` - Delete loan
- `PUT /api/loans/:id/pay` - Record payment

### Dashboard
- `GET /api/dashboard/summary` - Get summary statistics
- `GET /api/dashboard/timeline` - Get payment timeline
- `GET /api/dashboard/trend` - Get debt trend data

## Usage Guide

### Adding a Credit Card

1. Click "Add Credit Card" button
2. Enter card details:
   - Card name (e.g., "Visa Platinum")
   - Last 4 digits (optional)
   - Bank name (optional)
3. Click "Save"

### Adding an Installment Loan

1. Click "Add Loan" button
2. Select credit card
3. Enter loan details:
   - Loan name (e.g., "iPhone 15")
   - Total amount
   - Monthly payment
   - Number of months
   - Start month and year
4. Click "Save"

### Recording a Payment

1. Find the loan card on the dashboard
2. Click "Record Payment" button
3. The system will:
   - Increment the current month counter
   - Update the progress bar
   - Recalculate outstanding amount
   - Update completion date

### Viewing Analytics

- **Dashboard**: Shows total outstanding and active loans
- **Loan Cards**: Individual loan details with progress
- **Timeline**: Visual representation of when loans complete
- **Trend Chart**: Line graph showing debt reduction over time

## Data Backup

The application stores data in `debt.db` file. To backup your data:

```bash
cp debt.db debt_backup_$(date +%Y%m%d).db
```

## Project Structure

```
installment_debt_tracking/
├── server/
│   ├── index.js              # Express server
│   ├── database.js           # Database setup
│   ├── routes/               # API routes
│   │   ├── cards.js
│   │   ├── loans.js
│   │   └── dashboard.js
│   └── models/               # Data models
│       ├── Card.js
│       └── Loan.js
├── public/
│   ├── index.html            # Main HTML
│   ├── css/
│   │   └── styles.css        # Styles
│   └── js/
│       ├── app.js            # Main app logic
│       ├── api.js            # API client
│       ├── dashboard.js      # Dashboard logic
│       └── charts.js         # Chart rendering
├── debt.db                   # SQLite database
├── package.json
├── ARCHITECTURE.md           # Detailed architecture
├── IMPLEMENTATION_PLAN.md    # Implementation guide
└── README.md                 # This file
```

## Calculations

### Outstanding Amount
```
outstanding = (total_months - current_month) × monthly_payment
```

### Completion Date
```
months_remaining = total_months - current_month
completion_date = start_date + months_remaining
```

### Total Outstanding
```
total = sum of all loan.outstanding for active loans
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Future Enhancements

Potential features for future versions:
- Export data to CSV/Excel
- Import from bank statements
- Email notifications for upcoming payments
- Interest calculation support
- Payment history tracking
- Dark mode theme
- Mobile app version

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, modify the port in [`server/index.js`](server/index.js):
```javascript
const PORT = process.env.PORT || 3001;
```

### Database Locked
If you encounter database locked errors:
1. Close all application instances
2. Delete `debt.db-wal` and `debt.db-shm` files
3. Restart the application

### Browser Not Opening
Manually navigate to:
```
http://localhost:3000
```

## License

This is a personal project for individual use.

## Support

For issues or questions, please refer to:
- [`ARCHITECTURE.md`](ARCHITECTURE.md) - System architecture details
- [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) - Implementation guide

---

Built with ❤️ for better financial tracking
