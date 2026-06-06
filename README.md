# HoLink Fullstack Developer Assignment - Frontend

## Overview

### Project Summary
This is the frontend single-page application (SPA) for **HoLink**, a creator link-in-bio platform. It is built as a highly responsive, modern, dark glassmorphic web application. It handles account registration, secure login, profile information settings, drag-and-drop link listing/reordering, public visitor landing pages, and interactive creator analytics.

### Objectives
- Build a premium, dark glassmorphic user interface.
- Provide a smooth, flicker-free drag-and-drop link reordering system.
- Secure frontend routes using metadata-based navigation guards.
- Implement client-side input validations mirroring backend constraints.
- Build responsive, mobile-first pages for visitor viewing.

### Tech Stack

#### Frontend
- Vue 3 (Composition API using `<script setup>` syntax)
- Pinia (State Management Store)
- Vue Router 4 (Dynamic routing with navigation guards)
- Axios (HTTP Client with Bearer token request/response interceptors)
- Tailwind CSS 4 (Styling system)

#### Backend (Detailed in Backend Docs)
- Laravel 13 Framework (REST API)
- Laravel Sanctum
- MySQL 8.4

---

# Features

## Authentication

### Implemented Features
- **Login View**: Form with input fields, client validation, and backend error handlers.
- **Register View**: Accounts registration with matching password controls.
- **Auto-Auth Restore**: Restores authenticated token and user profile details from `localStorage` on page load.
- **Log Out**: Instantly clears memory state and logs out secure user sessions.

### Authorization Rules
- The `/login` and `/register` views are restricted to guests.
- The `/dashboard` views are guarded; unauthenticated requests are automatically redirected to `/login`.
- Public landing pages (`/u/:username`) are open to anyone.

### Authentication Flow
```
[User Form] -> Pinia Auth Store (login action) -> Axios API client -> Laravel Sanctum API
[Response Token] -> Stored in LocalStorage -> Axios Interceptor auto-appends Bearer Token
```

---

## Profile Management

### Implemented Features
- **Settings Form**: Edit display name, bio, and avatar image URLs.
- **Validation Feedbacks**: Displays real-time hints and backend validation alerts.
- **Visual Previews**: Renders the avatar image dynamically in the form to test links.

### Validation Rules
- `username`: Required, regex `/^[a-z0-9_-]+$/` (no uppercase, spaces, or special characters), 3-30 characters.
- `display_name`: Required, max 100 characters.
- `bio`: Max 500 characters.
- `avatar_url`: Nullable, must match HTTP/HTTPS protocol scheme.

---

## Link Management

### Implemented Features
- **Swap-on-Drop Reordering**: Safe, native HTML5 drag-and-drop sorting with visual highlight cues and smooth `<TransitionGroup>` layouts.
- **Active/Inactive Toggle**: Instantly activate or mute links from the public page.
- **Inline Editing**: Double-click or click edit icon to modify title and destination URL.
- **Confirm Deletion**: Direct confirmation modals to prevent accidental deletions.

### Link Ordering Strategy
- Dynamic local array synchronization: Reorders elements locally on drop and assigns new position coordinates in 10-increment multipliers (e.g. 10, 20, 30).
- Triggers background API patches to persist coordinates cleanly.

### URL Validation Strategy
- Custom helper validation `isValidUrl()` checks if the string starts with `http://` or `https://` before sending to the backend.

---

## Public Profile Page

### Implemented Features
- **Mobile-first landing page**: Optimized single-column layout centered for mobile devices.
- **Analytics tracker click-through**: On link click, makes an out-of-band POST request to log analytics and redirects immediately to target URL.

### Public Route Structure
- `/u/:username` matches any creator profile name.

### Responsive Design Considerations
- Built with Tailwind flexbox layouts that scale down gracefully to mobile viewports (< 640px) while maintaining dark glassmorphic panels on desktop viewports.

### Empty State Handling
- Renders default fallbacks if bio is missing or profile picture is not provided, and shows a custom empty state message if no active links exist.

---

## Click Tracking

### Tracking Flow
1. User clicks a link card on a public page.
2. JavaScript triggers `axios.post('/links/{id}/click')` asynchronously.
3. The browser redirects the window location (`window.open` or `window.location.href`) immediately.

### Data Captured
- Click UTM data is passed in request payload if UTM query parameters exist in the visitor's address bar.

