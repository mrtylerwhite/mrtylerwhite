/**
 * scroll-reveal.js: one reveal-on-scroll for the whole site.
 *
 * Every block below the fold starts soft and slightly low, then sharpens into place as it enters the
 * viewport. Blocks that arrive together are staggered. Runs once per block.
 *
 * Left alone: heroes, nav and footer, anything already on screen, and components with their own entrance
 * (.ds-enter, chats, dashboards, dot drawings, marquees). To opt a block out, add data-no-reveal.
 * Nothing is hidden unless this script runs; it does nothing for reduced-motion visitors.
 */
(function () {
  'use strict';
  if (window.__dsReveal) return;
  window.__dsReveal = true;

  var HERO = '[class*="hero"], .letter__header';
  var SKIP = HERO + ', header, nav, footer, script, style, template, noscript, dialog, [hidden], [data-no-reveal], .ds-enter, .cs-chat, .cs-dash, [class*="marquee"], [class*="cookie"], [class*="consent"]';
  var TEXT = /^(P|H[1-6]|FIGURE|IMG|PICTURE|VIDEO|IFRAME|FORM|A|BUTTON|TABLE|BLOCKQUOTE|DETAILS|PRE|DL|HR|SVG|LABEL|FIELDSET|ASIDE)$/i;
  // Case studies name their blocks, so the cadence is exact there.
  var STUDY = '.cs-stats > *, .cs-note, .cs-tldr__item, .cs__body > *:not(.cs-tldr):not(.cs-chat):not(.cs-dash):not(.cs-media--grid), .cs__body > .cs-media--grid > *, .letter__author, .cs-more > h2, .cs-card';
  var MEDIA = 'figure, picture, img, video, iframe, .cs-media, .cs-shot, .cs-card';

  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var still = !('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Older markup: hidden by CSS until revealed. Heroes keep that; elsewhere this script takes over.
  each(document.querySelectorAll('.et_animated'), function (el) { el.classList.remove('et_animated'); });
  each(document.querySelectorAll('.ds-reveal'), function (el) {
    if (!still && el.closest(HERO)) {
      requestAnimationFrame(function () { el.classList.add('ds-revealed'); });
    } else {
      el.classList.remove('ds-reveal');
    }
  });
  if (still) return;

  var css = document.createElement('style');
  css.textContent =
    '.rv-hold{opacity:0!important}' +
    '.rv-rise{animation:rv-rise .9s cubic-bezier(.22,1,.36,1) var(--rv-d,0ms) both!important}' +
    '.rv-rise--media{animation-name:rv-media!important;animation-duration:1.1s!important}' +
    '@keyframes rv-rise{from{opacity:0;filter:blur(10px);transform:translateY(18px)}}' +
    '@keyframes rv-media{from{opacity:0;filter:blur(14px);transform:translateY(28px) scale(.975)}}' +
    '@media print{.rv-hold{opacity:1!important}}';
  document.head.appendChild(css);

  // Walk down to the pieces a reader sees as one thing: a heading, a paragraph, a card, a picture.
  function collect(node, out) {
    each(node.children, function (el) {
      if (el.matches(SKIP)) return;
      var h = el.offsetHeight === undefined ? el.getBoundingClientRect().height : el.offsetHeight;
      if (!h) return;
      var s = getComputedStyle(el);
      if (s.position === 'fixed' || s.position === 'sticky' || s.display === 'contents') { if (s.display === 'contents') collect(el, out); return; }
      if (s.position === 'absolute') return;                                  // decoration: moves with its parent
      var wide = el.offsetWidth >= innerWidth * .97;
      var scroller = /auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 20;
      var list = /^(UL|OL)$/.test(el.tagName);
      var layout = /grid|flex/.test(s.display) && el.children.length > 1;
      var kids = Array.prototype.filter.call(el.children, function (c) { return !/^(SCRIPT|STYLE|BR)$/.test(c.tagName); });
      var card = !wide && (s.backgroundImage !== 'none' || !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(s.backgroundColor) || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0);
      var bare = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      var layered = kids.some(function (c) { return getComputedStyle(c).position === 'absolute'; });
      var tall = h > innerHeight * 1.4;
      var leaf = TEXT.test(el.tagName) || scroller || bare || !kids.length ||
        (list && !layout && h < 500) ||
        (!wide && !tall && (card || layered)) ||
        (el.tagName === 'LI' && !tall) ||
        (layout && h < 90);
      if (leaf) out.push(el); else collect(el, out);
    });
  }

  function start() {
    if (start.done) return;
    start.done = true;
    var study = document.querySelector('.cs-page');
    var blocks = [];
    if (study) blocks = Array.prototype.slice.call(document.querySelectorAll(STUDY));
    else {
      var root = document.querySelector('main') || document.querySelector('#main-content') || document.querySelector('#page-container');
      if (root) collect(root, blocks);
    }
    var fold = innerHeight * .92;
    blocks = blocks.filter(function (el) { return el.getBoundingClientRect().top > fold; });
    if (!blocks.length) return;

    var io = new IntersectionObserver(function (entries) {
      var i = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        io.unobserve(el);
        el.style.setProperty('--rv-d', (e.boundingClientRect.bottom < 0 ? 0 : Math.min(i++, 5) * 80) + 'ms');
        el.classList.add('rv-rise');
        if (el.matches(MEDIA)) el.classList.add('rv-rise--media');
        el.classList.remove('rv-hold');
        el.addEventListener('animationend', function done(ev) {
          if (ev.target !== el) return;
          el.classList.remove('rv-rise', 'rv-rise--media');
          el.style.removeProperty('--rv-d');
          el.removeEventListener('animationend', done);
        });
      });
    }, { rootMargin: '100000px 0px -7% 0px' });   // the huge top margin releases anything a jump link skipped past
    blocks.forEach(function (el) { el.classList.add('rv-hold'); io.observe(el); });
  }

  // Wait for load so late styles and media can't shift what counts as below the fold.
  if (document.readyState === 'complete') start();
  else { addEventListener('load', start); setTimeout(start, 1500); }
})();
