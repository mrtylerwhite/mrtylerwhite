/* Muted autoplay + "play with sound" overlay for self-hosted thank-you videos.
   Markup: .fck-video-card[data-unmute-player] > .fck-video-card__embed > video + button.fck-video-card__unmute[hidden]
   - Without JS (or with reduced motion) the video stays a normal click-to-play player.
   - With JS: plays muted on a loop with no controls and shows the overlay.
     Clicking anywhere on it restarts from 0:00 with sound and shows the native controls.
   GA events: thank_you_video_autoplay, thank_you_video_play (sound on), thank_you_video_complete. */
(function () {
  var cards = document.querySelectorAll('.fck-video-card[data-unmute-player]');
  if (!cards.length) return;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.forEach.call(cards, function (card) {
    var video = card.querySelector('video');
    var button = card.querySelector('.fck-video-card__unmute');
    if (!video || !button) return;
    var location = video.getAttribute('data-track-location') || 'thank_you';
    var sent = {};
    function track(name) {
      if (sent[name]) return;
      sent[name] = 1;
      try { if (window.gtag) window.gtag('event', name, { video_location: location }); } catch (e) {}
    }

    var withSound = false;
    function playWithSound() {
      if (withSound) return;
      withSound = true;
      button.hidden = true;
      video.loop = false;
      video.controls = true;
      video.muted = false;
      try { video.currentTime = 0; } catch (e) {}
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
      track('thank_you_video_play');
      video.focus({ preventScroll: true });
    }
    button.addEventListener('click', playWithSound);
    video.addEventListener('ended', function () { if (withSound) track('thank_you_video_complete'); });

    // Reduced motion: no autoplay, keep the plain player (sound on, native controls).
    if (reduceMotion) {
      video.addEventListener('play', function () { withSound = true; track('thank_you_video_play'); });
      return;
    }

    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.controls = false;
    video.setAttribute('aria-hidden', 'true');
    button.hidden = false;
    button.addEventListener('click', function () { video.removeAttribute('aria-hidden'); });

    var p = video.play();
    if (p && p.then) {
      p.then(function () { track('thank_you_video_autoplay'); })
       .catch(function () { /* Autoplay blocked (e.g. iOS Low Power Mode): the overlay still starts it with sound. */ });
    }
  });
})();
