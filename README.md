# Bechedaw.com — Client (Frontend)

Frontend web application for **Bechedaw.com**, a role-based buy-and-sell marketplace built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, featuring a soft cream UI (`#FAF6F0` / `#FFFDF9`), role-based dashboards, ImgBB image uploads, Stripe checkout integration, and admin moderation with `localStorage` fallback support.

## Key Features

- **Authentication & Role Redirects:** Email/password login via `authClient` with automatic routing to `/dashboard/admin`, `/dashboard/seller`, or `/dashboard/user`, plus a local fallback for admin testing and redirect query (`?redirect=`) support.
- **Browse & Filtering:** Search listings, filter by condition and category (supporting ID, slug, and name matching), and merge locally created listings (`bechedaw_my_listings`) with API results.
- **Buyer Flow:** Inspect product details, handle purchase redirect guards back to the listing, and track orders.
- **Seller Dashboard:** Create and delete listings, validate categories, preview images uploaded through ImgBB, and track pending/approved/rejected statuses.
- **Admin Dashboard (`/dashboard/admin`):** Review and approve/reject seller applications and moderate pending listings, with persisted local decisions so rejected/approved rows stay removed across reloads and a reset option for re-testing.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons & Notifications:** Lucide React, React Hot Toast
- **Auth & API:** Better Auth client (`authClient`), custom `apiFetch` helper with Bearer token and error handling
- **Media & Payments:** ImgBB (client-side upload), Stripe

## Admin Credentials (Submission / Testing)

- **Email:** `admin@gmail.com`
- **Password:** `Admin@12345`
- **Dashboard Route:** `/dashboard/admin`

## Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api