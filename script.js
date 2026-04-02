/* ═══════════════════════════════════
   THREE.JS — 3D SCENE
═══════════════════════════════════ */
(function(){
  const canvas = document.getElementById('three-canvas');
  if(!canvas) return;

  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 18);

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.15);
  scene.add(ambient);
  const pt1 = new THREE.PointLight(0xff4d1c, 3, 60);
  pt1.position.set(10, 10, 10);
  scene.add(pt1);
  const pt2 = new THREE.PointLight(0x0047ff, 2, 60);
  pt2.position.set(-10, -8, 5);
  scene.add(pt2);
  const pt3 = new THREE.PointLight(0x00e5ff, 1.5, 40);
  pt3.position.set(0, 15, -10);
  scene.add(pt3);

  /* ── Central DNA Helix / Torus ── */
  const torusGeo = new THREE.TorusKnotGeometry(4, .45, 180, 20, 2, 3);
  const torusMat = new THREE.MeshPhongMaterial({
    color: 0x0d1f3c,
    emissive: 0x0047ff,
    emissiveIntensity: .08,
    shininess: 120,
    wireframe: false,
    transparent: true,
    opacity: .55,
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  scene.add(torus);

  // Wireframe overlay on torus
  const wfMat = new THREE.MeshBasicMaterial({color:0x00e5ff, wireframe:true, transparent:true, opacity:.07});
  const wfMesh = new THREE.Mesh(torusGeo, wfMat);
  scene.add(wfMesh);

  /* ── Floating Icosahedrons ── */
  const icoGroup = new THREE.Group();
  scene.add(icoGroup);
  const icoData = [
    {r:.7,x:-8,y:4,z:-4,speed:.007,color:0xff4d1c},
    {r:.5,x:9,y:-3,z:-6,speed:.011,color:0x00e5ff},
    {r:.9,x:-6,y:-6,z:2,speed:.005,color:0x0047ff},
    {r:.4,x:7,y:7,z:-2,speed:.014,color:0x39ff14},
    {r:.6,x:-11,y:2,z:-8,speed:.009,color:0xff4d1c},
    {r:.35,x:4,y:-9,z:-3,speed:.012,color:0x00e5ff},
    {r:.8,x:11,y:3,z:-5,speed:.006,color:0x0047ff},
    {r:.45,x:-4,y:8,z:4,speed:.015,color:0x39ff14},
  ];
  const icos = icoData.map(d => {
    const geo = new THREE.IcosahedronGeometry(d.r, 1);
    const mat = new THREE.MeshPhongMaterial({
      color: d.color, emissive:d.color, emissiveIntensity:.25,
      transparent:true, opacity:.65, shininess:180,
    });
    const wf2 = new THREE.MeshBasicMaterial({color:d.color,wireframe:true,transparent:true,opacity:.3});
    const solid = new THREE.Mesh(geo, mat);
    const wire = new THREE.Mesh(geo, wf2);
    const grp = new THREE.Group();
    grp.add(solid, wire);
    grp.position.set(d.x, d.y, d.z);
    grp._speed = d.speed;
    grp._offset = Math.random()*Math.PI*2;
    icoGroup.add(grp);
    return grp;
  });

  /* ── Particle Field ── */
  const partCount = 2200;
  const partGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(partCount * 3);
  const colors = new Float32Array(partCount * 3);
  const partColors = [
    new THREE.Color(0xff4d1c),
    new THREE.Color(0x00e5ff),
    new THREE.Color(0x0047ff),
    new THREE.Color(0x39ff14),
  ];
  for(let i=0;i<partCount;i++){
    positions[i*3]   = (Math.random()-.5)*80;
    positions[i*3+1] = (Math.random()-.5)*80;
    positions[i*3+2] = (Math.random()-.5)*60;
    const c = partColors[Math.floor(Math.random()*partColors.length)];
    colors[i*3]=c.r; colors[i*3+1]=c.g; colors[i*3+2]=c.b;
  }
  partGeo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  partGeo.setAttribute('color', new THREE.BufferAttribute(colors,3));
  const partMat = new THREE.PointsMaterial({size:.06,vertexColors:true,transparent:true,opacity:.7,sizeAttenuation:true});
  const particles = new THREE.Points(partGeo, partMat);
  scene.add(particles);

  /* ── Grid Plane ── */
  const gridHelper = new THREE.GridHelper(60, 40, 0x0047ff, 0x0d1f3c);
  gridHelper.position.y = -12;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = .25;
  scene.add(gridHelper);

  /* ── Ring Orbits ── */
  const ringGroup = new THREE.Group();
  scene.add(ringGroup);
  [5.5, 7.2, 9.1].forEach((r,i)=>{
    const rGeo = new THREE.TorusGeometry(r, .015+i*.008, 6, 120);
    const rMat = new THREE.MeshBasicMaterial({
      color: [0xff4d1c,0x00e5ff,0x0047ff][i],
      transparent:true, opacity:[.3,.2,.15][i]
    });
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.x = Math.PI/2 + i*.3;
    ring.rotation.z = i*.5;
    ringGroup.add(ring);
  });

  /* ── Mouse parallax ── */
  let mouseX=0, mouseY=0, targetX=0, targetY=0;
  document.addEventListener('mousemove', e=>{
    mouseX = (e.clientX/window.innerWidth - .5) * 2;
    mouseY = (e.clientY/window.innerHeight - .5) * 2;
  });

  /* ── Scroll ── */
  let scrollY = 0;
  window.addEventListener('scroll', ()=>{ scrollY = window.scrollY; });

  /* ── Resize ── */
  window.addEventListener('resize',()=>{
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ── Animate ── */
  let t = 0;
  function animate(){
    requestAnimationFrame(animate);
    t += .006;
    targetX += (mouseX - targetX) * .04;
    targetY += (mouseY - targetY) * .04;

    // Torus knot rotate
    torus.rotation.x = t * .28 + targetY * .3;
    torus.rotation.y = t * .35 + targetX * .3;
    wfMesh.rotation.copy(torus.rotation);

    // Ring orbits
    ringGroup.rotation.x = t * .05 + targetY * .15;
    ringGroup.rotation.y = t * .08 + targetX * .15;

    // Floating icos
    icos.forEach((g,i)=>{
      g.rotation.x += g._speed;
      g.rotation.y += g._speed * 1.3;
      g.position.y += Math.sin(t * .6 + g._offset) * .012;
    });

    // Particle drift
    particles.rotation.y = t * .018;
    particles.rotation.x = t * .006;

    // Camera drift from mouse + scroll
    camera.position.x += (targetX * 3 - camera.position.x) * .03;
    camera.position.y += (-targetY * 2 - scrollY*.003 - camera.position.y) * .03;
    camera.lookAt(0, 0, 0);

    // Light animation
    pt1.position.x = Math.sin(t * .5) * 14;
    pt1.position.y = Math.cos(t * .4) * 10;
    pt2.position.x = Math.cos(t * .4) * 12;
    pt2.position.y = Math.sin(t * .55) * 8;
    pt3.position.x = Math.sin(t * .3) * 10;

    renderer.render(scene, camera);
  }
  animate();
})();

/* ═══════════════════════════════════
   LOADER
═══════════════════════════════════ */
window.addEventListener('load', ()=>{
  const ln1 = document.getElementById('ln1');
  const ln2 = document.getElementById('ln2');
  const lbar = document.getElementById('lbar');
  const lpct = document.getElementById('lpct');
  const loader = document.getElementById('loader');
  
  if(!ln1) return;

  setTimeout(()=>{ ln1.classList.add('up'); ln2.classList.add('up'); }, 200);
  setTimeout(()=>{ lbar.style.width='100%'; }, 400);
  
  let pct=0;
  const pi = setInterval(()=>{
    pct += Math.random()*6+2;
    if(pct>100){pct=100;clearInterval(pi)}
    lpct.textContent = Math.round(pct)+'%';
  },60);
  
  setTimeout(()=>{ 
    loader.classList.add('done'); 
    // Trigger initial reveal
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el=> {
        const rect = el.getBoundingClientRect();
        if(rect.top < window.innerHeight) el.classList.add('up');
    });
    // Create Lucide Icons
    if(window.lucide) window.lucide.createIcons();
  }, 2400);
});


/* ═══════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════ */
const observerOptions = {
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px'
};

const revealObserver = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('up');
      
      // skill bar fill animation
      const fills = e.target.querySelectorAll('.sk-fill');
      fills.forEach(b => {
        if(b.dataset.w) b.style.width = b.dataset.w+'%';
      });
      
      // Stop observing after reveal if desired, but here we keep it for simplicity
    }
  });
}, observerOptions);

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el=>revealObserver.observe(el));