### Failure Handling Strategy
- Catch block fallback: If the tracking API call times out or fails (e.g. network hiccup), the frontend redirects the user using the target URL cached in memory, guaranteeing the visitor always reaches their target site.

---

## Analytics

### Implemented Metrics
- **Total Clicks Summary**: Aggregated count cards.
- **Performance Table**: Table displaying titles, destinations, active status, and total clicks.

---

# Frontend Architecture

## Folder Structure
```
link-bio-frontend/
├── src/
│   ├── api/
│   │   ├── client.js          # Axios configuration with interceptors
│   │   ├── authApi.js         # Auth endpoints API calls
│   │   ├── profileApi.js      # Profile API calls
│   │   ├── linkApi.js         # Links API calls
│   │   └── analyticsApi.js    # Analytics API calls
│   ├── components/
│   │   ├── dashboard/         # ProfileForm, LinkList, LinkEditor, AnalyticsSummary
│   │   ├── public/            # PublicLinkCard
│   │   └── shared/            # BaseButton, BaseInput, ConfirmDialog, LoadingSpinner
│   ├── composables/           # useNotification, useValidation
│   ├── router/
│   │   └── index.js           # Route registries & navigation guards
│   ├── stores/
│   │   ├── auth.js            # User state & authentication
│   │   ├── profile.js         # Profile state
│   │   ├── links.js           # Link state & reorder actions
│   │   └── analytics.js       # Metrics state
│   ├── App.vue                # Main application frame
│   ├── main.css               # CSS & Tailwind configuration
│   └── main.js                # App initializer
```

## State Management
We use **Pinia** to manage local state:
- `authStore`: Manages Bearer tokens, active user model, and loading states.
- `profileStore`: Manages creator profile settings.
- `linksStore`: Handles link lists, position sorting, updates, and optimistic reorders.
- `analyticsStore`: Retains click summaries.

## Routing Strategy
**Vue Router 4** is configured with meta-based guards:
- `/dashboard` requires `auth: true`.
- `/login` / `/register` require `guest: true`.
- `/u/:username` serves public profiles.

---

# Security Considerations

## Input Validation
- Frontend performs client-side parameter checks before firing HTTP requests to minimize server load.

## XSS Prevention
- All user text is rendered using Vue's standard template interpolation (`{{ }}`), which automatically escapes HTML output to prevent reflected XSS.

## Dangerous URL Prevention
- Rejects any URL that does not start with `http://` or `https://` during form validation.

---

# Seeder Data
- The application automatically loads mock profiles (like username `kevin`) if the database has been seeded.

---

# Testing Notes

## Manual Testing
1. **Auth**: Sign up new account, logout, log in again, close browser tab, reopen and verify session is restored.
2. **Profile**: Update display name, check preview avatar changes, input spaces in username and verify regex rejection.
3. **Links**: Add links, toggle active, drag cards to reorder, click edit to rename.
4. **Public Page**: Go to visitor portal, verify only active links are visible, click link and check click counts update on the dashboard.

---

# Assumptions
- Users access the page on browsers supporting modern CSS custom properties and native HTML5 Drag and Drop events.

---

# Known Limitations
- Native HTML5 Drag and Drop does not support mobile touch reordering out-of-the-box (would require touch events mapping or a library like `sortablejs` in future versions).

---

# Future Improvements
- Implement touch-event listeners to enable drag-and-drop on mobile.
- Add profile custom theme selections.
- Build chart visualizations for clicks history over time.

---

# Setup Instructions

You can run the frontend development server either using Docker (zero-dependency) or manually on your host machine.

## Prerequisites
- **Docker Setup**: Docker Desktop installed and running, and the Backend API running on `localhost:8000`.
- **Manual Setup**: Node.js 20+ and NPM installed.

---

## Method 1: Using Docker (Recommended)

1. **Navigate to the frontend directory**:
   ```bash
   cd link-bio-frontend
   ```
2. **Build and start the container**:
   ```bash
   docker compose up --build
   ```
   This will build the Node container and serve the Vite development server on port `5173`.

Access the application at **`http://localhost:5173`**.

---

## Method 2: Manual Setup (Host Machine)

1. **Install NPM dependencies**:
   ```bash
   npm install
   ```
2. **Start the local development server**:
   ```bash
   npm run dev
   ```

Access the application at **`http://localhost:5173`**.

---

## Demo Credentials
Authenticate with the default seeded account to test the dashboard:
- **Email**: `test@example.com`
- **Password**: `password`
