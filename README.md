# Arun Agriculture Billing System 🌾

A modern billing system for a paddy (Naduvu Machine) planting service — built with
React, Material UI, React Router, Context API, React Hook Form, Yup, Recharts, and jsPDF.

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## What's inside

```
src/
  components/
    Layout/        Sidebar, Topbar, Layout shell
    common/         GlassCard, StatCard, PageHeader, ConfirmDialog
  context/
    AppContext.jsx        customers, bills, settings + CRUD + derived stats
    ThemeModeContext.jsx   light/dark MUI theme toggle
  data/
    seedData.js     demo customers/bills so the app isn't empty on first run
  pages/
    Dashboard.jsx    stat cards, 14-day revenue chart, recent bills
    Customers.jsx    add / edit / delete / search customers
    Billing.jsx      bill form with live subtotal/total/balance calculation
    Invoice.jsx       printable invoice + PDF download
    Reports.jsx       daily/monthly revenue, customer history, acres worked
    Settings.jsx      business name, address, mobile, default rate, logo
  utils/
    calculations.js  Subtotal / Grand Total / Balance formulas, formatting
    pdfGenerator.js  jsPDF + autotable invoice export
    storage.js        localStorage persistence helpers
```

## Data persistence

All data (customers, bills, settings, theme choice) is stored in the browser's
`localStorage` — no backend required. Clearing your browser storage resets the
app back to the seeded demo data.

## Billing formula

```
Subtotal    = Acres Worked × Rate Per Acre
Grand Total = Subtotal + Extra Charges − Discount
Balance     = Grand Total − Advance Paid
```

## Design

A "field ledger" aesthetic: deep paddy greens, harvest-gold accents, a serif
(Spectral) numeral face for invoice figures paired with Inter for UI chrome,
and glassmorphism cards throughout. Full dark mode support via the moon/sun
toggle in the top bar.
