/* Password gate for the full case study view.
   This only keeps casual readers on the quick read. The full content is still in the page,
   so anyone who opens the page source can read it. */
(function () {
  var PASSWORD = 'qwerty';
  var KEY = 'cs-full-unlocked';

  function unlocked() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function remember() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }

  var css = '' +
    '.gate-overlay{position:fixed;inset:0;z-index:2000;background:rgba(31,31,31,.5);display:flex;align-items:center;justify-content:center;padding:20px}' +
    '.gate-overlay[hidden]{display:none}' +
    '.gate-card{position:relative;width:100%;max-width:440px;background:#fff;border:2px solid #1f1f1f;border-radius:24px;box-shadow:6px 6px 0 #1f1f1f;padding:32px;display:flex;flex-direction:column;gap:14px}' +
    '.gate-card h2{font-family:"Bricolage Grotesque",system-ui,sans-serif;font-weight:800;font-size:28px;line-height:1.15;color:#1f1f1f}' +
    '.gate-card p{font:400 16px/1.5 Ubuntu,system-ui,sans-serif;color:#3c3c3c}' +
    '.gate-card label{font:500 14px/1.4 Ubuntu,system-ui,sans-serif;color:#f37220;letter-spacing:.04em}' +
    '.gate-card input{height:52px;border:2px solid #1f1f1f;border-radius:14px;padding:0 16px;font:400 17px Ubuntu,system-ui,sans-serif;color:#1f1f1f;outline:none}' +
    '.gate-card input:focus{box-shadow:3px 3px 0 #1f1f1f}' +
    '.gate-card .gate-go{height:52px;border:2px solid #1f1f1f;border-radius:999px;background:#1f1f1f;color:#fff;font:500 17px Ubuntu,system-ui,sans-serif;cursor:pointer;transition:background .2s,transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s cubic-bezier(.34,1.56,.64,1)}' +
    '.gate-card .gate-go:hover{background:#fff0a3;color:#1f1f1f;transform:translate(-3px,-3px);box-shadow:4px 4px 0 #1f1f1f}' +
    '.gate-card .gate-x{transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s cubic-bezier(.34,1.56,.64,1)}' +
    '.gate-card .gate-x:hover{transform:translate(-2px,-2px);box-shadow:3px 3px 0 #1f1f1f}' +
    '.gate-card .gate-err{font:500 14px/1.4 Ubuntu,system-ui,sans-serif;color:#b23b2e;min-height:20px}' +
    '.gate-card .gate-ask{font:400 15px/1.5 Ubuntu,system-ui,sans-serif;color:#576671}' +
    '.gate-card .gate-ask a{color:#1f1f1f;text-underline-offset:3px}' +
    '.gate-card .gate-x{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:2px solid #1f1f1f;background:#fff;font:500 18px/1 Ubuntu,system-ui,sans-serif;cursor:pointer}' +
    '.q-nda{text-align:center;margin-top:12px;font:400 15px/1.5 Ubuntu,system-ui,sans-serif;color:#576671}' +
    '.gate-card button:focus-visible,.gate-card a:focus-visible{outline:2px solid #f37220;outline-offset:2px}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var overlay = document.createElement('div');
  overlay.className = 'gate-overlay';
  overlay.hidden = true;
  overlay.innerHTML =
    '<form class="gate-card" role="dialog" aria-modal="true" aria-labelledby="gateTitle" novalidate>' +
      '<button type="button" class="gate-x" aria-label="Close">&times;</button>' +
      '<h2 id="gateTitle">Full case study</h2>' +
      '<p>Parts of this work are under NDA, so the full case study is password protected. Enter the password to read it.</p>' +
      '<label for="gatePw">Password</label>' +
      '<input id="gatePw" type="password" autocomplete="off" spellcheck="false">' +
      '<p class="gate-err" id="gateErr" aria-live="polite"></p>' +
      '<button type="submit" class="gate-go">Unlock</button>' +
      '<p class="gate-ask">Don’t have it? <a href="mailto:somya_b@design.iitr.ac.in?subject=Portfolio%20password">Email me</a> and I’ll share it.</p>' +
    '</form>';
  document.body.appendChild(overlay);

  var form = overlay.querySelector('form'), input = overlay.querySelector('#gatePw'), err = overlay.querySelector('#gateErr');
  var pending = null, lastFocus = null;

  function close() {
    overlay.hidden = true; pending = null; err.textContent = ''; input.value = '';
    if (lastFocus) lastFocus.focus();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (input.value.trim().toLowerCase() === PASSWORD) {
      remember();
      var fn = pending; close();
      if (fn) fn();
    } else {
      err.textContent = input.value ? 'That password didn’t work. Try again.' : 'Enter the password first.';
      input.select();
    }
  });
  input.addEventListener('input', function () { err.textContent = ''; });
  overlay.querySelector('.gate-x').addEventListener('click', close);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function (e) { if (!overlay.hidden && e.key === 'Escape') close(); });

  /* Run fn now if already unlocked, otherwise ask for the password first. */
  window.csGate = function (fn) {
    if (unlocked()) { fn(); return; }
    pending = fn; lastFocus = document.activeElement;
    overlay.hidden = false; err.textContent = '';
    setTimeout(function () { input.focus(); }, 30);
  };
  window.csUnlocked = unlocked;

  /* a short note under the quick read's "Read the full case study" button */
  document.querySelectorAll('.q-cta').forEach(function (cta) {
    var note = document.createElement('p');
    note.className = 'q-nda';
    note.textContent = 'Password protected, as parts of this work are under NDA.';
    cta.insertAdjacentElement('afterend', note);
  });
})();
