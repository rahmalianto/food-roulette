# 🛠️ Food Roulette — Implementation Plan

> **Referensi:** [PRD.md](./PRD.md)
> **Tanggal:** 11 Maret 2026
> **Status:** Ready for Development

---

## Why Phases?

Building everything at once leads to bugs, bloated PRs, and an app you can't demo until the end. Instead, we split the work into **3 phases**, each producing a **working, deployable app**:

| Phase       | Deliverable                        | Why This Order                                        |
| ----------- | ---------------------------------- | ----------------------------------------------------- |
| **Phase 1** | 🎰 Working roulette with seed data | Core value — you can immediately use it to pick lunch |
| **Phase 2** | 📋 Full CRUD for restaurants       | Extend value — anyone can add/remove restaurants      |
| **Phase 3** | ✨ Filters, polish & deploy        | Refine — smarter spins, better UX, go live on Netlify |

Each phase ends with a **usable app**. Phase 1 alone already solves the "where to eat" problem.

---

## Project Structure (Final State)

```
food-roulette/
├── index.html              # Single HTML entry point (SPA shell)
├── css/
│   └── style.css           # All styles — design tokens, layouts, components, animations
├── js/
│   ├── app.js              # App init, router, view switching
│   ├── store.js            # Data layer — localStorage read/write, seed logic
│   ├── roulette.js         # Roulette view — spin logic, animation, result card
│   └── manage.js           # Manage view — list, add/edit form, delete, search
├── resto.json              # Seed data (12 restaurants)
├── PRD.md
├── IMPLEMENTATION_PLAN.md  # This file
└── readme.md
```

> **Rationale for splitting JS:**
> A single `app.js` works for Phase 1, but gets messy once CRUD is added. We split early to keep each file focused (~100–200 lines each) and avoid a 500+ line monolith.

---

## Shared Conventions

Before diving into phases, these conventions apply throughout:

### Data Shape

```js
// Each restaurant object
{
  id: "a1b2c3",          // 6-char random hex string (generated on add)
  name: "Bakmi GM",
  location: "Mall Kelapa Gading 3, Lantai 3",
  cuisine: "Chinese-Indonesian",
  tags: ["bakmi", "fried wonton", "fried rice", "chinese", "casual dining"],
  ratings: {}             // Phase 3: { "Adi": 4, "Budi": 5 } — empty by default
}
```

| Key                | Value                                 | Description                                |
| ------------------ | ------------------------------------- | ------------------------------------------ |
| `fr_restaurants`   | JSON array of restaurant objects      | The restaurant list (includes ratings obj) |
| `fr_seeded`        | `"true"`                              | Flag: has seed data been loaded?           |
| `fr_spin_history`  | JSON array of { id, name, timestamp } | Phase 3 only                               |
| `fr_theme`         | `"dark"` or `"light"`                 | Phase 3 only                               |
| `fr_weighted_mode` | `"true"` or `"false"`                 | Phase 3: weighted random toggle state      |
| `fr_rater_name`    | `string`                              | Phase 3: current user's name for rating    |

### ID Generation

```js
const generateId = () => Math.random().toString(16).slice(2, 8);
```

---

## ═══════════════════════════════════════════════════════

## 📌 PHASE 1 — Core Roulette (Spin & Result)

## ═══════════════════════════════════════════════════════

> **Goal:** A fully working roulette that picks a random restaurant. Usable from day one.
> **Files touched:** `index.html`, `css/style.css`, `js/app.js`, `js/store.js`, `js/roulette.js`

---

### Step 1.1 — Project Scaffolding

**Create the file structure and HTML shell.**

`index.html`:

- HTML5 boilerplate with meta viewport, charset, title
- Link to Google Fonts (Inter or Outfit)
- Link to `css/style.css`
- Semantic structure:
  ```
  <header>   → Navbar with app title + nav links (Roulette | Manage)
  <main>     → View container (dynamically swapped content)
  <footer>   → Minimal footer
  ```
- `<script type="module">` imports for `js/app.js`
- Both views (`#roulette-view`, `#manage-view`) exist in HTML, toggled via CSS `display: none/block`

**Why inline views instead of JS-rendered?**
Simpler for a static site — no template engine needed. The views are hidden/shown via a lightweight router.

---

### Step 1.2 — Design System (CSS)

**Create `css/style.css` with a premium, vibrant design.**

