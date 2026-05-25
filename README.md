# Habbit

Minimalistic habit tracker with a GitHub-style contribution graph, cyber-dark UI, and a pixel-art progression tree.

## Features

- Create, edit, and delete habits with category and accent color
- Daily habit check-ins with animated feedback
- 52-week contribution grid inspired by GitHub activity heatmaps
- Pixel-art cyber tree that evolves based on today's completion rate
- Streak tracking with LocalStorage persistence
- Fully responsive React + Vite + Tailwind CSS interface

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Lucide React
- LocalStorage for persistence

## Getting Started

### Install dependencies

```bash
npm install
```

### Start the dev server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## Project Structure

```text
src/
  components/   reusable UI blocks
  hooks/        state and persistence logic
  types/        shared TypeScript models
  utils/        date and streak helpers
```

## Deployment

This repository is configured for automatic deployment to GitHub Pages through GitHub Actions.

After pushing to `main`, the app will be published at:

`https://winaxl.github.io/habbit-site/`
