# React Product App

A product management application built with React 19, featuring authentication, CRUD operations, and optimistic updates.

## Tech Stack

| Category        | Technology                          |
| --------------- | ----------------------------------- |
| Framework       | React 19                            |
| Language        | TypeScript 5.9                      |
| Build Tool      | Vite 7                              |
| Styling         | Tailwind CSS 4                      |
| State Management| Zustand 5                           |
| Routing         | React Router DOM 7                  |
| Linting         | ESLint 9 + typescript-eslint        |
| Auth Storage    | js-cookie                           |

## Project Architecture

```
src/
├── app/                  # App shell, providers, route definitions
│   ├── App.tsx           # Root component with auth hydration
│   ├── providers.tsx     # Context providers (BrowserRouter)
│   └── routes.tsx        # Route configuration
├── components/           # Reusable UI and feature components
│   ├── ui/               # Primitives (Button, Input, Textarea, Spinner)
│   ├── layouts/          # Page layouts (AppLayout, AuthLayout)
│   ├── header.tsx        # App header
│   ├── sidebar.tsx       # Navigation sidebar
│   ├── product-card.tsx  # Product display card
│   ├── product-form.tsx  # Create/edit product form
│   └── search-bar.tsx    # Product search input
├── hooks/                # Custom React hooks
│   ├── use-auth-guard.ts # Route protection hook
│   └── use-debounce.ts   # Debounced value hook
├── lib/                  # Utilities and services
│   ├── api.ts            # API client with token refresh & error handling
│   ├── cookies.ts        # Cookie-based token storage
│   ├── utils.ts          # General utilities (cn, tailwind-merge)
│   └── validators.ts     # Form validation helpers
├── pages/                # Route-level page components
│   ├── home.tsx          # Dashboard / home page
│   ├── login.tsx         # Login page
│   ├── product-list.tsx  # Product listing with search
│   ├── product-create.tsx# New product form
│   ├── product-edit.tsx  # Edit product form
│   └── product-detail.tsx# Single product view
├── stores/               # Zustand state stores
│   ├── auth-store.ts     # Authentication state & actions
│   └── product-store.ts  # Product CRUD state & actions
└── types/                # TypeScript type definitions
    └── index.ts          # Shared interfaces and types
```

## Key Design Decisions

### State Management (Zustand)

Stores are structured with separated **state interfaces** and **action interfaces** for clarity. Complex async logic is extracted into standalone helper functions to reduce cognitive complexity:

- **`withLoading`** - Wraps async actions with loading/error state management
- **`withOptimistic`** - Wraps actions that use optimistic updates with automatic rollback on failure
- **`getErrorMessage`** - Centralized error extraction

This pattern keeps each store action as a simple, flat function with zero branching logic.

### API Layer

The API client (`src/lib/api.ts`) features:

- Generic `request<T>()` function for type-safe API calls
- Automatic **401 retry** with token refresh (single concurrent refresh via promise deduplication)
- Session expiry callback for store-level logout
- Custom `ApiError` and `AuthError` classes

### Authentication

- JWT tokens stored in cookies via `js-cookie`
- Auth state hydrated on app startup from stored tokens
- Route protection via `useAuthGuard` hook
- Dual layout system: `AuthLayout` (public) and `AppLayout` (protected)

### Routing

| Route               | Page            | Layout    |
| -------------------- | --------------- | --------- |
| `/login`            | Login           | Auth      |
| `/`                 | Home            | App       |
| `/products`         | Product List    | App       |
| `/products/new`     | Create Product  | App       |
| `/products/:id`     | Product Detail  | App       |
| `/products/:id/edit`| Edit Product    | App       |

## Complexity Report

Cognitive complexity has been minimized through refactoring:

| Store              | Before | After | Technique                        |
| ------------------ | ------ | ----- | -------------------------------- |
| `product-store.ts` | 32     | 0     | Extracted `withLoading`, `withOptimistic`, `getErrorMessage` helpers |
| `auth-store.ts`    | --     | 0     | Extracted `loginAction`, `hydrateAction`, `clearAndReset` helpers    |

All store actions are flat with no inline `try/catch` or conditional error handling.

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm

### Installation

```bash
pnpm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_URL=https://dummyjson.com
```

### Development

```bash
pnpm run dev
```

### Build

```bash
pnpm run build
```

### Lint

```bash
pnpm run lint
```
