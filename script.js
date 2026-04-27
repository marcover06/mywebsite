(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  const currentEl = document.getElementById('current');
  const totalEl = document.getElementById('total');
  const prevBtn = document.querySelector('.nav-prev');
  const nextBtn = document.querySelector('.nav-next');
  const progressFill = document.getElementById('progressFill');
  const dotsContainer = document.getElementById('dots');
  const hint = document.getElementById('hint');

  totalEl.textContent = total;

  // Build dots
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.className = 'dot';
    b.setAttribute('aria-label', `Слайд ${i + 1}`);
    b.addEventListener('click', () => scrollToSlide(i));
    dotsContainer.appendChild(b);
  });
  const dots = Array.from(dotsContainer.children);

  function scrollToSlide(i) {
    const target = slides[Math.max(0, Math.min(total - 1, i))];
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Determine which slide is currently most in view
  function updateCurrent() {
    const viewportCenter = window.scrollY + window.innerHeight / 2;
    let activeIdx = 0;
    for (let i = 0; i < slides.length; i++) {
      const rect = slides[i].getBoundingClientRect();
      const top = rect.top + window.scrollY;
      if (top <= viewportCenter) activeIdx = i;
    }

    dots.forEach((d, i) => d.classList.toggle('active', i === activeIdx));
    currentEl.textContent = activeIdx + 1;

    // Progress bar — based on scroll position
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressFill.style.width = `${pct}%`;

    prevBtn.disabled = activeIdx === 0;
    nextBtn.disabled = activeIdx === total - 1;

    return activeIdx;
  }

  // Reveal slides as they enter the viewport
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('in-view');
    });
  }, { threshold: 0.15 });
  slides.forEach(s => io.observe(s));

  // Nav buttons → scroll to next/prev
  prevBtn.addEventListener('click', () => scrollToSlide(updateCurrent() - 1));
  nextBtn.addEventListener('click', () => scrollToSlide(updateCurrent() + 1));

  // Keyboard
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      scrollToSlide(updateCurrent() + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      scrollToSlide(updateCurrent() - 1);
    } else if (e.key === 'Home') {
      e.preventDefault(); scrollToSlide(0);
    } else if (e.key === 'End') {
      e.preventDefault(); scrollToSlide(total - 1);
    } else if (/^[0-9]$/.test(e.key)) {
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= total) scrollToSlide(num - 1);
    }
  });

  // Track current on scroll
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateCurrent();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateCurrent);

  // Hide hint after first interaction or 6s
  const hideHint = () => hint && hint.classList.add('hidden');
  setTimeout(hideHint, 6000);
  ['keydown', 'wheel', 'touchstart', 'click', 'scroll'].forEach(ev =>
    window.addEventListener(ev, hideHint, { once: true, passive: true })
  );

  updateCurrent();
})();