/* ═══════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════ */
function animCount(el, target, suffix=''){
  let v = 0;
  const duration = 1500; // 1.5 seconds
  const startTime = performance.now();
  
  function update(currentTime){
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease out expo
    const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    
    v = target * easeProgress;
    el.textContent = Math.round(v) + suffix;
    
    if(progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.querySelectorAll('[data-count]').forEach(el => {
        if(!el.dataset.animated){
          animCount(el, +el.dataset.count, el.dataset.suffix || '');
          el.dataset.animated = "true";
        }
      });
    }
  });
}, {threshold: 0.1});


const statsSection = document.querySelector('.hero-right');
if(statsSection) counterObserver.observe(statsSection);

/* ═══════════════════════════════════
   NAV ACTIVE STATE
═══════════════════════════════════ */
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', ()=>{
  let current = '';
  const scrollPos = window.scrollY + 250;
  
  sections.forEach(sec => {
    const top = sec.offsetTop;
    const height = sec.offsetHeight;
    if(scrollPos >= top && scrollPos < top + height){
      current = sec.getAttribute('id');
    }
  });
  
  navLinks.forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + current ? '#f5f2eb' : '';
    if(a.getAttribute('href') === '#' + current){
        a.style.opacity = "1";
        a.style.fontWeight = "700";
    } else {
        a.style.opacity = "0.5";
        a.style.fontWeight = "400";
    }
  });
});

