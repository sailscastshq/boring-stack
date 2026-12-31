# Svelte

This template should help get you started developing with a modern Sails fullstack application with Inertia and Svelte.

This scaffold contains:

- Sails
- Svelte
- Tailwind

## Testing

Mellow ships with Sounding trials for helpers, HTTP endpoints, Inertia visits, and browser-capable page behavior.

```bash
npm test
npm run test:unit
npm run test:functional
npm run test:e2e
```

- `tests/unit/` covers helpers and small business logic.
- `tests/functional/` covers request behavior and Inertia `visit()` contracts.
- `tests/e2e/` is reserved for browser-capable trials that opt into `{ browser: true }`.

## Application-owned UI

This template ships editable [Klean UI and Klean Icons](https://docs.sailscasts.com/klean-ui/) source, installed with `klean-ui@0.0.4` under `assets/js/components/ui/`. Ordinary Tailwind classes at the call site control its appearance. There is no Klean runtime or provider.

See [UI.md](UI.md) for the installed inventory, artwork exceptions, and safe update workflow.

## Design and customization

Mellow uses warm off-white surfaces, violet actions, restrained serif headings, and a readable system sans-serif for forms. Landing content is organized in ruled sections; profile forms use aligned description and control columns on wide screens. Authentication, recovery, and status pages share the same compact form treatment. See [UI.md](UI.md) for the palette, application recipes, page inventory, and screenshot workflow.

![Template preview](https://raw.githubusercontent.com/sailscastshq/boring-stack/main/.github/previews/mellow-svelte-home.png)

## Dependency maintenance

The September 2026 dependency refresh updates Sails, Nodemailer, and the framework/build dependencies. Nodemailer 10 requires Node 20 or newer, which is covered by this template's `engines` requirement. Commit `package-lock.json` with dependency changes and verify with `npm ci`, `npm run lint`, `npm test`, and a production build.

The `package.json` overrides keep `qs` on the patched 6.x line and `body-parser` on the patched 1.x line while upstream packages still pin older releases. The scoped `meow` override uses the patched CommonJS `trim-newlines` 3.x API for the development hook's CLI dependency.

Revisit overrides when the upstream constraints include patched versions. Do not remove them based only on a successful install.

## Native flash messages

This starter uses inertia-sails 1.7.0 with native flash by default; there is no
`flashMode` setting. A Sails action can send simple data or, preferably for
application notifications, a structured toast:

```js
sails.inertia.flash('toast', {
  type: 'success',
  message: 'Profile updated!'
})
```

An optional `title` can add useful context. Keep arbitrary flash data and
validation errors separate from UI presentation. Flash is session-scoped and
consumed on the next rendered page; two separate successful actions can
legitimately produce the same notification. It is not a durable delivery
queue or an exactly-once network guarantee.

This minimal starter has no toast viewport. If you add notifications, register
one `router.on('flash', ({ detail: { flash } }) => ...)` listener in the client
entry before mounting. Do not watch ordinary `props.flash`.
