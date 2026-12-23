# Architecture

```
Browser ── static pages ── Next.js ── services ──┬─ Supabase (Postgres, Auth, Storage)
   │                          │                  ├─ Gemini or OpenAI
   ├─ 3D scene (WebGL 2)      └─ /api/*          └─ Resend
   └─ laboratories (Workers, WebAssembly, WebGPU, camera): nothing leaves the device
```

## Content

`getContent()` reads published rows from the database and caches them. If there is no database, or it cannot be reached, it returns `src/config/content.ts`. The SQL seed is generated from that same file, and a test checks that both give the same content. Saving in the admin clears the cache, so the public pages change at once.

## The scene

One canvas lives in the root shell and survives navigation. `src/stores/core.ts` holds values that change every frame (scroll, pointer, page) outside React, so the scene never re-renders the interface. The ring is one mesh whose radius, thickness and twist are retuned for each dimension.

- It loads after the page has painted, and only on the homepage and the five dimensions.
- It stops when covered, hidden, or behind the menu.
- Five quality levels. The level is chosen from the device, and the site offers a lower one if frames are slow. Software rendering gets Lite, which has no 3D.
- The scene uses WebGL 2. WebGPU is used where it changes what is possible: the gravity laboratory simulates up to 6,144 bodies with a compute shader, and falls back to 700 on the processor.

## UDAY.AI

1. The knowledge base is built from published content, plus notes written in the admin.
2. With a key, the question is embedded and matched by vector: pgvector if the index has been built, otherwise in memory. Without one, BM25 keyword ranking is used.
3. The passages go to the model marked as data, not instructions. It may answer only from them, must cite them, and must say when the site does not have an answer.
4. The model has one tool, `open_page`. It can only offer a button to a page from a fixed list. It cannot navigate, run anything or read anything else.
5. If the provider fails or there is no key, an answer is assembled from the content, and labelled as search rather than AI writing.

Conversations are stored only when the visitor ticks the box.

## Security

- Row Level Security is on for every table and denies by default. Tests sign in as a visitor, a non-administrator and an administrator.
- `services/auth.ts` is the only way to get an administrator client. It verifies with the auth server on each request. Every admin action calls it, and Postgres checks again.
- Admin input passes a strict schema: unknown fields are refused.
- `/admin` has a nonce-based Content Security Policy. Public pages are static, so their policy allows inline scripts, which Next.js needs there.
- Uploads are decoded and re-encoded. The original file is never stored. Location data is dropped, and a database constraint refuses it as well.
- Contact, chat, search and sign-in are rate limited. Addresses are kept only as salted hashes.
- Terminals interpret text against the content. There is no path to a real shell.

## Analytics

A page view stores the path, device type, referring site and a visitor hash that changes daily. There are no cookies, and Do Not Track and Global Privacy Control are respected.
