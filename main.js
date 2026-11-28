document.querySelectorAll('.acc .row').forEach(function(b){b.addEventListener('click',function(){var it=b.parentNode,o=it.classList.contains('open');document.querySelectorAll('.acc .item').forEach(function(i){i.classList.remove('open');i.querySelector('.row').setAttribute('aria-expanded','false')});if(!o){it.classList.add('open');b.setAttribute('aria-expanded','true')}})});

/* LUNA contact form: name + email validation (plain JavaScript, no libraries).
   Phone (intl-tel-input) is not included yet.
   Needs the markup from form-markup.html and the styles from contact-form.css. */
(function () {
  'use strict';

  /* CONFIG */
  var CFG = {
    reorderNames: 'romanian',   // AUTO_REORDER_NAMES: "romanian" or "" to turn it off
    endpoint: ''                // empty = demo mode (no request is sent); e.g. '/api/contact'
  };

  var form = document.getElementById('contact-form');
  if (!form) return;
  if (form.getAttribute('data-endpoint')) CFG.endpoint = form.getAttribute('data-endpoint');

  /* ---------- Romanian and Moldovan first names (diacritics removed, lowercase) ---------- */
  var FIRST_NAMES = (
    'ana maria mariana marina elena ioana irina andreea alexandra cristina daniela diana laura mihaela simona raluca roxana oana alina adriana georgiana gabriela loredana monica nicoleta valentina viorica veronica victoria vasilica tatiana svetlana natalia nadia olga lilia liliana lidia larisa liubov ludmila ludmilla lucia luminita lenuta lavinia lorena lia lina livia margareta margarita marcela maricica marta melania mirela miruna nela nina noemi octavia otilia paula petronela polina rodica rozalia ruxandra sanda sabina sandra silvia sofia sonia stela stella steliana tamara teodora tereza valeria vera viorela violeta virginia zinaida zoia carmen camelia catalina claudia corina cornelia crina dana delia denisa doina dorina dumitrita eugenia emilia eva felicia flavia florentina florina florica geta gianina gina iuliana iulia ileana ina irena ionela isabela izabela jana jasmina lacramioara luiza madalina magda mara mariela marilena mirabela ofelia patricia paulina rebeca regina renata rita roberta ruth sara sidonia sorina stefania suzana tania teodosia tina vlada xenia zina anastasia angela angelica antonia aurelia aurora beatrice bianca brandusa camila clara cristiana crenguta elisabeta emanuela estera florenta gheorghita hortensia ilinca iustina leontina lucretia marioara nastasia nicolina oltea paraschiva profira speranta tudora ursula viviana zamfira ecaterina galina inga lilian liudmila oxana raisa rimma tatyana yulia yana viktoria alla anfisa antonina arina darina diana evghenia evelina ludmila nelli nelia valentina zinaida' +
    ' alexandru andrei adrian anton aurel bogdan cezar catalin ciprian claudiu constantin corneliu cosmin costel cristian dan daniel danut darius dinu dorin dragos dumitru eduard emil eugen fabian felix florin florian gabriel george gheorghe gelu grigore horia iacob ilie ioan ion ionel ionut iosif iulian laurentiu leonard liviu lucian marcel marian marin marius mihai mihail mircea nicolae nicu nelu octavian ovidiu paul petre petru petrisor radu razvan remus robert romeo sebastian sergiu silviu sorin stefan teodor tiberiu titus tudor valentin valeriu vasile victor viorel vlad vladimir vitalie zaharia alin alexe anatol anatolie andrian arcadie aurelian cornel costin cosmin dorel doru emanuel eusebiu fanel gheorghita gicu ghita ilarie ionut isidor larion lazar leontin lupu mitica nae neculai nistor nicusor ofelian onisim pavel petrica radu rares relu ronald sandu sava savu simion sorinel stelian teofil toma tomas traian tudorel valer vali vasilica vicentiu vitalie virgil viorica vladut zamfir' +
    ' serghei sergey sergei ivan igor oleg olexandr aleksandr alexei alexey andrey boris dmitri dmitrii dmitry evgheni evgeni eugeniu gennady ghenadie gheorghi iurie iuri yuri kirill kiril maxim nikolai nicolai nikita pavlo roman ruslan stanislav taras timofei vadim valeri vasili veaceslav viacheslav vitali vitalii vyacheslav oleksandr oleksii andrii bohdan denis denys artem artur arthur arcadi leonid leon lev anatoli arkadi gleb efim egor evgheni feodor fiodor ghenadi iaroslav ilia ilya konstantin lavrentii makar matvei mark miron mitrofan nazar nichita nikanor oleksandru platon prohor rostislav semion simion stepan svetoslav terentie timur trofim ustin valentin vasili vitalie zinovie' +
    ' сергей иван людмила ольга ирина елена анна мария светлана наталья татьяна александр андрей дмитрий михаил владимир николай виктор игорь олег руслан вадим максим юрий василий галина оксана вера надежда любовь лариса инна алла'
  ).split(/\s+/);
  var NAME_SET = {};
  FIRST_NAMES.forEach(function (n) { if (n) NAME_SET[strip(n)] = true; });

  function strip(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  function isKnownName(word) {
    var parts = word.split(/[-'’]/).filter(Boolean);
    return parts.length > 0 && parts.every(function (p) { return NAME_SET[strip(p)] === true; });
  }

  /* ---------- Disposable email domains ---------- */
  var DISPOSABLE = ('mailinator.com 10minutemail.com 10minutemail.net guerrillamail.com guerrillamail.net guerrillamail.org guerrillamail.biz guerrillamailblock.com sharklasers.com grr.la tempmail.com temp-mail.org temp-mail.io tempmail.net tempmailo.com tempail.com yopmail.com yopmail.net yopmail.fr throwawaymail.com trashmail.com trashmail.net trashmail.de getnada.com nada.email maildrop.cc mailnesia.com mailcatch.com mintemail.com mytemp.email dispostable.com fakeinbox.com fakemailgenerator.com emailondeck.com spamgourmet.com mohmal.com burnermail.io discard.email discardmail.com mail-temp.com tmail.ws tmpmail.org tmpmail.net moakt.com dropmail.me inboxkitten.com 33mail.com anonbox.net mailforspam.com spambox.us tempinbox.com jetable.org emailfake.com fakemail.net mailsac.com tempr.email minutemail.com owlymail.com').split(' ');

  var POPULAR = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'mail.ru', 'yandex.ru', 'mail.md'];
  var KNOWN_LABELS = ['gmail', 'yahoo', 'outlook', 'hotmail', 'icloud'];
  var LABEL_TYPOS = { gmial: 'gmail', gnail: 'gmail', gmali: 'gmail', gamil: 'gmail', gmaill: 'gmail', yaho: 'yahoo', yahooo: 'yahoo', hotmial: 'hotmail', outlok: 'outlook', iclod: 'icloud' };

  function lev(a, b) {
    var m = a.length, n = b.length, i, j, prev = [], cur;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  /* ---------- Name ---------- */
  function collapse(s) { return s.replace(/\s+/g, ' ').trim(); }

  function checkName(raw) {
    var v = collapse(raw);
    if (!v) return { msg: 'Enter your name.' };
    if (v.length < 2) return { msg: 'Your name needs at least 2 characters.' };
    if (v.length > 50) return { msg: 'Your name can have at most 50 characters.' };
    if (!/^[\p{L}\p{M}'’ \-]+$/u.test(v)) return { msg: 'Only letters, spaces, hyphens and apostrophes.' };
    if (!/^\p{L}/u.test(v) || !/\p{L}$/u.test(v)) return { msg: 'Start and end your name with a letter.' };
    return { ok: true };
  }

  function titleCase(s) {
    return s.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu, function (m, p, c) { return p + c.toUpperCase(); });
  }

  function normalizeName(raw) {
    var v = titleCase(collapse(raw));
    if (CFG.reorderNames === 'romanian' && checkName(v).ok) {
      var w = v.split(' ');
      if (w.length === 2 && !isKnownName(w[0]) && isKnownName(w[1])) v = w[1] + ' ' + w[0];
    }
    return v;
  }

  /* ---------- Email ---------- */
  function suggestDomain(dom) {
    var label = dom.split('.')[0];
    var rest = dom.slice(label.length);          // '' or '.xyz'
    var fixed = LABEL_TYPOS[label] || label;
    if (KNOWN_LABELS.indexOf(fixed) !== -1) {
      var ext = rest.replace(/^\./, '');
      if (rest === '' || ext === '') return fixed + '.com';
      if (ext === 'com') return fixed !== label ? fixed + '.com' : null;
      if (ext === 'c' || lev(ext, 'com') <= 1) return fixed + '.com';
      return fixed !== label ? fixed + rest : null;
    }
    if (POPULAR.indexOf(dom) !== -1) return null;
    var best = null, bd = 99;
    POPULAR.forEach(function (d) { var x = lev(dom, d); if (x < bd) { bd = x; best = d; } });
    return bd <= (dom.length >= 8 ? 2 : 1) ? best : null;
  }

  function suggestEmail(v) {
    var at = v.indexOf('@');
    if (at < 0) {
      for (var i = 0; i < POPULAR.length; i++) {
        var d = POPULAR[i];
        if (v.length > d.length && v.slice(-d.length) === d) return v.slice(0, v.length - d.length) + '@' + d;
      }
      return null;
    }
    var local = v.slice(0, at), dom = v.slice(at + 1);
    if (!local || !dom) return null;
    var fixed = suggestDomain(dom);
    return fixed && fixed !== dom ? local + '@' + fixed : null;
  }

  function checkEmail(raw) {
    var v = raw.trim().toLowerCase();
    if (!v) return { msg: 'Enter your email address.' };
    var ats = (v.match(/@/g) || []).length;
    var sug;
    if (ats === 0) {
      sug = suggestEmail(v);
      return sug ? { msg: 'Did you mean ' + sug + '?', suggest: sug } : { msg: 'The address must contain @.' };
    }
    if (ats > 1) return { msg: 'The address can contain only one @.' };
    var at = v.indexOf('@'), local = v.slice(0, at), dom = v.slice(at + 1);
    if (!local || !dom) return { msg: 'Add text before and after the @.' };
    if (!/^[a-z0-9._%+\-]+$/.test(local)) return { msg: 'Before the @ use Latin letters, digits and . _ % + -' };
    if (local.indexOf('..') !== -1 || local.charAt(0) === '.' || local.charAt(local.length - 1) === '.') return { msg: 'Dots cannot be doubled or placed at the start or end.' };
    sug = suggestEmail(v);
    if (sug) return { msg: 'Did you mean ' + sug + '?', suggest: sug };
    var labels = dom.split('.');
    var okLabels = labels.every(function (l) { return /^[a-z0-9]([a-z0-9\-]*[a-z0-9])?$/.test(l); });
    if (labels.length < 2 || !okLabels || !/^[a-z]{2,}$/.test(labels[labels.length - 1])) return { msg: 'The domain is incomplete.' };
    for (var i = 0; i < DISPOSABLE.length; i++) {
      if (dom === DISPOSABLE[i] || dom.slice(-(DISPOSABLE[i].length + 1)) === '.' + DISPOSABLE[i]) return { msg: 'Temporary email addresses are not accepted.' };
    }
    return { ok: true };
  }

  /* ---------- Fields ---------- */
  var btn = document.getElementById('send');
  var statusEl = document.getElementById('status');
  var honeypot = form.querySelector('input[name="website"]');
  var message = document.getElementById('f-msg');

  function makeField(key, check, normalize) {
    var wrap = form.querySelector('[data-field="' + key + '"]');
    return { key: key, wrap: wrap, input: wrap.querySelector('input'), msg: wrap.querySelector('.msg'), check: check, normalize: normalize };
  }
  var fields = [
    makeField('name', checkName, normalizeName),
    makeField('email', checkEmail, function (v) { return v.trim().toLowerCase(); })
  ];

  function show(f, res) {
    f.wrap.classList.remove('is-ok', 'is-err');
    f.input.removeAttribute('aria-invalid');
    f.msg.textContent = ''; f.msg.classList.remove('one-line');
    if (res === 'clear') return;
    if (res.ok) { f.wrap.classList.add('is-ok'); return; }
    f.wrap.classList.add('is-err');
    f.input.setAttribute('aria-invalid', 'true');
    if (res.suggest) {
      f.msg.classList.add('one-line');
      f.msg.appendChild(document.createTextNode('Did you mean '));
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sug'; b.textContent = res.suggest; b.title = res.suggest;
      f.msg.appendChild(b);
      f.msg.appendChild(document.createTextNode('?'));
    } else {
      f.msg.textContent = res.msg;
    }
  }

  function validate(f, display) {
    var res = f.check(f.input.value);
    if (display) show(f, res);
    return res;
  }

  function settle(f) {            // trim and fix the value, then show the result (used on blur, Enter and submit)
    f.input.value = f.normalize(f.input.value);
    return validate(f, true);
  }

  function updateButton() {
    var ok = fields.every(function (f) { return validate(f, false).ok; });
    btn.setAttribute('aria-disabled', ok ? 'false' : 'true');
    return ok;
  }

  fields.forEach(function (f, i) {
    f.input.addEventListener('input', function () { show(f, 'clear'); updateButton(); });
    f.input.addEventListener('change', updateButton);
    f.input.addEventListener('blur', function () { settle(f); updateButton(); });
    f.input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      var res = settle(f);
      updateButton();
      if (res.ok) { (fields[i + 1] ? fields[i + 1].input : message).focus(); }
    });
    f.msg.addEventListener('click', function (e) {
      if (!e.target.classList.contains('sug')) return;
      f.input.value = e.target.textContent;
      settle(f); updateButton(); f.input.focus();
    });
  });

  /* ---------- Submit ---------- */
  var submitting = false;

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = 'status' + (kind ? ' ' + kind : '');
  }

  function resetForm() {
    form.reset();
    fields.forEach(function (f) { show(f, 'clear'); });
    updateButton();
  }

  function send(payload) {
    if (!CFG.endpoint) {
      return new Promise(function (resolve) { setTimeout(resolve, 900); });   // demo mode
    }
    return fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;
    setStatus('');
    if (honeypot && honeypot.value) {                                  // bots: act as if it worked, send nothing
      resetForm(); setStatus('Thank you! Your message has been sent.', 'ok'); return;
    }
    var firstBad = null;
    fields.forEach(function (f) { if (!settle(f).ok && !firstBad) firstBad = f; });
    updateButton();
    if (firstBad) { firstBad.input.focus(); return; }

    submitting = true;
    btn.classList.add('loading');
    btn.setAttribute('aria-busy', 'true');
    send({ name: fields[0].input.value, email: fields[1].input.value, message: message.value.trim() })
      .then(function () {
        resetForm();
        setStatus('Thank you! Your message has been sent. We will get back to you soon.', 'ok');
      })
      .catch(function () {
        setStatus('Sending failed. Please try again.', 'err');
      })
      .then(function () {
        submitting = false;
        btn.classList.remove('loading');
        btn.removeAttribute('aria-busy');
        updateButton();
      });
  });

  /* Back button on phones: the page can come back from the cache with the button stuck in loading */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      submitting = false;
      btn.classList.remove('loading');
      btn.removeAttribute('aria-busy');
      updateButton();
    }
  });
  window.addEventListener('load', updateButton);
  updateButton();

  window.__lunaForm = { names: Object.keys(NAME_SET).length, disposable: DISPOSABLE.length };
})();

