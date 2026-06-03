# Ragify Frontend

Premium AI-powered PDF chatbot built with React, Vite, Tailwind CSS, and Framer Motion.

## Tech Stack

- React 18 + TypeScript + Vite
- Tailwind CSS + shadcn/ui patterns
- Framer Motion animations
- Zustand state management
- Axios API client
- React Markdown

## Getting Started

```bash
cd Frontend
npm install
npm run dev
```

Open http://localhost:5173

## Environment

Copy `.env.example` to `.env`:

```
VITE_API_BASE_URL=http://localhost:8080/api
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /upload | Upload PDF document |
| POST | /chat | Send chat message |
| GET | /documents | List documents |
| GET | /history | Chat history |

## Project Structure

```
src/
├── animations/     # Framer Motion variants
├── api/            # Axios client & endpoints
├── branding/       # Ragify logo system
├── chat/           # Chat UI components
├── components/     # Shared UI components
├── hooks/          # Custom React hooks
├── layouts/        # Page layouts
├── motion/         # Motion graphics (particles, cursor)
├── pages/          # Route pages
├── sidebar/        # Document sidebar
├── store/          # Zustand store
├── theme/          # Global styles
├── types/          # TypeScript types
├── upload/         # Upload components
└── lib/            # Utilities
```

## Features

- Animated AI landing page with neural network background
- PDF drag-and-drop upload with progress
- Multi-document support & document history
- ChatGPT-style streaming chat interface
- Voice-to-text (Web Speech API)
- Source citations & token usage display
- Dark/light mode
- Persistent local chat history
- Document preview panel
- Responsive mobile design

## Build

```bash
npm run build
npm run preview
```
# ragify-frontend
