// Plumbline contact-form helper, loaded on demand by the owner's assistant. Fills a site's own contact form; never submits by itself.
window.plsFill = ([me, msg]) => {
  const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const forms = [...document.querySelectorAll('form')].filter(f => vis(f) && f.querySelector('textarea'));
  let form = forms[0];
  if (!form) { const ta = [...document.querySelectorAll('textarea')].find(vis); if (!ta) return {err: 'noform'};
    form = ta.closest('form') || ta.parentElement.closest('div,section') || document.body; }
  const label = e => { let t = [e.name, e.id, e.placeholder, e.getAttribute('aria-label'), e.autocomplete].join(' ');
    if (e.id) { const l = document.querySelector(`label[for="${CSS.escape(e.id)}"]`); if (l) t += ' ' + l.innerText; }
    const pl = e.closest('label'); if (pl) t += ' ' + pl.innerText;
    const wrap = e.closest('div,p,li,span'); if (wrap && wrap.innerText && wrap.innerText.length < 80) t += ' ' + wrap.innerText;
    return t.toLowerCase(); };
  const set = (e, v) => { const p = Object.getPrototypeOf(e); const d = Object.getOwnPropertyDescriptor(p, 'value');
    d && d.set ? d.set.call(e, v) : (e.value = v); e.dispatchEvent(new Event('input', {bubbles: true}));
    e.dispatchEvent(new Event('change', {bubbles: true})); e.dispatchEvent(new Event('blur', {bubbles: true})); };
  const filled = [], missing = [];
  let needPhone = false;
  for (const e of form.querySelectorAll('input, textarea, select')) {
    if (!vis(e) || e.disabled || e.readOnly) continue;
    const t = e.type, l = label(e), req = e.required || /\*|required/.test(l) || e.getAttribute('aria-required') === 'true';
    if (['hidden','submit','button','file','image','reset'].includes(t)) continue;
    if (e.tagName === 'TEXTAREA') { set(e, msg); filled.push('msg'); continue; }
    if (e.tagName === 'SELECT') { if (!req && !e.value) continue;
      const o = [...e.options].find(o => /other|general|question|inquiry|info/i.test(o.text)) || [...e.options].find(o => o.value && !o.disabled && !/select|choose|--/i.test(o.text));
      if (o) { set(e, o.value); filled.push('select:' + o.text.slice(0, 20)); } else missing.push(l.slice(0, 40)); continue; }
    if (t === 'checkbox') { if (req || /agree|consent|terms|privacy/.test(l)) { if (!e.checked) e.click(); filled.push('check'); } continue; }
    if (t === 'radio') { const g = form.querySelectorAll(`input[type=radio][name="${CSS.escape(e.name)}"]`);
      if (![...g].some(r => r.checked)) { const pick = [...g].find(r => /other|email/i.test(label(r))) || g[0]; pick.click(); filled.push('radio'); } continue; }
    let v = null;
    if (t === 'email' || /e-?mail/.test(l)) v = me.email;
    else if (t === 'tel' || /phone|mobile|cell/.test(l)) { if (me.phone) v = me.phone; else { if (req) needPhone = true; continue; } }
    else if (/first/.test(l)) v = me.first;
    else if (/last|surname/.test(l)) v = me.last;
    else if (/company|business|organi/.test(l)) v = me.company;
    else if (/zip|postal/.test(l)) v = me.zip;
    else if (/city|town/.test(l)) v = me.city;
    else if (/state|province/.test(l)) v = me.state;
    else if (/address|street/.test(l)) v = me.street;
    else if (/subject|topic|regarding/.test(l)) v = me.subject;
    else if (/name/.test(l)) v = me.full;
    else if (/website|url/.test(l)) v = 'https://c1tribal.github.io/plumbline-studio/';
    else if (/message|comment|detail|describe|help|question|project/.test(l)) v = msg;
    if (v !== null) { set(e, v); filled.push(v === msg ? 'msg' : v.slice(0, 12)); }
    else if (req && !e.value) missing.push(l.slice(0, 40));
  }
  form.setAttribute('data-pls', '1');
  return {filled, missing, needPhone};
};
window.plsSubmit = () => { const f = document.querySelector('[data-pls]');
  const b = f && ([...f.querySelectorAll('button, input[type=submit]')].find(b => /send|submit|contact|request|get|go/i.test(b.innerText || b.value))
            || f.querySelector('button[type=submit], input[type=submit], button'));
  if (!b) return false; b.click(); return true; };
