const NOTIFY_TIMEOUT = 1500

const useNotify = (notificationRef) => {
  let notifyTimer

  const notify = (text, isError = false) => {
    window.clearTimeout(notifyTimer)
    notificationRef.value = isError ? `⚠️ ${text}` : text
    notifyTimer = window.setTimeout(() => {
      notificationRef.value = ''
    }, NOTIFY_TIMEOUT)
  }

  return { notify }
}

export { useNotify }
