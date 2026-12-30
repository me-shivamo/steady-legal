// Counts visits to this page, taps on its main button and emails left in its box, using PostHog.
// Only the count is sent, never the address.
// No cookies, and nothing is saved on the visitor's device. Each visit gets a random number that is
// gone when the page closes, so two visits by the same person can't be connected.
{
  const TOKEN = 'phc_tUHkwMtM5URsMHesk74jynNAtgnbSgzFvNfejKkvYGz7'; // The website's PostHog project token. It is meant to be public: it can only add counts.
  const ref = new URLSearchParams(location.search).get('ref')?.toLowerCase();
  const askedNotTo = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  // Open steady.chat/?ref=me to look at the page without being counted.
  if (TOKEN && location.hostname === 'steady.chat' && !askedNotTo && !navigator.webdriver && ref !== 'me') {
    const visit = crypto.randomUUID();
    const send = (event) => fetch('https://us.i.posthog.com/i/v0/e/', {
      method: 'POST',
      keepalive: true, // still arrives if the tap opens another page
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({
        api_key: TOKEN,
        event,
        distinct_id: visit,
        properties: {
          $process_person_profile: false,
          $geoip_disable: true,
          $ip: '0.0.0.0', // PostHog saves the visitor's real address unless we send one, so we send a blank one
          $current_url: 'https://steady.chat/',
          came_from: ref?.match(/^[a-z0-9-]{1,40}$/)?.[0] ?? 'no tag',
          headline: 'still-not-gaining',
          button: document.documentElement.dataset.store === 'open' ? 'google-play' : 'email-box',
        },
      }),
    }).catch(() => {});

    // A page opened in a background tab counts once someone looks at it.
    const countVisit = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', countVisit);
      send('$pageview');
    };
    document.addEventListener('visibilitychange', countVisit);
    countVisit();

    document.addEventListener('click', ({ target }) => {
      if (target.closest('a.button.if-open')) send('main_button_tapped');
    });
    document.addEventListener('email-saved', () => send('email_saved'));
  }
}
