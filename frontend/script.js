(function(){
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  let reduced = reduceMQ.matches;

  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const cursorLabelEl = document.getElementById('cursor-label');
  const bgGrid = document.getElementById('bg-grid');
  const bgGlow = document.getElementById('bg-glow');
  const bgSpotlight = document.getElementById('bg-spotlight');

  let effectsOn = !reduced && !isTouch;

  function updateEffectsState(){
    effectsOn = !reduced && !isTouch;
    document.body.classList.toggle('cursor-active', effectsOn);
    if(cursorDot) cursorDot.style.display = effectsOn ? 'block' : 'none';
    if(cursorRing) cursorRing.style.display = effectsOn ? 'flex' : 'none';
  }
  reduceMQ.addEventListener('change', e => { reduced = e.matches; updateEffectsState(); });
  updateEffectsState();

  let mouse = {x: window.innerWidth/2, y: window.innerHeight/2};
  let dot = {x:mouse.x,y:mouse.y}, ring = {x:mouse.x,y:mouse.y}, glow = {x:mouse.x,y:mouse.y};
  let ringScale = 1, ringScaleCur = 1;

  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  function lerp(a,b,t){ return a+(b-a)*t; }

  function tick(){
    if(effectsOn){
      dot.x = lerp(dot.x, mouse.x, 0.35); dot.y = lerp(dot.y, mouse.y, 0.35);
      ring.x = lerp(ring.x, mouse.x, 0.14); ring.y = lerp(ring.y, mouse.y, 0.14);
      glow.x = lerp(glow.x, mouse.x, 0.06); glow.y = lerp(glow.y, mouse.y, 0.06);
      ringScaleCur = lerp(ringScaleCur, ringScale, 0.2);
      if(cursorDot) cursorDot.style.transform = `translate3d(${dot.x-4}px,${dot.y-4}px,0)`;
      if(cursorRing) cursorRing.style.transform = `translate3d(${ring.x-24}px,${ring.y-24}px,0) scale(${ringScaleCur})`;
      if(bgGlow) bgGlow.style.transform = `translate3d(${glow.x-260}px,${glow.y-260}px,0)`;
      if(bgGrid){
        const dx=(mouse.x-window.innerWidth/2)*0.02, dy=(mouse.y-window.innerHeight/2)*0.02;
        bgGrid.style.transform = `translate3d(${dx}px,${dy}px,0)`;
      }
      if(bgSpotlight) bgSpotlight.style.background = `radial-gradient(circle 280px at ${mouse.x}px ${mouse.y}px, oklch(0.9 0.05 300 / 0.08), transparent 65%)`;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function setCursorLabel(label){
    if(!effectsOn) return;
    ringScale = label ? 1.9 : 1;
    if(cursorLabelEl) cursorLabelEl.textContent = label || '';
  }
  document.querySelectorAll('[data-cursor]').forEach(el=>{
    el.addEventListener('mouseenter', ()=> setCursorLabel(el.dataset.cursor));
    el.addEventListener('mouseleave', ()=> setCursorLabel(''));
  });

  document.querySelectorAll('[data-magnetic]').forEach(el=>{
    el.addEventListener('mousemove', e=>{
      if(!effectsOn) return;
      const r = el.getBoundingClientRect();
      const rx = e.clientX-r.left-r.width/2, ry = e.clientY-r.top-r.height/2;
      el.style.transform = `translate(${rx*0.3}px, ${ry*0.3}px)`;
    });
    el.addEventListener('mouseleave', ()=> el.style.transform = 'translate(0,0)');
  });

  document.querySelectorAll('[data-tilt]').forEach(el=>{
    el.addEventListener('mousemove', e=>{
      if(!effectsOn) return;
      const r = el.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
      const rx=(py-0.5)*-9, ry=(px-0.5)*9;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      el.style.boxShadow = `${(px-0.5)*36}px ${(py-0.5)*36+26}px 46px -14px oklch(0.6 0.2 302 / 0.5)`;
    });
    el.addEventListener('mouseleave', ()=>{ el.style.transform=''; el.style.boxShadow=''; });
  });

  const pages = ['home','about','projects','certifications','extracurriculars','contact'];
  function showPage(page){
    if(!pages.includes(page)) page = 'home';
    pages.forEach(p=>{
      const el = document.getElementById('page-'+p);
      if(el) el.classList.toggle('active', p===page);
    });
    document.querySelectorAll('.nav-link').forEach(a=> a.classList.toggle('active', a.dataset.page===page));
    window.scrollTo(0,0);
  }
  document.querySelectorAll('[data-page]').forEach(el=>{
    el.addEventListener('click', e=>{
      e.preventDefault();
      showPage(el.dataset.page);
      history.replaceState(null, '', '#'+el.dataset.page);
    });
  });
  window.addEventListener('hashchange', ()=> showPage(location.hash.slice(1)));
  showPage(location.hash.slice(1) || 'home');

  document.querySelectorAll('[data-category]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('[data-category]').forEach(b=>b.classList.toggle('active', b===btn));
      const cat = btn.dataset.category;
      document.querySelectorAll('[data-project]').forEach(card=>{
        const cats = card.dataset.project.split('|');
        card.style.display = (cat==='All' || cats.includes(cat)) ? '' : 'none';
      });
    });
  });

  const copyBtn = document.getElementById('copy-email');
  if(copyBtn) copyBtn.addEventListener('click', ()=>{
    if(navigator.clipboard) navigator.clipboard.writeText('pranshu.one@gmail.com').catch(()=>{});
    const note = document.getElementById('copy-note');
    if(note){ note.style.display='block'; clearTimeout(window.__copyTimer); window.__copyTimer = setTimeout(()=> note.style.display='none', 1800); }
  });

  const form = document.getElementById('contact-form');
  if(form) form.addEventListener('submit', async e=>{
    e.preventDefault();
    const data = { name: form.name.value, email: form.email.value, message: form.message.value };
    const status = document.getElementById('form-status');
    try{
      const res = await fetch('/api/contact', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) });
      if(!res.ok) throw new Error('failed');
      if(status){ status.textContent = 'Message sent — thanks!'; status.style.color = 'var(--accent)'; }
      form.reset();
    }catch(err){
      const subj = encodeURIComponent('Portfolio contact from ' + (data.name||'someone'));
      const body = encodeURIComponent((data.message||'') + '\n\n— ' + (data.name||'') + (data.email?' ('+data.email+')':''));
      window.location.href = `mailto:pranshu.one@gmail.com?subject=${subj}&body=${body}`;
      if(status){ status.textContent = 'Opening your email client instead…'; status.style.color='var(--muted)'; }
    }
  });
})();
