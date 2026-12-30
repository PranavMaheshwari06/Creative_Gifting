// Reads the two content files Mom edits and fills in the page. The 3D flowers are in scene.js.

const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINTS = ['var(--blush)', 'var(--mint)', 'var(--butter)', 'var(--lavender)', 'var(--peach)'];
const COLOURS = [['Pink', '#c9266f'], ['Red', '#c4202f'], ['Orange', '#f28c1c'], ['Gold', '#dcb35f'], ['Green', '#3f8f5b'], ['Blue', '#6fb1e6'], ['Purple', '#9a78d6']];
const OCCASIONS = ['Wedding', 'Engagement', 'Baby shower', 'Birthday', 'Festival', 'Office'];
const THINGS = ['Sarees', 'Suits', 'Jewellery', 'Shoes and bags', 'Baby gifts', 'Silver', 'Dry fruits and sweets', 'Return gifts'];
let stage = null; // the 3D layer, once it has loaded

// Small helper: el('a', { href: '#' }, 'text') makes <a href="#">text</a>
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

// "9876543210" -> "919876543210". Anything that isn't a real number yet gives "".
function indianNumber(text) {
  const digits = String(text || '').replace(/\D/g, '');
  if (digits.length === 10) return '91' + digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return '';
}

const whatsappLink = (number, message) => number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : '#contact';

function formatPrice({ price, starting_from }) {
  if (!price) return '';
  const amount = '₹' + Number(price).toLocaleString('en-IN');
  return starting_from ? 'From ' + amount : amount;
}

/* ---------- words, phone numbers and links ---------- */
function fillSettings(s, wa) {
  document.querySelectorAll('[data-text]').forEach(node => {
    const text = s[node.dataset.text];
    if (text) node.textContent = text;
  });
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = whatsappLink(wa, `Namaste ${s.name}! I would like to order a gift.`);
    if (wa) Object.assign(a, { target: '_blank', rel: 'noopener' });
  });
  const phone = indianNumber(s.phone);
  if (phone) {
    document.querySelectorAll('[data-call]').forEach(a => { a.href = 'tel:+' + phone; });
    $('number').textContent = `Call ${phone.slice(2, 7)} ${phone.slice(7)}`;
  }
  if (s.instagram) { $('insta').href = s.instagram; $('insta').hidden = false; }
  if (s.email) { $('mail').href = `mailto:${s.email}?subject=${encodeURIComponent('Gift packing')}`; $('mail').hidden = false; }
  if (s.about) $('about').hidden = false;
  if (s.about_photo) Object.assign($('about-photo'), { src: s.about_photo, alt: s.name, hidden: false });
}

/* ---------- a gift as a wooden tray ---------- */
// The photo's own shape (width / height) is kept, so nothing of it is cut off.
function trayBox(p, { big = false, onRatio } = {}) {
  const film = big && p.video && !still;
  const media = film
    ? el('video', { src: p.video, poster: p.photo, autoplay: '', loop: '', playsinline: '', 'aria-label': p.name })
    : el('img', { src: p.photo, alt: big ? p.name : '', draggable: 'false' });
  if (film) media.muted = true;
  const learn = () => onRatio((film ? media.videoWidth / media.videoHeight : media.naturalWidth / media.naturalHeight) || 0.8);
  media.addEventListener(film ? 'loadedmetadata' : 'load', learn);
  const box = el('span', { class: 'box' }, media, el('i'), el('i'), el('i'), el('i'));
  if (p.idea) box.append(el('span', { class: 'idea' }, 'Idea sketch'));
  return box;
}

/* ---------- the shelf: swipe, or use the arrows; trays at the side turn away ---------- */
const trays = $('trays');
let current = 0;

