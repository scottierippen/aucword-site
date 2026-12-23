/* Analytics and store routing. PostHog loads on aucword.com only, so previews never reach production data. */
(function () {
  var live = /(^|\.)aucword\.com$/.test(location.hostname);
  var cap = function (n, p) { if (window.posthog && posthog.capture) posthog.capture(n, p || {}); };
  if (live) {
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    posthog.init('phc_zjuDw38ZHVd2KKNT6b6Ln3Rvr8u3YzHUetTBiZ3AMgBP', { api_host: 'https://us.i.posthog.com', person_profiles: 'identified_only' });

  }
  // /?ref=win comes from the apps' share sheet. Same behaviour as the current site.
  try {
    var ref = new URLSearchParams(location.search).get('ref');
    if (ref) {
      ref = ref.slice(0, 64);
      if (live) { posthog.register({ landing_ref: ref }); cap('landing_viewed', { landing_ref: ref }); }
      if (/^[a-z0-9_-]+$/i.test(ref)) {
        var token = ref === 'win' ? 'win_share' : 'ref_' + ref.toLowerCase();
        document.querySelectorAll('a[href*="apps.apple.com"]').forEach(function (a) {
          a.href = a.href.replace(/([?&]ct=)[^&]*/, '$1' + encodeURIComponent(token));
        });
        // Google Play reads the same token from utm_campaign, inside its encoded referrer.
        document.querySelectorAll('a[href*="play.google.com"]').forEach(function (a) {
          a.href = a.href.replace(/(utm_campaign%3D)[^&%]*/, '$1' + encodeURIComponent(token));
        });
      }
    }
  } catch (e) {}
  // Both store buttons ship in the HTML. Hide the one this device can't use.
  var ua = navigator.userAgent, android = /Android/i.test(ua),
      ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (android !== ios) {
    if (live) posthog.register({ visitor_platform: android ? 'android' : 'ios' });
    document.querySelectorAll(android ? '.js-store-apple' : '.js-store-play').forEach(function (e) { e.hidden = true; });
    document.querySelectorAll(android ? '.js-store-play' : '.js-store-apple').forEach(function (e) { e.classList.remove('alt'); });
    // "Get the app" in the top bar goes straight to that store. On desktop it keeps scrolling to both.
    var get = document.querySelector('.get'), store = document.querySelector(android ? '.js-store-play' : '.js-store-apple');
    if (get && store) {
      get.href = /[?&]ct=win_share|utm_campaign%3Dwin_share/.test(store.href) ? store.href
        : store.href.replace(android ? /(utm_campaign%3D)[^&%]*/ : /([?&]ct=)[^&]*/, '$1website_nav');
      get.classList.add(android ? 'js-store-play' : 'js-store-apple');
      get.dataset.loc = 'nav';
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    if (a.matches('.js-store-apple')) cap('app_store_clicked', { location: a.dataset.loc });
    else if (a.matches('.js-store-play')) cap('play_store_clicked', { location: a.dataset.loc });
    else if (a.dataset.ev) cap(a.dataset.ev, { location: 'footer', policy: a.dataset.policy, network: a.dataset.network });
  });
  document.querySelectorAll('details[data-q]').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) cap('faq_opened', { question: d.dataset.q, page: location.pathname }); });
  });
})();
