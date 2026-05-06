# SGP College Placement Management Portal

A professional full-stack placement portal for **Sanjay Gandhi Polytechnic**, built with React, Spring Boot, and MySQL.

## Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, Axios, Lucide React, React Router DOM
- **Backend**: Spring Boot 3.2.2, Spring Data JPA, Spring Security (JWT)
- **Database**: MySQL 8.x
- **PDF Generation**: iText 7

## Features

- **Role-Based Access Control**: Student, HOD, TPO, and Principal roles.
- **Authentication**: Secure JWT-based login and registration.
- **Student Module**: Profile management, skill tracking, and project portfolios.
- **Resume Generation**: Auto-generates a professional single-page resume PDF.
- **Admin/Staff Dashboard**: View all students, search/filter by branch or name, and download resumes.
- **Modern UI**: Responsive design with hover animations and professional aesthetics.

## Setup Instructions

### 1. Database Setup
- Open your MySQL terminal or GUI (e.g., MySQL Workbench).
- Run the script located in `sql/schema.sql`.
- Default credentials in `application.properties`:
  - **URL**: `jdbc:mysql://localhost:3300/placement_portal`
  - **Username**: `root`
  - **Password**: `root`

### 2. Backend Setup
- Navigate to the `backend` folder.
- Ensure you have **Java 17** and **Maven** installed.
- Run the application:
  ```bash
  mvn spring-boot:run
  ```
- The API will be available at `http://localhost:8080`.

### 3. Frontend Setup
- Navigate to the `frontend` folder.
- Install dependencies:
  ```bash
  npm install
  ```
- Run the development server:
  ```bash
  npm run dev
  ```
- Access the portal at `http://localhost:5173`.

## Roles & Permissions
- **Student**: Update profile, build resume, download resume.
- **HOD/TPO/Principal**: View all students, search, filter by branch, download any student's resume.

---
Developed for SANJAY GANDHI POLYTECHNIC.
