import { toast } from './toast.js'

const types = ['success', 'error', 'info', 'warning']
const errorClass =
  'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200'

function messages(value) {
  return !value ? [] : Array.isArray(value) ? value : [value]
}

function showToast(item) {
  if (!item || typeof item !== 'object') return false
  const message = item.message ?? item.detail
  if (typeof message !== 'string' || !message.trim()) return false
  const requested = item.type ?? item.severity
  const type = types.includes(requested) ? requested : 'info'
  toast({
    type,
    title: item.title ?? item.summary ?? '',
    message,
    duration: item.duration ?? item.life ?? (type === 'error' ? 5000 : 4000),
    class: type === 'error' ? errorClass : ''
  })
  return true
}

export function showFlash(flash) {
  if (!flash) return
  let hasStructuredToast = false
  for (const item of messages(flash.toast)) {
    if (showToast(item)) hasStructuredToast = true
  }
  // Do not run a second legacy mapping when a structured toast is present.
  if (hasStructuredToast) return
  for (const [key, type, title] of [
    ['success', 'success', 'Success'],
    ['error', 'error', 'Error'],
    ['message', 'info', 'Info'],
    ['info', 'info', 'Info'],
    ['warning', 'warning', 'Warning']
  ]) {
    for (const item of messages(flash[key])) {
      const message = typeof item === 'string' ? item : item?.message
      showToast({ type, title, message })
    }
  }
}
