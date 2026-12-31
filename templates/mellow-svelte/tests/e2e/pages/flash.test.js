const { test } = require('sounding')
const assert = require('node:assert/strict')

test(
  'starter uses native flash protocol and history does not replay initial flash',
  { browser: true },
  async ({ page, sails, expect }) => {
    assert.equal(Object.hasOwn(sails.config.inertia, 'flashMode'), false)
    await page.addInitScript(() => {
      window.__flashEvents = []
      window.__lastNavigation = null
      document.addEventListener('inertia:flash', ({ detail }) =>
        window.__flashEvents.push(detail.flash)
      )
      document.addEventListener('inertia:navigate', ({ detail }) => {
        window.__lastNavigation = detail.page.url
      })
    })
    // Exercise the actual client bootstrapping from server-shaped native flash
    // without adding a production route or creating any user record.
    await page.route(
      (url) => url.pathname === '/signup',
      async (route) => {
        const response = await route.fetch()
        let replaced = false
        const body = (await response.text()).replace(
          /(<script[^>]*data-page="app"[^>]*>)([\s\S]*?)(<\/script>)/,
          (_, start, json, end) => {
            const payload = JSON.parse(json)
            assert.equal(Object.hasOwn(payload.props, 'flash'), false)
            payload.flash = {
              toast: { type: 'success', message: 'Synthetic initial flash' }
            }
            replaced = true
            return (
              start + JSON.stringify(payload).replace(/</g, '\\u003c') + end
            )
          }
        )
        assert.ok(replaced)
        await route.fulfill({ response, body })
      },
      { times: 1 }
    )
    await page.goto('/signup')
    await page.waitForFunction(() => window.__flashEvents.length === 1)
    assert.deepEqual(await page.evaluate(() => window.__flashEvents), [
      { toast: { type: 'success', message: 'Synthetic initial flash' } }
    ])
    await page.getByRole('link', { name: 'Login', exact: true }).click()
    await expect(page).toHaveURL(/\/login$/)
    await page.waitForFunction(() =>
      window.__lastNavigation?.startsWith('/login')
    )
    await page.goBack()
    await expect(page).toHaveURL(/\/signup$/)
    await page.waitForFunction(() =>
      window.__lastNavigation?.startsWith('/signup')
    )
    assert.deepEqual(await page.evaluate(() => window.__flashEvents), [
      { toast: { type: 'success', message: 'Synthetic initial flash' } }
    ])
  }
)
