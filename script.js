// ============================================================
// HERO PARTICLE CANVAS
// ============================================================
(function(){
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], mouse = {x:0,y:0};
  
  function resize(){
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor(){
      this.reset();
    }
    reset(){
      this.x = Math.random()*W;
      this.y = Math.random()*H;
      this.size = Math.random()*1.5+0.3;
      this.speedX = (Math.random()-0.5)*0.4;
      this.speedY = (Math.random()-0.5)*0.4;
      this.opacity = Math.random()*0.5+0.1;
      this.color = Math.random() > 0.85 ? '#FFD100' : '#ffffff';
    }
    update(){
      this.x += this.speedX;
      this.y += this.speedY;
      let dx = mouse.x - this.x, dy = mouse.y - this.y;
      let dist = Math.sqrt(dx*dx+dy*dy);
      if(dist < 100){
        this.x -= dx*0.01;
        this.y -= dy*0.01;
      }
      if(this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw(){
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI*2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.opacity;
      ctx.fill();
    }
  }
  
  for(let i=0;i<180;i++) particles.push(new Particle());
  
  // Connections
  function drawConnections(){
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        let dx = particles[i].x - particles[j].x;
        let dy = particles[i].y - particles[j].y;
        let dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < 80){
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = 'rgba(255,60,60,'+((1-dist/80)*0.08)+')';
          ctx.globalAlpha = 1;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }
  
  function animate(){
    ctx.clearRect(0,0,W,H);
    ctx.globalAlpha = 1;
    // Dark gradient background
    let grad = ctx.createLinearGradient(0,0,W,H);
    grad.addColorStop(0,'#0B0B0B');
    grad.addColorStop(0.5,'#111111');
    grad.addColorStop(1,'#0D0D00');
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,W,H);
    
    drawConnections();
    particles.forEach(p=>{ p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
  
  document.addEventListener('mousemove', e=>{
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
})();

// ============================================================
// THREE.JS 3D DUMBBELL
// ============================================================
(function(){
  if(typeof THREE === 'undefined') return;
  
  const canvas = document.getElementById('threed-canvas');
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.setClearColor(0x000000, 0);
  
  const W = canvas.offsetWidth || window.innerWidth;
  const H = canvas.offsetHeight || window.innerHeight;
  renderer.setSize(W, H);
  
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, W/H, 0.1, 100);
  camera.position.set(0, 0, 8);
  
  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambientLight);
  const pointLight = new THREE.PointLight(0xFFD100, 3, 20);
  pointLight.position.set(3, 3, 3);
  scene.add(pointLight);
  const pointLight2 = new THREE.PointLight(0x4444ff, 1.5, 20);
  pointLight2.position.set(-3, -2, 2);
  scene.add(pointLight2);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(5, 5, 5);
  scene.add(dirLight);
  
  // Materials
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0x333333,
    metalness: 0.95,
    roughness: 0.05,
    envMapIntensity: 1
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    metalness: 0.8,
    roughness: 0.2
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xFFD100,
    metalness: 0.6,
    roughness: 0.3,
    emissive: 0xFF1010,
    emissiveIntensity: 0.2
  });
  
  // Dumbbell group
  const dumbbell = new THREE.Group();
  
  // Bar (cylinder along X axis)
  const barGeo = new THREE.CylinderGeometry(0.12, 0.12, 4, 16);
  barGeo.rotateZ(Math.PI/2);
  const bar = new THREE.Mesh(barGeo, chromeMat);
  dumbbell.add(bar);
  
  // Collars
  [-1.2, 1.2].forEach(x => {
    const colGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.2, 16);
    colGeo.rotateZ(Math.PI/2);
    const col = new THREE.Mesh(colGeo, redMat);
    col.position.x = x;
    dumbbell.add(col);
  });
  
  // Weight plates (left side)
  const platePositions = [[-1.6,-0.35],[-2.1,-0.3]];
  platePositions.forEach(([x,thick]) => {
    const geo = new THREE.CylinderGeometry(0.7, 0.7, Math.abs(thick)*0.5+0.25, 24);
    geo.rotateZ(Math.PI/2);
    const plate = new THREE.Mesh(geo, plateMat);
    plate.position.x = x;
    dumbbell.add(plate);
    // Plate ring
    const ringGeo = new THREE.TorusGeometry(0.45, 0.04, 8, 24);
    ringGeo.rotateX(Math.PI/2);
    const ring = new THREE.Mesh(ringGeo, redMat);
    ring.position.x = x;
    dumbbell.add(ring);
  });
  
  // Weight plates (right side, mirrored)
  platePositions.forEach(([x,thick]) => {
    const geo = new THREE.CylinderGeometry(0.7, 0.7, Math.abs(thick)*0.5+0.25, 24);
    geo.rotateZ(Math.PI/2);
    const plate = new THREE.Mesh(geo, plateMat);
    plate.position.x = -x;
    dumbbell.add(plate);
    const ringGeo = new THREE.TorusGeometry(0.45, 0.04, 8, 24);
    ringGeo.rotateX(Math.PI/2);
    const ring = new THREE.Mesh(ringGeo, redMat);
    ring.position.x = -x;
    dumbbell.add(ring);
  });
  
  // End caps
  [-2.35, 2.35].forEach(x => {
    const capGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const cap = new THREE.Mesh(capGeo, chromeMat);
    cap.position.x = x;
    dumbbell.add(cap);
  });
  
  scene.add(dumbbell);
  
  // Floating particles
  const particleGeo = new THREE.BufferGeometry();
  const count = 300;
  const positions = new Float32Array(count*3);
  for(let i=0;i<count*3;i++) positions[i] = (Math.random()-0.5)*20;
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  const particleMat = new THREE.PointsMaterial({color:0xFFD100, size:0.02, transparent:true, opacity:0.4});
  scene.add(new THREE.Points(particleGeo, particleMat));
  
  // Resize
  window.addEventListener('resize',()=>{
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    renderer.setSize(w,h);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
  });
  
  // Scroll-based rotation
  let scrollY = 0;
  window.addEventListener('scroll', ()=>{ scrollY = window.scrollY; });
  
  let t = 0;
  function animate(){
    t += 0.005;
    const threedEl = document.getElementById('threed');
    const offset = threedEl.getBoundingClientRect().top;
    const progress = Math.max(0, -offset / threedEl.offsetHeight);
    
    dumbbell.rotation.y = t + progress * Math.PI * 3;
    dumbbell.rotation.x = Math.sin(t*0.5) * 0.2;
    dumbbell.position.y = Math.sin(t*0.8) * 0.15;
    
    pointLight.position.x = Math.sin(t)*4;
    pointLight.position.z = Math.cos(t)*4;
    
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();

// ============================================================
// NAVBAR
// ============================================================
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', ()=>{
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// Hamburger
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
const mobileClose = document.getElementById('mobile-close');
hamburger.addEventListener('click', ()=>{
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('open');
});
mobileClose.addEventListener('click', ()=>{
  hamburger.classList.remove('active');
  mobileMenu.classList.remove('open');
});
document.querySelectorAll('.mobile-link').forEach(a=>{
  a.addEventListener('click',()=>{
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
  });
});

// ============================================================
// ANIMATED COUNTERS
// ============================================================
function animateCounter(el){
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(()=>{
    current = Math.min(current + step, target);
    if(target >= 1000){
      el.textContent = Math.round(current).toLocaleString('en-IN') + suffix;
    } else {
      el.textContent = Math.round(current) + suffix;
    }
    if(current >= target) clearInterval(timer);
  }, 16);
}

const countersStarted = new Set();
const counterObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting && !countersStarted.has(entry.target)){
      countersStarted.add(entry.target);
      animateCounter(entry.target);
    }
  });
}, {threshold:0.5});
document.querySelectorAll('.counter-num').forEach(el=>counterObserver.observe(el));

