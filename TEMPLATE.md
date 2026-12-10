# Kooko React + Vite + Radix + Tailwind Template

This is the bundled starting project for Kooko web applications. It contains a React + TypeScript + Vite frontend, Radix Primitives, Tailwind CSS, and an optional Supabase client. The default page runs without Supabase configuration.

Execution requirements and modification permissions are defined in the Generate Web App skill's `SKILL.md`. This document only describes the template.

## Structure

| Location | Purpose |
| --- | --- |
| `src/App.tsx` | Application composition |
| `src/main.tsx` | React entry and initial loading-state dismissal |
| `src/pages`, `src/components`, `src/features` | Business pages, UI components, and feature code |
| `src/styles`, `src/assets` | Styles and bundled resources |
| `src/lib/supabase.ts` | Optional shared Supabase client, `runSupabaseOperation` request helper, and `mediaUrl` Storage rendering helper |
| `src/lib/cn.ts` | Helper for composing conditional Tailwind classes |
| `public` | Static files copied without hashing; created on demand when static assets are needed |
| `public/icons/favicon.ico` | Application-specific browser tab icon created during generation; create `public/icons/` first |
| `index.html` | HTML entry, page metadata, and initial Kooko loading overlay |
| `package.json`, `vite.config.ts`, `tsconfig*.json` | Dependencies, scripts, and build/type-checking configuration |

Directories that are not part of the shipped skeleton (for example `src/pages`, `src/features`, `src/assets`, `public`, `public/icons`) are created on demand; the table describes their purpose rather than guaranteeing that every directory is precreated. Create them with `mkdir -p` before inspecting or writing into them.

## Preconfigured behavior

The initial loading overlay follows the system light/dark preference and displays the Kooko icon with a shimmer. It fades out after React completes its initial render. The React entry also mounts a shared Sonner `Toaster` for operation failure messages.

During application generation, the Agent creates `public/icons/favicon.ico` from the application's branding or theme and declares it in `index.html` with `<link rel="icon" type="image/x-icon" href="%BASE_URL%icons/favicon.ico" />`. Vite copies the icon to `dist/icons/favicon.ico` without hashing. This nested path is separate from root `/favicon.ico`, which the platform gateway handles specially. Existing applications keep their icon artwork when migrating the file and HTML reference to the new path.

The default application does not import the Supabase client. The SDK and client file remain preinstalled so data features can be added without replacing the template. When both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are nonempty after trimming, importing the module initializes the shared client. If either is missing or blank, the exported `supabase` value is `null`; importing it does not throw or initialize the SDK.

The same module exports `runSupabaseOperation(operation, failureMessage)`. It checks client availability before invoking `operation(client)`, so the callback receives a non-null shared client. Missing configuration, an error response, or a thrown exception produces a toast titled `failureMessage` and a `null` return value. The toast shows no raw error details; error responses and exceptions are logged to the console instead. Successful responses are returned unchanged, including `data` and other response fields. Importing the module alone does not display a toast.

For example, the following request returns either the original query response or `null`:

```ts
import { runSupabaseOperation } from './lib/supabase'

async function loadItems() {
  return runSupabaseOperation(
    (client) => client.from('items').select('*'),
    '加载列表失败',
  )
}
```

The same module exports `mediaUrl(value)` for the Kooko Storage gateway, which requires an `apikey` query parameter for browser media requests. It sets `apikey` to the build-supplied public client key with `URLSearchParams`, replacing any existing `apikey` only on the configured Supabase origin and paths starting with `/storage/v1/`. A signed URL such as `...?token=...` becomes `...?token=...&apikey=...`, with other query parameters preserved. Empty input returns an empty string; missing or blank configuration returns the original value. External, local, `data:`, and `blob:` resources remain unchanged.

Keep clean Storage URLs in persisted data and call the helper only at rendering boundaries:

```tsx
import { mediaUrl } from './lib/supabase'

<img src={mediaUrl(item.image_cover_url)} alt={item.title} />
<audio src={mediaUrl(item.file_audio_url)} controls />
```

Do not save the decorated URL, manually append `?apikey=`, or put a service-role key or user session token in a media URL. `mediaUrl` does not grant private-bucket access or renew expired signatures.

The nullable `supabase` export remains available for synchronous authentication listener and realtime subscription registration, whose lifecycle includes explicit cleanup. The Generate Web App skill defines their null checks, use of the request helper, and feature-level loading and error states that keep the page shell visible.

Existing applications adopting this update need to migrate request calls to the helper, guard listener registration, and handle failed operations within their features. Valid configuration being present does not prove that authentication, permissions, or network requests will succeed.

The platform build accepts an optional Supabase URL and public client key as a pair. When both are supplied, it writes them to the source copy's `.env.local`; when neither is supplied, it writes empty values for both client settings in that file. Supplying only one fails the build. The platform installs and builds in a temporary source copy and also writes `VITE_PUBLIC_BASE` to that copy's `.env.local`. Vite loads environment files using its default rules. After validation succeeds, only `dist` is returned to the source directory. The copy is removed on exit; the original dependencies, lockfile, and environment files remain unchanged.

`npm run dev` starts Vite, `npm run build` performs TypeScript checking and produces the Vite build in `dist/`, and `npm run preview` serves the build locally. Vite hashes imported resources into `dist/assets`; files in `public` are copied without hashing.
