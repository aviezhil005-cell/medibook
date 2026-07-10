# MediBook 🏥

MediBook is a modern, responsive doctor appointment booking platform built with Next.js, Prisma, and PostgreSQL. It features a clean, minimalist white and blue interface and allows patients to seamlessly search for doctors, book appointments, and manage their healthcare schedule.

## ✨ Features

- **Patient Portal**: Search for doctors by specialty, view detailed doctor profiles, and book available appointment slots.
- **Doctor Dashboard**: Doctors can view their daily schedule, manage patient appointments, and see upcoming bookings.
- **Admin Panel**: Administrators can view all appointments across the system.
- **Authentication**: Secure JWT-based authentication system with role-based access control (Admin, Doctor, Patient).
- **Automated Reminders**: Built-in cron job endpoint for sending email reminders for upcoming appointments (via Nodemailer).
- **Responsive Design**: Modern, minimalist UI built from scratch using clean, custom CSS.

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma v6
- **Styling**: Custom CSS Design System
- **Emails**: Nodemailer

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- A PostgreSQL database (e.g., [Neon.tech](https://neon.tech))

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/aviezhil005-cell/medibook.git
   cd medibook
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env.local` file in the root directory and add the following:
   ```env
   DATABASE_URL="your-postgresql-connection-string?sslmode=require"
   SESSION_SECRET="your-32-character-secret-key"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   
   # Optional: For email reminders
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASS="your-app-password"
   SMTP_FROM="MediBook <noreply@medibook.app>"
   CRON_SECRET="your-cron-secret-key"
   ```

4. **Initialize the database**:
   Push the Prisma schema to your database and seed it with sample data (creates 8 doctors and 1000+ available slots).
   ```bash
   npm run db:push
   npm run seed
   ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```
   Navigate to `http://localhost:3000` to view the application!

## ☁️ Deployment

If you are deploying this application to a hosting platform like **Vercel**, ensure you configure the following **Environment Variables** in your deployment settings before building:

- `DATABASE_URL`
- `SESSION_SECRET`
- `NEXT_PUBLIC_APP_URL`

**If these variables are not set in your Vercel Dashboard, the build will fail with a `SESSION_SECRET is not set` error during page pre-rendering.**

## 🧪 Test Accounts

If you ran the `npm run seed` command, you can use the following default credentials to explore the different dashboards:

**Admin Account**:
- **Email**: `admin@medibook.app`
- **Password**: `Admin@123`

**Patient Account**:
- **Email**: `patient@medibook.app`
- **Password**: `Patient@123`

---
*Built as a comprehensive healthcare booking solution.*
