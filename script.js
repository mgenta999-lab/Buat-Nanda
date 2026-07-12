/* =========================================================
   INTERACTIVE APPRECIATION WEBSITE — JavaScript
   ========================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     UTILITIES
  --------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  function lerp(a, b, t) { return a + (b - a) * t; }

  function formatTime(sec) {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  /* ---------------------------------------------------------
     1. CUSTOM CURSOR GLOW
  --------------------------------------------------------- */
  const cursorGlow = $('#cursor-glow');
  let mouseX = -500, mouseY = -500;
  let cursorX = -500, cursorY = -500;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function updateCursor() {
    cursorX = lerp(cursorX, mouseX, 0.12);
    cursorY = lerp(cursorY, mouseY, 0.12);
    if (cursorGlow) {
      cursorGlow.style.left = cursorX + 'px';
      cursorGlow.style.top = cursorY + 'px';
    }
    requestAnimationFrame(updateCursor);
  }
  requestAnimationFrame(updateCursor);

  /* ---------------------------------------------------------
     2. LOADING SCREEN
  --------------------------------------------------------- */
  const loadingScreen = $('#loading-screen');
  const loadingBar = $('#loading-bar');
  const mainContent = $('#main-content');

  let loadProgress = 0;
  let loadingDone = false;
  let userClicked = false;

  const loadInterval = setInterval(() => {
    loadProgress += Math.random() * 12 + 3;
    if (loadProgress >= 100) {
      loadProgress = 100;
      clearInterval(loadInterval);
      loadingDone = true;
      // Show the "Ketuk untuk Membuka" button
      const btnOpenEl = document.getElementById('btn-open');
      if (btnOpenEl) {
        btnOpenEl.style.display = 'inline-flex';
        // Small delay so browser paints the element before transition starts
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            btnOpenEl.classList.add('visible');
          });
        });
      }
      // If user already clicked, proceed immediately
      if (userClicked) openSite();
    }
    if (loadingBar) loadingBar.style.width = loadProgress + '%';
  }, 200);

  function openSite() {
    if (loadingScreen) loadingScreen.classList.add('hidden');
    if (mainContent) {
      mainContent.style.opacity = '1';
      mainContent.style.transition = 'opacity 1s ease';
    }
    initAfterLoad();
    // Play music immediately since we have user interaction
    // Use a short delay to let the page render first
    setTimeout(() => {
      const audio = document.getElementById('audio-element');
      if (audio) {
        audioElement = audio; // assign to outer scope so player controls work
        audio.volume = 0.5;
        audio.play().then(() => {
          isPlaying = true;
          musicInitialized = true;
          const playIcon = document.getElementById('play-icon');
          if (playIcon) playIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
          const player = document.getElementById('music-player');
          if (player) player.classList.add('expanded');
        }).catch((err) => {
          console.warn('Music start failed:', err.message);
        });
      }
    }, 800);
  }

  // Wire up the "Ketuk untuk Membuka" button
  const btnOpen = document.getElementById('btn-open');
  if (btnOpen) {
    btnOpen.addEventListener('click', () => {
      userClicked = true;
      if (loadingDone) {
        openSite();
      }
      // If loading not done yet, openSite() will be called when loadingDone becomes true
    });
  }


  /* ---------------------------------------------------------
     3. FLOATING HEARTS (persistent background)
  --------------------------------------------------------- */
  function createFloatingHearts() {
    const container = $('#floating-hearts-container');
    if (!container) return;
    const hearts = ['💕', '❤️', '💗', '✨', '🤍', '💖', '🌸'];
    for (let i = 0; i < 18; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      heart.style.left = Math.random() * 100 + '%';
      heart.style.setProperty('--dur', (8 + Math.random() * 14) + 's');
      heart.style.setProperty('--delay', (Math.random() * 12) + 's');
      heart.style.fontSize = (12 + Math.random() * 14) + 'px';
      container.appendChild(heart);
    }
  }
  createFloatingHearts();

  /* ---------------------------------------------------------
     4. INIT AFTER LOAD — all interactive features
  --------------------------------------------------------- */
  function initAfterLoad() {
    initScrollAnimations();
    initGSAPAnimations();
    initButtonRipples();
    initStartButton();
    initGalleryLightbox();
    initVanillaTilt();
    initMusicPlayer();
    initFinalSection();
    initTypedLetter();
    initFinalParticles();
    initFinalHearts();
  }

  /* ---------------------------------------------------------
     5. SCROLL ANIMATIONS (Intersection Observer)
  --------------------------------------------------------- */
  function initScrollAnimations() {
    const animElements = $$('[data-anim]');
    if (!animElements.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    animElements.forEach((el) => observer.observe(el));
  }

  /* ---------------------------------------------------------
     6. GSAP SCROLL-TRIGGER ENHANCEMENTS
  --------------------------------------------------------- */
  function initGSAPAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // Welcome title parallax
    const welcomeTitle = $('.welcome-title');
    if (welcomeTitle) {
      gsap.to(welcomeTitle, {
        y: -40,
        opacity: 0.6,
        scrollTrigger: {
          trigger: '.section-welcome',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5
        }
      });
    }

    // Story sections — stagger fade-in children
    $$('.section-story').forEach((section) => {
      const textWrap = section.querySelector('.story-text-wrap');
      if (textWrap) {
        const children = textWrap.querySelectorAll('.story-chapter, .story-title, .story-body');
        gsap.from(children, {
          y: 30,
          opacity: 0,
          stagger: 0.15,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            toggleActions: 'play none none none'
          }
        });
      }
    });

    // Timeline items — progressive reveal
    $$('.timeline-item').forEach((item, i) => {
      gsap.from(item, {
        opacity: 0,
        y: 40,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      });
    });

    // Appreciation cards — stagger
    const appCards = $$('.appreciation-card');
    if (appCards.length) {
      gsap.from(appCards, {
        y: 50,
        opacity: 0,
        stagger: 0.12,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.appreciation-grid',
          start: 'top 75%',
          toggleActions: 'play none none none'
        }
      });
    }

    // Gallery items — zoom in
    $$('.gallery-item').forEach((item, i) => {
      gsap.from(item, {
        scale: 0.85,
        opacity: 0,
        duration: 0.6,
        delay: i * 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.gallery-grid',
          start: 'top 78%',
          toggleActions: 'play none none none'
        }
      });
    });

    // Final section — grand entrance
    const finalTitle = $('.final-title');
    const finalSub = $('.final-subtitle');
    const btnForever = $('#btn-forever');
    if (finalTitle) {
      gsap.from(finalTitle, {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.section-final', start: 'top 60%', toggleActions: 'play none none none' }
      });
    }
    if (finalSub) {
      gsap.from(finalSub, {
        y: 40,
        opacity: 0,
        duration: 1,
        delay: 0.3,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.section-final', start: 'top 60%', toggleActions: 'play none none none' }
      });
    }
    if (btnForever) {
      gsap.from(btnForever, {
        y: 30,
        opacity: 0,
        duration: 0.8,
        delay: 0.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.section-final', start: 'top 60%', toggleActions: 'play none none none' }
      });
    }
  }

  /* ---------------------------------------------------------
     7. BUTTON RIPPLE EFFECT
  --------------------------------------------------------- */
  function initButtonRipples() {
    $$('.btn-premium').forEach((btn) => {
      btn.addEventListener('click', function (e) {
        const wrap = btn.querySelector('.btn-ripple-wrap');
        if (!wrap) return;
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        ripple.style.left = (e.clientX - rect.left) + 'px';
        ripple.style.top = (e.clientY - rect.top) + 'px';
        wrap.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
    });
  }

  /* ---------------------------------------------------------
     8. START BUTTON — Smooth scroll
  --------------------------------------------------------- */
  function initStartButton() {
    const btnStart = $('#btn-start');
    if (!btnStart) return;

    btnStart.addEventListener('click', () => {
      const target = $('#story-begin');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      // Try to start music on first user interaction
      tryPlayMusic();
    });
  }

  /* ---------------------------------------------------------
     9. PHOTO GALLERY LIGHTBOX (Dinamis 27 Foto)
  --------------------------------------------------------- */
  function initGalleryLightbox() {
    const grid = $('#gallery-grid');
    if (!grid) return;

    const captions = [
      "Senyuman hangatmu 🌸",
      "Momen kebersamaan kita ✨",
      "Tawa lepas bersamamu 💛",
      "Saat-saat penuh kebahagiaan 🥰",
      "Setiap detik bersamamu berharga ⏳",
      "Salah satu hari terbaik kita ☀️",
      "Tatapan matamu yang menenangkan 💫",
      "Kenangan manis yang tak terlupakan 🍬",
      "Kamu yang selalu membuatku bersyukur 🌹",
      "Keceriaan di setiap langkah kita 🚶‍♂️🚶‍♀️",
      "Hari biasa yang jadi luar biasa 🌟",
      "Selamanya bersamamu, Nanda ❤️",
      "Cara kamu tersenyum padaku 😊",
      "Momen sederhana yang bermakna 🍀",
      "Fokus terindah di mataku 📸",
      "Kebersamaan yang menyejukkan hati 🍃",
      "Di mana pun kita berada, selalu bahagia 🗺️",
      "Tawa yang selalu kurindukan 🎶",
      "Bersamamu adalah rumah bagiku 🏡",
      "Setiap perjalanan kita terasa singkat 🚗",
      "Tumbuh dan belajar bersama 🌱",
      "Kamu adalah hadiah terindah 🎁",
      "Kehangatan yang tak tergantikan 🔥",
      "Melangkah di bawah langit yang sama 🌌",
      "Cerita indah yang terus berlanjut 📖",
      "Selalu ada tawa saat ada kamu 😄",
      "Cinta yang sederhana namun bermakna mendalam 💕"
    ];

    // Bersihkan placeholder HTML
    grid.innerHTML = '';

    // Render 27 foto dengan caption
    for (let i = 1; i <= 27; i++) {
      const idxStr = i.toString().padStart(2, '0');
      const item = document.createElement('div');
      item.className = 'gallery-item glass-card';
      item.setAttribute('data-index', i - 1);
      item.innerHTML = `
        <img src="assets/images/nanda-foto-${idxStr}.jpg" alt="Kenangan ${i}" loading="lazy" />
        <div class="gallery-overlay"><span>${captions[i - 1]}</span></div>
      `;
      grid.appendChild(item);
    }

    const lightbox = $('#lightbox');
    const lightboxImg = $('#lightbox-img');
    const lightboxCaption = $('#lightbox-caption');
    const btnClose = $('#lightbox-close');
    const btnPrev = $('#lightbox-prev');
    const btnNext = $('#lightbox-next');
    const galleryItems = $$('.gallery-item');

    if (!lightbox || !galleryItems.length) return;

    let currentIndex = 0;

    function openLightbox(index) {
      currentIndex = index;
      const item = galleryItems[index];
      const img = item.querySelector('img');
      const overlay = item.querySelector('.gallery-overlay span');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = overlay ? overlay.textContent : '';
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }

    function navigate(dir) {
      currentIndex = (currentIndex + dir + galleryItems.length) % galleryItems.length;
      const item = galleryItems[currentIndex];
      const img = item.querySelector('img');
      const overlay = item.querySelector('.gallery-overlay span');
      lightboxImg.style.opacity = '0';
      setTimeout(() => {
        lightboxImg.src = img.src;
        lightboxCaption.textContent = overlay ? overlay.textContent : '';
        lightboxImg.style.opacity = '1';
      }, 200);
    }

    galleryItems.forEach((item, i) => {
      item.addEventListener('click', () => openLightbox(i));
    });
    btnClose.addEventListener('click', closeLightbox);
    btnPrev.addEventListener('click', () => navigate(-1));
    btnNext.addEventListener('click', () => navigate(1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
    });
  }

  /* ---------------------------------------------------------
     10. VANILLA TILT (Gallery cards)
  --------------------------------------------------------- */
  function initVanillaTilt() {
    if (typeof VanillaTilt === 'undefined') return;
    const tiltElements = $$('.gallery-item');
    if (window.innerWidth > 768) {
      VanillaTilt.init(tiltElements, {
        max: 8,
        speed: 400,
        glare: true,
        'max-glare': 0.2,
        perspective: 1000
      });
    }
  }

  /* ---------------------------------------------------------
     11. MUSIC PLAYER
  --------------------------------------------------------- */
  let audioElement = null;
  let isPlaying = false;
  let musicInitialized = false;

  function initMusicPlayer() {
    audioElement = $('#audio-element');
    const player = $('#music-player');
    const playerToggle = $('#player-toggle');
    const playerBody = $('#player-body');
    const btnPlay = $('#player-play');
    const btnPrev = $('#player-prev');
    const btnNext = $('#player-next');
    const progressBar = $('#player-progress');
    const volumeBar = $('#player-volume');
    const currentTimeEl = $('#player-current-time');
    const durationEl = $('#player-duration');
    const playIcon = $('#play-icon');

    if (!player || !audioElement) return;

    // Set initial volume
    audioElement.volume = 0.5;

    // Log audio loading errors for debugging
    audioElement.addEventListener('error', (e) => {
      const errCodes = { 1: 'ABORTED', 2: 'NETWORK', 3: 'DECODE', 4: 'SRC_NOT_SUPPORTED' };
      const code = audioElement.error ? audioElement.error.code : 0;
      console.warn('Audio error:', errCodes[code] || 'UNKNOWN', e);
    });

    audioElement.addEventListener('canplaythrough', () => {
      console.log('Audio ready to play!');
    });

    // Toggle player expand/collapse
    playerToggle.addEventListener('click', () => {
      player.classList.toggle('expanded');
    });

    // Play/Pause
    btnPlay.addEventListener('click', () => {
      toggleMusic();
    });

    function toggleMusic() {
      if (!audioElement) return;
      if (isPlaying) {
        audioElement.pause();
        isPlaying = false;
        updatePlayIcon();
      } else {
        // Force load if not loaded
        if (audioElement.readyState === 0) {
          audioElement.load();
        }
        const playPromise = audioElement.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            isPlaying = true;
            musicInitialized = true;
            updatePlayIcon();
          }).catch((err) => {
            console.warn('Audio play blocked or failed:', err.message);
          });
        }
      }
    }

    function updatePlayIcon() {
      if (!playIcon) return;
      if (isPlaying) {
        playIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
      } else {
        playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
      }
    }

    // Progress update
    audioElement.addEventListener('timeupdate', () => {
      if (!audioElement.duration) return;
      const pct = (audioElement.currentTime / audioElement.duration) * 100;
      progressBar.value = pct;
      currentTimeEl.textContent = formatTime(audioElement.currentTime);
    });

    audioElement.addEventListener('loadedmetadata', () => {
      durationEl.textContent = formatTime(audioElement.duration);
    });

    // Seek
    progressBar.addEventListener('input', () => {
      if (!audioElement.duration) return;
      audioElement.currentTime = (progressBar.value / 100) * audioElement.duration;
    });

    // Volume
    volumeBar.addEventListener('input', () => {
      if (audioElement) audioElement.volume = volumeBar.value / 100;
    });

    // Prev / Next — restart or loop (single track, so restart)
    btnPrev.addEventListener('click', () => {
      if (audioElement) { audioElement.currentTime = 0; }
    });
    btnNext.addEventListener('click', () => {
      if (audioElement) { audioElement.currentTime = 0; }
    });
  }

  function tryPlayMusic() {
    if (musicInitialized || !audioElement) return;
    // Force load first if not loaded
    if (audioElement.readyState === 0) {
      audioElement.load();
    }
    const playPromise = audioElement.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        isPlaying = true;
        musicInitialized = true;
        const playIcon = $('#play-icon');
        if (playIcon) playIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
        const player = $('#music-player');
        if (player) player.classList.add('expanded');
      }).catch((err) => {
        console.log('Autoplay blocked (normal):', err.message);
      });
    }
  }

  /* ---------------------------------------------------------
     12. TYPED LETTER (Appreciation section)
  --------------------------------------------------------- */
  function initTypedLetter() {
    if (typeof Typed === 'undefined') return;

    const typedContainer = $('#typed-letter-output');
    const letterSign = $('.letter-sign');
    if (!typedContainer) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          startTyping();
        }
      });
    }, { threshold: 0.3 });

    observer.observe(typedContainer);

    function startTyping() {
      new Typed('#typed-letter-output', {
        strings: [
          'Nggak tau harus mulai dari mana, karena sebenernya ada banyak banget yang pengen aku ceritain ke kamu. Tapi intinya, makasih ya Sayang. Makasih udah sabar sama aku yang masih sering kekanak-kanakan ini. Makasih udah dengerin cerita-ceritaku yang kadang nggak penting. Makasih udah hadir bukan cuma di momen-momen bahagia, tapi juga di saat aku lagi down dan nggak karuan.^500<br><br>Aku tuh sering diem-diem syukurin betapa beruntungnya aku punya kamu. Setiap kali aku ngerasa capek atau mau nyerah, entah kenapa selalu ingat kamu dan langsung ngerasa lebih kuat lagi. Kamu itu salah satu alasan terbesar kenapa aku mau terus jadi pribadi yang lebih baik dari hari ke hari.^500<br><br>Makasih banyak banget ya, Nanda sayang. Buat segalanya. Ini cuma cara kecilku buat nulis semua rasa yang susah diungkapin lewat kata-kata biasa. Aku sayang kamu ❤️'
        ],
        typeSpeed: 22,
        showCursor: true,
        cursorChar: '|',
        contentType: 'html',
        onComplete: () => {
          if (letterSign) letterSign.classList.add('show');
        }
      });
    }
  }

  /* ---------------------------------------------------------
     13. FINAL SECTION — Particles & Hearts
  --------------------------------------------------------- */
  function initFinalParticles() {
    const container = $('#final-particles');
    if (!container) return;
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('div');
      p.className = 'final-particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.top = Math.random() * 100 + '%';
      p.style.animationDelay = (Math.random() * 4) + 's';
      p.style.animationDuration = (3 + Math.random() * 3) + 's';
      p.style.width = (2 + Math.random() * 4) + 'px';
      p.style.height = p.style.width;
      container.appendChild(p);
    }
  }

  function initFinalHearts() {
    const container = $('#final-hearts');
    if (!container) return;
    const hearts = ['❤️', '💕', '❤️'];
    hearts.forEach((h) => {
      const span = document.createElement('span');
      span.className = 'final-heart-float';
      span.textContent = h;
      container.appendChild(span);
    });
  }

  /* ---------------------------------------------------------
     14. FINAL BUTTON — Confetti + Popup
  --------------------------------------------------------- */
  function initFinalSection() {
    const btnForever = $('#btn-forever');
    const popup = $('#gratitude-popup');
    const popupClose = $('#gratitude-popup-close');

    if (!btnForever || !popup) return;

    btnForever.addEventListener('click', () => {
      // Try play music
      tryPlayMusic();

      // Fire confetti
      fireConfetti();

      // Show popup after a short delay
      setTimeout(() => {
        popup.classList.add('active');
        document.body.style.overflow = 'hidden';
      }, 800);
    });

    if (popupClose) {
      popupClose.addEventListener('click', () => {
        popup.classList.remove('active');
        document.body.style.overflow = '';
      });
    }

    popup.addEventListener('click', (e) => {
      if (e.target === popup) {
        popup.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  function fireConfetti() {
    if (typeof confetti === 'undefined') return;

    // Multi-burst confetti
    const defaults = {
      spread: 360,
      ticks: 100,
      gravity: 0.4,
      decay: 0.94,
      startVelocity: 25,
      colors: ['#b76e79', '#e8a598', '#d4949d', '#ffffff', '#f7f3eb', '#8e6f57']
    };

    function shoot() {
      confetti({ ...defaults, particleCount: 40, scalar: 1.2, shapes: ['circle', 'square'] });
      confetti({ ...defaults, particleCount: 20, scalar: 0.8, shapes: ['circle'] });
    }

    shoot();
    setTimeout(shoot, 200);
    setTimeout(shoot, 400);

    // Heart-shaped bursts from sides
    setTimeout(() => {
      confetti({
        particleCount: 30,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#b76e79', '#e8a598', '#d4949d']
      });
      confetti({
        particleCount: 30,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#b76e79', '#e8a598', '#d4949d']
      });
    }, 600);
  }

})();
