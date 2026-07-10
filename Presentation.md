---
marp: true
theme: default
class: text-center
---

# MediBook 🏥
### Seamless Healthcare Appointment Booking
*Bridging the gap between patients and doctors.*

---

## 🛑 The Problem

- **Inefficient Booking**: Traditional methods like phone calls are slow and prone to errors.
- **Lack of Transparency**: Patients struggle to find specialists and view real-time availability.
- **High No-Show Rates**: Doctors lose valuable time due to missed appointments.

---

## 💡 Our Solution: MediBook

A centralized, digital platform that provides:
- **Instant Booking**: Real-time slot availability and confirmation.
- **Role-based Dashboards**: Dedicated views for Patients, Doctors, and Admins.
- **Automated Reminders**: Email notifications to drastically reduce no-shows.

---

## ✨ Key Features

1. **Patient Portal**: Search doctors by specialty (Cardiology, Neurology, etc.) and book instantly.
2. **Doctor Dashboard**: View daily schedules and patient details at a glance.
3. **Admin Oversight**: Comprehensive view of all system appointments.
4. **Secure Authentication**: JWT-based, role-restricted access.

---

## 🛠️ Technology Stack

- **Frontend**: Next.js (App Router), React, Custom Minimalist CSS.
- **Backend**: Next.js Server Actions & API Routes.
- **Database**: PostgreSQL (Hosted on Neon).
- **ORM**: Prisma (Type-safe database interactions).
- **Email Service**: Nodemailer.

---

## 📊 Database Architecture

- **User**: Handles authentication and role (Patient/Doctor/Admin).
- **Doctor**: Stores specialty and experience.
- **AppointmentSlot**: Pre-generated 30-minute time blocks.
- **Appointment**: Links the Patient, Doctor, and Slot together.

---

## 🚀 Live Demo & Deployment

- The application is fully deployed on **Vercel**.
- The database is hosted on **Neon Serverless Postgres**.
- A clean, responsive *White & Blue* UI ensures accessibility on any device.

---

# Thank You!
### Questions?

*Designed & Developed by the MediBook Team.*
