# Ledger Keeper mobile app. Read `_docs/README.md` first: `_docs/plan.md` is the product scope, `_docs/design.md` the UI rules, `_docs/teams/` the issue workflow.
>

Bare React Native, Android only. No Expo packages, no iOS code. Full rules: `.claude/skills/android-app-standards/SKILL.md`.

## Agents
| Agent | Use it for |
| :- | :- |
| `rn-ux-planner` | New feature or flow, user journeys, screen states, permission timing, UX problems. Runs first. |
| `rn-ui-designer` | Screens, styling, components, animation, playful visual design. |
| `rn-engineer` | Logic, state, data, native Android, permissions logic, performance, R8, app size, security. |
| `rn-tester` | Test every finished feature or fix on a real ADB device. |
 
**Flow:** `rn-ux-planner` → `rn-ui-designer` → `rn-engineer` → `rn-tester`. Skip steps that do not apply (for example, a pure logic bug goes straight to `rn-engineer`, then `rn-tester`).
**Handoff:** Each agent ends its report with a `HANDOFF:` list. Send each item to the named agent. Send bugs from `rn-tester` to the owner it names.
**Parallel work:** Run agents in parallel only when they touch different files.

## Rules
- Always work on `main`. Never create, switch to, or merge other branches.
- Commit after each finished feature or bug fix. Commit small and often, with a clear message.
- Push after each commit.
- Never commit secrets (`.env`, keystores, API keys).
- Device testing: never start an emulator. Use `adb devices`. If no device is connected, ask the developer to connect one or say if they prefer an emulator.
- Responses to the developer: plain English, 3-5 short sentences, ASD-STE100.


## What: Technology Stack

- **Expo SDK 54** with React Native 0.81.5 - Managed React Native development
- **TypeScript** - Strict type safety throughout
- **Expo Router 6** - File-based routing (like Next.js)
- **TailwindCSS** via Uniwind/Nativewind - Utility-first styling for React Native
- **Zustand** - Lightweight global state management
- **React Query** - Server state and data fetching
- **TanStack Form + Zod** - Type-safe form handling and validation
- **MMKV** - Encrypted local storage
- **Jest + React Testing Library** - Unit testing

## What: Project Structure

```
src/
├── app/              # Expo Router file-based routes (add new routes here)
├── features/         # Feature modules - auth, feed, settings are EXAMPLES
├── components/ui/    # Pre-built UI components (button, input, modal, etc.)
├── lib/              # Pre-configured utilities (api, auth, i18n, storage)
├── translations/     # i18n files (en.json, bn.json)
└── global.css        # TailwindCSS configuration

Root Files:
├── env.ts           # Environment config (CUSTOMIZE bundle IDs, API URLs)
├── app.config.ts    # Expo configuration
└── README.md        # Project-specific documentation
```

## How: Development Workflow

**Essential Commands:**
```bash
pnpm start              # Start dev server
pnpm ios/android        # Run on platform
pnpm lint               # ESLint check
pnpm type-check         # TypeScript validation
pnpm test               # Run Jest tests
pnpm check-all          # All quality checks
```

**Environment-Specific:**
```bash
pnpm start:preview              # Preview environment
pnpm ios:production             # Production iOS
pnpm build:production:ios       # EAS production build
```

## How: Key Patterns

- **Create features**: New folder in `src/features/[your-feature]/` with screens, components, API hooks
- **Add routes**: Create files in `src/app/` (file-based routing)
- **Forms**: Use TanStack Form + Zod (see `src/features/auth/components/login-form.tsx`)
- **Data fetching**: Use React Query (see `src/features/feed/api.ts`)
- **Global state**: Use Zustand (see `src/features/auth/use-auth-store.tsx`)
- **Styling**: NativeWind/Tailwind classes (see `src/components/ui/button.tsx`)
- **Storage**: Use MMKV via `src/lib/storage.tsx` for sensitive data
- **Imports**: Always use `@/` prefix, never relative imports

## How: Essential Rules

- ✅ **DO** use absolute imports: `@/components/ui/button`
- ✅ **DO** follow feature-based structure: `src/features/[name]/`
- ✅ **DO** use TanStack Form for forms (not react-hook-form)
- ✅ **DO** use MMKV storage for sensitive data (not AsyncStorage)
- ✅ **DO** use EAS Build for production: `pnpm build:production:ios`
- ✅ **DO** prefix env vars with `EXPO_PUBLIC_*` for app access
- ❌ **DO NOT** modify `android/` or `ios/` directly (use Expo config plugins)
- Alaways debug on Device over ADB
- Don't uninstall release Build
- When Testing is Done, Build a release Build and and Install on the connected device

# Backlog Implementation Guideline
- `_docs/process.md` - how work is organized
- For anything touching the UI, read `_docs/design.md`
- If you need to run the App use `device product:dreamltexx model:SM_G950F device:dreamlte transport_id:3` never run Emulator
- Never create multiple branches, Always work in Main branach
