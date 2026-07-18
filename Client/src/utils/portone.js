const PORTONE_SCRIPT_SRC = 'https://cdn.portone.io/v2/browser-sdk.js'
const PORTONE_SCRIPT_ID = 'portone-browser-sdk'
const LOAD_TIMEOUT_MS = 10000

let loadPromise = null

const getPortOne = () => window.PortOne || null

const waitForPortOne = (timeoutMs = LOAD_TIMEOUT_MS) =>
  new Promise((resolve, reject) => {
    const startedAt = Date.now()

    const check = () => {
      const PortOne = getPortOne()
      if (PortOne) {
        resolve(PortOne)
        return
      }

      if (Date.now() - startedAt >= timeoutMs) {
        reject(new Error('결제 모듈을 불러오지 못했습니다. 페이지를 새로고침 후 다시 시도해주세요.'))
        return
      }

      window.setTimeout(check, 50)
    }

    check()
  })

export const loadPortOneSDK = () => {
  const existing = getPortOne()
  if (existing) {
    return Promise.resolve(existing)
  }

  if (loadPromise) {
    return loadPromise
  }

  loadPromise = new Promise((resolve, reject) => {
    const finishSuccess = (PortOne) => {
      resolve(PortOne)
    }

    const finishError = (message) => {
      loadPromise = null
      reject(new Error(message))
    }

    let script =
      document.getElementById(PORTONE_SCRIPT_ID) ||
      document.querySelector(`script[src="${PORTONE_SCRIPT_SRC}"]`)

    if (!script) {
      script = document.createElement('script')
      script.id = PORTONE_SCRIPT_ID
      script.src = PORTONE_SCRIPT_SRC
      script.async = true
      script.onerror = () => {
        script.remove()
        finishError('결제 모듈 스크립트를 불러오지 못했습니다. 네트워크 또는 브라우저 차단을 확인해주세요.')
      }
      document.head.appendChild(script)
    }

    waitForPortOne()
      .then(finishSuccess)
      .catch((error) => finishError(error.message))
  })

  return loadPromise
}
