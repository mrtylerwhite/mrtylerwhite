/* Homepage podcast player: a section of the episode plays muted on a loop,
   and clicking restarts the same video from 0:00 with sound.
   - Nothing loads from YouTube until the block is near the screen, and the preview pauses off screen.
   - Sections are picked by hand: both hosts share the screen for the whole clip and Tyler does most of
     the talking (from the Riverside scene list, which runs 34.5s behind the YouTube timing).
   - The video shows as soon as it plays. During the preview the iframe is twice as tall as the box
     (see .home-pod__player iframe), so YouTube's title, controls and captions fall in the cropped
     bars above and below the picture; its pause icon sits behind our button. After the click it's full size.
   - The real photo stays if autoplay is refused, on errors, or with reduced motion.
   Talks to the player with YouTube's postMessage API, so no extra script is needed. */
(function () {
  var box = document.querySelector('.home-pod__player');
  var button = box && box.querySelector('.home-pod__start');
  if (!button) return;
  var id = box.getAttribute('data-yt');
  var HOST = 'https://www.youtube-nocookie.com';
  var CLIPS = [[47, 81], [221, 255], [303, 344], [1300, 1341], [1538, 1579], [1634, 1693], [2137, 2181], [2253, 2303]]; // seconds
  var clip = CLIPS[Math.floor(Math.random() * CLIPS.length)];
  var from = clip[0], to = clip[1];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var frame, hello, running = false, timer = 0, withSound = false, failed = false, seekedAt = 0;

  function send(func, args) {
    if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), HOST);
  }

  // Photo back on top, then fade the video in.
  function cover() { clearTimeout(timer); timer = 0; box.classList.remove('is-previewing'); }
  function revealAfter(ms) {
    cover();
    timer = setTimeout(function () { if (running && !failed && !withSound) box.classList.add('is-previewing'); else timer = 0; }, ms);
  }
  function hideCaptions() { send('unloadModule', ['captions']); send('setOption', ['captions', 'track', {}]); }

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
    if (d.event === 'onError') { failed = true; if (!withSound) cover(); return; }
    var info = d.info;
    if (withSound || !info || typeof info !== 'object') return;
    if (typeof info.playerState === 'number') running = info.playerState === 1 || (running && info.playerState === 3);
    if (!running) cover();
    else if (!timer) { hideCaptions(); revealAfter(150); }
    if (info.currentTime > to && Date.now() - seekedAt > 3000) {
      seekedAt = Date.now();
      send('seekTo', [from, true]);
    }
  });

  button.addEventListener('click', function () {
    withSound = true;
    clearTimeout(timer);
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
  }, { rootMargin: '1200px 0px' }).observe(box);
})();
