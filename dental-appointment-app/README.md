# Apex Dental Care — Modern Web Reservation System & Admin Portal

A full-featured, modern, and interactive Dental Appointment Reservation Web Application built with clean HTML5, CSS3, JavaScript (ES6+), and LocalStorage API persistence.

---

## 🌟 Key Features

### 🩺 Patient Portal
1. **Hero & Quick Info**: Modern glassmorphism hero banner with clinic contact bar, working hours, and emergency hotline.
2. **Interactive Treatment Showcase**: Display of services (Cleaning, Whitening, Invisalign, Veneers, Emergency, Implants) with duration, price ranges, and direct booking triggers.
3. **Doctor / Specialist Profiles**: Highlight board-certified dentists with credentials and star ratings.
4. **4-Step Booking Wizard**:
   - **Step 1**: Service & Specialist selection.
   - **Step 2**: Dynamic Date Picker & Time Slot selector (prevents double-booking).
   - **Step 3**: Patient contact information and medical notes form.
   - **Step 4**: Booking summary screen with unique Reference Code (e.g. `DEN-2026-9812`), downloadable `.ics` calendar invitation file, and one-click Google Calendar integration.
5. **Interactive FAQs & Testimonials**: Accordion for quick answers and patient review cards.

### 🔐 Admin Portal & Dashboard (`/admin` view)
1. **Secure Admin Authentication**: Login modal requiring admin credentials (default demo: `admin` / `dental123`).
2. **KPI Analytics Cards**: Total Bookings Today, Pending Requests, Confirmed Visits, and Estimated Revenue.
3. **Interactive Reservations Table**:
   - Filter by status (`Pending`, `Confirmed`, `Completed`, `Cancelled`).
   - Live Search by Patient Name, Phone, or Reference Code.
   - One-click Status Update controls (Confirm, Complete, Cancel).
4. **Schedule & Blocked Dates Manager**: Ability for Admin to block out specific dates for holidays or staff training.
5. **Data Export**: Export the full reservation database to a `.csv` spreadsheet at any time.

---

## 📁 File Architecture

```
dental-appointment-app/
├── index.html          # Main HTML structure (Patient Portal + Admin Dashboard + Modals)
├── css/
│   └── styles.css      # Design system, Glassmorphism, CSS grid, variables, responsive design
├── js/
│   ├── api.js          # Local data layer, mock API, seed appointments, LocalStorage sync
│   └── app.js          # Step wizard controller, Admin table, calendar generation, toast popups
└── README.md           # Documentation & Publishing Guide
```

---

## 🚀 How to Publish & Deploy This Site

You can publish this web application online **for free** in just a few minutes using any of the following platforms:

### Option A: Deploying on Vercel (Recommended)
1. Install Vercel CLI (or sign up at [Vercel.com](https://vercel.com)):
   ```bash
   npx vercel
   ```
2. Follow the prompt to select the `dental-appointment-app` directory and deploy.
3. Your site will be live instantly with an SSL HTTPS domain (e.g., `https://apex-dental-app.vercel.app`).

### Option B: Deploying on Netlify
1. Create a free account at [Netlify.com](https://www.netlify.com).
2. Go to **Sites** -> **Add new site** -> **Deploy manually**.
3. Drag & drop the `dental-appointment-app` folder directly into the Netlify upload box.
4. Your site will be live instantly!

### Option C: Hosting on GitHub Pages
1. Push this folder to a GitHub repository.
2. Navigate to **Settings** -> **Pages** in your repository.
3. Under **Branch**, select `main` (or `master`) and root `/`, then click **Save**.
4. GitHub Pages will build your site at `https://yourusername.github.io/dental-appointment-app`.

---

## 🔒 Upgrading to a Production Backend (Optional)

Currently, the app uses an asynchronous LocalStorage API wrapper (`js/api.js`). To plug in a live cloud database (e.g. Supabase, Firebase, or PostgreSQL):

1. **Supabase Setup**:
   - Create a free project at [Supabase.com](https://supabase.com).
   - Create an `appointments` table with columns: `id`, `booking_ref`, `patient_name`, `patient_email`, `patient_phone`, `service_id`, `date`, `time_slot`, `status`.
2. **API Connection**:
   - Replace the `localStorage` getters/setters in `js/api.js` with `fetch('https://your-supabase-url.supabase.co/rest/v1/appointments', { headers })`.

---

## 🔑 Default Admin Demo Credentials
- **Username**: `admin`
- **Password**: `dental123`