1. **CSS Custom Properties (Design Tokens)**

   ```
   --color-bg:          deep dark background (e.g., #0a0a1a)
   --color-surface:     card/surface color (e.g., #12122a)
   --color-primary:     vibrant accent (e.g., #ff6b35 warm orange)
   --color-secondary:   complementary accent (e.g., #7c5cfc purple)
   --color-text:        light text on dark bg
   --color-text-muted:  secondary text
   --color-success:     green for toasts
   --color-danger:      red for delete
   --radius-sm/md/lg:   border-radius scale
   --shadow-sm/md/lg:   box-shadow scale with colored glow
   --font-family:       'Inter', 'Outfit', sans-serif
   --transition:        0.2s ease
   ```

2. **Base Styles**
   - CSS reset (box-sizing, margin, padding)
   - Body: dark gradient background, font-family, antialiased text
   - Smooth scroll behavior

3. **Layout**
   - Header: sticky, glass-morphism (backdrop-filter blur + semi-transparent bg)
   - Main: centered max-width container with padding
   - Footer: minimal, muted text

4. **Component Styles** (define now, use across phases)
   - `.btn` → base button with hover scale + glow effect
   - `.btn-primary` → gradient background (primary to secondary)
   - `.btn-danger` → red variant
   - `.btn-ghost` → transparent with border
   - `.card` → rounded, subtle border, shadow, hover lift
   - `.tag-chip` → small rounded pill for tags
   - `.modal` → overlay + centered panel (for Phase 2)
   - `.toast` → fixed bottom-right notification (for Phase 2)
   - `.view` → display toggling class

5. **Animations**
   - `@keyframes spin-cycle` → rapid vertical scroll of restaurant names
   - `@keyframes result-reveal` → scale + fade in for result card
   - `@keyframes pulse-glow` → pulsing glow on the spin button
   - `@keyframes float` → subtle floating for idle state

---

### Step 1.3 — Data Layer (`js/store.js`)

**Handle all data operations: seed, read, write.**

| Function                           | Signature                                    | Description                                                                                                                         |
| ---------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `initStore()`                      | `async () → void`                            | Check if `fr_seeded` exists. If not, fetch `resto.json`, add `id` to each entry, save to `fr_restaurants`, set `fr_seeded = "true"` |
| `getRestaurants()`                 | `() → Restaurant[]`                          | Read and parse `fr_restaurants` from localStorage                                                                                   |
| `saveRestaurants(list)`            | `(Restaurant[]) → void`                      | Stringify and save to `fr_restaurants`                                                                                              |
| `addRestaurant(data)`              | `(Partial<Restaurant>) → Restaurant`         | Generate ID, push to list, save, return new entry                                                                                   |
| `updateRestaurant(id, data)`       | `(string, Partial<Restaurant>) → Restaurant` | Find by ID, merge data, save, return updated                                                                                        |
| `deleteRestaurant(id)`             | `(string) → void`                            | Filter out by ID, save                                                                                                              |
| `getRandomRestaurant(excludeIds?)` | `(string[]?) → Restaurant`                   | Pick random from list (optionally excluding IDs)                                                                                    |

> `addRestaurant`, `updateRestaurant`, `deleteRestaurant` are defined now but only **used** in Phase 2.

---

### Step 1.4 — App Initialization & Router (`js/app.js`)

**Wire up the app: init store, setup navigation, show default view.**

```
1. On DOMContentLoaded:
   a. Call initStore() to seed data if needed
   b. Setup nav click handlers for view switching
   c. Show roulette view by default

2. Router logic (simple):
   - Listen to clicks on [data-view] nav links
   - Hide all .view elements
   - Show the target view
   - Update active nav state (underline / highlight)
```

---

### Step 1.5 — Roulette View (`js/roulette.js`)

**The main attraction — spin button, animation, result card.**

#### UI Elements (in `index.html`, inside `#roulette-view`):

```
┌─────────────────────────────────────────┐
│                                         │
│        🍽️ "Where should we eat?"        │  ← Tagline heading
│                                         │
│    ┌─────────────────────────────┐      │
│    │                             │      │
│    │   [ Slot Machine Display ]  │      │  ← Shows cycling restaurant names
│    │                             │      │
│    └─────────────────────────────┘      │
│                                         │
│          [ 🎰 SPIN! Button ]            │  ← Big, glowing call-to-action
│                                         │
│    ┌─────────────────────────────┐      │
│    │   ✨ Result Card             │      │  ← Hidden initially
│    │   Restaurant Name            │      │
│    │   📍 Location                │      │
│    │   🍳 Cuisine                 │      │
│    │   🏷️ Tags as chips           │      │
│    │                              │      │
│    │   [ 🔄 Spin Again ]          │      │
│    └──────────────────────────────┘     │
│                                         │
└─────────────────────────────────────────┘
```

