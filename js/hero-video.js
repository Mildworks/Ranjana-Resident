/* ==========================================================================
   RANJANA RESIDENT — homepage hero film
   Plays the local misty-ridge film as an ambient, silent background layer.
   - autoplay / muted / loop / playsinline
   - respects prefers-reduced-motion (still poster, film not started)
   - pauses while off-screen or when the tab is hidden
   - falls back to the poster image if playback is unsupported or fails
   No playback controls: the film is purely atmospheric.
   ========================================================================== */
(function (root) {
  'use strict';

  var RR = (root.RR = root.RR || {});
  var doc = root.document;

  function init() {
    var video = RR.qs('[data-hero-video]');
    if (!video) return;

    var media = video.closest('[data-hero-media]') || video.parentElement;
    var hero = video.closest('.hero') || media;
    var note = RR.qs('[data-hero-note]');
    var NOTE_PLAYING = 'Illustrative film of the Puncak highlands. Silent, continuous loop.';
    var NOTE_STILL = 'Still view of the Puncak highlands.';
    var motionQuery = root.matchMedia
      ? root.matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };

    var reduce = !!motionQuery.matches;
    var failed = false;
    var inView = true;
    var gestureBound = false;

    /* Make the required playback properties explicit on the element too. */
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    try {
      video.playsInline = true;
    } catch (err) {
      /* older browsers simply ignore this */
    }

    function markReady() {
      if (failed) return;
      media.classList.add('is-video-ready');
    }

    function fail() {
      if (failed) return;
      failed = true;
      media.classList.remove('is-video-ready');
      media.classList.add('is-fallback');
      if (note) note.textContent = NOTE_STILL;
      try {
        video.pause();
      } catch (err) {
        /* no-op */
      }
    }

    function canPlay() {
      if (failed) return true;
      if (!inView || doc.hidden) return true;
      if (!video.paused) return true;
      var attempt;
      try {
        attempt = video.play();
      } catch (err) {
        fail();
        return true;
      }
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(
          function () {
            markReady();
          },
          function () {
            /* Muted autoplay is normally allowed. If a browser still
               refuses, retry quietly after the first interaction. */
            if (!failed) bindGestureRetry();
          }
        );
      }
      return true;
    }

    function bindGestureRetry() {
      if (gestureBound || reduce) return;
      gestureBound = true;
      var retry = function () {
        root.removeEventListener('pointerdown', retry, true);
        root.removeEventListener('keydown', retry, true);
        root.removeEventListener('touchstart', retry, true);
        gestureBound = false;
        if (!reduce) canPlay();
      };
      root.addEventListener('pointerdown', retry, true);
      root.addEventListener('keydown', retry, true);
      root.addEventListener('touchstart', retry, true);
    }

    /* --------------------------------------------------------- capability */
    if (
      typeof video.play !== 'function' ||
      (typeof video.canPlayType === 'function' && video.canPlayType('video/mp4') === '')
    ) {
      fail();
      return;
    }

    /* -------------------------------------------------------------- events */
    video.addEventListener('loadeddata', markReady);
    video.addEventListener('playing', markReady);
    video.addEventListener('canplay', function () {
      markReady();
      if (!reduce) canPlay();
    });
    video.addEventListener('error', fail);

    var source = video.querySelector('source');
    if (source) source.addEventListener('error', fail);

    /* --------------------------------------------------- motion preference */
    function applyMotionPreference() {
      reduce = !!motionQuery.matches;
      if (reduce) {
        try {
          video.pause();
        } catch (err) {
          /* no-op */
        }
        if (note && !failed) note.textContent = NOTE_STILL;
      } else {
        if (note && !failed) note.textContent = NOTE_PLAYING;
        canPlay();
      }
    }

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', applyMotionPreference);
    } else if (motionQuery.addListener) {
      motionQuery.addListener(applyMotionPreference);
    }

    /* -------------------------------------------------- performance pauses */
    if ('IntersectionObserver' in root) {
      var observer = new IntersectionObserver(
        function (entries) {
          inView = !!(entries[0] && entries[0].isIntersecting);
          if (!inView) {
            if (!video.paused) video.pause();
          } else if (!reduce) {
            canPlay();
          }
        },
        { threshold: 0.08 }
      );
      observer.observe(hero);
    }

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) {
        if (!video.paused) video.pause();
      } else if (!reduce && inView) {
        canPlay();
      }
    });

    /* ------------------------------------------------------------- startup */
    /* If the source failed before this deferred script ran (or fails
       without surfacing an error event), settle on the poster image. */
    if (video.error || video.networkState === 3) {
      fail();
      return;
    }
    root.setTimeout(function () {
      if (video.error || video.networkState === 3) fail();
    }, 1800);

    if (reduce) {
      video.removeAttribute('autoplay');
      applyMotionPreference();
    } else {
      canPlay();
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