/* Video modal with slider. Opens from the hero "Watch the video" button; plays the active video automatically (muted, looping);
   prev/next buttons, dots, arrow keys and swipe change the video; X / Esc / click outside close it. */
(function () {
  var modal = document.getElementById('video-modal');
  var slider = document.getElementById('video-slider');
  var track = document.getElementById('video-track');
  var closeBtn = document.getElementById('video-close');
  var prevBtn = document.getElementById('video-prev');
  var nextBtn = document.getElementById('video-next');
  var dotsBox = document.getElementById('video-dots');
  var note = document.getElementById('video-note');
  var trigger = document.querySelector('.video button');
  if (!modal || !slider || !trigger) return;

  var slides = Array.prototype.slice.call(track.querySelectorAll('.vslide'));
  var videos = slides.map(function (s) { return s.querySelector('video'); });
  var dots = [], idx = 0;
  if (slides.length < 2) modal.classList.add('single');

  slides.forEach(function (s, i) {
    var d = document.createElement('button');
    d.type = 'button'; d.className = 'vdot'; d.setAttribute('aria-label', 'Video ' + (i + 1) + ' of ' + slides.length);
    d.addEventListener('click', function () { go(i); });
    dotsBox.appendChild(d); dots.push(d);
  });

  function fail() { if (note) note.hidden = false; }
  function attach(v, mp4, webm) {
    [[webm, 'video/webm'], [mp4, 'video/mp4']].forEach(function (t) {   /* smaller WebM first, MP4 for Safari */
      if (!t[0]) return;
      var s = document.createElement('source'); s.src = t[0]; s.type = t[1]; v.appendChild(s);
    });
    v.load();
    if (videos[idx] === v) play(v);
  }
  function load(v) {   /* each video is loaded only when it is first shown */
    if (v.getAttribute('data-ready')) return;
    var ps = v.getAttribute('data-poster'); if (ps && !v.getAttribute('poster')) v.setAttribute('poster', ps);   /* poster is fetched only when the video is first shown */
    v.setAttribute('data-ready', '1');
    v.addEventListener('error', fail, true);   /* <source> errors do not bubble, so capture */
    var mp4 = v.getAttribute('data-mp4'), webm = v.getAttribute('data-webm');
    if (mp4 && mp4.indexOf('data:') === 0) {   /* standalone page: video embedded in the file */
      fetch(mp4).then(function (r) { return r.blob(); }).then(function (b) { attach(v, URL.createObjectURL(b), null); }).catch(fail);
    } else attach(v, mp4, webm);
  }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () { /* autoplay blocked: poster stays, tap the video */ }); }

  function go(n, silent) {
    idx = (n + slides.length) % slides.length;
    note.hidden = true;
    videos.forEach(function (v, i) { if (i !== idx) { v.pause(); v.currentTime = 0; } });
    slider.classList.toggle('is-portrait', slides[idx].getAttribute('data-ar') === '9/16');
    track.style.transform = 'translateX(' + (-idx * 100) + '%)';
    slides.forEach(function (s, i) { s.setAttribute('aria-hidden', i === idx ? 'false' : 'true'); });
    dots.forEach(function (d, i) { if (i === idx) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    var v = videos[idx];
    load(v);
    if (v.querySelector('source')) { v.currentTime = 0; play(v); }
  }

  function open() {
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    document.body.classList.add('vopen');
    go(0);
    closeBtn.focus();
  }
  function close() {
    videos.forEach(function (v) { v.pause(); v.currentTime = 0; });
    document.body.classList.remove('vopen');
    if (modal.open) modal.close ? modal.close() : modal.removeAttribute('open');
    trigger.focus();
  }

  trigger.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function () { go(idx - 1); });
  nextBtn.addEventListener('click', function () { go(idx + 1); });
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });   /* click on the dark area */
  modal.addEventListener('cancel', function (e) { e.preventDefault(); close(); });      /* Esc */
  modal.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
  });
  videos.forEach(function (v) { v.addEventListener('click', function () { v.paused ? play(v) : v.pause(); }); });

  /* swipe */
  var x0 = null;
  slider.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  slider.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1));
  });
  slider.addEventListener('pointercancel', function () { x0 = null; });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) videos[idx].pause(); else if (modal.open) play(videos[idx]);
  });
})();

