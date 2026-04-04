# Yemen Store - يمن ستور

## Overview

Full-stack Arabic e-commerce web app — Yemen Store. Built with React + Vite (frontend), Express (backend), PostgreSQL + Drizzle ORM (database), and Clerk (Google OAuth authentication).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Clerk (Google sign-in only)
- **Frontend**: React + Vite (RTL Arabic, Cairo font)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- Full RTL Arabic layout with Cairo font
- Google sign-in only (via Clerk)
- Guest browsing (no login required)
- Admin dashboard (only for 1ismaai0lll@gmail.com)
- Product management (CRUD)
- Category management (CRUD)
- Order management with status tracking
- Shopping cart (localStorage persistence)
- WhatsApp contact button (+967 776 836 799)
- Contact info: 1ismaai0lll@gmail.com

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Structure

- `artifacts/yemen-store/` — React frontend (RTL Arabic)
- `artifacts/api-server/` — Express backend API
- `lib/db/` — Drizzle ORM schema (categories, products, orders)
- `lib/api-spec/openapi.yaml` — OpenAPI spec
- `lib/api-client-react/` — Generated React Query hooks

## Admin Access

Only `1ismaai0lll@gmail.com` has admin dashboard access at `/admin`.