#### Spin Logic:

```
1. On "SPIN!" click:
   a. Disable button (prevent double-click)
   b. Get all restaurants from store
   c. Start slot-machine animation:
      - Rapidly cycle through restaurant names in the display area (every 80ms)
      - Gradually slow down over 2-3 seconds (increase interval)
      - Final name = the randomly selected restaurant
   d. When animation ends:
      - Reveal result card with scale/fade animation
      - Populate card with full restaurant details
      - Show "Spin Again" button
      - Re-enable spin button

2. On "Spin Again" click:
   - Hide result card
   - Trigger new spin
```

#### Animation Detail (Slot Machine):

```
Phases:
  - Fast (0–1s):     switch name every 80ms    → ~12 switches
  - Medium (1–2s):   switch name every 150ms   → ~7 switches
  - Slow (2–2.8s):   switch name every 300ms   → ~3 switches
  - Reveal (2.8–3s): land on final selection with a bounce effect

Total: ~22 name switches over ~3 seconds
```

---

### Step 1.6 — Test & Validate Phase 1

**Checklist before moving to Phase 2:**

- [ ] `index.html` loads without console errors
- [ ] First visit: data seeded from `resto.json` → verify in DevTools > Application > localStorage
- [ ] Subsequent visits: data loaded from localStorage (no re-fetch)
- [ ] Spin button triggers slot-machine animation (names cycling)
- [ ] Animation slows down and lands on a restaurant name
- [ ] Result card appears with correct name, location, cuisine, tags
- [ ] "Spin Again" works and picks a (potentially different) restaurant
- [ ] Navigation to "Manage" view works (shows empty placeholder for now)
- [ ] Mobile layout doesn't break (test at 375px width)
- [ ] Design looks polished: dark theme, glowing button, smooth animations

---

## ═══════════════════════════════════════════════════════

## 📌 PHASE 2 — Restaurant CRUD & Management

## ═══════════════════════════════════════════════════════

> **Goal:** Users can view, add, edit, and delete restaurants. Changes reflect in the roulette.
> **Files touched:** `js/manage.js`, `css/style.css` (additions), `index.html` (manage view markup)

---

### Step 2.1 — Restaurant List UI

**Build the manage view with a card grid of all restaurants.**

#### UI Layout (inside `#manage-view`):

```
┌──────────────────────────────────────────────────┐
│  📋 Your Restaurants              [ + Add New ]  │  ← Header + Add button
├──────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ Bakmi GM │  │ Putien   │  │ Kintan   │       │  ← Card grid
│  │ Chinese  │  │ Chinese  │  │ Jpn BBQ  │       │     (responsive:
│  │ 📍 MKG3  │  │ 📍 MKG3  │  │ 📍 MKG3  │       │      3 cols desktop,
│  │ [✏️][🗑️] │  │ [✏️][🗑️] │  │ [✏️][🗑️] │       │      2 cols tablet,
│  └──────────┘  └──────────┘  └──────────┘       │      1 col mobile)
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  ...      │  │  ...      │  │  ...      │    │
│  └──────────┘  └──────────┘  └──────────┘       │
│                                                  │
│  ── Empty State (if no restaurants) ──           │
│  "No restaurants yet! Add your first one."       │
│  [ + Add Restaurant ]                            │
└──────────────────────────────────────────────────┘
```

#### Implementation:

```
1. renderRestaurantList():
   a. Get all restaurants from store
   b. If empty → show empty state with CTA
   c. If not empty → generate card HTML for each:
      - Name (bold, large)
      - Cuisine type (colored subtitle)
      - Location (with 📍 icon)
      - Tags (as .tag-chip pills)
      - Action buttons: Edit (✏️) and Delete (🗑️)
   d. Insert into #restaurant-grid container
   e. Attach event listeners for edit/delete buttons
```

---

### Step 2.2 — Add/Edit Modal

**A shared modal form for both adding and editing restaurants.**

#### Modal Structure:

