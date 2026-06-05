# Từ Vựng — Vocabulary Learning App

## 1. Concept & Vision

A warm, focused vocabulary learning companion that feels like a beautifully designed study notebook — not a sterile flashcard app. Vietnamese students can import their word lists, practice with intelligent quizzes that check spelling, and track progress over time. The app lives locally, stores data in a JSON file, and has zero cloud dependencies.

## 2. Design Language

### Aesthetic Direction
"Mekong Study Desk" — warm cream paper tones, terracotta and indigo accents, generous whitespace, ink-like typography. Feels like a premium Vietnamese stationery brand. Dark mode flips to deep navy with warm amber highlights.

### Color Palette
```
--bg:           #FAFAF7   (warm cream)
--surface:      #FFFFFF
--surface-2:    #F3F0E8   (light tan)
--primary:      #2C3E8C   (indigo)
--primary-light:#4A62C4
--accent:       #D4622A   (terracotta)
--accent-2:     #E8A020   (warm amber)
--success:      #27AE60
--error:        #E74C3C
--text:         #1A1A2E
--text-muted:   #6B7280
--border:       #E5E1D8

Dark mode:
--bg:           #0F1923
--surface:      #1A2535
--surface-2:    #243447
--primary:      #5B7FD4
--accent:       #E8834A
--text:         #E8E6DF
--text-muted:   #8B95A8
--border:       #2E3D52
```

### Typography
- Headings: **Nunito** (700, 800) — rounded, friendly
- Body: **Inter** (400, 500, 600)
- Mono/code: **JetBrains Mono** — for typed answers
- Import Google Fonts via `next/font/google`

### Spatial System
- Base unit: 4px
- Component padding: 16px / 24px / 32px
- Card radius: 16px
- Button radius: 10px
- Max content width: 800px centered

### Motion Philosophy
- Entrance: fade + slide-up (opacity 0→1, translateY 12px→0, 300ms ease-out)
- Correct answer: scale pulse (1→1.05→1, 200ms) + green glow
- Wrong answer: horizontal shake (translateX -4px→4px, 3 cycles, 300ms) + red glow
- Card hover: shadow lift + subtle scale (1→1.01)
- Page transitions: fade (200ms)

### Visual Assets
- Icons: **Lucide React** — consistent 20px stroke width
- Decorative: subtle dot-grid background pattern on main page
- Progress bar: rounded, gradient fill

---

## 3. Layout & Structure

### Navigation
- Top nav bar: logo ("Từ Vựng"), nav links, dark mode toggle
- Three main pages via client-side routing:

### Pages

#### 1. `/` — Dashboard / Home
- Hero card: total words count, words learned today, streak
- Quick-start quiz button
- Recent activity list (last 5 practiced words)
- Empty state if no words yet → CTA to import

#### 2. `/import` — Import Vocabulary
- Drag-and-drop zone for JSON/CSV files
- Manual entry form (word, meaning, example sentence, phonetic)
- Preview table of imported words before saving
- Validation feedback (duplicate detection, missing fields)
- Success/error toast notifications

#### 3. `/practice` — Practice Quiz
- Settings: number of questions (5/10/20/all), mode (meaning↔word)
- One question card at a time with progress indicator
- Input field for answer with real-time validation
- Reveal: shows meaning, correct/incorrect, example sentence
- Score summary at end with breakdown

#### 4. `/words` — Word List
- Searchable, sortable table of all words
- Inline edit and delete
- Add new word from this page too
- Export to JSON/CSV

### Responsive
- Mobile: stacked layout, full-width cards, hamburger nav
- Tablet: 2-column grid for word cards
- Desktop: centered max-width container

---

## 4. Features & Interactions

### Import Flow
1. User drags file OR clicks to select (JSON array or CSV)
2. File is parsed client-side, preview shown in table
3. User reviews, optionally removes individual bad rows
4. Submit → POST `/api/words` → deduplicated merge with existing DB
5. Toast: "Imported N words successfully" or "X duplicates skipped"

