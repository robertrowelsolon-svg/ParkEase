# ParkEase – Parking Reservation System

A React + Vite parking reservation website built for the DCIT 26 Final Laboratory. It follows the submitted flowchart: customer/admin role selection, customer registration/login, slot availability checking, slot reservation, simulated payment, confirmation/notification, arrival/exit, cancellation/release, and administrator slot/reservation/report management.

## Features

### Customer
- Register and sign in with Supabase Auth.
- View parking slot availability, zones, and hourly rates.
- Choose a date and time range and reserve a slot.
- Slot reservation is checked in a PostgreSQL function with a row lock and overlapping-time check to reduce double booking.
- Simulated checkout (no real payment gateway or real money).
- View reservations, cancel eligible bookings, mark arrival, and mark exit.

### Administrator
- Separate admin role and protected admin pages.
- Dashboard overview of slots and reservations.
- Change parking slot status: available, occupied, or maintenance.
- View reservations and update reservation status.
- Reservation summary and CSV export.

### Required course technologies
- React Hooks: component state, forms, effects, and data loading.
- React Router DOM: separate pages and role-protected routes.
- Zustand: shared authentication/profile state.
- Axios: Supabase REST API request for parking-slot retrieval (with auth token interceptor).
- Tailwind CSS: responsive layout and styling.
- Supabase: authentication, PostgreSQL database, row-level security, and transaction-safe RPC functions.

## 1. Requirements

Install Node.js LTS (includes npm), VS Code, and create a Supabase account/project.

## 2. Set up Supabase

1. Create a project at https://supabase.com.
2. Open **SQL Editor → New query** in your Supabase dashboard.
3. Open `supabase/schema.sql` from this project, copy all its contents, paste into the SQL Editor, and click **Run**.
4. Open **Project Settings → API**. Copy the Project URL and the `anon` / publishable public key. Do not use or expose the `service_role` key in this frontend project.
5. In the project root, copy `.env.example` to a new file named `.env`.
6. Fill in the values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

7. In Supabase **Authentication → URL Configuration**, set your local Site URL to `http://localhost:5173`. Add your deployed Vercel URL to the Redirect URLs after deployment.
8. If you want email confirmation disabled during classroom testing, open **Authentication → Providers → Email** and turn off email confirmation. Otherwise, users must confirm their email before signing in.

## 3. Create the first admin

1. Run the website and register a normal account using the Register page.
2. In Supabase, open **Table Editor → profiles**.
3. Find your account and change its `role` value from `customer` to `admin`.
4. Sign out and sign in again. You should be redirected to the Admin Dashboard.

Never allow public registration to choose the admin role. The database trigger intentionally creates every new account as `customer`.

## 4. Run in VS Code

Open the `parkease` folder in VS Code. Open Terminal → New Terminal and run:

```bash
npm install
npm run dev
```

Open the local URL shown by Vite, usually `http://localhost:5173`.

For a production build:

```bash
npm run build
npm run preview
```

## 5. Deploy to Vercel

1. Push the complete project folder to a GitHub repository.
2. Sign in to https://vercel.com and choose **Add New → Project**.
3. Import the GitHub repository.
4. Vercel should detect Vite. Build command: `npm run build`; output directory: `dist`.
5. In Vercel **Settings → Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with the same values used locally.
6. Deploy, then add the Vercel domain to Supabase **Authentication → URL Configuration → Redirect URLs**.
7. Test the deployed website, not only the local version.

## 6. Suggested demonstration/test plan

1. Register a customer account and sign in.
2. Open Reserve a Slot. Choose an available slot, future date, start time, and end time.
3. Continue to checkout and click **Simulate successful payment**. Confirm that the reservation appears as confirmed.
4. Try reserving the same slot for an overlapping time using another customer account; the database should reject the duplicate.
5. In My Reservations, test arrival, exit, and cancellation on appropriate bookings.
6. Sign in as admin. Change a slot to maintenance and confirm it is unavailable to customers.
7. Review reservations, update a reservation status, and export the report CSV.
8. Test mobile and desktop layouts and all navigation links.

## Notes / scope

- The payment flow is deliberately simulated. It does not collect card details, connect to a payment provider, or charge money.
- Reservation pricing is calculated using the slot hourly rate and rounded up to at least one hour.
- The database RPC checks overlapping time ranges for a slot. A reservation in `pending_payment` or `confirmed` blocks an overlapping booking; cancelled/completed bookings do not.
- Notifications are saved in the database. This version does not send SMS/email or implement browser push notifications.
- Admin accounts must be promoted manually by the project owner in Supabase.
- The included UI is a complete starter implementation for the supplied flowchart. Review the workflow with your instructor/group and test it with your own Supabase project before final submission.
