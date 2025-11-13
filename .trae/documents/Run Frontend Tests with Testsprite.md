## Project Overview
- Stack: React 18 + Vite 6 + TypeScript, TailwindCSS, Zustand, React Router
- Entry and routing: `src/App.tsx` controls routes and auth redirects (d:\Youtube Project\Testsprite\TODO APP\src\App.tsx:86-125)
- State: `src/stores/appStore.ts` with persisted Zustand store, simulated auth/user/tasks (d:\Youtube Project\Testsprite\TODO APP\src\stores\appStore.ts:104-132)
- Auth UI: `src/pages/Login.tsx` and `src/pages/Signup.tsx` with zod/react-hook-form validation (d:\Youtube Project\Testsprite\TODO APP\src\pages\Login.tsx:16-24)
- Dev server: Vite default port `5173` (no custom port in `vite.config.ts`)

## Test Goals
- Validate full frontend flows end-to-end with Testsprite
- Cover auth redirects, form validation, dashboard task management, theme toggling, notifications, onboarding, and drag-and-drop ordering

## Key Scenarios
- Home redirect behavior: unauthenticated → `Home`, authenticated → `Dashboard` (d:\Youtube Project\Testsprite\TODO APP\src\App.tsx:88-95)
- Login: field validation, successful login via `login(email)` and redirect to `/dashboard` (d:\Youtube Project\Testsprite\TODO APP\src\pages\Login.tsx:42-54)
- Signup: similar to login with name+email, sets `isAuthenticated` (d:\Youtube Project\Testsprite\TODO APP\src\stores\appStore.ts:137-161)
- Dashboard: add/update/delete tasks, subtasks, filters, sort, category management (d:\Youtube Project\Testsprite\TODO APP\src\stores\appStore.ts:181-353, 355-447)
- Theme: dark/light toggle persists and updates DOM class (d:\Youtube Project\Testsprite\TODO APP\src\App.tsx:25-31; d:\Youtube Project\Testsprite\TODO APP\src\stores\appStore.ts:449-470)
- Notifications: `addNotification` renders Toaster and auto-removal (d:\Youtube Project\Testsprite\TODO APP\src\stores\appStore.ts:482-501)
- Onboarding: activation, completion, persistence (d:\Youtube Project\Testsprite\TODO APP\src\stores\appStore.ts:519-552)

## Execution Plan
1. Bootstrap Testsprite
   - localPort: `5173`, pathname: `""`, type: `frontend`, projectPath: `d:\Youtube Project\Testsprite\TODO APP`, testScope: `codebase`
2. Generate Frontend Test Plan
   - Include login/signup flows (`needLogin: true`)
   - Auto-detect routes/components/selectors from the codebase
3. Execute Generated Tests
   - Run all scenarios; collect pass/fail logs and artifacts
   - Produce a concise markdown report summarizing results
4. Share Results & Preview
   - Provide the test report
   - Confirm live preview link if the dev server is running
5. Iterate as needed
   - Expand coverage for drag-and-drop ordering, filters/sorts, and persistence edge cases

## Notes for Test Authoring
- Auth is simulated; only `email` is required for `login`, `name+email` for `signup` (no real password check)
- Forms use `id="email"`, `id="password"` with validation messages; selectors are stable for tests (d:\Youtube Project\Testsprite\TODO APP\src\pages\Login.tsx:103-114, 149-159)
- Zustand store is persisted (partialize theme/onboarding); verify state survives reload (d:\Youtube Project\Testsprite\TODO APP\src\stores\appStore.ts:624-629)

Please confirm and I will execute the steps to run the full frontend Testsprite suite.