### Practice Quiz Flow
1. User selects settings → GET `/api/words/random?n=N`
2. Each question:
   - Show meaning (or word if reverse mode)
   - User types answer in input
   - Press Enter or click "Check"
   - Correct → green highlight + "✓ Correct!" + show word + example
   - Wrong → shake + "✗ Wrong" + show correct answer + meaning + example
   - Next button advances to next question
3. Final screen: X/N correct, percentage, list of mistakes for review
4. Mistake review: click to see full word card

### Word Management
- Add: POST `/api/words` — fields: word, meaning, example, phonetic, tags
- Edit: PUT `/api/words/:id` — inline editing on word list
- Delete: DELETE `/api/words/:id` — with confirmation
- Search: client-side filter on `/words` page
- Export: GET `/api/words` returns full list as JSON

### Error States
- Empty import file → "File is empty or invalid format"
- Duplicate word on import → "Word 'X' already exists, skipped"
- No words for practice → redirect to import page with message
- Network error → retry button + error toast

---

## 5. Component Inventory

### `<NavBar />`
- Logo left, nav links center, dark toggle right
- Active link: underline accent color
- Mobile: collapses to hamburger menu
- States: default, mobile-open

### `<WordCard />`
- Surface background, 16px radius, shadow-sm
- Word (large, primary color), phonetic (muted), meaning, example (italic)
- Hover: shadow-md lift
- Actions: edit icon, delete icon (appear on hover on desktop)

### `<QuizCard />`
- Centered, max-width 600px
- Large question text
- Input with focus ring in primary color
- States: idle, loading, correct (green border + glow), wrong (red border + shake), revealed

### `<ImportDropzone />`
- Dashed border (primary), bg surface-2
- Drag active: border solid, bg primary/10
- States: idle, drag-over, parsing, error

### `<Toast />`
- Bottom-right, stacked
- Types: success (green), error (red), info (primary)
- Auto-dismiss 3s, manual close X
- Entrance: slide-in from right

### `<ProgressBar />`
- Rounded pill, gradient primary→accent
- Animated fill on update

### `<ScoreSummary />`
- Large percentage number (animated counter)
- Circular progress ring
- Word-by-word result list

### `<EmptyState />`
- Illustrated (simple SVG), heading, description, CTA button

---

## 6. Technical Approach

### Framework & Stack
- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS** for styling
- **lowdb** for JSON file database
- **Lucide React** for icons
- **Papa Parse** for CSV parsing
- **Framer Motion** for animations

### Data Model

```typescript
interface Word {
  id: string;          // uuid v4
  word: string;        // the vocabulary word
  meaning: string;     // Vietnamese meaning
  phonetic?: string;   // IPA or pronunciation hint
  example?: string;    // example sentence
  tags?: string[];     // category tags
  createdAt: number;   // unix timestamp
  lastPracticed?: number;
  correctCount: number;
  wrongCount: number;
}
```

### API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/words` | List all words, optional `?search=` filter |
| POST | `/api/words` | Create word(s), handles single or array |
| PUT | `/api/words/[id]` | Update a word |
| DELETE | `/api/words/[id]` | Delete a word |
| GET | `/api/words/random` | Get N random words for quiz, `?n=10` |

### JSON DB
- File: `data/db.json`
- Structure: `{ "words": [...] }`
- lowdb with JSONFile adapter, no TypeScript issues (use `any`)

### File Structure
```
tuvung/
├── app/
│   ├── layout.tsx
│   ├── page.tsx           (dashboard)
│   ├── import/page.tsx
│   ├── practice/page.tsx
│   ├── words/page.tsx
│   └── api/words/
│       ├── route.ts
│       ├── [id]/route.ts
│       └── random/route.ts
├── components/
│   ├── NavBar.tsx
│   ├── WordCard.tsx
│   ├── QuizCard.tsx
│   ├── ImportDropzone.tsx
│   ├── Toast.tsx
│   ├── ProgressBar.tsx
│   ├── ScoreSummary.tsx
│   └── EmptyState.tsx
├── lib/
│   └── db.ts
├── data/
│   └── db.json
├── tailwind.config.ts
└── package.json
```
