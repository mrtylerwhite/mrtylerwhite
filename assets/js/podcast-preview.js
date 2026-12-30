/* Homepage podcast player: a random section of the episode plays muted on a loop,
   and clicking restarts the same video from 0:00 with sound.
   - Nothing loads from YouTube until the block is near the screen, and the preview pauses off screen.
   - The real photo stays on top until the video has been playing for 3s, so YouTube's own title and
     buttons never show. It also stays if autoplay is refused, the video errors, or with reduced motion.
   Talks to the player with YouTube's postMessage API, so no extra script is needed. */
(function () {
  var box = document.querySelector('.home-pod__player');
  var button = box && box.querySelector('.home-pod__start');
  if (!button) return;
  var id = box.getAttribute('data-yt');
  var HOST = 'https://www.youtube-nocookie.com';
  var LOOP = 40; // seconds
  var from = 120 + Math.floor(Math.random() * 2400); // skips the intro and the outro
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var frame, hello, running = false, revealing = false, withSound = false, failed = false, seekedAt = 0;

  function send(func, args) {
    if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), HOST);
  }

  function load(start, muted) {
    if (frame) frame.remove();
    clearInterval(hello);
    frame = document.createElement('iframe');
    frame.title = 'The Design Table: 10 Years of Conversion Secrets';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    if (muted) { frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true'); }
    frame.src = HOST + '/embed/' + id + '?enablejsapi=1&autoplay=1&playsinline=1&rel=0&iv_load_policy=3&start=' + start +
      (muted ? '&mute=1' : '') + '&origin=' + encodeURIComponent(location.origin);
    frame.addEventListener('load', function () {
      var tries = 0;
      hello = setInterval(function () {
        if (++tries > 20 || !frame.contentWindow) return clearInterval(hello);
        frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'home-pod' }), HOST);
      }, 250);
    });
    box.insertBefore(frame, button);
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== HOST || !frame || e.source !== frame.contentWindow) return;
    var d;
    try { d = JSON.parse(e.data); } catch (x) { return; }
    clearInterval(hello);
    if (d.event === 'onError') { failed = true; if (!withSound) box.classList.remove('is-previewing'); return; }
    var info = d.info;
    if (withSound || !info || typeof info !== 'object') return;
    if (typeof info.playerState === 'number') running = info.playerState === 1;
    if (running && !revealing) {
      revealing = true;
      setTimeout(function () { if (running && !failed && !withSound) box.classList.add('is-previewing'); else revealing = false; }, 3000);
    }
    if (info.currentTime > from + LOOP && Date.now() - seekedAt > 3000) { seekedAt = Date.now(); send('seekTo', [from, true]); }
  });

  button.addEventListener('click', function () {
    withSound = true;
    if (running && !failed) {
      // Same player, already running: keeps the tap's permission to play sound on phones.
      send('unMute'); send('setVolume', [100]); send('seekTo', [0, true]); send('playVideo');
      frame.removeAttribute('aria-hidden'); frame.removeAttribute('tabindex');
    } else load(0, false);
    box.classList.add('is-playing');
    frame.focus({ preventScroll: true });
  });

  if (reduce || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    var on = entries[entries.length - 1].isIntersecting;
    if (withSound) return;
    if (on && !frame) load(from, true);
    else if (frame) send(on ? 'playVideo' : 'pauseVideo');
  }, { rootMargin: '200px 0px' }).observe(box);
})();