/* About Us: "Learn More" / "Show Less" expands the extra text in place. */
(function () {
  var btn = document.querySelector('#about .link');
  var box = document.getElementById('about-more');
  if (!btn || !box) return;
  btn.addEventListener('click', function () {
    var open = !box.classList.contains('open');
    box.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? 'Show Less' : 'Learn More';
  });
})();

/* Mobile menu: hamburger toggles the nav panel; closes on link tap, Escape, outside tap or when the screen widens. */
(function () {
  var btn = document.querySelector('.burger');
  var list = document.getElementById('nav-links');
  if (!btn || !list) return;
  function set(open) {
    list.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { set(!list.classList.contains('open')); });
  list.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && list.classList.contains('open')) { set(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (list.classList.contains('open') && !e.target.closest('.nav')) set(false); });
  window.matchMedia('(min-width:561px)').addEventListener('change', function (m) { if (m.matches) set(false); });
})();

/* Interactive map (Leaflet + OpenStreetMap tiles, darkened with CSS). The static picture and pin stay as the fallback:
   they remain visible if the script, the tiles or JavaScript itself fail to load.
   The pin position and the popup text come from the same data attributes / address text shown in Contact. */
(function () {
  var box = document.querySelector('.map[data-lat]');
  if (!box) return;
  var lat = parseFloat(box.getAttribute('data-lat'));
  var lng = parseFloat(box.getAttribute('data-lng'));
  var zoom = parseInt(box.getAttribute('data-zoom') || '17', 10);
  if (isNaN(lat) || isNaN(lng)) return;
  var started = false;
  var CDN = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';

  function load(cb) {
    if (window.L && window.L.map) return cb();
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = CDN + 'leaflet.css';
    document.head.appendChild(css);
    var js = document.createElement('script');
    js.src = CDN + 'leaflet.js';
    js.onload = cb;
    js.onerror = function () {};            /* fallback picture stays */
    document.head.appendChild(js);
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function init() {
    if (started) return;
    started = true;
    load(function () {
      var L = window.L;
      var live = document.createElement('div');
      live.className = 'live';
      live.setAttribute('role', 'region');
      live.setAttribute('aria-label', 'Interactive map: LUNA Salon');
      box.appendChild(live);

      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
      var touch = !!(L.Browser && L.Browser.mobile);
      var map = L.map(live, {
        center: [lat, lng], zoom: zoom, minZoom: 12, maxZoom: 19,
        scrollWheelZoom: false,               /* the page keeps scrolling; wheel zoom switches on after a click */
        dragging: !touch,                     /* one finger scrolls the page on phones; pinch and the +/- buttons zoom */
        tap: false, zoomAnimation: !reduce, fadeAnimation: !reduce, markerZoomAnimation: !reduce
      });

      var ok = 0, bad = 0;
      var tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, className: 'dark-tiles',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      tiles.on('tileload', function () { ok++; if (ok === 1) box.classList.add('is-live'); });
      tiles.on('tileerror', function () {
        bad++;
        if (!ok && bad > 4) { box.classList.remove('is-live'); if (live.parentNode) live.parentNode.removeChild(live); map.remove(); }
      });

      var addrEl = document.querySelector('[data-address]');
      var tmp = document.createElement('div');
      if (addrEl) tmp.innerHTML = addrEl.innerHTML.replace(/<br\s*\/?>/gi, ' ');
      var addr = tmp.textContent.replace(/\s+/g, ' ').trim();
      var pin = '<svg width="36" height="36" viewBox="0 0 32 32" fill="none" stroke="#EF764E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 28s9-8 9-15a9 9 0 0 0-18 0c0 7 9 15 9 15z" fill="#0C0606"></path><circle cx="16" cy="13" r="3"></circle></svg>';
      var marker = L.marker([lat, lng], {
        icon: L.divIcon({ className: 'luna-pin', html: pin, iconSize: [36, 36], iconAnchor: [18, 34], popupAnchor: [0, -34] }),
        title: 'LUNA Salon', alt: 'LUNA Salon'
      }).addTo(map);
      var link = 'https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng;
      marker.bindPopup('<strong>LUNA Salon</strong><br>' + esc(addr) + '<br><a href="' + link + '" target="_blank" rel="noopener">Open in Maps</a>', { closeButton: false, autoPanPadding: [16, 16] });

      map.on('focus', function () { map.scrollWheelZoom.enable(); });
      map.on('blur', function () { map.scrollWheelZoom.disable(); });
      map.on('click', function () { map.scrollWheelZoom.enable(); });
    });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { io.disconnect(); init(); }
    }, { rootMargin: '300px 0px' });
    io.observe(box);
  } else {
    init();
  }
})();

