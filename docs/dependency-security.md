# Dependency security

## 2026-09-20 frontend review

The Angular 19 dependency tree reported 31 advisories, including seven production advisories and one critical development-tooling advisory. Angular 19 had no patched release for the runtime findings, so the application was migrated through each supported major version to Angular 22 using the official Angular CLI migrations.

After the migration:

- `npm audit --omit=dev` reports zero vulnerabilities.
- `npm audit` reports zero vulnerabilities across the complete dependency tree.
- The production build completes successfully.
- The application uses Angular's current esbuild/Vite build package instead of the deprecated webpack compatibility package.

No dependency-security exception is currently required. Continue to avoid exposing the local development server to untrusted networks.

## 2026-10-05 router security update

The production audit failed on `@angular/router` 22.1.7 for [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3). Pin the Angular framework packages, service worker, and compiler CLI together at 22.2.1 to include the fix and satisfy their exact peer dependencies. The existing build tools and unrelated locked packages remain unchanged.

Validation with CI's Node.js 22.22.3: clean `npm ci`, all nine model/PWA tests, production build, and `npm audit --omit=dev --audit-level=high` pass. The production audit reports zero vulnerabilities. The existing audit gate remains enabled; no advisory suppression was added.

The full development dependency audit currently reports eight findings (six high and two critical, including propagated findings) involving `braces`/Karma, `piscina`, and `source-map-js`. These are outside the production dependency audit and need a separate development-tooling update; the September full-audit result above is historical, not a current clean bill of health.

## 2026-12-07 zod security update

The production audit failed on `zod` 4.4.3 for [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) (high: memory exhaustion while validating oversized constrained collections). `@angular/forms` accepts `zod ^4.0.10`, but `@angular/cli` 22.1.8 pins exactly `zod@4.4.3`, so npm resolved one shared vulnerable copy. Moving `@angular/cli` and `@angular/build` to `~22.2.8` keeps the build tools on the framework's 22.2 line and resolves `zod@4.6.6`. `npm audit fix` was not used because it moved the build tools to 22.3, ahead of the framework.

Validation: clean `npm ci`, model/PWA tests, Chrome component tests, production build, and `npm audit --omit=dev --audit-level=high` pass; the production audit reports zero vulnerabilities. No advisory suppression was added.

The full development dependency audit now reports twelve findings (five high, seven moderate) involving the Karma test-server stack (`body-parser`, `engine.io`, `ws`, `qs`, `follow-redirects`) and `glob`. These remain outside the production gate and still need a separate development-tooling update.

## Controls

- Node.js is pinned through `.nvmrc` and `package.json` engine metadata.
- CI installs dependencies with `npm ci`.
- Regenerate `package-lock.json` with the npm that ships with the pinned Node.js (CI: Node 22.22.3 / npm 10.9.8), for example `npx npm@10.9.8 install`. Newer npm releases can drop optional platform packages (such as `@emnapi/*`) from the lockfile, which makes CI's `npm ci` refuse it as out of sync.
- CI fails on high or critical production dependency advisories.
- Major framework upgrades must use Angular's migration tooling and pass the production build.

Run the audits locally from `apps/web`:

```bash
npm audit --omit=dev
npm audit
```