/* ═══════════════════════════════════
   SMOOTH PARALLAX HERO TEXT
═══════════════════════════════════ */
const heroBgText = document.querySelector('.hero-bg-text');
if(heroBgText){
    window.addEventListener('mousemove', (e) => {
        const x = (window.innerWidth / 2 - e.pageX) / 25;
        const y = (window.innerHeight / 2 - e.pageY) / 25;
        heroBgText.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    });
}

/* ═══════════════════════════════════
   CERTIFICATE MODAL LOGIC
═══════════════════════════════════ */
const certModal = document.getElementById('cert-modal');
const modalBody = document.getElementById('modal-body');
const modalClose = document.querySelector('.modal-close');
const modalOverlay = document.querySelector('.modal-overlay');

function openModal(url) {
    if (!certModal || !modalBody) return;
    
    modalBody.innerHTML = '';
    const isPdf = url.toLowerCase().endsWith('.pdf');
    
    if (isPdf) {
        const embed = document.createElement('embed');
        embed.src = url;
        embed.type = 'application/pdf';
        modalBody.appendChild(embed);
    } else {
        const img = document.createElement('img');
        img.src = url;
        modalBody.appendChild(img);
    }
    
    certModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    certModal.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => {
        modalBody.innerHTML = '';
    }, 500);
}

document.querySelectorAll('.cert-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const url = link.getAttribute('href');
        openModal(url);
    });
});

if (modalClose) modalClose.addEventListener('click', closeModal);
if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

// Escape key to close modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && certModal.classList.contains('active')) {
        closeModal();
    }
});

/* ═══════════════════════════════════
   PREMIUM CURSOR LOGIC
═══════════════════════════════════ */
(function(){
    const cursor = document.getElementById('v-cursor');
    if(!cursor) return;

    let mouseX = 0, mouseY = 0;
    let posX = 0, posY = 0;
    const speed = 0.16;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function updateCursor() {
        if (!window.matchMedia('(pointer: fine)').matches) return;
        posX += (mouseX - posX) * speed;
        posY += (mouseY - posY) * speed;
        cursor.style.transform = `translate3d(${posX - (cursor.offsetWidth/2)}px, ${posY - (posY/2)}px, 0)`;
        requestAnimationFrame(updateCursor);
    }
    if (window.matchMedia('(pointer: fine)').matches) {
        updateCursor();
    } else {
        cursor.style.display = 'none';
    }


    const hoverables = 'a, button, .proj-card, .cert-item, .ach-row, .hero-stat-card, .lpill, .clink, .hbtn';
    document.querySelectorAll(hoverables).forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
    });
})();


/* ═══════════════════════════════════
   PWA & SERVICE WORKER
═══════════════════════════════════ */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('SW Registered'))
            .catch(err => console.log('SW Registration Failed', err));
    });
}

const pwaItem = document.getElementById('pwa-item');
const pwaBtn = document.getElementById('pwa-install');
const mobileBanner = document.getElementById('mobile-install-banner');
const mobileInstallBtn = document.getElementById('pwa-install-mobile');
const closeBannerBtn = document.getElementById('close-install-banner');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Show desktop nav button
    if (pwaItem) pwaItem.style.display = 'block';
    
    // Show mobile banner if on small screen
    if (window.innerWidth <= 768 && mobileBanner) {
        mobileBanner.style.display = 'block';
        mobileBanner.classList.add('slideUp');
    }
});

function triggerInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
            console.log('User accepted the PWA install');
            if (pwaItem) pwaItem.style.display = 'none';
            if (mobileBanner) mobileBanner.style.display = 'none';
        }
        deferredPrompt = null;
    });
}

if (pwaBtn) pwaBtn.addEventListener('click', (e) => { e.preventDefault(); triggerInstall(); });
if (mobileInstallBtn) mobileInstallBtn.addEventListener('click', triggerInstall);
if (closeBannerBtn) closeBannerBtn.addEventListener('click', () => {
    if (mobileBanner) mobileBanner.style.display = 'none';
});

window.addEventListener('appinstalled', () => {
    console.log('PWA installed');
    if (pwaItem) pwaItem.style.display = 'none';
    if (mobileBanner) mobileBanner.style.display = 'none';
});




