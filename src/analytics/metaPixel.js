export const META_PIXEL_CONSENT_KEY = 'expertMommy_cookieConsent'
export const META_PIXEL_CONSENT_EVENT = 'expertmommy:consent-change'

const pixelId = import.meta.env?.VITE_META_PIXEL_ID?.trim()
let initializedPixelId = ''
let lastPageView = ''

export function hasMetaPixelConsent(storage) {
  return storage?.getItem(META_PIXEL_CONSENT_KEY) === 'accepted'
}

function consentIsGranted() {
  try {
    return hasMetaPixelConsent(window.localStorage)
  } catch {
    return false
  }
}

function initializePixel() {
  if (!pixelId || typeof window === 'undefined' || !consentIsGranted()) return false

  if (!window.fbq) {
    const fbq = function () {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments)
      else fbq.queue.push(arguments)
    }
    fbq.queue = []
    fbq.loaded = true
    fbq.version = '2.0'
    window.fbq = fbq
    window._fbq = fbq

    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(script)
  }

  window.fbq('consent', 'grant')
  if (initializedPixelId !== pixelId) {
    window.fbq('init', pixelId)
    initializedPixelId = pixelId
  }
  return true
}

export function productContentItem(product) {
  return {
    id: String(product.id),
    name: product.name,
    quantity: 1,
    item_price: Number(product.price),
  }
}

export function productEventParameters(contents) {
  const items = contents.map(({ id, name, quantity, item_price }) => ({
    id: String(id),
    name,
    quantity: Number(quantity),
    item_price: Number(item_price),
  }))

  return {
    content_type: 'product',
    content_ids: items.map(item => item.id),
    content_name: items.map(item => item.name).join(', '),
    contents: items.map(({ id, quantity, item_price }) => ({ id, quantity, item_price })),
    value: items.reduce((total, item) => total + item.item_price * item.quantity, 0),
    currency: 'INR',
  }
}

export function viewContent(product) {
  if (!initializePixel()) return
  window.fbq('track', 'ViewContent', productEventParameters([productContentItem(product)]))
}

export function contactEventParameters(contents) {
  if (!contents.length) return { contact_method: 'WhatsApp' }
  return { ...productEventParameters(contents), contact_method: 'WhatsApp' }
}

export function contactWhatsApp(anchor) {
  if (!initializePixel()) return

  const contents = anchor.dataset.metaPixelContents
    ? JSON.parse(anchor.dataset.metaPixelContents)
    : []
  window.fbq('track', 'Contact', contactEventParameters(contents))
}

export function trackPageView(route) {
  if (!initializePixel() || lastPageView === route) return
  lastPageView = route
  window.fbq('track', 'PageView')
}

export function revokePixelConsent() {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('consent', 'revoke')
  }
  lastPageView = ''
}

export function isWhatsAppUrl(href) {
  const { hostname } = new URL(href, window.location.href)
  return hostname === 'wa.me' || hostname === 'api.whatsapp.com' || hostname === 'web.whatsapp.com'
}
