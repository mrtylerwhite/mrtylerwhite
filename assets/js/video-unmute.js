/* Muted autoplay + "click to listen" overlay for self-hosted videos (our take on Vidalytics).
   Markup: [data-unmute-player] > … video + button.fck-video-card__unmute[hidden]
   - Without JS (or with reduced motion) the video stays a normal click-to-play player.
   - With JS: plays muted on a loop with no controls and shows the overlay.
     Clicking anywhere on it restarts from 0:00 with sound and shows the native controls.
   - data-unmute-defer: wait for window load + the headline font (+2 frames, 300ms) before
     touching the video, so none of its bytes land before LCP. Put the poster in data-poster
     and use preload="none" so nothing is fetched early either. The poster is only applied when
     the video won't autoplay (reduced motion, or autoplay refused): set right before a muted
     autoplay, it fades in as a bigger paint than the headline and becomes the LCP on phones.
   - The player gets .is-ready once the video is playing (or autoplay was refused), for ghost loaders.
   GA events: <prefix>_autoplay, <prefix>_play (sound on), <prefix>_25 / _50 / _75 (watched with sound),
   <prefix>_complete. The prefix comes from data-track-prefix on the video (default thank_you_video). */
(function () {
  var players = document.querySelectorAll('[data-unmute-player]');
  if (!players.length) return;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function afterLcp(fn) {
    function go() { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(fn, 300); }); }); }
    function fontsThenGo() {
      var fonts = document.fonts && document.fonts.load ? document.fonts.load('700 1em "alternate-gothic-atf"') : Promise.resolve();
      Promise.race([fonts, new Promise(function (r) { setTimeout(r, 3000); })]).then(go, go);
    }
    if (document.readyState === 'complete') fontsThenGo();
    else window.addEventListener('load', fontsThenGo, { once: true });
  }

  Array.prototype.forEach.call(players, function (player) {
    var video = player.querySelector('video');
    var button = player.querySelector('.fck-video-card__unmute');
    if (!video || !button) return;
    var location = video.getAttribute('data-track-location') || 'thank_you';
    var prefix = video.getAttribute('data-track-prefix') || 'thank_you_video';
    var sent = {};
    function track(name) {
      if (sent[name]) return;
      sent[name] = 1;
      try { if (window.gtag) window.gtag('event', prefix + '_' + name, { video_location: location }); } catch (e) {}
    }
    function ready() { player.classList.add('is-ready'); }

    var withSound = false;
    function playWithSound() {
      if (withSound) return;
      withSound = true;
      button.hidden = true;
      video.removeAttribute('aria-hidden');
      video.loop = false;
      video.controls = true;
      video.muted = false;
      try { video.currentTime = 0; } catch (e) {}
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
      ready();
      track('play');
      video.focus({ preventScroll: true });
    }
    button.addEventListener('click', playWithSound);
    video.addEventListener('ended', function () { if (withSound) track('complete'); });
    video.addEventListener('playing', ready, { once: true });
    // Drop-off markers: only counted once someone is watching with sound.
    video.addEventListener('timeupdate', function () {
      if (!withSound || !video.duration) return;
      var pct = video.currentTime / video.duration * 100;
      [25, 50, 75].forEach(function (m) { if (pct >= m) track(String(m)); });
    });

    function start() {
      var poster = video.getAttribute('data-poster');
      function usePoster() { if (poster && !video.getAttribute('poster')) video.setAttribute('poster', poster); }

      // Reduced motion: no autoplay, keep the plain player (sound on, native controls).
      if (reduceMotion) {
        video.addEventListener('play', function () { withSound = true; track('play'); });
        usePoster();
        ready();
        return;
      }

      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.controls = false;
      video.setAttribute('aria-hidden', 'true');
      button.hidden = false;

      var p = video.play();
      if (p && p.then) {
        p.then(function () { track('autoplay'); })
         .catch(function () { usePoster(); ready(); /* Autoplay refused (e.g. iOS Low Power Mode): the overlay still starts it with sound. */ });
      }
    }

    if (player.hasAttribute('data-unmute-defer')) afterLcp(start);
    else start();
  });
})();