```
┌────────────────────────────────────────┐
│  ➕ Add Restaurant  /  ✏️ Edit Resto   │  ← Dynamic title
│────────────────────────────────────────│
│                                        │
│  Restaurant Name *                     │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Location *                            │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Cuisine *                             │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Tags                                  │
│  ┌──────────────────────────────────┐  │
│  │ [spicy ×] [seafood ×]  ▎type..  │  │  ← Tag chips with inline input
│  └──────────────────────────────────┘  │
│                                        │
│  ⚠️ Name is required                   │  ← Inline validation (hidden by default)
│                                        │
│        [ Cancel ]    [ 💾 Save ]       │
│────────────────────────────────────────│
│           (click overlay to close)     │
└────────────────────────────────────────┘
```

#### Implementation:

```
1. openModal(mode, restaurantId?):
   - mode = "add" or "edit"
   - If "edit": pre-fill form fields with existing data from store
   - If "add": clear all fields
   - Update modal title accordingly
   - Show modal with fade-in animation

2. closeModal():
   - Clear form, hide validation errors
   - Hide modal with fade-out animation

3. handleSave():
   a. Read form values
   b. Validate: name, location, cuisine must be non-empty
   c. If invalid → show inline errors, return
   d. If mode == "add":  call store.addRestaurant(data)
   e. If mode == "edit": call store.updateRestaurant(id, data)
   f. Close modal
   g. Re-render restaurant list
   h. Show success toast

4. Tag chips input:
   a. On comma or Enter → create new tag chip, clear input
   b. Clicking × on a chip removes it
   c. Tags stored as array in form state
```

---

### Step 2.3 — Delete Confirmation

```
1. On delete button click:
   - Show a confirmation modal/dialog:
     "Delete [Restaurant Name]? This cannot be undone."
     [ Cancel ]  [ 🗑️ Delete ]

2. On confirm:
   a. Call store.deleteRestaurant(id)
   b. Re-render restaurant list
   c. Show danger toast: "Restaurant deleted"
```

---

### Step 2.4 — Toast Notifications

**A reusable toast system for feedback.**

```
showToast(message, type = "success"):
  1. Create toast element with message + icon
     - type "success" → green with ✓
     - type "danger"  → red with ✗
     - type "info"    → blue with ℹ
  2. Append to toast container (fixed bottom-right)
  3. Animate in (slide up + fade in)
  4. Auto-dismiss after 3 seconds (fade out + remove from DOM)
```

---

### Step 2.5 — Test & Validate Phase 2

- [ ] Restaurant list shows all 12 seeded restaurants as cards
- [ ] "Add New" opens modal with empty form
- [ ] Adding a restaurant: appears in list and in localStorage
- [ ] Editing a restaurant: modal pre-fills, changes persist
- [ ] Deleting a restaurant: confirmation shown, removed after confirm
- [ ] Validation: submitting empty required fields shows error messages
- [ ] Tags: can add via comma/Enter, remove via × click
- [ ] Toast shows after each CRUD action
- [ ] Empty state shows when all restaurants deleted
- [ ] Newly added restaurants appear in roulette spins
- [ ] Modal closes on Cancel, overlay click, and Escape key
- [ ] Mobile: modal fills screen appropriately

---

## ═══════════════════════════════════════════════════════

## 📌 PHASE 3 — Filters, Rating, Polish & Deployment

## ═══════════════════════════════════════════════════════

> **Goal:** Smarter spins with filters, team ratings with weighted random, search in list, UX polish, deploy to Netlify.
> **Files touched:** All files (enhancements) + Netlify config

---

### Step 3.1 — Roulette Filters

**Add filter controls above the spin button.**

```
Filter UI:
┌─────────────────────────────────────┐
│  Filter before spinning:            │
│                                     │
│  Cuisine:  [ All Cuisines     ▼ ]   │  ← Dropdown, auto-populated from data
│  Tags:     [spicy] [seafood] [+]    │  ← Multi-select tag pills
│  Exclude:  [ 2 restaurants    ▼ ]   │  ← Dropdown/checklist of names to skip
│                                     │
│  Showing 8 of 12 restaurants        │  ← Active count feedback
└─────────────────────────────────────┘
```

#### Implementation:

```
1. On roulette view mount:
   a. Extract unique cuisines from data → populate dropdown
   b. Extract unique tags from data → render selectable pills
   c. Default: all selected (no filter)

2. getFilteredRestaurants():
   a. Start with all restaurants
   b. If cuisine filter != "All" → filter by cuisine
   c. If tags selected → filter to restaurants matching any selected tag
   d. If excludeIds → remove excluded restaurants
   e. Update count display ("Showing X of Y")
   f. Return filtered list

3. On Spin → use getFilteredRestaurants() instead of all restaurants
   - If filtered list is empty → show warning "No restaurants match your filters"
```

