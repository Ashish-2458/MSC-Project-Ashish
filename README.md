# Simulation Copilot — Research Hub & Prototype

## Structure
- `frontend/`: Next.js (App Router + TypeScript + Tailwind CSS) project hub & UI
  - `src/app/api/chat/route.ts`: Server-side Gemini proxy (reads `GEMINI_API_KEY` from `frontend/.env.local`)
  - `src/components/`: Modular sections migrated from the original HTML/JS prototype
  - `content/docs/`: Reserved for future Markdown/MDX documentation & literature notes
  - `content/journal/`: Reserved for future Markdown/MDX research journal entries
- `backend/`: Python FastAPI starter reserved for the Live Copilot engine (RAG, validation, Assumption Ledger, LAMMPS/COMSOL tool calling)
- `legacy/`: Backup of original `index.html`, `demo.js`, `chatbot.js`, and note images
- `my project.pdf`: Original research project specification

## Run Frontend
```bash
cd frontend
npm run dev
```
Then open http://localhost:3000.
