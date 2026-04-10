# Clinic Frontend - React

Professional, clean, and responsive React frontend for the Clinic Management System.

## Features

- **Authentication**: Login & Registration with role-based access
- **Dashboard**: Overview of clinic statistics and recent activity
- **Patient Management**: View, add, and edit patient records
- **Appointment Scheduling**: Book and manage appointments
- **Billing System**: Create invoices and record payments
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Role-Based Access**: Different views for Admin, Doctor, Receptionist, and Patient

## Technology Stack

- **React 18** - UI framework
- **React Router 6** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Context API** - State management

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```bash
REACT_APP_API_URL=http://localhost:5000/api
```

3. Start the development server:
```bash
npm start
```

The app will open at http://localhost:3000

## Project Structure

```
src/
├── components/           # Reusable components
│   └── Navbar.js        # Navigation bar
├── pages/               # Page components
│   ├── LoginPage.js
│   ├── RegisterPage.js
│   ├── DashboardPage.js
│   ├── PatientsPage.js
│   ├── AppointmentsPage.js
│   └── BillingPage.js
├── context/             # Context providers
│   └── AuthContext.js   # Authentication state
├── services/            # API services
│   └── api.js          # Axios instance & endpoints
├── utils/              # Utility functions
│   └── ProtectedRoute.js # Route protection
├── App.js              # Main app component
└── index.js            # Entry point
```

## User Roles

- **Admin** - Full access to all features
- **Doctor** - View patients, manage appointments and diagnoses
- **Receptionist** - Schedule appointments, manage billing
- **Patient** - View own records, book appointments

## Build for Production

```bash
npm run build
```

The optimized build will be in the `build/` folder.

## Available Scripts

- `npm start` - Run development server
- `npm build` - Create production build
- `npm test` - Run tests
- `npm eject` - Eject from Create React App (irreversible)