// ============================================================
// INTERSECTION OBSERVER FOR ANIMATIONS
// ============================================================
const animObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting) entry.target.classList.add('visible');
  });
}, {threshold:0.1, rootMargin:'0px 0px -50px 0px'});

document.querySelectorAll('.fade-up,.fade-left,.fade-right').forEach(el=>animObserver.observe(el));

// ============================================================
// 3D SECTION TEXT ANIMATION
// ============================================================
const threedObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    document.querySelectorAll('.threed-word').forEach((w,i)=>{
      if(entry.isIntersecting){
        setTimeout(()=>w.classList.add('visible'), i*200);
      } else {
        w.classList.remove('visible');
      }
    });
  });
}, {threshold:0.3});
threedObserver.observe(document.getElementById('threed'));

// ============================================================
// MEMBERSHIP POPUP
// ============================================================
let selectedGender = 'Male';

function openPopup(planName, planPrice){
  document.getElementById('popup-overlay').classList.add('open');
  document.getElementById('selected-plan-display').textContent = planName + ' — ' + planPrice;
  document.getElementById('popup-form-section').style.display = 'block';
  document.getElementById('popup-success').classList.remove('show');
  document.body.style.overflow = 'hidden';
  // Pre-select plan in dropdown if membership form
  const prog = document.getElementById('f-programme');
  if(planName.includes('Weight')) prog.value = 'Weight Loss';
}

