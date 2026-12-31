const { test } = require('sounding')
const assert = require('node:assert/strict')

test(
  'native flash is emitted once per independent profile update and never by history',
  { browser: true },
  async ({ page, sails, login, expect }) => {
    const user = await sails.models.user
      .create({
        fullName: 'Synthetic Flash',
        email: 'flash-fixture@example.com',
        emailStatus: 'verified'
      })
      .fetch()
    const team = await sails.models.team
      .create({ name: 'Synthetic Team' })
      .fetch()
    await sails.models.membership.create({
      member: user.id,
      team: team.id,
      role: 'owner',
      status: 'active'
    })
    await page.addInitScript(() => {
      window.__flashEvents = []
      window.__inertiaReady = false
      document.addEventListener('inertia:navigate', () => {
        window.__inertiaReady = true
      })
      document.addEventListener('inertia:flash', ({ detail: { flash } }) => {
        window.__flashEvents.push(flash)
      })
    })
    await login.as(user, page)
    await page.goto('/settings/profile')
    await page.waitForFunction(() => window.__inertiaReady)
    const message = page.getByText('Profile updated successfully!', {
      exact: true
    })
    const viewport = page.locator('[data-slot="toast-viewport"]')
    const cards = viewport.locator('[data-slot="toast"]')
    async function update(name) {
      await page.getByLabel('Full Name', { exact: true }).fill(name)
      await page
        .getByRole('button', { name: 'Save changes', exact: true })
        .click()
      await expect(message).toHaveCount(1)
      await expect(cards).toHaveCount(1)
      assert.equal(
        (await sails.models.user.findOne({ id: user.id })).fullName,
        name
      )
      await cards.getByRole('button', { name: /Dismiss/ }).click()
      await expect(message).toHaveCount(0)
    }
    await update('Synthetic Flash A')
    await page
      .getByRole('link', { name: 'Dashboard', exact: true })
      .first()
      .click()
    await expect(page).toHaveURL(/\/dashboard$/)
    await page.goBack()
    await expect(page).toHaveURL(/\/settings\/profile$/)
    await expect(page.getByLabel('Full Name', { exact: true })).toBeVisible()
    await expect(message).toHaveCount(0)
    await page.goForward()
    await expect(page).toHaveURL(/\/dashboard$/)
    await page.goBack()
    await expect(page).toHaveURL(/\/settings\/profile$/)
    await expect(message).toHaveCount(0)
    await update('Synthetic Flash B')
    assert.deepEqual(await page.evaluate(() => window.__flashEvents), [
      { toast: { type: 'success', message: 'Profile updated successfully!' } },
      { toast: { type: 'success', message: 'Profile updated successfully!' } }
    ])

    // An email change previously wrote two different flash keys. Using an
    // array under the structured toast key preserves both notices.
    await page
      .getByLabel('Email Address', { exact: true })
      .fill('flash-changed@example.com')
    await page
      .getByRole('button', { name: 'Save changes', exact: true })
      .click()
    await expect(
      page.getByText('Please check your email to confirm the new address.', {
        exact: true
      })
    ).toHaveCount(1)
    await expect(message).toHaveCount(1)
    await expect(cards).toHaveCount(2)
    assert.deepEqual((await page.evaluate(() => window.__flashEvents)).at(-1), {
      toast: [
        {
          type: 'info',
          message: 'Please check your email to confirm the new address.'
        },
        { type: 'success', message: 'Profile updated successfully!' }
      ]
    })
  }
)
