import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import {
  contactWhatsApp,
  isWhatsAppUrl,
  META_PIXEL_CONSENT_EVENT,
  META_PIXEL_CONSENT_KEY,
  revokePixelConsent,
  trackPageView,
} from '../analytics/metaPixel'

export default function MetaPixel() {
  const location = useLocation()
  const route = location.pathname + location.search + location.hash
  const routeRef = useRef(route)
  routeRef.current = route

  useEffect(() => {
    trackPageView(route)
  }, [route])

  useEffect(() => {
    const handleClick = event => {
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (anchor && isWhatsAppUrl(anchor.href)) contactWhatsApp(anchor)
    }
    const handleConsentChange = () => {
      let accepted = false
      try {
        accepted = window.localStorage.getItem(META_PIXEL_CONSENT_KEY) === 'accepted'
      } catch {
        accepted = false
      }
      if (accepted) trackPageView(routeRef.current)
      else revokePixelConsent()
    }
    const handleStorage = event => {
      if (event.key === META_PIXEL_CONSENT_KEY || event.key === null) handleConsentChange()
    }

    document.addEventListener('click', handleClick, true)
    window.addEventListener(META_PIXEL_CONSENT_EVENT, handleConsentChange)
    window.addEventListener('storage', handleStorage)
    return () => {
      document.removeEventListener('click', handleClick, true)
      window.removeEventListener(META_PIXEL_CONSENT_EVENT, handleConsentChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  return null
}
