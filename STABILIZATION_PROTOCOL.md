# Next.js Dev Runtime Stabilization Protocol

This checklist serves as the permanent developer safeguard against corrupted dev runtimes, stale HMR connections, and `ChunkLoadError`.

## The Problem
When running `next dev` over long periods with extensive architectural rewrites (like deleting/renaming components), Next.js retains stale references in `.next` and the browser retains stale chunks in its local cache. This leads to:
- `ChunkLoadError: Loading chunk _app-pages-browser... failed`
- Hydration mismatches
- Infinite recompilation loops

## The Stabilization Workflow

Whenever `ChunkLoadError` or bizarre caching behavior is encountered, developers **MUST** execute the following strict reset protocol.

### 1. Hard Kill Node Runtimes
Do NOT trust `Ctrl+C` to gracefully kill the HMR server.
```cmd
taskkill /F /IM node.exe
```

### 2. Destroy Caches
Delete the compiler caches to force a cold boot.
```cmd
rd /s /q .next
rd /s /q node_modules\.cache
```

### 3. Clear Browser Cache
The browser caches Next.js Webpack/Turbopack references intensely. 
You must do one of the following:
- Open Chrome DevTools (F12) -> Application -> Storage -> **Clear Site Data**
- Use an Incognito Window
- Disable cache in the Network tab

### 4. Validate Build Integrity
Never assume the dev server handles broken types gracefully.
```cmd
npx tsc --noEmit
npm run lint
npm run build
```

### 5. Start a Single Clean Runtime
Ensure no other ports are silently hijacked (e.g. starting on `3001` because `3000` is stuck).
```cmd
npm run dev
```

If issues persist beyond this protocol, the error is an actual code-level bug, NOT a runtime corruption.