window.plsCaptcha = () => !!document.querySelector('iframe[src*="recaptcha/api2/anchor"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], iframe[src*="challenges.cloudflare"], input[name*="captcha" i]:not([type=hidden])');
// One-shot: fill, then submit only when nothing needs a human (visible captcha, required phone, missing fields, no-solicit note).
window.plsAuto = async (email, msg, phone) => {
  const me = {first:'Abdesamed', last:'Plumbline Studio', full:'Abdesamed (Plumbline Studio)', email, company:'Plumbline Studio',
    street:'13520 US Highway 60', city:'Yeso', state:'NM', zip:'88136', subject:'Your website on a phone', phone};
  if (/no solicit|do not solicit|solicitations? (are )?not/i.test(document.body.innerText)) return {s:'nosolicit'};
  const ta = [...document.querySelectorAll('textarea')].find(t => t.offsetHeight > 0);
  if (ta && ta.maxLength > 0 && msg.length > ta.maxLength)
    msg = msg.replace(', sorry for using your form', '').replace(' That first screen is where most people decide to call you or the next company.', '')
             .replace(' with your number in a big call button at the top', '').replace(' and live within a week', '');
  const r = plsFill([me, msg]);
  if (r.err) return {s: r.err};
  const f = document.querySelector('[data-pls]'); f && f.scrollIntoView({block:'center'});
  if (r.needPhone) return {s:'needs_phone'};
  const vcap = [...document.querySelectorAll('iframe[src*="recaptcha/api2/anchor"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], iframe[src*="challenges.cloudflare"]')]
    .some(i => !/size=invisible/.test(i.src) && i.getBoundingClientRect().width > 0);
  if (vcap) {  // the owner solves it in the pane; wait for the token, up to 2 minutes
    const c = [...document.querySelectorAll('iframe[src*="recaptcha/api2/anchor"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], iframe[src*="challenges.cloudflare"]')].find(i => i.getBoundingClientRect().width > 0);
    c && c.scrollIntoView({block:'center'});
    const tok = () => [...document.querySelectorAll('[name="g-recaptcha-response"],[name="h-captcha-response"],[name="cf-turnstile-response"]')].some(t => t.value);
    for (let k = 0; k < 120 && !tok(); k++) await new Promise(z => setTimeout(z, 1000));
    if (!tok()) return {s:'captcha', r};
  }
  if (document.querySelector('input[name*="captcha" i]:not([type=hidden])')) return {s:'captcha', r};
  if (r.missing.length) return {s:'missing', r};
  window.__plsSec = f.closest('section') || f.parentElement.parentElement || f.parentElement; window.__plsBefore = window.__plsSec.innerText;
  return {s: plsSubmit() ? 'submitted' : 'nosubmit', r};
};
window.plsResult = () => { const f = document.querySelector('[data-pls]'); const sec = window.__plsSec || document.body;
  const before = new Set((window.__plsBefore || '').split('\n').map(l => l.trim()));
  const added = (sec.isConnected ? sec.innerText : document.body.innerText).split('\n').map(l => l.trim()).filter(l => l && !before.has(l)).join(' | ').slice(0, 200);
  const t = document.body.innerText;
  return {url: location.href, hidden: !f || !f.isConnected || f.offsetHeight === 0, added,
          ok: /thank|success|been sent|received|in touch|get back to you/i.test(added), err: /error|invalid|failed|required|problem/i.test(added),
          forbidden: /^\s*(403|forbidden)/i.test(t)}; };
