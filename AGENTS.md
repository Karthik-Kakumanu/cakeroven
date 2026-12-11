# Cake Roven engineering rules

## Performance is a release requirement

- Keep internal navigation framework-native and non-blocking. Do not add full browser reloads unless a route requires them.
- Do not delay navigation with exit animations, timers, blocking API calls, or client-only initialization.
- Keep above-the-fold content lightweight. Lazy-load below-the-fold galleries, videos, modals, and noncritical integrations.
- Use `next/image` with explicit dimensions, accurate `sizes`, and `priority` only for visible LCP candidates.
- Videos must use posters, `preload="none"` or `metadata` when appropriate, `playsInline`, and pause when offscreen.
- Cancel stale fetches and clean up timers, observers, listeners, and media resources.
- Preserve business rules, pricing, checkout, delivery validation, and authentication behavior while optimizing.
- Never import heavy animation runtimes (`framer-motion`) or full multi-hundred-item JSON catalogs into global shell components (`Navbar`, `Footer`, `DemoRuntime`) or homepage SSR roots when lightweight CSS transitions or sliced server subsets suffice.
- Memoize catalog transforms (`useMenuCatalog`), use fine-grained scalar Zustand selectors in persistent navigation chrome, and cancel in-flight fetches (`AbortController`) on unmount.
- Run `npm run lint`, `npm run build`, `npm run test:e2e`, and `npm run test:perf:budget` for relevant changes.
- Do not claim a performance improvement without a measured before/after result.

## Mobile-first responsive standards (permanent protection)

- Design and test mobile-first across `320px`, `360px`, `390px`, `430px`, `768px`, `1024px`, `1440px`, and `1920px+` viewports without horizontal overflow (`scrollWidth <= innerWidth`).
- Never block initial render or hide the primary hero/CTA behind fullscreen curtains, splash overlays, or `opacity: 0` scroll traps.
- All `<input>`, `<select>`, and `<textarea>` elements must render at `>= 16px` (`text-base sm:text-sm`) on viewports under `768px` to prevent automatic viewport zoom on mobile Safari.
- Primary interactive controls and form buttons must use comfortable touch targets (`>= 44px` via `min-h-11` / `h-11` where practical) and account for `env(safe-area-inset-bottom)` near fixed bottom elements.
- Breakpoints: align top desktop nav at `lg` (`1024px+`) in `Navbar.tsx` and keep `MobileBottomNav.tsx` visible below `xl` (`1280px`) with matching bottom clearance in `Footer.tsx` and `layout.tsx`.
- Keep images proportional via explicit aspect ratios, `sizes` on every `<Image fill />`, and intentional `object-cover` vs `object-contain` framing (`object-contain` for isolated product/category cutouts, `object-cover` for lifestyle photography).
- Run `tests/e2e/responsive-audit.spec.ts` whenever changing shared layouts, navigation, forms, or landing sections.

See `PERFORMANCE.md` for current measurements, budgets, and test commands.
