document.addEventListener('DOMContentLoaded', () => {
  const sections = Array.from(document.querySelectorAll('main .section'));
  const navLinks = Array.from(document.querySelectorAll('.nav a'));
  const modeBtn = document.getElementById('modeBtn');

  const revealTargets = document.querySelectorAll(
    '.sec-head, .comic-panel, .source-card, .quote, .swot-col, .persona-card, .journey-card, .blueprint, .insight, .solution-group, .sop-strip, .timeline, .actions, .budget-card, .calc-card, .kpi, .comic-script'
  );
  revealTargets.forEach((el) => el.setAttribute('data-reveal', ''));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((el) => revealObserver.observe(el));

    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === '#' + id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((section) => navObserver.observe(section));
  } else {
    revealTargets.forEach((el) => el.classList.add('visible'));
  }

  function setMode(on) {
    document.body.classList.toggle('presentation', on);
    modeBtn.setAttribute('aria-pressed', String(on));
    modeBtn.textContent = on ? '退出演示' : '演示模式';
    const scroller = on ? document.querySelector('main') : window;
    if (on) {
      document.querySelector('main').scrollTop = 0;
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  modeBtn.addEventListener('click', () => setMode(!document.body.classList.contains('presentation')));

  document.addEventListener('keydown', (event) => {
    if (!document.body.classList.contains('presentation')) return;
    const scroller = document.querySelector('main');
    const step = scroller.clientHeight;
    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
      event.preventDefault();
      scroller.scrollBy({ top: step, behavior: 'smooth' });
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      scroller.scrollBy({ top: -step, behavior: 'smooth' });
    } else if (event.key === 'Home') {
      event.preventDefault();
      scroller.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (event.key === 'End') {
      event.preventDefault();
      scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
    } else if (event.key === 'Escape') {
      setMode(false);
    }
  });
});
