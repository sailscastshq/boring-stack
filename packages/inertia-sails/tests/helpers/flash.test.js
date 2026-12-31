const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const defineInertiaHook = require('../..')
const requestContext = require('../../lib/helpers/request-context')
const buildPageObject = require('../../lib/helpers/build-page-object')
const {
  INERTIA,
  PARTIAL_COMPONENT,
  PARTIAL_DATA
} = require('../../lib/helpers/inertia-headers')

function fixture() {
  /** @type {any} */
  const sails = {
    config: { inertia: { version: 'fixture', history: { encrypt: false } } },
    log: { warn() {} }
  }
  const hook = defineInertiaHook(sails)
  sails.inertia = hook
  /**
   * @param {Record<string, any>} session
   * @param {Record<string, string>} [headers]
   */
  function request(session, headers = {}) {
    return {
      _sails: sails,
      url: '/dashboard',
      session,
      get(/** @type {string} */ name) {
        return headers[name]
      }
    }
  }
  return { sails, hook, request }
}

describe('native flash action API', function () {
  it('has no flash mode setting and uses native format even if obsolete config is present', async function () {
    const { sails, hook, request } = fixture()
    assert.equal(Object.hasOwn(hook.defaults.inertia, 'flashMode'), false)
    // The removed option cannot switch the wire protocol back.
    sails.config.inertia.flashMode = 'legacy'
    const req = request({})
    await requestContext.run(req, {}, async () => {
      hook.flash('success', 'Saved!')
      const page = await buildPageObject(req, 'dashboard', {})
      assert.deepEqual(page.flash, { success: 'Saved!' })
      assert.equal(Object.hasOwn(page.props, 'flash'), false)
    })
  })

  it('preserves chainable key/value and object overloads across requests, and emits identical independent flashes', async function () {
    const { hook, request } = fixture()
    const session = {}
    const message = 'Profile updated!'
    // Simulate an action setting flash before redirecting, then a separate
    // request rendering the destination with the same session.
    const action = request(session)
    requestContext.run(action, {}, () => {
      assert.equal(hook.flash('success', message), hook)
      assert.equal(
        hook.flash('toast', {
          type: 'success',
          message: 'Invoice deleted',
          title: 'Invoice'
        }),
        hook
      )
      assert.equal(
        hook.flash({
          arbitrary: { count: 2 },
          active: false
        }),
        hook
      )
      assert.equal(hook.flash('error', 'Please review the details'), hook)
      assert.deepEqual(hook.getFlash(), {
        success: message,
        toast: {
          type: 'success',
          message: 'Invoice deleted',
          title: 'Invoice'
        },
        arbitrary: { count: 2 },
        active: false,
        error: 'Please review the details'
      })
    })

    const other = request({})
    const unrelated = await buildPageObject(other, 'dashboard', {})
    assert.equal(Object.hasOwn(unrelated, 'flash'), false)
    const destination = request(session, {
      [INERTIA]: 'true',
      [PARTIAL_COMPONENT]: 'dashboard',
      [PARTIAL_DATA]: 'stats'
    })
    const page = await buildPageObject(destination, 'dashboard', { stats: 42 })
    assert.deepEqual(page.flash, {
      success: message,
      toast: { type: 'success', message: 'Invoice deleted', title: 'Invoice' },
      arbitrary: { count: 2 },
      active: false,
      error: 'Please review the details'
    })
    assert.deepEqual(page.props, { stats: 42 })
    const next = await buildPageObject(request(session), 'dashboard', {})
    assert.equal(Object.hasOwn(next, 'flash'), false)
    assert.equal(Object.hasOwn(next.props, 'flash'), false)

    // No cross-action deduplication: the same message is a new event.
    requestContext.run(request(session), {}, () =>
      hook.flash('success', message)
    )
    const again = await buildPageObject(request(session), 'dashboard', {})
    assert.deepEqual(again.flash, { success: message })
    assert.equal(Object.hasOwn(again.props, 'flash'), false)

    // Object overload can carry structured toast and unrelated data together.
    requestContext.run(request(session), {}, () =>
      hook.flash({
        toast: {
          type: 'error',
          message: 'Invoice not deleted',
          title: 'Invoice'
        },
        field: 'invoice'
      })
    )
    const structured = await buildPageObject(request(session), 'dashboard', {})
    assert.deepEqual(structured.flash, {
      toast: {
        type: 'error',
        message: 'Invoice not deleted',
        title: 'Invoice'
      },
      field: 'invoice'
    })
    assert.equal(Object.hasOwn(structured.props, 'flash'), false)
  })

  it('keeps validation errors as ordinary props rather than flash data', async function () {
    const { hook, request } = fixture()
    const req = request({})
    await requestContext.run(req, {}, async () => {
      hook.share('errors', { email: 'Email is required' })
      hook.flash('notice', 'Check the form')
      const page = await buildPageObject(req, 'dashboard', {})
      assert.deepEqual(page.flash, { notice: 'Check the form' })
      assert.deepEqual(page.props, { errors: { email: 'Email is required' } })
    })
  })
})
