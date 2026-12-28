const PRODUCTS = [
  {id:'kalamaja-espresso', cat:'espresso', name:'Kalamaja Espresso Blend', desc:'Dark chocolate, toasted hazelnut, heavy crema. Our house espresso.', price:17, img:'assets/espresso.webp'},
  {id:'yirgacheffe-filter', cat:'filter', name:'Yirgacheffe Filter Roast', desc:'Jasmine, bergamot and peach. Roasted light for a clean Chemex cup.', price:19, img:'assets/filter.webp'},
  {id:'northern-latte', cat:'espresso', name:'Northern Latte Blend', desc:'Caramel-sweet and round, made to shine through steamed milk.', price:16, img:'assets/latte.webp'},
  {id:'baltic-cold-brew', cat:'slow', name:'Baltic Cold Brew Blend', desc:'Coarse-ready beans for slow steeping — cocoa, plum, zero bitterness.', price:18, img:'assets/coldbrew.webp'},
  {id:'dark-drum', cat:'espresso', name:'Dark Drum Whole Bean', desc:'Our darkest roast, glossy and bold. For moka pots and bold mornings.', price:15, img:'assets/beans.webp'},
  {id:'roasters-bag', cat:'filter', name:"Roaster's Choice Bag", desc:'Whatever the drum is proudest of this week, in our kraft retail bag.', price:18, img:'assets/bag.webp'},
  {id:'evening-decaf', cat:'slow', name:'Evening Decaf', desc:'Swiss-water decaf with real body — cocoa and dried fig, no caffeine.', price:17, img:'assets/decaf.webp'},
  {id:'pour-over-light', cat:'filter', name:'Pour-Over Light Roast', desc:'Bright and floral, dialled for the gooseneck kettle ritual.', price:19, img:'assets/pour.webp'},
];
const $ = s => document.querySelector(s);
const eur = n => '\u20AC' + n.toFixed(2);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Nav shrink/blur */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), {passive:true});
$('#burger').onclick = () => $('#nav-links').classList.toggle('open');

/* Pinned hero scroll-zoom */
const heroPin = $('.hero-pin'), heroImg = $('#hero-img'), heroText = $('#hero-text'),
      heroShade = $('#hero-shade'), heroMeta = $('#hero-meta');
let ticking = false;
function heroZoom(){
  if(reduced){ ticking = false; return; }
  const total = Math.max(1, heroPin.offsetHeight - innerHeight);
  const p = Math.min(1, Math.max(0, scrollY / total));
  heroImg.style.transform = 'scale(' + (1.02 + p * 0.55) + ')';
  heroImg.style.objectPosition = 'center ' + (55 - p * 16) + '%';
  const fade = Math.max(0, 1 - p * 1.9);
  heroText.style.opacity = fade;
  heroText.style.transform = 'translateY(' + (-p * 90) + 'px)';
  heroMeta.style.opacity = fade;
  heroShade.style.background = 'linear-gradient(180deg,rgba(20,16,12,' + (.6 + p * .3) + '),rgba(20,16,12,' + (.12 + p * .35) + ') 40%,rgba(20,16,12,.94) 92%)';
  ticking = false;
}
addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(heroZoom); } }, {passive:true});
heroZoom();

/* Scroll reveal */
const io = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* Toast */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

