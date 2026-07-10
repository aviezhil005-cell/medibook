# Project Report: MediBook
**A Comprehensive Healthcare Appointment Booking Platform**

## 1. Introduction
MediBook is a robust, full-stack web application designed to streamline the process of booking and managing doctor appointments. It bridges the gap between healthcare providers and patients by offering a seamless, intuitive, and modern interface. The platform supports multiple user roles, including Patients, Doctors, and Administrators, ensuring tailored experiences for each stakeholder.

## 2. Problem Statement
Traditional appointment booking methods (phone calls, walk-ins) are inefficient, prone to human error, and lack transparency. Patients struggle to find available slots for specific specialists, while doctors face challenges in managing their daily schedules and reducing no-shows.

## 3. Our Solution
MediBook provides a centralized digital solution where:
- **Patients** can browse doctors by specialty, view their experience, and book available time slots instantly.
- **Doctors** have access to a personalized dashboard to track their daily appointments, patient details, and upcoming schedules.
- **Administrators** can monitor all system activity and oversee all appointments across the platform.

## 4. Key Features Implemented
### 4.1. Secure Authentication & Authorization
- Implemented using a custom JWT (JSON Web Token) approach with HTTP-only cookies.
- Role-Based Access Control (RBAC) securely separates Patient, Doctor, and Admin views.

### 4.2. Appointment Management Engine
- **Slot Generation**: Automated database seeding to generate 14 days of realistic, non-overlapping 30-minute appointment slots for doctors.
- **Booking Flow**: A friction-free interface where patients select a date, view available slots, and confirm their booking instantly.

### 4.3. Automated Email Reminders
- Integrated `Nodemailer` with a secure cron-job endpoint (`/api/cron/reminders`).
- Automatically scans the database for appointments happening in the next 24 hours and sends personalized email reminders to patients.

### 4.4. Modern UI/UX
- A clean, minimalist "White and Blue" theme ensuring maximum readability and a professional healthcare aesthetic.
- Fully responsive design optimized for both desktop and mobile devices.

## 5. Technology Stack
- **Frontend**: Next.js 16 (App Router), React 19, Custom CSS Design System.
- **Backend**: Next.js Server Actions & API Routes (Node.js environment).
- **Database**: PostgreSQL hosted on Neon Serverless platform.
- **ORM**: Prisma v6 for type-safe database querying and schema migrations.
- **Security**: `bcryptjs` for password hashing, `jose` for Edge-compatible JWT signing.

## 6. Database Architecture
The Prisma schema consists of three primary entities:
1. **User**: Stores authentication credentials, roles, and basic profile information.
2. **Doctor**: Linked to a User, contains specialty, experience, and acts as the parent for available slots.
3. **AppointmentSlot**: Represents a 30-minute block of time.
4. **Appointment**: The relational link between a Patient (User), a Doctor, and an AppointmentSlot.

## 7. Conclusion & Future Scope
MediBook successfully demonstrates a highly scalable architecture for healthcare scheduling. The Next.js App Router and Prisma combination provided excellent developer velocity and type safety. 
**Future enhancements could include:**
- Real-time chat between doctors and patients.
- Payment gateway integration for consultation fees.
- Video consultation support via WebRTC.

---
*Report generated automatically for the MediBook Development Team.*