function turnTrays() {
  const middle = trays.scrollLeft + trays.clientWidth / 2, items = [...trays.children];
  let best = Infinity;
  items.forEach((li, i) => {
    const away = li.offsetLeft + li.offsetWidth / 2 - middle, d = Math.max(-1.3, Math.min(1.3, away / (li.offsetWidth * 1.05)));
    if (Math.abs(away) < best) { best = Math.abs(away); current = i; }
    li.firstChild.style.transform = still ? '' : `perspective(1000px) translateZ(${-Math.abs(d) * 90}px) rotateY(${d * -38}deg)`;
  });
  $('count').textContent = items.length ? `${current + 1} of ${items.length}` : '';
  $('prev').disabled = current === 0;
  $('next').disabled = current >= items.length - 1;
}

function goTo(i, behavior = still ? 'auto' : 'smooth') {
  const li = trays.children[i];
  if (li) trays.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - trays.clientWidth / 2, behavior });
}

function showOccasion(o, index, products, wa) {
  document.querySelectorAll('.tab').forEach((t, i) => t.setAttribute('aria-pressed', String(i === index)));
  $('gifts').style.setProperty('--tint', TINTS[index % TINTS.length]);
  $('line').textContent = o.line || '';
  const list = products.filter(p => p.category === o.name);
  trays.replaceChildren(...list.map((p, i) => {
    const li = el('li', { style: `--r: .8; --i: ${i}` });
    const open = el('button', { type: 'button', class: 'tray', 'aria-label': `${p.name}: see it bigger` }, trayBox(p, { onRatio: r => { li.style.setProperty('--r', r); keepPlace(); } }));
    open.addEventListener('click', () => showBig(p, wa));
    const price = formatPrice(p);
    li.append(open, el('h3', {}, p.name), el('a', { class: 'btn btn-line btn-small', target: '_blank', rel: 'noopener', href: ask(p, wa), 'aria-label': `Ask the price of ${p.name} on WhatsApp` }, price ? `${price} · Order` : 'Ask price'));
    return li;
  }));
  start = innerWidth < 860 ? 0 : Math.min(2, Math.floor((list.length - 1) / 2));
  touched = false;
  keepPlace();
  stage?.occasion(o.name.toLowerCase());
}
// Photos arrive one by one and change the widths, so stay on the first gift until somebody swipes.
let start = 0, touched = false;
function keepPlace() {
  if (!touched) goTo(start, 'instant');
  turnTrays();
}
const ask = (p, wa) => whatsappLink(wa, p.idea ? `Namaste! I like the idea "${p.name}" on your website. Can you make something like this for me?` : `Namaste! I like the "${p.name}" on your website. Please tell me the price.`);

/* ---------- one gift, big: hold and turn it ---------- */
function showBig(p, wa) {
  const holder = $('big-tray');
  holder.replaceChildren(trayBox(p, { big: true, onRatio: r => holder.style.setProperty('--r', r) }));
  $('big-name').textContent = p.name;
  $('big-text').textContent = p.description || '';
  $('big-ask').href = ask(p, wa);
  $('big').showModal();
  turnBig(-0.45, 0.12);
}
function turnBig(x, y) { $('big-tray').style.transform = still ? '' : `perspective(900px) rotateY(${x * 42}deg) rotateX(${y * -26}deg)`; }

function setUpBig() {
  const holder = $('big-tray'), big = $('big');
  holder.style.transition = 'transform .5s cubic-bezier(.2, .8, .2, 1)';
  holder.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && !e.buttons) return;
    const r = big.getBoundingClientRect();
    turnBig(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 0.8);
  });
  holder.addEventListener('pointerdown', e => holder.setPointerCapture(e.pointerId));
  $('big-close').addEventListener('click', () => big.close());
  big.addEventListener('click', e => { if (e.target === big) big.close(); }); // a tap beside the card
  big.addEventListener('close', () => $('big-tray').replaceChildren()); // stops the video
}

