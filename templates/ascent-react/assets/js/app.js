import { createInertiaApp, router } from '@inertiajs/react'
import Notifications from '@/components/Notifications.jsx'
import { showFlash } from '@/components/ui/toast/flash.js'
import { createRoot } from 'react-dom/client'
import '~/css/app.css'

router.on('flash', ({ detail: { flash } }) => showFlash(flash))

createInertiaApp({
  setup({ el, App, props }) {
    createRoot(el).render(
      <>
        <App {...props} />
        <Notifications />
      </>
    )
  },
  progress: {
    color: '#0EA5E9'
  }
})