/* Cart */
const cart = new Map();
function cartCount(){ return [...cart.values()].reduce((s,i) => s + i.qty, 0); }
function cartTotal(){ return [...cart.values()].reduce((s,i) => s + i.price * i.qty, 0); }
function addToCart(item){
  const existing = cart.get(item.id);
  if(existing) existing.qty++;
  else cart.set(item.id, {...item, qty:1});
  renderCart(true);
  toast(item.name + ' added to cart');
}
function renderCart(bump){
  const badge = $('#cart-badge');
  badge.textContent = cartCount();
  if(bump){ badge.classList.add('bump'); setTimeout(() => badge.classList.remove('bump'), 320); }
  const items = [...cart.values()];
  $('#drawer-list').innerHTML = items.map(i => `
    <li>
      <div>
        <div class="li-name">${i.name}</div>
        <div class="li-sub">${i.sub || ''}</div>
        <div class="qty">
          <button data-dec="${i.id}" aria-label="Decrease quantity">-</button>
          <span>${i.qty}</span>
          <button data-inc="${i.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <span class="li-price">${eur(i.price * i.qty)}</span>
    </li>`).join('');
  $('#drawer-empty').style.display = items.length ? 'none' : 'block';
  $('#drawer-total').textContent = eur(cartTotal());
  $('#drawer-order').disabled = !items.length;
  document.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => { cart.get(b.dataset.inc).qty++; renderCart(false); });
  document.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => {
    const it = cart.get(b.dataset.dec);
    it.qty--; if(it.qty <= 0) cart.delete(b.dataset.dec);
    renderCart(false);
  });
}
renderCart(false);

/* Drawer */
const drawer = $('#drawer'), shade = $('#drawer-shade');
function openDrawer(o){ drawer.classList.toggle('on', o); shade.classList.toggle('on', o); }
$('#cart-btn').onclick = () => openDrawer(true);
$('#drawer-close').onclick = () => openDrawer(false);
shade.onclick = () => openDrawer(false);
addEventListener('keydown', e => { if(e.key === 'Escape') openDrawer(false); });
$('#drawer-order').onclick = () => {
  const lines = ['BalticBrew Coffee — Order (demo prices EUR)'];
  [...cart.values()].forEach(i => lines.push(i.qty + ' x ' + i.name + (i.sub ? ' (' + i.sub + ')' : '') + ' — ' + eur(i.price * i.qty)));
  lines.push('Total: ' + eur(cartTotal()));
  open('https://wa.me/923012481127?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your order');
};

