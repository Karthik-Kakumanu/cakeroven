# Cake Roven development lifecycle

The project keeps development and production artifacts separate to prevent stale Next.js manifests from requesting missing CSS or JavaScript chunks.

```powershell
npm.cmd run doctor
npm.cmd run dev       # uses .next-dev
npm.cmd run build     # uses .next-prod, protected by a build lock
npm.cmd run start     # serves .next-prod
npm.cmd run verify    # checks generated CSS/JS resources from the running server
npm.cmd run test:e2e
```

The lifecycle scripts do not delete `.next` directories or source data. If a build lock remains after a force-terminated build, verify no build process is active before removing only `.cakeroven-build.lock`.

Use `VERIFY_URL=http://127.0.0.1:3000 npm.cmd run verify` to validate another running server. Do not run a production build into the directory used by an active dev server.
