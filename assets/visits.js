/* Counts visits with Google Tag Manager and Google Analytics. Only on the real site, never on your own computer.
   The ID is public. To stop counting, make it empty. */
(function () {
  var ID = 'GTM-KFZMML9S', here = location.hostname;
  if (!/^GTM-[A-Z0-9]+$/.test(ID) || !/(^|\.)learncodelab\.in$/.test(here) || /access_token|refresh_token|type=recovery/.test(location.hash)) return;
  window.dataLayer = window.dataLayer || []; function gtag() { window.dataLayer.push(arguments); } window.gtag = window.gtag || gtag;
  var no = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', Object.assign({ analytics_storage: 'granted' }, no));
  // In Europe people must say yes first. There is no question box here, so there we count without cookies.
  gtag('consent', 'default', Object.assign({ analytics_storage: 'denied', region: 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB CH'.split(' ') }, no));
  gtag('js', new Date());
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID; document.head.appendChild(s);
})();
