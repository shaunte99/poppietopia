document.addEventListener('DOMContentLoaded', () => {
  /* ====== Mobile nav ====== */
  const menuBtn = document.querySelector('.hamburger');
  const navMenu = document.querySelector('nav ul');
  if (menuBtn && navMenu){
    menuBtn.addEventListener('click', () => navMenu.classList.toggle('show'));
  }

  /* ====== Smooth scroll + active link ====== */
  const links = document.querySelectorAll('.nav-link');
  links.forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href') || '';
      if(href.startsWith('#')){
        e.preventDefault();
        const target = document.querySelector(href);
        if(target){ target.scrollIntoView({behavior:'smooth', block:'start'}); }
        navMenu?.classList.remove('show');
      }
    });
  });

  /* ====== Scroll spy (active link while scrolling) ====== */
  const sections = ['#journey','#social-feed','#gallery','#about','#contact']
    .map(sel => document.querySelector(sel))
    .filter(Boolean);
  const spy = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  },{ rootMargin:'-40% 0px -55% 0px', threshold:0.01 });
  sections.forEach(s=>spy.observe(s));

  /* ====== Hero parallax (subtle) ====== */
  const heroImg = document.querySelector('.hero-image');
  let lastY = 0;
  if (heroImg){
    const onScroll = ()=>{
      const y = window.scrollY || window.pageYOffset;
      // clamp translate for subtle effect
      const t = Math.max(-12, Math.min(12, (y - lastY) * 0.06));
      heroImg.style.transform = `translateY(${t}px) scale(1.02)`;
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, {passive:true});
  }

  /* ====== Reveal animations ====== */
  // Tag sections and key blocks for reveal
  document.querySelectorAll('section, .timeline-item, .feed-card, .gallery-grid img').forEach(el=>{
    el.classList.add('reveal');
  });
  const revealer = new IntersectionObserver((entries)=>{
    entries.forEach(({isIntersecting, target})=>{
      if(isIntersecting){
        target.classList.add('in-view');
        revealer.unobserve(target);
      }
    });
  },{ threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el=>revealer.observe(el));

  /* ====== Timeline: drag / wheel scroll + snap assist ====== */
  const timeline = document.querySelector('.timeline');
  if(timeline){
    // Momentum wheel horizontal
    timeline.addEventListener('wheel', (e)=>{
      if(Math.abs(e.deltaY) > Math.abs(e.deltaX)){
        timeline.scrollBy({ left: e.deltaY, behavior: 'smooth' });
        e.preventDefault();
      }
    }, { passive:false });

    // Drag to scroll (desktop)
    let isDown=false, startX=0, startScroll=0;
    timeline.addEventListener('pointerdown', (e)=>{ 
      isDown=true; startX=e.clientX; startScroll=timeline.scrollLeft; timeline.setPointerCapture(e.pointerId);
      timeline.classList.add('dragging');
    });
    timeline.addEventListener('pointermove', (e)=>{
      if(!isDown) return;
      const dx = e.clientX - startX;
      timeline.scrollLeft = startScroll - dx;
    });
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>{
      timeline.addEventListener(ev,()=>{ isDown=false; timeline.classList.remove('dragging'); });
    });
  }

  /* ====== Performance: lazy-load iframes ====== */
  document.querySelectorAll('#social-feed iframe').forEach(iframe=>{
    // Add native lazy if supported
    iframe.setAttribute('loading','lazy');
    // Pause autoplay by default (Instagram respects embed; still add sandbox for safety)
    iframe.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-presentation');
  });

  /* ====== Keyboard accessibility for timeline ====== */
  document.querySelectorAll('.timeline-item').forEach(card=>{
    card.tabIndex = 0;
    card.addEventListener('keydown',(e)=>{
      if(e.key === 'ArrowRight') card.parentElement?.scrollBy({left: 300, behavior:'smooth'});
      if(e.key === 'ArrowLeft')  card.parentElement?.scrollBy({left:-300, behavior:'smooth'});
    });
  });
});