/* ---------- the personal plan ---------- */
function planMessage(data) {
  const lines = ['Namaste! I would like a personal gift plan.'];
  if (data.get('occasion')) lines.push('Occasion: ' + data.get('occasion'));
  if (data.getAll('thing').length) lines.push('To pack: ' + data.getAll('thing').join(', '));
  lines.push('Colour: ' + data.get('colour'));
  if (data.get('date')) lines.push('Date: ' + new Date(data.get('date') + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }));
  return lines.join('\n');
}

function setUpPlan(wa) {
  const chip = (type, name, value) => el('label', { class: 'chip' }, el('input', { type, name, value }), el('span', {}, value));
  $('occasions').append(...OCCASIONS.map(v => chip('radio', 'occasion', v)));
  $('things').append(...THINGS.map(v => chip('checkbox', 'thing', v)));
  $('colours').append(...COLOURS.map(([name, hex], i) => {
    const input = el('input', { type: 'radio', name: 'colour', value: name, ...(i ? {} : { checked: '' }) });
    input.addEventListener('change', () => stage?.colour(hex));
    return el('label', { class: 'chip colour', style: `--c: ${hex}` }, input, el('span', {}, el('b'), name));
  }));
  const form = $('plan-form'), send = $('plan-send');
  const today = new Date();
  form.elements.date.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  const update = () => { send.href = whatsappLink(wa, planMessage(new FormData(form))); };
  if (wa) Object.assign(send, { target: '_blank', rel: 'noopener' });
  form.addEventListener('input', update);
  form.addEventListener('submit', e => { e.preventDefault(); send.click(); });
  update();
}

/* ---------- start ---------- */
async function load() {
  const read = file => fetch(file).then(r => { if (!r.ok) throw new Error(`${file}: ${r.status}`); return r.json(); });
  const [settings, data] = await Promise.all([read('content/settings.json'), read('content/products.json')]);
  const wa = indianNumber(settings.whatsapp), products = data.products.filter(p => p.show && p.photo);
  fillSettings(settings, wa);

  const groups = settings.occasions.filter(o => products.some(p => p.category === o.name));
  $('tabs').append(...groups.map((o, i) => {
    const tab = el('button', { type: 'button', class: 'tab' }, el('img', { src: o.thumb, alt: '', width: 84, height: 84 }), o.name);
    tab.addEventListener('click', () => showOccasion(o, i, products, wa));
    return tab;
  }));
  if (groups.length) showOccasion(groups[0], 0, products, wa);

  let frame = 0;
  trays.addEventListener('scroll', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(turnTrays); }, { passive: true });
  for (const type of ['pointerdown', 'wheel', 'keydown']) trays.addEventListener(type, () => { touched = true; }, { passive: true });
  addEventListener('resize', keepPlace);
  $('prev').addEventListener('click', () => { touched = true; goTo(current - 1); });
  $('next').addEventListener('click', () => { touched = true; goTo(current + 1); });
  setUpBig();
  setUpPlan(wa);
  new IntersectionObserver(([e]) => $('bar').classList.toggle('away', e.isIntersecting)).observe(document.querySelector('.hero .buttons'));
}

async function load3d() {
  try {
    const { createStage } = await import('./scene.js');
    stage = createStage($('stage'), {
      still,
      photos: [{ src: 'images/mandap-saree-box.webp', ratio: 0.91 }, { src: 'images/couple-purse.webp', ratio: 0.689 }, { src: 'images/baby-basket.webp', ratio: 1 }],
      places: [...document.querySelectorAll('[data-stage]')].map(node => ({ el: node, name: node.dataset.stage }))
    });
    const chosen = document.querySelector('.tab[aria-pressed="true"]');
    if (chosen) stage.occasion(chosen.textContent.toLowerCase());
  } catch (error) { // an old phone without 3D still gets the whole page
    console.warn('3D is off:', error);
    document.documentElement.classList.add('no3d');
  }
}

load().catch(error => console.error('Could not load content', error)).then(load3d);
