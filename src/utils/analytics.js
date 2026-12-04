export function trackEvent(eventName, payload = {}) {
  try {
    if (typeof window === 'undefined') return;
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', eventName, payload);
    }
    if (import.meta.env.DEV) {
      // Lightweight dev-only funnel visibility
      console.debug('[FusionAnalytics]', eventName, payload);
    }
  } catch {
    // Non-fatal analytics guard
  }
}
