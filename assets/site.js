/* ==========================================================================
   TATIYO — site.js
   Badhi pages par load thay chhe (<script src=".../assets/site.js" defer>).
   Koi external library nathi – pure vanilla JavaScript.

   FILE NO NAKSHO:
   01. Setup & helpers
   02. Text split         – [data-split] headings ne word/letter animation
   03. Scroll reveal      – .reveal, .reveal-img, .rule, [data-split]
   04. Loader             – home page intro (ek var per session)
   05. Header             – scrolled / hide-on-scroll
   06. Mobile menu
   07. Parallax + progress bar + back-to-top
   08. Counters           – [data-count]
   09. Rail (carousel)    – drag + prev/next buttons
   10. Custom cursor + magnetic buttons
   11. Page transition    – link click par curtain
   12. Contact form       – validation + mailto + prefill
   13. Boot               – badhu start kare
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     01. SETUP & HELPERS
     ------------------------------------------------------------------------ */
  var doc = document.documentElement;
  var body = document.body;
  window.__tatiyo = true; // <head> no failsafe check: JS chali gayu e batave chhe

  /** querySelectorAll ne array ma fervi aape */
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /** User "reduce motion" ma hoy to animation ochhi/band */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Linear interpolation (smooth cursor mate) */
  function lerp(a, b, t) { return a + (b - a) * t; }


  /* ------------------------------------------------------------------------
     02. TEXT SPLIT
     <h2 data-split>Hello world</h2>        → word by word
     <div data-split="chars">TATIYO</div>   → letter by letter
     <br> ane <em> jeva inner tags sachvay chhe.
     Har word ne --i (index) male chhe jethi CSS stagger delay aape.
     ------------------------------------------------------------------------ */
  function splitElement(el) {
    var mode = el.getAttribute('data-split');
    var index = 0;

    /** ek word ne mask-span ma lapeto */
    function makeWord(text) {
      var w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.style.setProperty('--i', index++);
      inner.textContent = text;
      w.appendChild(inner);
      return w;
    }

    /** node tree ne recursive rite split kare */
    function process(node) {
      var frag = document.createDocumentFragment();
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) { // text node
          if (mode === 'chars') {
            child.textContent.split('').forEach(function (ch) {
              frag.appendChild(ch === ' ' ? document.createTextNode(' ') : makeWord(ch));
            });
          } else {
            child.textContent.split(/(\s+)/).forEach(function (part) {
              if (!part) return;
              frag.appendChild(/^\s+$/.test(part) ? document.createTextNode(' ') : makeWord(part));
            });
          }
        } else if (child.nodeType === 1) { // element (br, em, span...)
          if (child.tagName === 'BR') { frag.appendChild(child.cloneNode()); }
          else {
            var clone = child.cloneNode(false);
            clone.appendChild(process(child));
            frag.appendChild(clone);
          }
        }
      });
      return frag;
    }

    var label = el.textContent.replace(/\s+/g, ' ').trim();
    var result = process(el);
    el.setAttribute('aria-label', label); // screen-reader ne poru text
    el.textContent = '';
    el.appendChild(result);
    el.classList.add('is-split');
  }


  /* ------------------------------------------------------------------------
     03. SCROLL REVEAL
     IntersectionObserver jyare element screen par aave tyare .is-in class lagave.
     CSS e class thi animation chalave chhe.
     ------------------------------------------------------------------------ */
  var revealObserver = null;
  var pendingImgs = []; // .reveal-img elements je haju animate nathi thaya

  /**
   * Image reveal (.reveal-img) clip-path thi chhupayeli hoy chhe, etle
   * IntersectionObserver temno area dekhi shakto nathi. Etle scroll position
   * thi j check karie chhie (onScroll ma pan chale chhe).
   */
  function checkImages() {
    if (!pendingImgs.length) return;
    var vh = window.innerHeight;
    pendingImgs = pendingImgs.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) { el.classList.add('is-in'); return false; }
      return true;
    });
  }

  function startReveal() {
    var targets = $$('[data-split], .reveal, .rule');
    pendingImgs = $$('.reveal-img');
    pendingImgs.forEach(function (t) {
      var d = t.getAttribute('data-delay');
      if (d) t.style.setProperty('--d', d + 'ms');
    });

    // Jo browser IntersectionObserver na support kare to badhu ek sathe batavo
    if (!('IntersectionObserver' in window) || reduceMotion) {
      targets.concat(pendingImgs).forEach(function (t) { t.classList.add('is-in'); });
      pendingImgs = [];
      return;
    }

    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target); // ek j var animate thay
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    checkImages(); // je images pehla thi j screen par chhe te turant
    targets.forEach(function (t) {
      // data-delay="200" → 200ms delay (CSS variable --d)
      var d = t.getAttribute('data-delay');
      if (d) t.style.setProperty('--d', d + 'ms');
      revealObserver.observe(t);
    });
  }


  /* ------------------------------------------------------------------------
     04. LOADER (home page)
     Pehli visit par intro animation; pachhi session ma skip thay chhe.
     ------------------------------------------------------------------------ */
  function runLoader(done) {
    var loader = document.querySelector('.loader');
    if (!loader) { done(); return; }

    var seen = false;
    try { seen = sessionStorage.getItem('tatiyo-seen') === '1'; } catch (e) { /* private mode */ }

    if (seen || reduceMotion) { // pachhi ni visit: turant hatavo
      loader.parentNode.removeChild(loader);
      done();
      return;
    }

    body.classList.add('is-loading');
    setTimeout(function () {
      loader.classList.add('done');                    // slide up
      setTimeout(function () {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
        body.classList.remove('is-loading');
        try { sessionStorage.setItem('tatiyo-seen', '1'); } catch (e) { }
      }, 1000);
      setTimeout(done, 450);                           // hero animation thodi vaar pehla chalu
    }, 1900);
  }


  /* ------------------------------------------------------------------------
     05. HEADER – scroll par background + niche scroll par chhupai jay
     ------------------------------------------------------------------------ */
  var header = document.querySelector('.header');
  var lastY = 0;

  function updateHeader(y) {
    if (!header) return;
    header.classList.toggle('scrolled', y > 40);
    var menuOpen = body.classList.contains('menu-open');
    // niche scroll karo to chhupavo, upar scroll karo to batavo
    header.classList.toggle('hide', !menuOpen && y > 500 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove('hide');
    lastY = y;
  }


  /* ------------------------------------------------------------------------
     06. MOBILE MENU
     ------------------------------------------------------------------------ */
  function initMenu() {
    var burger = document.querySelector('.burger');
    var menu = document.querySelector('.menu');
    if (!burger || !menu) return;

    function setOpen(open) {
      body.classList.toggle('menu-open', open);
      body.classList.toggle('is-locked', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    }

    burger.addEventListener('click', function () { setOpen(!body.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    // desktop size par aavo to menu band
    window.addEventListener('resize', function () { if (window.innerWidth > 1024) setOpen(false); });
  }


  /* ------------------------------------------------------------------------
     07. PARALLAX + PROGRESS BAR + BACK TO TOP
     Ek j requestAnimationFrame loop – scroll par j chale (performance saru).
     [data-speed="0.1"] vala .parallax elements ne scroll par halave chhe.
     ------------------------------------------------------------------------ */
  var parallaxEls = [];
  var progressBar = null;
  var toTop = null;
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset || doc.scrollTop;
      var vh = window.innerHeight;

      updateHeader(y);
      checkImages();

      // progress bar
      if (progressBar) {
        var max = doc.scrollHeight - vh;
        progressBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      }
      // back to top button
      if (toTop) toTop.classList.toggle('show', y > vh * 1.2);

      // parallax
      if (!reduceMotion) {
        parallaxEls.forEach(function (el) {
          var parent = el.parentElement;
          var rect = parent.getBoundingClientRect();
          if (rect.bottom < -200 || rect.top > vh + 200) return; // screen ni bahar ho to skip
          var speed = parseFloat(el.getAttribute('data-speed')) || 0.08;
          var offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
          var limit = rect.height * 0.085;                       // headroom (CSS: 9%) thi vadhe nahi
          offset = Math.max(-limit, Math.min(limit, offset));
          el.style.setProperty('--py', offset.toFixed(1) + 'px');
        });
      }
      ticking = false;
    });
  }

  function initScroll() {
    parallaxEls = $$('.parallax');
    progressBar = document.querySelector('.progress');
    toTop = document.querySelector('.totop');
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }


  /* ------------------------------------------------------------------------
     08. COUNTERS – <span data-count="1974">0</span>
     Screen par aave tyare 0 thi number sudhi gane chhe.
     ------------------------------------------------------------------------ */
  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;

    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var start = null, dur = 2200;
      function frame(t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 4);           // ease-out
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || ''); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }


  /* ------------------------------------------------------------------------
     09. RAIL (horizontal carousel) – mouse drag + prev/next buttons
     HTML: <div class="rail" data-rail> ... </div>
           <button data-rail-prev> / <button data-rail-next>
     ------------------------------------------------------------------------ */
  function initRail() {
    var rail = document.querySelector('[data-rail]');
    if (!rail) return;

    var down = false, startX = 0, startScroll = 0, moved = false;

    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;           // touch ma native scroll chale
      down = true; moved = false; startX = e.clientX; startScroll = rail.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; rail.classList.add('dragging'); }
      rail.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false; rail.classList.remove('dragging');
    });
    // drag pachhi accidental click na thay
    rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });

    function step(dir) {
      var card = rail.querySelector('.card');
      var amount = card ? card.getBoundingClientRect().width + 24 : 340;
      rail.scrollBy({ left: dir * amount, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    var prev = document.querySelector('[data-rail-prev]');
    var next = document.querySelector('[data-rail-next]');
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
  }


  /* ------------------------------------------------------------------------
     10. CUSTOM CURSOR + MAGNETIC BUTTONS (fakt mouse device par)
     [data-cursor="View"] vala element par cursor moto thay ane text batave.
     ------------------------------------------------------------------------ */
  function initCursor() {
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || reduceMotion) return;

    var el = document.createElement('div');
    el.className = 'cursor';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span></span>';
    body.appendChild(el);
    var label = el.firstChild;

    var tx = -100, ty = -100, x = -100, y = -100;
    document.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; el.classList.add('on'); });
    document.addEventListener('mouseleave', function () { el.classList.remove('on'); });

    (function loop() {
      x = lerp(x, tx, 0.18); y = lerp(y, ty, 0.18);
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      requestAnimationFrame(loop);
    })();

    $$('[data-cursor]').forEach(function (t) {
      t.addEventListener('mouseenter', function () { label.textContent = t.getAttribute('data-cursor'); el.classList.add('big'); });
      t.addEventListener('mouseleave', function () { el.classList.remove('big'); });
    });

    // Magnetic buttons: mouse najik aave to button thodu kheenchay
    $$('.btn, .round').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }


  /* ------------------------------------------------------------------------
     11. PAGE TRANSITION
     Internal link click → curtain upar aave → pachhi navigate.
     mailto:, tel:, #anchor, new-tab, ctrl/cmd-click par kai nathi karta.
     ------------------------------------------------------------------------ */
  function initTransitions() {
    if (reduceMotion) return;
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|sms:|javascript:)/i.test(href)) return;
      if (a.protocol !== location.protocol || a.host !== location.host) return; // external link
      // same page + hash only
      if (a.pathname === location.pathname && a.hash) return;

      e.preventDefault();
      body.classList.add('leaving');
      setTimeout(function () { window.location.href = a.href; }, 520);
    });
    // Back button (bfcache) thi pacha aavo to curtain hatavo
    window.addEventListener('pageshow', function (e) { if (e.persisted) body.classList.remove('leaving'); });
  }


  /* ------------------------------------------------------------------------
     12. CONTACT FORM
     Static site chhe (server nathi) etle form submit par user na email app
     ma taiyar email khule chhe (mailto:). Validation JS thi thay chhe.
     URL ?piece=Chair%20study%2001 hoy to message pre-fill thay chhe.
     ------------------------------------------------------------------------ */
  function initForm() {
    var form = document.querySelector('[data-enquiry]');
    if (!form) return;

    var EMAIL = 'sales@tatiyo.com';
    var status = form.querySelector('.form__status');

    // Product page thi enquiry prefill
    try {
      var piece = new URLSearchParams(window.location.search).get('piece');
      if (piece) {
        var msg = form.querySelector('[name="message"]');
        var type = form.querySelector('[name="type"]');
        if (msg && !msg.value) {
          msg.value = 'Hello TATIYO team, I would like to enquire about ' + piece + '.';
        }
        if (type) type.value = 'Product enquiry';
      }
    } catch (e) {}

    function setInvalid(field, bad) {
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.toggle('invalid', bad);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = form.elements.name;
      var email = form.elements.email;
      var phone = form.elements.phone;
      var type = form.elements.type;
      var message = form.elements.message;

      var okName = name.value.trim().length > 1;
      var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      var okMsg = message.value.trim().length > 4;

      setInvalid(name, !okName);
      setInvalid(email, !okEmail);
      setInvalid(message, !okMsg);

      if (!(okName && okEmail && okMsg)) {
        status.textContent = 'Please check the highlighted fields.';
        return;
      }

      var subject = 'TATIYO enquiry – ' +
        (type.value || 'General') + ' – ' + name.value.trim();

      var body =
        'Name: ' + name.value.trim() + '\n' +
        'Email: ' + email.value.trim() + '\n' +
        'Phone: ' + (phone.value.trim() || '-') + '\n' +
        'Type: ' + (type.value || '-') + '\n\n' +
        message.value.trim();

      var mailtoUrl =
        'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      // Mobile: native email application.
      var isMobile =
        /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        (window.matchMedia &&
         window.matchMedia('(pointer: coarse)').matches);

      if (isMobile) {
        status.textContent = 'Opening your email app...';
        window.location.href = mailtoUrl;
        return;
      }

      // Desktop: open a prefilled Gmail compose window.
      var gmailUrl =
        'https://mail.google.com/mail/?view=cm&fs=1' +
        '&to=' + encodeURIComponent(EMAIL) +
        '&su=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      var gmailTab = window.open(gmailUrl, '_blank');

      if (gmailTab) {
        try {
          gmailTab.opener = null;
        } catch (e) {}
        status.textContent =
          'Your enquiry is ready in Gmail. Please review and press Send.';
      } else {
        status.textContent = 'Pop-up blocked. ';
        var link = document.createElement('a');
        link.href = gmailUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Click here to open Gmail';
        status.appendChild(link);
      }
    });

    // Typing karta error remove
    $$('input, textarea', form).forEach(function (field) {
      field.addEventListener('input', function () {
        setInvalid(field, false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     13. BOOT – badhu ahin thi chalu thay chhe
     ------------------------------------------------------------------------ */
  function boot() {
    // footer ma year automatic
    $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

    // text split pehla (jethi flash na thay)
    $$('[data-split]').forEach(splitElement);

    initMenu();
    initScroll();
    initCounters();
    initRail();
    initCursor();
    initTransitions();
    initForm();

    // loader pachhi reveal animations chalu
    runLoader(function () {
      body.classList.add('is-ready');
      startReveal();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
