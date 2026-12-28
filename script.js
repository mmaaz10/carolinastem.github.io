const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile menu (only on pages that have the button)
const menuBtn = document.querySelector('.menu-btn');
if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!open));
  });
}

// Highlight the current page, including the bare domain
const page = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(link => {
  if (link.getAttribute('href') === page) link.classList.add('active');
});

// Count-up numbers: the HTML holds the final value, set in data-count
if (!calm && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      const end = Number(target.dataset.count);
      const suffix = target.dataset.suffix || '';
      const start = performance.now();
      const tick = now => {
        const t = Math.max(0, Math.min((now - start) / 900, 1));
        target.textContent = Math.floor(end * t) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(el => {
    el.textContent = '0' + (el.dataset.suffix || '');
    observer.observe(el);
  });
}

function closeAnnouncement() {
  document.getElementById('announcement').style.display = 'none';
}

// Gentle one-time fade-in as content scrolls into view
if (!calm && 'IntersectionObserver' in window) {
  const items = document.querySelectorAll(
    '.section h2, .section .container > p, .legal > p, .legal > ul, .chips, .section .button, .card, .stats > p, details'
  );
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      reveal.unobserve(target);
      target.classList.add('in');
      // Tidy up afterwards so hover effects behave normally
      setTimeout(() => {
        target.classList.remove('reveal', 'in');
        target.style.transitionDelay = '';
      }, 600 + parseFloat(target.style.transitionDelay || 0));
    });
  }, { rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => {
    // Stagger cards, stats and FAQ items that sit together
    if (el.matches('.card, .stats > p, details')) {
      const position = [...el.parentElement.children].indexOf(el);
      el.style.transitionDelay = `${Math.min(position, 4) * 90}ms`;
    }
    el.classList.add('reveal');
    reveal.observe(el);
  });
}

// Hide temporary announcements after their end date (YYYY-MM-DD)
document.querySelectorAll('[data-show-until]').forEach(el => {
  if (new Date() > new Date(el.dataset.showUntil + 'T23:59:59')) el.hidden = true;
});
