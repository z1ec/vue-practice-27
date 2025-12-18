const STORAGE_KEY = 'bBAJBbjHBHVu8g5gu9gbu9PUV939Pwwbguu34pw9ubu9p;EUW;VRIbsjDKnvjdksvwkbjs'

const saveState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

const loadState = () => {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export { saveState, loadState }
