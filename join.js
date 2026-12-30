// The email box: someone leaves an address, and we write to them when STEADY is out.
// The address goes to our own list and nowhere else. Nothing is saved on the visitor's device.
{
  const LIST = 'https://xfrwzwayibenskyoakmi.supabase.co'; // The app's Supabase project. The list is its waitlist table.
  const KEY = 'sb_publishable_ZnJoDgPfkwFjme4N_36OLA_lo8c08qh'; // Its publishable key, which is meant to be public. It can add an address, but never read the list.
  const forms = [...document.querySelectorAll('.join')];
  const part = (form, name) => form.querySelector(`.join-${name}`);

  const save = async (address) => {
    const response = await fetch(`${LIST}/rest/v1/rpc/join_waitlist`, {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { apikey: KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ address }),
      signal: AbortSignal.timeout?.(10_000),
    });
    if (!response.ok) throw new Error(`The list answered ${response.status}`);
  };

  const showError = (form, text) => {
    const input = part(form, 'input');
    part(form, 'error').textContent = text;
    input.setAttribute('aria-invalid', text !== '');
    if (text) input.focus();
  };

  // Every box on the page changes together, so nobody is asked again further down.
  const setJoined = (joined, address) => {
    for (const form of forms) {
      part(form, 'ask').hidden = joined;
      part(form, 'done').hidden = !joined;
      part(form, 'address').textContent = address;
      part(form, 'input').value = address;
      showError(form, '');
    }
  };

  for (const form of forms) {
    const button = part(form, 'button');
    let saving = false;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (saving) return;
      const address = part(form, 'input').value.trim();
      if (!address) return showError(form, 'Type your email address first.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) return showError(form, 'Check the address. It should look like name@example.com.');
      saving = true;
      button.textContent = 'Saving…';
      showError(form, '');
      try {
        await save(address);
        setJoined(true, address);
        part(form, 'done').focus({ preventScroll: true });
        document.dispatchEvent(new Event('email-saved')); // count.js counts it, without the address
      } catch {
        showError(form, 'That didn’t save. Try again, or write to hello@steady.chat.');
      }
      saving = false;
      button.textContent = 'Tell me';
    });
    part(form, 'change').addEventListener('click', () => {
      setJoined(false, part(form, 'input').value);
      part(form, 'input').focus();
    });
  }

  // The button at the top of the page goes straight to the first box.
  document.querySelector('.join-link').addEventListener('click', (event) => {
    if (part(forms[0], 'ask').hidden) return;
    event.preventDefault();
    part(forms[0], 'input').focus();
  });
}