/* Benefits: reveal on scroll (once). Cards in the same row get a short stagger; each icon's lines draw themselves. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('js-reveal')) return;          /* set in <head> only when IntersectionObserver exists and motion is allowed */
  var items = [].slice.call(document.querySelectorAll('[data-reveal]'));
  [].forEach.call(document.querySelectorAll('.benefits .icon *'), function (el) { el.setAttribute('pathLength', '1'); });
  var cols = 1;
  var grid = document.querySelector('.benefits');
  if (grid) cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length || 1;
  items.forEach(function (el) {
    var isCard = el.classList.contains('card');
    var idx = isCard ? [].indexOf.call(grid.children, el) : 0;
    el.style.setProperty('--d', (isCard ? (idx % cols) * 0.09 + 0.1 : 0) + 's');
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

/* Benefits cards in a translated page (Chrome, Edge, Firefox translation): keep every title on one line and every text on 3 lines,
   by finding one common font size that fits all four cards. Does nothing while the page is in English. */
(function () {
  var root = document.documentElement, grid = document.querySelector('.benefits');
  if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.card'));
  var H = { max: 28, min: 20 }, P = { max: 15, min: 12, lines: 3 }, timer = null;

  function translated() {
    if (root.classList.contains('translated-ltr') || root.classList.contains('translated-rtl')) return true;
    var l = (root.getAttribute('lang') || 'en').toLowerCase();
    return !/^en(-|$)/.test(l);
  }
  function setSizes(h, p) {
    cards.forEach(function (c) { c.querySelector('h3').style.fontSize = h + 'px'; c.querySelector('p').style.fontSize = p + 'px'; });
  }
  function titlesFit() {
    return cards.every(function (c) {
      var cs = getComputedStyle(c), room = c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return c.querySelector('h3').getBoundingClientRect().width <= room + 0.5;
    });
  }
  function textsFit() {
    return cards.every(function (c) {
      var p = c.querySelector('p'), cs = getComputedStyle(p), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
      return Math.round(p.getBoundingClientRect().height / lh) <= P.lines;
    });
  }
  function fit() {
    if (!translated()) {
      root.classList.remove('fit-text');
      cards.forEach(function (c) { c.querySelector('h3').style.fontSize = ''; c.querySelector('p').style.fontSize = ''; });
      return;
    }
    root.classList.add('fit-text');
    var h = H.max, p = P.max;
    setSizes(h, p);
    while (!titlesFit() && h > H.min) { h -= 0.5; setSizes(h, p); }
    while (!textsFit() && p > P.min) { p -= 0.25; setSizes(h, p); }
  }
  var mo = new MutationObserver(schedule);
  function watch() {
    mo.observe(root, { attributes: true, attributeFilter: ['lang', 'class'] });
    mo.observe(grid, { childList: true, subtree: true, characterData: true });
  }
  function run() { mo.disconnect(); fit(); watch(); }
  function schedule() { clearTimeout(timer); timer = setTimeout(run, 150); }
  window.addEventListener('resize', schedule);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  watch();
})();
