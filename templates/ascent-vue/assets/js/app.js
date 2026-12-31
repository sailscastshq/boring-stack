import Notifications from '@/components/Notifications.vue'
import { createApp, createSSRApp, h } from 'vue'
import { createInertiaApp, router } from '@inertiajs/vue3'
import { showFlash } from '@/components/ui/toast/flash.js'
import '~/css/app.css'

router.on('flash', ({ detail: { flash } }) => showFlash(flash))

createInertiaApp({
  setup({ el, App, props, plugin }) {
    const createVueApp = el.hasAttribute('data-server-rendered')
      ? createSSRApp
      : createApp
    const app = createVueApp({
      render: () => [h(App, props), h(Notifications)]
    })

    app.use(plugin)

    app.mount(el)
  },
  progress: {
    color: '#0EA5E9'
  }
})
