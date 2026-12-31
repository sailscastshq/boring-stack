<div align="center">
<a href="https://sailscasts.com/boring"><img src="https://github.com/sailscastshq/boring-stack/blob/main/.github/banner.png" alt="The Boring JavaScript Stack"></a>
</div>

# Mellow

## Introduction

Mellow provides a minimal and simple starting point for building fullstack Sails applications with authentication. Styled with Tailwind, Mellow ships with authentication Sails actions and Vue pages/components that can be easily customized based on your application's needs.

Mellow is powered by Tailwind and Vue and made possible by Inertia.js

Key features of Mellow include:

1. **Sails.js Backend**: Leveraging the power and simplicity of Sails.js for robust server-side operations.
2. **Vue.js Frontend**: Utilizing Vue.js for building dynamic and responsive user interfaces.
3. **Tailwind CSS Styling**: Employing Tailwind CSS for rapid and flexible UI development with utility-first classes.
4. **Inertia.js Integration**: Bridging the gap between the Sails.js backend and Vue.js frontend, allowing for SPA-like experiences without the complexity of building an API.
5. **Authentication Out-of-the-Box**: Providing pre-built authentication actions and pages that can be easily customized to fit your application's needs.

## Why "Mellow"?

The name "Mellow" reflects this template's philosophy:

1. **Ease of Use**: A smooth, hassle-free development experience.
2. **Balanced Approach**: Combining powerful tools without overwhelming complexity.
3. **Flexibility**: Adapting to your needs without rigid constraints.
4. **Stability**: Providing a calm, reliable foundation for your projects.

## Official Documentation

Documentation for Mellow can be found on [The Boring JavaScript Stack docs](https://docs.sailscasts.com/boring-stack/templates#mellow).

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

## Community and Support

Join our community of developers using The Boring JavaScript Stack:

- **Discord**: Real-time chat with other developers on our [Discord server](https://sailscasts.com/chat)
- **GitHub**: Report issues and contribute to the project on [GitHub](https://github.com/sailscasts/boring-stack/issues)
- **YouTube**: Watch tutorials and updates on our [YouTube channel](https://youtube.com/@sailscasts)

## License

Mellow is open-sourced software licensed under the MIT license. This means you're free to use, modify, and distribute the software, subject to the conditions of the MIT license. We encourage contributions from the community to help improve and evolve Mellow for everyone's benefit.

For full license details, please see the [LICENSE](LICENSE.md) file in the project repository.

## Application-owned UI

This template ships editable [Klean UI and Klean Icons](https://docs.sailscasts.com/klean-ui/) source, installed with `klean-ui@0.0.4` under `assets/js/components/ui/`. Ordinary Tailwind classes at the call site control its appearance. There is no Klean runtime or provider.

See [UI.md](UI.md) for the installed inventory, artwork exceptions, and safe update workflow.

## Design and customization

Mellow uses warm off-white surfaces, violet actions, restrained serif headings, and a readable system sans-serif for forms. Landing content is organized in ruled sections; profile forms use aligned description and control columns on wide screens. Authentication, recovery, and status pages share the same compact form treatment. See [UI.md](UI.md) for the palette, application recipes, page inventory, and screenshot workflow.

![Template preview](https://raw.githubusercontent.com/sailscastshq/boring-stack/main/.github/previews/mellow-vue-home.png)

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
