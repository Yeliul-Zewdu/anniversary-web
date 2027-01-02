/* 365 days of you & me — interactions */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  /* ----------------------------------------------------------------------
     Header, scroll progress & mobile navigation
     ---------------------------------------------------------------------- */
  // The intro starts playback in its click handler so the first tap works on mobile.
  const music = $('#soundtrack');
  const musicButton = $('#music-toggle');
  if (music && musicButton) {
    let resumeAfterVideo = false;
    const syncButton = () => {
      const active = !music.paused && !music.error;
      const label = (active ? 'Pause' : 'Play') + ' Thinking Out Loud by Ed Sheeran';
      musicButton.dataset.playing = String(active);
      musicButton.setAttribute('aria-label', label);
      musicButton.title = label;
    };
    const playMusic = () => {
      if (music.error) music.load();
      music.play().catch(syncButton);
    };
    for (const event of ['play', 'pause', 'error', 'ended']) {
      music.addEventListener(event, syncButton);
    }
    syncButton();
    musicButton.addEventListener('click', () => {
      resumeAfterVideo = false;
      if (!music.paused) {
        music.pause();
        return;
      }
      for (const clip of $$('video')) {
        if (!clip.paused) clip.pause();
      }
      playMusic();
    });

    // Capture non-bubbling media events, including clips created by the gallery.
    const clipPlaying = () => $$('video').some(clip => !clip.paused && !clip.ended && !clip.error);
    const resumeIfQuiet = () => {
      if (!resumeAfterVideo || clipPlaying()) return;
      resumeAfterVideo = false;
      playMusic();
    };
    document.addEventListener('play', event => {
      if (event.target.tagName !== 'VIDEO' || event.target.paused || music.paused) return;
      resumeAfterVideo = true;
      music.pause();
    }, true);
    for (const event of ['pause', 'ended', 'error']) {
      document.addEventListener(event, e => {
        if (e.target.tagName === 'VIDEO') resumeIfQuiet();
      }, true);
    }
    // A clip removed during a swipe may never dispatch pause to the document.
    const viewer = $('.lightbox-content');
    if (viewer) new MutationObserver(resumeIfQuiet).observe(viewer, { childList: true });
  }

  const topbar = $('#topbar');
  const progressBar = $('.scroll-progress span');

  let scrollQueued = false;
  const updateScrollUI = () => {
    scrollQueued = false;
    const y = window.scrollY || document.documentElement.scrollTop;
    topbar.classList.toggle('is-scrolled', y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  };
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateScrollUI);
  }, { passive: true });
  updateScrollUI();

  /* ----------------------------------------------------------------------
     Hero: drifting dust & a soft pointer parallax
     ---------------------------------------------------------------------- */
  const hero = $('.hero');
  const heroStars = $('.hero-stars');
  if (heroStars && !reduceMotion) {
    const count = window.innerWidth < 760 ? 16 : 28;
    for (let i = 0; i < count; i += 1) {
      const dust = document.createElement('span');
      dust.className = i % 4 === 0 ? 'dust dust--soft' : 'dust';
      dust.style.setProperty('--x', `${(Math.random() * 100).toFixed(2)}%`);
      dust.style.setProperty('--y', `${(Math.random() * 100).toFixed(2)}%`);
      dust.style.setProperty('--s', `${(1 + Math.random() * 2.4).toFixed(1)}px`);
      dust.style.setProperty('--dur', `${(3.2 + Math.random() * 4.5).toFixed(1)}s`);
      dust.style.setProperty('--delay', `${(-Math.random() * 7).toFixed(1)}s`);
      heroStars.append(dust);
    }
  }
  if (hero && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const visual = $('.hero-collage', hero);
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      if (visual) {
        visual.style.setProperty('--px', `${(-x * 16).toFixed(1)}px`);
        visual.style.setProperty('--py', `${(-y * 12).toFixed(1)}px`);
      }
    });
    hero.addEventListener('pointerleave', () => {
      if (!visual) return;
      visual.style.setProperty('--px', '0px');
      visual.style.setProperty('--py', '0px');
    });
  }

  /* ----------------------------------------------------------------------
     Inline video players — poster + custom play button, native controls once playing
     ---------------------------------------------------------------------- */
  const players = $$('[data-player]');
  players.forEach(player => {
    const video = $('video', player);
    const button = $('.player-btn', player);
    if (!video || !button) return;

    button.addEventListener('click', () => {
      players.forEach(other => {
        const otherVideo = $('video', other);
        if (other !== player && otherVideo && !otherVideo.paused) otherVideo.pause();
      });
      player.classList.add('is-playing');
      video.controls = true;
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {
          player.classList.remove('is-playing');
          video.controls = false;
        });
      }
    });

    video.addEventListener('ended', () => {
      player.classList.remove('is-playing');
      video.controls = false;
    });
  });

  if ('IntersectionObserver' in window && players.length) {
    const playerObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) return;
        const player = entry.target;
        const video = $('video', player);
        if (video && !video.paused) video.pause();
      });
    }, { threshold: 0.15 });
    players.forEach(player => playerObserver.observe(player));
  }

  /* ----------------------------------------------------------------------
     Things I love about you — interactive notes
     ---------------------------------------------------------------------- */
  const loveItems = [
    ['Your humour', 'Even when you’re being absolutely unserious.'],
    ['Your forgetfulness', 'Which honestly deserves its own award sometimes.'],
    ['That laugh', 'The way you make me laugh.'],
    ['Boring days', 'You turn a completely boring day into a good one.'],
    ['Your hugs', 'Especially when I don’t feel like letting go.'],
    ['The thoughtful stuff', 'Even in ways you probably don’t notice.'],
    ['Your stories', 'The random ones and the conversations that go nowhere.'],
    ['Your excitement', 'The way you get excited about things.'],
    ['Being silly', 'How I can be completely silly around you.'],
    ['Doing nothing', 'It’s still a good time if I’m doing nothing with you.'],
    ['And, you know, you', 'Even when you’re annoying. Especially when you’re annoying.']
  ];

  const notesGrid = $('#notes-grid');
  const notesCount = $('#notes-count');
  const notesToggleAll = $('#notes-toggle-all');
  const notes = [];
  const heartMarkup = '<svg class="ico note-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2C9.8 18.5 4.5 14.7 4.5 10.1 4.5 7.4 6.5 5.5 9 5.5c1.3 0 2.4.6 3 1.8.6-1.2 1.7-1.8 3-1.8 2.5 0 4.5 1.9 4.5 4.6 0 4.6-5.3 8.4-7.5 10.1Z"/></svg>';

  const updateNotesMeter = () => {
    if (!notesCount) return;
    const open = notes.filter(note => note.classList.contains('revealed')).length;
    notesCount.textContent = `${open} of ${notes.length} notes opened`;
    if (notesToggleAll) {
      const allOpen = notes.length > 0 && open === notes.length;
      notesToggleAll.textContent = allOpen ? 'Close all notes' : 'Open all notes';
    }
  };

  if (notesGrid) {
    const notePhoto = $('.note-photo', notesGrid);
    const tones = ['note--cream', 'note--rose', 'note--navy'];
    loveItems.forEach(([prompt, message], index) => {
      const note = document.createElement('button');
      note.type = 'button';
      note.className = `love-note reveal ${tones[index % tones.length]}`.trim();
      note.setAttribute('aria-expanded', 'false');
      note.setAttribute('aria-label', `Open note ${index + 1}: ${prompt}`);

      const top = document.createElement('span');
      top.className = 'note-top';
      const number = document.createElement('span');
      number.className = 'note-no';
      number.textContent = `No. ${String(index + 1).padStart(2, '0')}`;
      top.insertAdjacentHTML('beforeend', heartMarkup);
      top.prepend(number);

      const promptEl = document.createElement('span');
      promptEl.className = 'note-prompt';
      promptEl.textContent = prompt;

      const messageEl = document.createElement('span');
      messageEl.className = 'note-message';
      messageEl.textContent = message;

      note.append(top, promptEl, messageEl);
      note.addEventListener('click', () => {
        const revealed = note.classList.toggle('revealed');
        note.setAttribute('aria-expanded', String(revealed));
        note.setAttribute('aria-label', `${revealed ? 'Close' : 'Open'} note ${index + 1}: ${prompt}`);
        updateNotesMeter();
      });
      notesGrid.insertBefore(note, notePhoto);
      notes.push(note);
    });

    if (notesToggleAll) {
      notesToggleAll.addEventListener('click', () => {
        const allOpen = notes.every(note => note.classList.contains('revealed'));
        notes.forEach((note, index) => {
          note.classList.toggle('revealed', !allOpen);
          note.setAttribute('aria-expanded', String(!allOpen));
          note.setAttribute('aria-label', `${!allOpen ? 'Close' : 'Open'} note ${index + 1}: ${note.querySelector('.note-prompt').textContent}`);
        });
        updateNotesMeter();
      });
    }
    updateNotesMeter();
  }

  /* ----------------------------------------------------------------------
     Memory gallery, filters & load more
     ---------------------------------------------------------------------- */
  const allMedia = Array.isArray(window.MEDIA_ITEMS) ? window.MEDIA_ITEMS : [];
  const galleryMedia = [...allMedia];
  for (let i = galleryMedia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [galleryMedia[i], galleryMedia[j]] = [galleryMedia[j], galleryMedia[i]];
  }
  const gallery = $('#memory-gallery');
  const filterButtons = $$('.filter');
  const moreButton = $('#load-more');
  const galleryCount = $('#gallery-count');
  const PAGE_SIZE = 16;
  let activeFilter = 'all';
  let visibleCount = PAGE_SIZE;
  let currentFiltered = [];

  const captionFor = item => item.caption || 'A little moment, kept close';
  const kindLabel = kind => (kind === 'video' ? 'Video' : 'Photo');
  const pluralFor = filter => (filter === 'video' ? 'videos' : filter === 'photo' ? 'photos' : 'memories');
  const pad2 = number => String(number).padStart(2, '0');

  $$('[data-count]').forEach(el => {
    const key = el.dataset.count;
    el.textContent = key === 'all' ? allMedia.length : allMedia.filter(item => item.kind === key).length;
  });

  const playIcon = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none"/></svg>';

  function renderGallery(animateFrom = 0) {
    if (!gallery) return;
    currentFiltered = galleryMedia.filter(item => activeFilter === 'all' || item.kind === activeFilter);
    const shown = currentFiltered.slice(0, visibleCount);
    const fragment = document.createDocumentFragment();

    shown.forEach((item, index) => {
      const caption = captionFor(item);
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'memory-tile';
      if (index >= animateFrom) {
        tile.classList.add('is-entering');
        tile.style.setProperty('--delay', `${Math.min(index - animateFrom, 10) * 42}ms`);
      }
      tile.setAttribute('aria-label', `Open ${item.kind === 'video' ? 'video' : 'photo'}: ${caption}`);

      const media = document.createElement('span');
      media.className = 'tile-media';
      const image = document.createElement('img');
      image.src = item.kind === 'video' && item.poster ? item.poster : item.src;
      image.alt = caption;
      image.loading = 'lazy';
      image.decoding = 'async';
      media.append(image);
      if (item.kind === 'video') {
        const play = document.createElement('span');
        play.className = 'tile-play';
        play.setAttribute('aria-hidden', 'true');
        play.innerHTML = playIcon;
        media.append(play);
      }

      const info = document.createElement('span');
      info.className = 'tile-info';
      const captionEl = document.createElement('span');
      captionEl.className = 'tile-caption';
      captionEl.textContent = caption;
      const metaEl = document.createElement('span');
      metaEl.className = 'tile-meta';
      metaEl.textContent = kindLabel(item.kind);
      info.append(captionEl, metaEl);

      tile.append(media, info);
      tile.addEventListener('click', () => openLightbox(currentFiltered, index));
      fragment.append(tile);
    });

    gallery.replaceChildren(fragment);

    const plural = pluralFor(activeFilter);
    if (galleryCount) galleryCount.textContent = `Showing ${shown.length} of ${currentFiltered.length} ${plural}`;
    if (moreButton) {
      const remaining = currentFiltered.length - shown.length;
      moreButton.hidden = remaining <= 0;
      const label = $('span', moreButton);
      if (label) label.textContent = `Show ${Math.min(PAGE_SIZE, remaining)} more ${plural}`;
      moreButton.setAttribute('aria-label', `Show ${Math.min(PAGE_SIZE, remaining)} more ${plural}`);
    }
    gallery.setAttribute('aria-busy', 'false');
  }

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      if (button.dataset.filter === activeFilter) return;
      activeFilter = button.dataset.filter;
      visibleCount = PAGE_SIZE;
      filterButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderGallery(0);
    });
  });

  if (moreButton) {
    moreButton.addEventListener('click', () => {
      const start = visibleCount;
      visibleCount = Math.min(visibleCount + PAGE_SIZE, currentFiltered.length);
      renderGallery(start);
    });
  }

  /* ----------------------------------------------------------------------
     Memory viewer (lightbox)
     ---------------------------------------------------------------------- */
  const lightbox = $('#lightbox');
  const lightboxBox = lightbox ? $('.lightbox-content', lightbox) : null;
  const lightboxCaption = $('#lightbox-caption');
  const lightboxCount = $('#lightbox-count');
  let lightboxItems = [];
  let lightboxIndex = 0;

  function preloadNeighbours() {
    if (!lightboxItems.length) return;
    [lightboxIndex + 1, lightboxIndex - 1].forEach(offset => {
      const item = lightboxItems[(offset + lightboxItems.length) % lightboxItems.length];
      if (!item) return;
      const preload = new Image();
      preload.src = item.kind === 'video' && item.poster ? item.poster : item.src;
    });
  }

  function showLightboxItem() {
    if (!lightbox || !lightboxBox) return;
    const item = lightboxItems[lightboxIndex];
    if (!item) return;
    const caption = captionFor(item);
    lightboxBox.querySelector('video')?.pause();
    lightboxBox.replaceChildren();
    lightboxBox.setAttribute('aria-busy', 'true');

    let media;
    if (item.kind === 'video') {
      media = document.createElement('video');
      media.controls = true;
      media.autoplay = true;
      media.playsInline = true;
      media.preload = 'auto';
      media.setAttribute('aria-label', caption);
      if (item.poster) media.poster = item.poster;
      media.addEventListener('loadeddata', () => lightboxBox.setAttribute('aria-busy', 'false'), { once: true });
      media.addEventListener('error', () => lightboxBox.setAttribute('aria-busy', 'false'), { once: true });
      media.src = item.src;
      const attempt = media.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
    } else {
      media = document.createElement('img');
      media.alt = caption;
      media.decoding = 'async';
      media.addEventListener('load', () => lightboxBox.setAttribute('aria-busy', 'false'), { once: true });
      media.src = item.src;
    }

    lightboxBox.append(media);
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCount) lightboxCount.textContent = `${pad2(lightboxIndex + 1)} / ${pad2(lightboxItems.length)}`;
    lightbox.setAttribute('aria-label', `${kindLabel(item.kind)}: ${caption}`);
    preloadNeighbours();
  }

  function openLightbox(items, index) {
    if (!lightbox) return;
    lightboxItems = items;
    lightboxIndex = index;
    showLightboxItem();
    if (!lightbox.open) lightbox.showModal();
  }

  function moveLightbox(step) {
    if (!lightboxItems.length) return;
    lightboxIndex = (lightboxIndex + step + lightboxItems.length) % lightboxItems.length;
    showLightboxItem();
  }

  if (lightbox) {
    const closeLightbox = $('.close-lightbox', lightbox);
    const prevLightbox = $('.lightbox-prev', lightbox);
    const nextLightbox = $('.lightbox-next', lightbox);
    if (closeLightbox) closeLightbox.addEventListener('click', () => lightbox.close());
    if (prevLightbox) prevLightbox.addEventListener('click', () => moveLightbox(-1));
    if (nextLightbox) nextLightbox.addEventListener('click', () => moveLightbox(1));
    lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
    lightbox.addEventListener('close', () => {
      if (!lightboxBox) return;
      const video = $('video', lightboxBox);
      if (video) video.pause();
      lightboxBox.replaceChildren();
      lightboxBox.setAttribute('aria-busy', 'false');
    });
    document.addEventListener('keydown', event => {
      if (!lightbox.open || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target && event.target.tagName === 'VIDEO') return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); moveLightbox(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); moveLightbox(1); }
    });

    let touchStartX = 0;
    let touchStartY = 0;
    lightbox.addEventListener('touchstart', event => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', event => {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) moveLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  renderGallery(0);

  const firstTripTrigger = $('#first-trip-trigger');
  if (firstTripTrigger) {
    const firstTripOrder = [
      'IMG_1044.JPG',
      'IMG_1362.JPG',
      'IMG_1041.MP4',
      'IMG_1047.MP4',
      'IMG_1058.MP4',
      'IMG_1057.MP4',
      'IMG_1081.MP4',
      'IMG_1090.MP4',
      'IMG_1089.MP4',
      'IMG_1130.MP4',
      'IMG_1199.MP4',
      'IMG_1228.HEIC',
      'IMG_1232.MOV'
    ];
    const mediaByName = new Map(allMedia.map(item => [item.name, item]));
    const firstTripItems = firstTripOrder.map(name => mediaByName.get(name)).filter(Boolean);
    firstTripTrigger.addEventListener('click', () => {
      if (firstTripItems.length) openLightbox(firstTripItems, 0);
    });
  }

  /* ----------------------------------------------------------------------
     The letter — envelope opens into a full, readable sheet
     ---------------------------------------------------------------------- */
  const envelope = $('#envelope');
  const letterDialog = $('#letter-dialog');
  const letterClose = $('.letter-close', letterDialog || document);
  let letterTimer = 0;

  if (envelope && letterDialog) {
    envelope.setAttribute('aria-expanded', 'false');
    const openLetter = () => {
      if (letterDialog.open || envelope.classList.contains('is-opening')) return;
      envelope.classList.add('is-opening');
      envelope.setAttribute('aria-expanded', 'true');
      window.clearTimeout(letterTimer);
      letterTimer = window.setTimeout(() => {
        if (!letterDialog.open) letterDialog.showModal();
      }, reduceMotion ? 0 : 720);
    };
    envelope.addEventListener('click', openLetter);
    if (letterClose) letterClose.addEventListener('click', () => letterDialog.close());
    letterDialog.addEventListener('click', event => { if (event.target === letterDialog) letterDialog.close(); });
    letterDialog.addEventListener('close', () => {
      window.clearTimeout(letterTimer);
      window.setTimeout(() => {
        envelope.classList.remove('is-opening');
        envelope.setAttribute('aria-expanded', 'false');
      }, reduceMotion ? 0 : 320);
    });
  }

  /* ----------------------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------------------- */
  const revealTargets = $$('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach((el, index) => {
      if (!el.style.getPropertyValue('--reveal-delay')) {
        el.style.setProperty('--reveal-delay', `${(index % 4) * 65}ms`);
      }
      revealObserver.observe(el);
    });
  } else {
    revealTargets.forEach(el => el.classList.add('in-view'));
  }

  /* ----------------------------------------------------------------------
     Mobile dock — highlight the section in view
     ---------------------------------------------------------------------- */
  const dockLinks = $$('.mobile-dock a');
  if (dockLinks.length && 'IntersectionObserver' in window) {
    const dockObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        dockLinks.forEach(link => {
          const active = link.dataset.dock === entry.target.id;
          link.classList.toggle('current', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    ['story', 'little-things', 'gallery', 'letter'].forEach(id => {
      const section = document.getElementById(id);
      if (section) dockObserver.observe(section);
    });
  }
})();
