document.addEventListener('DOMContentLoaded', () => {
  const sections = Array.from(document.querySelectorAll('main .section'));
  const navLinks = Array.from(document.querySelectorAll('.nav a'));
  const modeBtn = document.getElementById('modeBtn');

  const revealTargets = document.querySelectorAll(
    '.hub-head, .hub-tip, .comic-chapter, .frame, .gallery-grid figure, .takeaway, .chart-card, .flow-step, .data-disclaimer, .drawer, .chapter-head'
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

  // ---- Interactive speech bubbles: tap to reveal the character's inner monologue ----
  function setTalk(el, open) {
    el.classList.toggle('open', open);
    el.setAttribute('aria-expanded', String(open));
    const tap = el.querySelector('.tap');
    if (tap) tap.textContent = open ? '×' : '＋';
  }

  document.querySelectorAll('.talk').forEach((el) => {
    el.addEventListener('click', () => setTalk(el, !el.classList.contains('open')));
    el.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        el.click();
      }
    });
  });

  // ---- Auto-play all bubbles in one episode ----
  let playTimers = [];
  function stopPlay() {
    playTimers.forEach(clearTimeout);
    playTimers = [];
    document.querySelectorAll('.talk.speaking').forEach((el) => el.classList.remove('speaking'));
    document.querySelectorAll('.play-dlg.playing').forEach((btn) => {
      btn.classList.remove('playing');
      btn.textContent = '▶ 连播对白';
    });
  }

  document.querySelectorAll('.play-dlg').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('playing')) {
        stopPlay();
        return;
      }
      stopPlay();
      const chapter = btn.closest('.comic-chapter');
      const items = Array.from(chapter.querySelectorAll('.talk'));
      const step = 1100;
      btn.classList.add('playing');
      btn.textContent = '■ 停止';
      items.forEach((el, i) => {
        playTimers.push(setTimeout(() => {
          items.forEach((x) => x.classList.remove('speaking'));
          setTalk(el, true);
          el.classList.add('speaking');
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, i * step));
      });
      playTimers.push(setTimeout(() => {
        items.forEach((x) => x.classList.remove('speaking'));
        btn.classList.remove('playing');
        btn.textContent = '▶ 再播一次';
      }, items.length * step + 900));
    });
  });

  // ---- Chart toggle: show/hide the "before" curve ----
  const chartToggle = document.querySelector('.chart-toggle');
  if (chartToggle) {
    chartToggle.addEventListener('click', () => {
      const card = chartToggle.closest('.chart-card');
      const hidden = card.classList.toggle('hide-before');
      chartToggle.setAttribute('aria-pressed', String(hidden));
      chartToggle.textContent = hidden ? '显示改造前' : '隐藏改造前';
    });
  }

  // ---- Presentation mode ----
  function setMode(on) {
    document.body.classList.toggle('presentation', on);
    modeBtn.setAttribute('aria-pressed', String(on));
    modeBtn.textContent = on ? '退出演示' : '演示模式';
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
    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ' || event.key === 'ArrowRight') {
      event.preventDefault();
      scroller.scrollBy({ top: step, behavior: 'smooth' });
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp' || event.key === 'ArrowLeft') {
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
