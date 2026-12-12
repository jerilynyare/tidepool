# 🌊 tidepool.log

*A little corner of the internet for things I'm building, reading, listening to, and thinking about.*

**tidepool.log** is a personal digital journal and creative space where I document projects, hobbies, experiments, and everyday thoughts. It's designed as a quiet, ocean-inspired corner of the web — part personal blog, part scrapbook, and part developer portfolio.

## 📸 Preview

<p align="center">
  <img src="src/assets/home.png" alt="tidepool.log homepage" width="100%" />
</p>

<p align="center">
  <img src="src/assets/admin-dashboard.png" alt="tidepool.log admin dashboard" width="100%" />
</p>

## ✨ Features

- **Personal Feed** — Browse quick notes, long-form articles, projects, and personal updates.
- **Tile & List Views** — Switch between a visual grid preview and a compact list layout.
- **Sorting** — Organize entries by newest, oldest, or title.
- **Post Reading Modal** — Open entries without leaving the homepage.
- **Music Widget** — Share what's currently playing with custom album artwork and audio playback.
- **Reading Widget** — Display the book you're currently reading, including reading progress and notes.
- **Admin Dashboard** — Manage posts and customize homepage widgets through a private admin area.
- **Image Uploads** — Upload post images, music artwork, and book covers.
- **Responsive Design** — Designed to work across desktop and mobile screens.

## 🛠️ Tech Stack

| Technology   | Purpose                                    |
| ------------ | ------------------------------------------ |
| React        | Frontend UI                                |
| Vite         | Development server and build tool          |
| Tailwind CSS | Styling                                    |
| Supabase     | Database, authentication, and file storage |
| React Router | Client-side routing                        |
| Lucide React | Icons                                      |

## 📁 Project Structure

```text
src/
├── components/
│   ├── feed/
│   ├── layout/
│   └── widgets/
├── features/
│   ├── posts/
│   │   ├── api/
│   │   └── hooks/
│   └── settings/
│       ├── api/
│       └── hooks/
├── lib/
├── pages/
└── App.jsx
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- A Supabase project

### Installation

Clone the repository:

```bash
git clone https://github.com/jerilynyare/tidepool.git
cd tidepool
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Replace the placeholder values with your Supabase project credentials.

### Run Locally

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

### Build for Production

```bash
npm run build
```

## 🔐 Admin Access

The project includes a private admin area for managing content and homepage widgets.

- `/admin/login` — Admin login
- `/admin` — Dashboard
- `/admin/posts` — Post management

Admin access is controlled through Supabase Authentication and database authorization policies.

## 🎨 Design Direction

The visual identity of tidepool.log takes inspiration from deep oceans, quiet nights, and digital scrapbooks.

- Dark ocean-inspired interface
- Deep navy and muted teal color palette
- Soft borders and subtle hover interactions
- Monospace typography for metadata
- Minimal, content-focused layouts

## 🌱 Project Status

Currently under development. New features, refinements, and little experiments will find their way into the tidepool over time.

---

*Made with curiosity, late-night ideas, and a little bit of seafoam. 🌙*