function closePopup(){
  document.getElementById('popup-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('popup-overlay').addEventListener('click', (e)=>{
  if(e.target === document.getElementById('popup-overlay')) closePopup();
});

function setGender(g){
  selectedGender = g;
  document.getElementById('g-male').classList.toggle('active', g==='Male');
  document.getElementById('g-female').classList.toggle('active', g==='Female');
}

function submitForm(){
  const fname = document.getElementById('f-fname').value.trim();
  const lname = document.getElementById('f-lname').value.trim();
  const phone = document.getElementById('f-phone').value.trim();
  const age = document.getElementById('f-age').value.trim();
  const programme = document.getElementById('f-programme').value;
  const plan = document.getElementById('selected-plan-display').textContent;
  
  if(!fname || !phone || !age || !programme){
    alert('Please fill in all required fields.');
    return;
  }
  if(phone.replace(/\D/g,'').length < 10){
    alert('Please enter a valid phone number.');
    return;
  }
  
  // Store in localStorage
  const entry = {
    firstName: fname,
    lastName: lname,
    phone, age,
    gender: selectedGender,
    programme,
    plan,
    date: new Date().toISOString()
  };
  const existing = JSON.parse(localStorage.getItem('fat2fit_leads') || '[]');
  existing.push(entry);
  localStorage.setItem('fat2fit_leads', JSON.stringify(existing));
  
  document.getElementById('popup-form-section').style.display = 'none';
  document.getElementById('popup-success').classList.add('show');
}

// ============================================================
// CALORIE CALCULATOR
// ============================================================
function calculateCalories(){
  const age = parseInt(document.getElementById('c-age').value);
  const gender = document.getElementById('c-gender').value;
  const height = parseInt(document.getElementById('c-height').value);
  const weight = parseInt(document.getElementById('c-weight').value);
  const activity = parseFloat(document.getElementById('c-activity').value);
  
  if(!age || !height || !weight || age<10 || height<100 || weight<20){
    alert('Please enter valid values.');
    return;
  }
  
  // Mifflin-St Jeor
  let bmr;
  if(gender === 'male'){
    bmr = 10*weight + 6.25*height - 5*age + 5;
  } else {
    bmr = 10*weight + 6.25*height - 5*age - 161;
  }
  
  const tdee = Math.round(bmr * activity);
  const loss = Math.round(tdee - 500);
  const gain = Math.round(tdee + 300);
  
  // BMI
  const bmi = (weight / Math.pow(height/100, 2)).toFixed(1);
  let bmiStatus = '';
  if(bmi < 18.5) bmiStatus = 'Underweight';
  else if(bmi < 25) bmiStatus = 'Normal Weight';
  else if(bmi < 30) bmiStatus = 'Overweight';
  else bmiStatus = 'Obese';
  
  const protein = Math.round(weight * 2);
  
  document.getElementById('res-maintain').innerHTML = tdee + '<span>kcal</span>';
  document.getElementById('res-loss').innerHTML = loss + '<span>kcal</span>';
  document.getElementById('res-gain').innerHTML = gain + '<span>kcal</span>';
  document.getElementById('res-bmi').textContent = bmi;
  document.getElementById('res-bmi-status').textContent = bmiStatus;
  document.getElementById('res-protein').textContent = protein + 'g';
  
  document.getElementById('calc-placeholder').style.display = 'none';
  document.getElementById('calc-results').classList.add('show');
  
  // Animate bars
  const max = gain;
  setTimeout(()=>{
    document.getElementById('bar-maintain').style.width = (tdee/max*100) + '%';
    document.getElementById('bar-loss').style.width = (loss/max*100) + '%';
    document.getElementById('bar-gain').style.width = '100%';
  }, 100);
}