---

### Step 3.2 — Search in Restaurant List

**Add a live search bar to the manage view.**

```
1. Search input at the top of the list
2. On input → debounce 200ms → filter cards by:
   - Name (partial match, case-insensitive)
   - Cuisine (partial match)
   - Tags (any tag contains search term)
3. Show/hide cards based on match (CSS-based for smooth transitions)
4. Show "No results for 'xyz'" if nothing matches
```

---

### Step 3.3 — Spin History

```
1. After each spin result:
   a. Push { id, name, cuisine, timestamp } to fr_spin_history in localStorage
   b. Keep only last 10 entries (shift oldest if >10)

2. Display below roulette result:
   ┌──────────────────────────────┐
   │  📜 Recent Picks             │
   │  1. Bakmi GM — 5 min ago     │
   │  2. Putien — 1 hour ago      │
   │  3. Kintan — yesterday       │
   └──────────────────────────────┘

3. "Clear History" link to reset
```

---

### Step 3.4 — Team Rating System

**Allow teammates to rate each restaurant. Ratings power the weighted random mode.**

#### Rating UX:

```
On each restaurant card (manage view) + result card (roulette view):
┌──────────────────────────────────┐
│  Bakmi GM                        │
│  ⭐⭐⭐⭐☆  4.2 avg (3 ratings)   │  ← Average display
│                                  │
│  Your rating:                    │
│  [★][★][★][★][☆]  (click to rate) │  ← Interactive stars
└──────────────────────────────────┘
```

#### Implementation:

```
1. First-time setup:
   - On first interaction with rating, prompt: "What's your name?"
   - Save to fr_rater_name in localStorage
   - Subsequent visits: read name from localStorage

2. rateRestaurant(restaurantId, raterName, score):
   a. Get restaurant from store
   b. Set restaurant.ratings[raterName] = score  (1–5)
   c. Save to localStorage
   d. Re-render rating display

3. getAverageRating(restaurant):
   a. Get all values from restaurant.ratings object
   b. If no ratings → return null
   c. Return sum / count (rounded to 1 decimal)

4. Render stars:
   - 5 star elements, filled/empty based on score
   - Hover preview: highlight stars on mouseover
   - Click: commit the rating
   - Show "Your rating: X" and "Avg: X (N ratings)"
```

---

### Step 3.5 — Weighted Random Mode

**Optional toggle that biases the roulette toward higher-rated restaurants.**

#### Toggle UI (in roulette view):

```
┌───────────────────────────────────────┐
│  Spin Mode:                             │
│  [ ○ Uniform ]  [ ● ⚖️ Weighted ]       │  ← Toggle, default: Uniform
│                                         │
│  ⓘ Higher-rated restaurants are more   │  ← Tooltip / helper text
│    likely to be picked.                 │
└───────────────────────────────────────┘
```

#### Weighted Random Algorithm:

```
getWeightedRandomRestaurant(restaurants):
  1. For each restaurant, calculate weight:
     - If has ratings: weight = averageRating        (1.0 – 5.0)
     - If no ratings:  weight = 3.0                  (neutral default)

  2. Calculate total weight:
     totalWeight = sum of all weights

  3. Pick random:
     a. Generate random number r = Math.random() * totalWeight
     b. Iterate through restaurants, accumulating weights
     c. When accumulated weight >= r, return that restaurant

  Example with 3 restaurants:
    Bakmi GM:   avg 4.5 → weight 4.5  → probability ~45%
    Putien:     avg 3.0 → weight 3.0  → probability ~30%
    Kintan:     avg 2.5 → weight 2.5  → probability ~25%
                         total: 10.0

4. Toggle state saved to fr_weighted_mode in localStorage
   - Default: "false" (uniform random)
```

> **Key design decision:** Unrated restaurants get a neutral weight of 3.0 (middle of 1–5 scale)
> so they're neither penalized nor favored. This prevents new restaurants from being ignored.

### Step 3.6 — UX Polish

