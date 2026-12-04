(() => {
  const progress = document.querySelector('.progress i');
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }
  });

  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

  document.querySelectorAll('.flight-tabs button').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.flight-tabs button').forEach(tab => tab.classList.toggle('active', tab === button));
    filterFlights();
  }));
  const flightSearch = document.querySelector('.flight-search');
  const filterFlights = () => {
    if (!flightSearch) return;
    const kind = document.querySelector('.flight-tabs button.active').dataset.kind;
    const query = flightSearch.value.trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll('.flight-table tbody tr').forEach(row => {
      const show = row.dataset.kind === kind && row.textContent.toLowerCase().includes(query);
      row.hidden = !show;
      if (show) visible++;
    });
    document.querySelector('.empty-state').style.display = visible ? 'none' : 'block';
  };
  if (flightSearch) {
    flightSearch.addEventListener('input', filterFlights);
    filterFlights();
  }
})();