/* Subscription builder */
const sub = {roast:'Medium', grind:'Whole bean', size:'250g', price:16, freq:'Every 2 weeks', discount:10, perMonth:2.17};
const ROAST_POS = {Light:'8%', Medium:'50%', Dark:'92%'};
function updateBuilder(){
  const total = sub.price * (1 - sub.discount / 100);
  $('#summary-title').textContent = sub.roast + ' roast \u00B7 ' + sub.size;
  $('#summary-line').textContent = sub.grind + ' \u00B7 ' + sub.freq;
  $('#sum-base').textContent = eur(sub.price);
  $('#sum-discount-label').textContent = 'Subscription saving (' + sub.discount + '%)';
  $('#sum-discount').textContent = '-' + eur(sub.price - total);
  $('#builder-total').textContent = eur(total);
  $('#roast-bar').style.left = ROAST_POS[sub.roast];
  $('#month-helper').textContent = 'That is about ' + eur(total * sub.perMonth) + ' per month, delivered ' + sub.freq.toLowerCase() + '. Pause or skip anytime.';
  return total;
}
document.querySelectorAll('.opt').forEach(btn => {
  btn.onclick = () => {
    const group = btn.dataset.group;
    document.querySelectorAll('.opt[data-group="' + group + '"]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if(group === 'roast'){ sub.roast = btn.dataset.value; $('#roast-helper').textContent = btn.dataset.note; }
    if(group === 'grind'){ sub.grind = btn.dataset.value; $('#grind-helper').textContent = btn.dataset.note; }
    if(group === 'size'){ sub.size = btn.dataset.value; sub.price = Number(btn.dataset.price); $('#size-helper').textContent = btn.dataset.cups; }
    if(group === 'freq'){ sub.freq = btn.dataset.value; sub.discount = Number(btn.dataset.discount); sub.perMonth = Number(btn.dataset.permonth); $('#freq-helper').textContent = btn.dataset.note; }
    updateBuilder();
  };
});
/* Seed helper texts from the active options */
document.querySelectorAll('.opt.active').forEach(btn => {
  const g = btn.dataset.group;
  if(g === 'roast') $('#roast-helper').textContent = btn.dataset.note;
  if(g === 'grind') $('#grind-helper').textContent = btn.dataset.note;
  if(g === 'size') $('#size-helper').textContent = btn.dataset.cups;
  if(g === 'freq') $('#freq-helper').textContent = btn.dataset.note;
});
updateBuilder();
$('#add-sub').onclick = () => {
  const total = updateBuilder();
  addToCart({
    id: 'sub-' + sub.roast + '-' + sub.grind + '-' + sub.size + '-' + sub.freq,
    name: 'Coffee subscription — ' + sub.roast + ' roast ' + sub.size,
    sub: sub.grind + ' \u00B7 ' + sub.freq + ' \u00B7 ' + eur(total) + ' per delivery',
    price: Math.round(total * 100) / 100
  });
  openDrawer(true);
};

/* Product rail + filters */
let activeFilter = 'all';
function renderRail(){
  const list = PRODUCTS.filter(p => activeFilter === 'all' || p.cat === activeFilter);
  $('#rail').innerHTML = list.map(p => `
    <article class="rail-card">
      <div class="img-wrap"><img src="${p.img}" alt="${p.name}" loading="lazy" draggable="false"></div>
      <div class="rc-body"><h3>${p.name}</h3><p>${p.desc}</p>
        <div class="rc-foot"><span>${eur(p.price)}</span>
        <button class="add-btn" data-add="${p.id}" aria-label="Add ${p.name} to cart">+</button></div>
      </div>
    </article>`).join('');
  document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
    const p = PRODUCTS.find(x => x.id === b.dataset.add);
    addToCart({id:p.id, name:p.name, sub:'250g bag \u00B7 demo price', price:p.price});
  });
}
renderRail();
$('#filters').addEventListener('click', e => {
  const f = e.target.closest('.filter'); if(!f) return;
  document.querySelectorAll('.filter').forEach(x => x.classList.remove('active'));
  f.classList.add('active'); activeFilter = f.dataset.filter; renderRail();
  toast(f.textContent + ' — ' + PRODUCTS.filter(p => activeFilter === 'all' || p.cat === activeFilter).length + ' coffees');
});
const rail = $('#rail');
$('#rail-next').onclick = () => rail.scrollBy({left:380, behavior: reduced ? 'auto' : 'smooth'});
$('#rail-prev').onclick = () => rail.scrollBy({left:-380, behavior: reduced ? 'auto' : 'smooth'});
let dragging = false, startX = 0, startScroll = 0;
rail.addEventListener('pointerdown', e => { dragging = true; startX = e.clientX; startScroll = rail.scrollLeft; rail.classList.add('dragging'); });
addEventListener('pointermove', e => { if(dragging) rail.scrollLeft = startScroll - (e.clientX - startX); });
addEventListener('pointerup', () => { dragging = false; rail.classList.remove('dragging'); });

/* Tasting booking */
function updateTasting(){
  const seats = $('#t-seats').value, date = $('#t-date').value;
  $('#tasting-summary').textContent = 'Every Saturday, 11:00. Six coffees, one long table.' +
    (date ? ' You picked ' + date + ' for ' + seats + ' seat' + (seats > 1 ? 's' : '') + '.' : '');
}
$('#t-date').min = new Date().toISOString().split('T')[0];
$('#t-date').addEventListener('change', updateTasting);
$('#t-seats').addEventListener('change', updateTasting);
$('#tasting-form').addEventListener('submit', e => {
  e.preventDefault();
  const lines = [
    'BalticBrew Coffee — Saturday cupping booking',
    'Name: ' + $('#t-name').value,
    'Date: ' + $('#t-date').value + ' at 11:00',
    'Seats: ' + $('#t-seats').value
  ];
  open('https://wa.me/923012481127?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your booking');
});