| Area              | Enhancement                                                              |
| ----------------- | ------------------------------------------------------------------------ |
| **Transitions**   | Smooth view transitions when switching Roulette ↔ Manage (fade/slide)    |
| **Hover effects** | All cards lift + shadow on hover; all buttons have scale micro-animation |
| **Loading**       | Skeleton shimmer while data initializes (brief, < 200ms)                 |
| **Spin button**   | Idle state: subtle pulse-glow animation to attract attention             |
| **Result card**   | Confetti or sparkle particles on reveal (CSS-only or lightweight)        |
| **Empty states**  | Illustrated/emoji empty states with helpful CTAs                         |
| **Keyboard**      | Escape closes modals; Enter submits forms; Space triggers spin           |
| **Accessibility** | ARIA labels on buttons, focus management for modals, sr-only text        |

---

### Step 3.7 — Netlify Deployment

**Deploy as a static site on Netlify Free Tier.**

#### Steps:

```
1. Push all code to GitHub repo (github.com/rahmalianto/food-roulette)

2. Go to https://app.netlify.com:
   a. "Add new site" → "Import an existing project"
   b. Connect GitHub → select food-roulette repo
   c. Configure:
      - Branch to deploy: main
      - Build command: (leave empty — no build step)
      - Publish directory: /  (root, since index.html is at root)
   d. Click "Deploy site"

3. Netlify will assign a URL like: https://food-roulette-xxxxx.netlify.app

4. (Optional) Set custom subdomain:
   - Site settings → Domain management → Edit site name
   - e.g., https://food-roulette.netlify.app (if available)

5. (Optional) Add _redirects file for SPA routing:
   Create `_redirects` in project root:
   /*    /index.html   200
```

#### Netlify Free Tier Limits (for reference):

| Resource          | Limit           | Impact                             |
| ----------------- | --------------- | ---------------------------------- |
| Bandwidth         | 100 GB/month    | More than enough for internal tool |
| Build minutes     | 300/month       | Minimal — auto-deploys on push     |
| Concurrent builds | 1               | Fine for solo project              |
| Sites             | Unlimited       | No issue                           |
| HTTPS             | Included (auto) | Free SSL                           |

---

### Step 3.8 — Update `readme.md`

```markdown
Include:

- Project title + description + screenshot/GIF
- Live demo link (Netlify URL)
- Features list
- Tech stack
- How to run locally (just open index.html or use Live Server)
- How to add restaurants
- Credits
```

---

### Step 3.9 — Test & Validate Phase 3

- [ ] Cuisine filter limits roulette pool correctly
- [ ] Tag filter limits roulette pool correctly
- [ ] Exclude filter removes specific restaurants from spin
- [ ] "No restaurants match" warning when filters too restrictive
- [ ] Search in manage view filters cards in real-time
- [ ] Spin history shows last 10 picks with timestamps
- [ ] Teammate can set their name and rate restaurants 1–5 stars
- [ ] Average rating displayed on cards and result card
- [ ] Unrated restaurants show "No ratings yet"
- [ ] Weighted mode toggle defaults to OFF (uniform random)
- [ ] Weighted mode ON: higher-rated restaurants picked more frequently
- [ ] Weighted mode OFF: spin is uniform random as before
- [ ] Unrated restaurants receive neutral weight (3.0) in weighted mode
- [ ] View transitions are smooth (no flicker/jump)
- [ ] Hover effects work on all interactive elements
- [ ] Keyboard navigation works (Escape, Enter, Space)
- [ ] App is live on Netlify and loads correctly
- [ ] Auto-deploy triggers on git push to main
- [ ] README has live demo link and screenshots
- [ ] Mobile experience is polished (tested on 375px, 768px, 1024px)

---

## Summary — Phase Dependency & Value Flow

```
 PHASE 1                  PHASE 2                  PHASE 3
 ─────────────────        ─────────────────        ─────────────────
 ┌───────────────┐        ┌───────────────┐        ┌───────────────┐
 │ 🎰 Roulette   │───────▶│ 📋 CRUD       │───────▶│ ✨ Filters    │
 │    Spin       │        │    Add/Edit   │        │    Search     │
 │    Result     │        │    Delete     │        │    Rating ⭐   │
 │    Re-spin    │        │    Validate   │        │    Weighted   │
 │               │        │    Toast      │        │    Deploy     │
 └───────────────┘        └───────────────┘        └───────────────┘
       │                        │                        │
       ▼                        ▼                        ▼
  "Pick lunch now"      "Customize the list"   "Smart & rated picks + live"

  Value: ██████░░░░       Value: ████████░░        Value: ██████████
  Usable: ✅              Usable: ✅               Usable: ✅
```

> Each phase delivers a **shippable, usable product.** You can stop after any phase and still have a working app.
