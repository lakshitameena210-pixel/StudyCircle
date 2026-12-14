# StudyCircle — Collaborative Learning Platform

StudyCircle is a modern, responsive collaborative learning web application built for college students to connect with peers preparing for similar subjects, courses, and semester examinations.

## Key Features

- **Landing Page & Navigation**: Overview of the platform, how it works, key capabilities, live study group previews, and student testimonials.
- **Authentication & Onboarding**: Sign Up (with college, course, and semester), Login, Forgot Password, form validation, and one-click Demo Student sign-in (`aarav.mehta@campus.edu` / `password123`).
- **Student Dashboard**: Personalized overview showing joined study groups, upcoming study sessions with RSVP controls, recent group activity, recently shared resources, weekly progress summary, and semester-matched group recommendations.
- **Explore Study Groups**: Searchable directory with filters for subject, semester, degree course, and privacy (`Public` / `Private`), plus `Most Popular` and `Recently Created` sorting.
- **Create Study Group**: Dedicated validated form with custom rules, visibility settings, and maximum member limits. Automatically adds the creator as a member.
- **Group Collaboration Workspace**: Topic-tagged group discussions with upvotes, shared academic resources, study session scheduling & RSVPs, member list, rules, and join/leave controls.
- **Academic Resource Library**: Upload notes, PDFs, slides, and past papers via file input, preview documents inline, filter by subject/file type/favourites, and download files.
- **Study Progress Tracker**: Interactive weekly activity bar visualization, subject time distribution, session logger, learning goal milestones, and activity history.
- **Student Profile**: Edit academic profile details, upload or switch profile avatars, manage joined groups, and access uploaded/saved resources.
- **Client-Side Persistence**: All user accounts, joined groups, discussions, uploaded resources, study logs, and goals persist automatically in `localStorage`.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Routing**: React Router DOM v7
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React

## Project Structure

```text
src/
├── assets/images/        # Generated editorial & portrait assets
├── components/           # Reusable UI components (Avatar, BrandMark, EmptyState, modals, toasts)
├── context/              # StudyCircleContext state & localStorage persistence
├── data/                 # Structured sample academic groups, discussions, resources & sessions
├── hooks/                # Custom React hooks (useDocumentTitle)
├── layouts/              # MarketingLayout & AppLayout (responsive sidebar + top bar)
├── pages/                # All 10 application pages
├── types/                # TypeScript domain interfaces (ready for Express/MongoDB API integration)
├── App.tsx               # Route configuration and auth guard
├── index.css             # Tailwind CSS v4 & typography tokens
└── main.tsx              # Application entry point
```

## Local Setup & Installation

### Prerequisites

- **Node.js** v18 or higher (v20+ recommended)
- **npm** v9 or higher

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`.

### 3. Type-Check & Lint

```bash
npm run lint
```

### 4. Build for Production

```bash
npm run build
```

Production assets are output to `dist/`. You can preview the production build locally with:

```bash
npm run preview
```

## Backend Integration Notes

All domain types (`src/types/studyCircle.ts`) and state operations (`src/context/StudyCircleContext.tsx`) are cleanly isolated so `localStorage` calls can be swapped with REST endpoints (e.g., Node.js + Express.js + MongoDB) without rewriting UI components.
