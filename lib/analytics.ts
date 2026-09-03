/**
 * Analytics event hooks. No provider is wired up yet and no measurement id is
 * invented — `track` writes into `dataLayer` / `gtag` if a tag manager is
 * present and is otherwise a no-op. Set SITE_CONFIG.analytics.* to switch it on.
 *
 * Event names follow the plan in the source document's SEO appendix.
 */

export type AnalyticsEvent =
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'form_start'
  | 'form_submit'
  | 'government_link_click'
  | 'article_cta_click'
  | 'nav_cta_click'
  | 'search_query'
  | 'scroll_depth';

type Payload = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (command: string, eventName: string, params?: Payload) => void;
  }
}

export function track(event: AnalyticsEvent, payload: Payload = {}): void {
  if (typeof window === 'undefined') return;
  const params = { ...payload, page_path: window.location.pathname };

  if (typeof window.gtag === 'function') {
    window.gtag('event', event, params);
    return;
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event, ...params });
  }
}
