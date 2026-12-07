import { CONSENT_COOKIE_NAME } from '@/lib/consent'

// The cookie banner is now part of the server HTML, so a first visitor sees it at first paint
// instead of after hydration (it was the page's LCP element, painted ~3 s late on a slow phone).
// Reading the consent cookie with next/headers would make every page dynamic and lose static
// rendering/ISR, so this inline <head> script marks <html> before the body is painted when a
// consent cookie exists; a CSS rule in globals.css then hides the not-yet-hydrated banner for
// visitors who already answered. After hydration ConsentProvider decides as before (an
// unreadable cookie still reopens the banner).
const SCRIPT = `(function(){try{
  if (document.cookie.split('; ').some(function(c){return c.indexOf('${CONSENT_COOKIE_NAME}=') === 0;}))
    document.documentElement.setAttribute('data-consent-stored', '');
}catch(e){}})();`

export function ConsentEarlyMark() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
}