// ============================================================
// TESTIMONIALS
// ============================================================
const testimonials = [
  {name:'Rahul Sharma', meta:'Lost 22kg · 5 months', text:'Fat2Fit completely changed my life. I went from 98kg to 76kg in 5 months. Sathya sir\'s guidance and the trainers here are incredible. Best gym in Bangalore, no doubt!', initials:'RS'},
  {name:'Priya Nair', meta:'Gained muscle · 3 months', text:'I was always afraid of the gym but Fat2Fit made me feel at home. The personal trainers are so supportive. My strength has doubled in 3 months!', initials:'PN'},
  {name:'Arjun Patel', meta:'Body Transformation · 6 months', text:'Joined for weight loss, stayed for the community. The nutrition guidance here is game-changing. Lost 15kg and never felt better in my life.', initials:'AP'},
  {name:'Divya Krishnan', meta:'Fitness Journey · 4 months', text:'As a working professional, I needed a gym that respects my time. Fat2Fit delivers maximum results in minimum time. Morning batch is 🔥', initials:'DK'},
  {name:'Vikram Reddy', meta:'Muscle Building · 8 months', text:'Went from skinny to lean-muscular in 8 months. The strength training program here is elite. I recommend Fat2Fit to everyone I know.', initials:'VR'},
  {name:'Sneha Gupta', meta:'Weight Loss · 4 months', text:'Lost 18kg and gained so much confidence. The diet consultation included in my plan was worth every rupee. Thank you Fat2Fit!', initials:'SG'},
  {name:'Karthik Iyer', meta:'Personal Training · 6 months', text:'Personal training with Sathya sir is simply the best investment I\'ve made. Customized plans, constant motivation, real results.', initials:'KI'},
  {name:'Meena Suresh', meta:'Group Classes · 5 months', text:'The group classes here are so energetic! I look forward to every session. Lost weight and made amazing friends here too.', initials:'MS'},
];

const track = document.getElementById('testi-track');

function createTestiCard(t){
  return `<div class="testi-card">
    <div class="testi-stars">${'<span class="testi-star">★</span>'.repeat(5)}</div>
    <p class="testi-text">"${t.text}"</p>
    <div class="testi-author">
      <div class="testi-avatar">${t.initials}</div>
      <div>
        <div class="testi-name">${t.name}</div>
        <div class="testi-meta">${t.meta}</div>
      </div>
    </div>
  </div>`;
}

// Double for infinite
const allCards = [...testimonials, ...testimonials].map(createTestiCard).join('');
track.innerHTML = allCards;

// ============================================================
// CONTACT FORM
// ============================================================
function submitContactForm(){
  const name = document.getElementById('cf-name').value.trim();
  const phone = document.getElementById('cf-phone').value.trim();
  const goal = document.getElementById('cf-goal').value;
  const message = document.getElementById('cf-message').value.trim();
  
  if(!name || !phone){
    alert('Please fill in name and phone number.');
    return;
  }
  
  const entry = {name, phone, goal, message, date: new Date().toISOString()};
  const existing = JSON.parse(localStorage.getItem('fat2fit_contacts') || '[]');
  existing.push(entry);
  localStorage.setItem('fat2fit_contacts', JSON.stringify(existing));
  
  document.getElementById('contact-form-body').style.display = 'none';
  document.getElementById('contact-success').classList.add('show');
}

// ============================================================
// PARALLAX SUBTLE EFFECT
// ============================================================
window.addEventListener('scroll', ()=>{
  const scrollY = window.scrollY;
  const heroContent = document.querySelector('.hero-content');
  if(heroContent) heroContent.style.transform = `translateY(${scrollY * 0.15}px)`;
});

// ============================================================
// SMOOTH ACTIVE NAV HIGHLIGHTING  
// ============================================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', ()=>{
  let current = '';
  sections.forEach(s=>{
    if(window.scrollY >= s.offsetTop - 200) current = s.id;
  });
  navLinks.forEach(a=>{
    a.style.color = a.getAttribute('href') === '#'+current ? 'var(--red)' : '';
  });
});

// ============================================================
// JS FOR TRANSFORMATIONS
// ============================================================
(function(){
  var imgs = {
    'tf-img0': typeof img0_src !== 'undefined' ? img0_src : '',
    'tf-img1': typeof img1_src !== 'undefined' ? img1_src : '',
    'tf-img2': typeof img2_src !== 'undefined' ? img2_src : '',
    'tf-img3': typeof img3_src !== 'undefined' ? img3_src : '',
    'tf-img4': typeof img4_src !== 'undefined' ? img4_src : '',
  };
  Object.keys(imgs).forEach(function(id) {
    var el = document.getElementById(id);
    if (el && imgs[id]) el.src = imgs[id];
  });
  // Founder photo
  var fi = document.getElementById('founder-img');
  if (fi && typeof founder_src !== 'undefined') fi.src = founder_src;
})();


const v5_data = 'data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZj... /* Base64 video string truncated for readability */';