/* Christmas Decor Store: hash-routed shop. Cart, saved items and orders live in localStorage. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const peso = n => '₱' + n.toLocaleString('en-PH');
const safe = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('cd_' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('cd_' + k, JSON.stringify(v)); } catch {} };

/* image name, title, price, category, description, optional old price */
const products = [
  ['capiz-stars', 'Capiz Star Lanterns', 1290, 'lights', 'Three warm-lit stars in the spirit of the Filipino parol.'],
  ['cranberry-baubles', 'Cranberry Glass Baubles', 349, 'ornaments', 'A pair of deep red baubles with a soft shine.', 449],
  ['pine-bell-wreath', 'Pine and Bell Wreath', 1150, 'wreaths', 'Long pine needles, cones and one brass bell.'],
  ['potted-spruce', 'Little Potted Spruce', 890, 'trees', 'A small tree for desks, condos and bedside tables.'],
  ['gilded-baubles', 'Gilded Bauble Set', 499, 'ornaments', 'Glitter, satin and pearl finishes in warm gold.'],
  ['edison-string', 'Edison Bulb String', 950, 'lights', 'Amber filament bulbs for a porch or garden.', 1190],
  ['berry-wreath', 'Mixed Berry Wreath', 1390, 'wreaths', 'Clusters of berries on grey-green leaves.'],
  ['house-globe', 'Little House Globe', 420, 'ornaments', 'A tiny snowy house inside a clear glass ball.'],
  ['dressed-tree', 'Classic Dressed Tree, 6 ft', 5490, 'trees', 'Full branches, warm lights and red ornaments included.', 6490],
  ['snowman', 'Red Scarf Snowman', 390, 'ornaments', 'A cheerful tabletop snowman with a proper hat.'],
  ['colour-globes', 'Colour Globe Lights', 590, 'lights', 'Round frosted bulbs in bright party colours.'],
  ['winterberry-wreath', 'Winterberry Wreath', 1250, 'wreaths', 'Mixed greenery, pine cones and small red berries.', 1490],
  ['red-stars', 'Red Star Pair', 279, 'ornaments', 'Two faceted stars that catch every light nearby.'],
  ['wooden-trees', 'Wooden Tree Charms', 199, 'ornaments', 'Plain cut wood on twine. Lovely as gift tags too.'],
  ['tiny-lantern', 'Tiny Lantern Lights', 690, 'lights', 'Miniature lanterns made to hang between branches.'],
  ['heirloom-tree', 'Heirloom Tree, 7 ft', 6990, 'trees', 'A wide, colourful tree with a full set of ornaments.'],
  ['champagne-baubles', 'Champagne Matte Baubles', 329, 'ornaments', 'Two large baubles in a quiet, warm metallic.'],
  ['red-lantern', 'Red Metal Lantern', 780, 'lights', 'A candle lantern for the door or dining table.'],
  ['frosted-wreath', 'Frosted Pine Wreath', 990, 'wreaths', 'Snow-dusted branches with natural cones.'],
  ['swirl-bauble', 'Candy Swirl Bauble', 259, 'ornaments', 'Red glass with a glittered white ribbon.'],
  ['nordic-bell', 'Bronze Scroll Bell', 310, 'ornaments', 'A sculpted bell with scrollwork and a bow.'],
  ['snow-bulbs', 'Clear Globe String', 720, 'lights', 'Spaced clear bulbs with a gentle glow.', 850],
  ['bauble-wreath', 'Bauble Wreath', 1190, 'wreaths', 'Packed with red, green and gold baubles.'],
  ['teal-bauble', 'Frosted Teal Bauble', 239, 'ornaments', 'Textured teal for trees that skip red.'],
  ['gold-tree', 'Grand Gold Tree, 9 ft', 12900, 'trees', 'Gold ornaments from base to top. Made for high ceilings.'],
  ['tealights', 'Red Tealight Set', 180, 'lights', 'Ten unscented candles in clear cups.'],
  ['jewel-baubles', 'Jewel Bauble Set', 459, 'ornaments', 'Satin red, orange, green and violet.'],
  ['glitter-heart', 'Glitter Heart', 220, 'ornaments', 'A cut-out heart in pale champagne glitter.'],
  ['advent-wreath', 'Advent Candle Wreath', 1090, 'wreaths', 'Four pillar candles, orange slices and gold trim.'],
  ['glitter-bauble', 'Red Glitter Bauble', 210, 'ornaments', 'One big sparkling classic.'],
  ['pillar-candles', 'Pillar Candle Set', 540, 'lights', 'Four red candles for the Noche Buena table.'],
  ['violet-bauble', 'Violet Satin Bauble', 230, 'ornaments', 'Rich violet with a brushed finish.', 290]
].map(([id, name, price, cat, text, was]) => ({ id, name, price, cat, text, was }));
const get = id => products.find(p => p.id === id);
let cart = load('cart', []).filter(l => get(l.id)), saved = load('saved', []), orders = load('orders', []), user = load('user', null), page = 1;

function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); }
const heart = '<svg viewBox="0 0 24 24"><path d="M12 20S3.500 15 3.500 9A4.600 4.600 0 0 1 12 6.600 4.600 4.600 0 0 1 20.500 9C20.500 15 12 20 12 20z"/></svg>';
const cost = p => `<p class="price">${p.was ? `<del>${peso(p.was)}</del><span class="now">${peso(p.price)}</span>` : peso(p.price)}</p>`;
const card = p => `<article class="card"><button class="im" data-quick="${p.id}" aria-label="View ${p.name}"><img src="assets/${p.id}.webp" alt="" loading="lazy" width="760" height="860"></button>${p.was ? '<span class="tag">Sale</span>' : ''}
  <button class="heart" data-save="${p.id}" aria-pressed="${saved.includes(p.id)}" aria-label="Save ${p.name}">${heart}</button><div class="r"><div><h3>${p.name}</h3>${cost(p)}</div><button class="plus" data-add="${p.id}" aria-label="Add ${p.name} to cart">+</button></div></article>`;

/* Christmas countdown */
(() => { const n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate()); let x = new Date(n.getFullYear(), 11, 25); if (t > x) x = new Date(n.getFullYear() + 1, 11, 25); const d = Math.round((x - t) / 864e5); $('#strip').textContent = d ? `${d} day${d > 1 ? 's' : ''} until Christmas. Free delivery from ₱1,500.` : 'Merry Christmas!'; })();

/* Pages */
const cats = { all: 'Everything', ornaments: 'Ornaments', lights: 'Lights', trees: 'Trees', wreaths: 'Wreaths', sale: 'Sale', saved: 'Saved' };
const views = {
  home: () => `<section class="hero"><div><h1>Make the house feel like Christmas</h1><p>Star lanterns, glass baubles and wreaths to bring out every year.</p><a class="btn l" href="#/shop/all">Shop everything</a></div><div class="arch"><img src="assets/capiz-stars.webp" alt="Glowing capiz star lanterns"><img src="assets/cranberry-baubles.webp" alt="Two cranberry red baubles"></div></section>
    <section class="sec"><div class="cats">${[['ornaments', 'swirl-bauble'], ['lights', 'edison-string'], ['trees', 'dressed-tree'], ['wreaths', 'berry-wreath']].map(([c, i]) => `<a href="#/shop/${c}"><span><img src="assets/${i}.webp" alt="" loading="lazy"></span>${cats[c]}</a>`).join('')}</div></section>
    <section class="sec" style="padding-top:0"><div class="sh"><h2>Favourites this year</h2><a href="#/shop/all">See all ${products.length}</a></div><div class="grid">${products.slice(0, 8).map(card).join('')}</div></section>
    <section class="feat"><img src="assets/hearth.webp" alt="Fireplace with stockings beside a lit tree" loading="lazy"><div><h2>Start with the lights</h2><p>Get the glow right first. Then add ornaments, biggest ones deep in the branches.</p><a class="btn l" href="#/shop/lights">Shop lights</a></div></section>`,
  shop: c => `<section class="sec"><h1>${cats[c]}</h1><div class="tools">${Object.keys(cats).map(k => `<a href="#/shop/${k}" class="${k === c ? 'on' : ''}" ${k === c ? 'aria-current="page"' : ''}>${cats[k]}</a>`).join('')}<div class="end"><input id="q" type="search" placeholder="Search decor" aria-label="Search decor"><select id="sort" aria-label="Sort"><option value="">Featured</option><option value="low">Price, low first</option><option value="high">Price, high first</option><option value="az">Name, A to Z</option></select></div></div><div class="grid" id="list" aria-live="polite"></div><div class="pages" id="pages"></div></section>`,
  about: () => `<section class="sec two"><div><h1>For people who start in September</h1><p>Christmas Decor Store is for homes that put the tree up early and leave it up late.</p><p>The shop is small on purpose: thirty-two pieces that look good together, from a ₱180 set of tealights to a nine foot tree.</p><p>It is a portfolio project, so feel free to fill the cart and check out. You will not be charged.</p><p><a class="btn" href="#/shop/all">Shop everything</a></p></div><img src="assets/hearth.webp" alt="Fireplace with stockings beside a lit tree"></section>`,
  help: () => `<section class="sec narrow"><h1>Shipping and returns</h1><br>${[['How much is delivery?', 'Delivery is ₱120. It is free when your order reaches ₱1,500.'], ['When will it arrive?', 'Allow two to four days in Metro Manila and Calabarzon, and up to seven days elsewhere.'], ['Can I return something?', 'Yes, within 14 days if it is unused and in its box. Candles cannot be returned once lit.'], ['What if glass arrives broken?', 'Send a photo within three days and we will replace it.'], ['What happens to my data?', 'This is a demo. Your cart, name and orders are saved only in this browser. You can clear them from the account page.']].map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</section>`,
  contact: () => `<section class="sec two"><div><h1>Say hello</h1><p>Ask about an order, a size, or how many lights your tree needs. A good rule is 100 bulbs for every foot of tree.</p></div><form class="f" data-form="contact" novalidate><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Message<textarea name="text" rows="5" required></textarea></label><button class="btn">Send message</button></form></section>`,
  account: () => user ? `<section class="sec narrow"><h1>Hello, ${safe(user.name.split(' ')[0])}</h1><p style="margin:16px 0 30px">${safe(user.email)}</p><h2>Your orders</h2>${orders.length ? orders.map(o => `<div class="order"><div class="sum" style="margin:0"><div><b>${o.no}</b><b>${peso(o.total)}</b></div></div><p>${new Date(o.at).toLocaleDateString('en-PH', { dateStyle: 'long' })}</p><p>${o.items.map(i => `${i.qty} × ${get(i.id)?.name ?? 'Item'}`).join(', ')}</p><button class="rm" data-again="${o.no}">Order again</button></div>`).join('') : '<p style="margin-top:14px">No orders yet.</p>'}<p style="margin-top:36px"><button class="rm" data-out>Sign out and clear my data</button></p></section>`
    : `<section class="sec narrow"><h1>Your account</h1><p style="margin-top:16px">Save your details for faster checkout. This demo has no passwords, and everything stays in this browser.</p><form class="f" data-form="account" novalidate><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><button class="btn">Continue</button></form></section>`,
  checkout: () => cart.length ? `<section class="sec two"><form class="f" data-form="order" novalidate><h1>Checkout</h1><label>Name<input name="name" autocomplete="name" value="${safe(user?.name ?? '')}" required></label><label>Email<input name="email" type="email" autocomplete="email" value="${safe(user?.email ?? '')}" required></label><label>Mobile number<input name="phone" type="tel" autocomplete="tel" placeholder="09XX XXX XXXX" required></label><label>Delivery address<textarea name="address" rows="3" autocomplete="street-address" required></textarea></label><label>Pay on delivery with<select name="pay"><option>Cash</option><option>GCash</option><option>Maya</option></select></label><button class="btn full">Place order</button></form>
    <aside class="box"><h3>Your order</h3>${cart.map(l => `<div class="line"><img src="assets/${l.id}.webp" alt=""><div>${get(l.id).name}<br>Quantity ${l.qty}</div><b>${peso(get(l.id).price * l.qty)}</b></div>`).join('')}${totals()}</aside></section>` : `<section class="sec narrow"><h1>Your cart is empty</h1><br><a class="btn" href="#/shop/all">Shop everything</a></section>`,
  thanks: () => orders[0] ? `<section class="sec narrow"><h1>Thank you, ${safe(orders[0].name)}</h1><p style="margin:20px 0 30px;font-size:1.15rem">Order ${orders[0].no} is in. The total is ${peso(orders[0].total)}, to be paid on delivery with ${safe(orders[0].pay)}. As this is a demo, nothing will ship.</p><a class="btn" href="#/account">See my orders</a></section>` : views.home()
};
function route(focus) {
  const [p, c] = location.hash.replace(/^#\/?/, '').split('/'), name = Object.hasOwn(views, p) ? p : 'home', cat = Object.hasOwn(cats, c) ? c : 'all';
  page = 1; $('#view').innerHTML = views[name](cat);
  if (name === 'shop') { $('#q').oninput = $('#sort').onchange = () => { page = 1; list(cat); }; list(cat); }
  $$('#nav a').forEach(a => a.classList.toggle('on', a.hash === location.hash)); menu(false);
  document.title = (name === 'home' ? '' : (name === 'shop' ? cats[cat] : $('#view h1').textContent) + ' | ') + 'Christmas Decor Store';
  if (focus) { scrollTo(0, 0); $('#view').focus({ preventScroll: true }); }
}
function list(c) {
  const q = $('#q').value.trim().toLowerCase(), s = $('#sort').value, per = 12;
  let l = products.filter(p => (c === 'all' || p.cat === c || (c === 'sale' && p.was) || (c === 'saved' && saved.includes(p.id))) && (p.name + p.text + p.cat).toLowerCase().includes(q));
  if (s) l.sort((a, b) => s === 'low' ? a.price - b.price : s === 'high' ? b.price - a.price : a.name.localeCompare(b.name));
  const n = Math.ceil(l.length / per); page = Math.max(1, Math.min(page, n));
  $('#list').innerHTML = l.slice((page - 1) * per, page * per).map(card).join('') || `<p class="none">${c === 'saved' && !q ? 'Nothing saved yet. Tap a heart to keep something here.' : 'No matches. Try a shorter word.'}</p>`;
  $('#pages').innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<button data-page="${i + 1}" aria-label="Page ${i + 1}" ${i + 1 === page ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('') : '';
  list.c = c;
}

/* Cart */
const sub = () => cart.reduce((s, l) => s + get(l.id).price * l.qty, 0), fee = () => sub() >= 1500 ? 0 : 120;
const totals = () => `<div class="sum"><div><span>Subtotal</span><span>${peso(sub())}</span></div><div><span>Delivery</span><span>${fee() ? peso(fee()) : 'Free'}</span></div><div class="t"><span>Total</span><span>${peso(sub() + fee())}</span></div></div>`;
function sync() { save('cart', cart); const n = cart.reduce((s, l) => s + l.qty, 0); $('#count').textContent = n; $('#count').hidden = !n; $('#cartBtn').setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`); }
function add(id, n = 1) { const l = cart.find(x => x.id === id); l ? l.qty = Math.min(20, l.qty + n) : cart.push({ id, qty: n }); sync(); }
function drawCart() {
  $('#cart').innerHTML = `<button class="x" data-x aria-label="Close">&times;</button><h2>Your cart</h2>` + (cart.length ? `<div class="ship">${fee() ? `${peso(1500 - sub())} away from free delivery` : 'You have free delivery'}<i style="--w:${Math.min(100, sub() / 15)}%"></i></div>` + cart.map(l => { const p = get(l.id); return `<div class="line"><img src="assets/${p.id}.webp" alt=""><div><h3>${p.name}</h3><div class="qty"><button data-q="${p.id}" data-d="-1" aria-label="One less">−</button><b>${l.qty}</b><button data-q="${p.id}" data-d="1" aria-label="One more">+</button></div></div><div><b>${peso(p.price * l.qty)}</b><br><button class="rm" data-q="${p.id}" data-d="0">Remove</button></div></div>`; }).join('') + totals() + `<a class="btn full" href="#/checkout" data-x>Check out</a>` : `<p>Nothing here yet.</p><br><a class="btn full" href="#/shop/all" data-x>Shop everything</a>`);
}
$('#cartBtn').onclick = () => { drawCart(); $('#cart').showModal(); };

document.addEventListener('click', e => {
  const t = k => e.target.closest(`[data-${k}]`); let b;
  if (b = t('add')) { add(b.dataset.add); toast(get(b.dataset.add).name + ' added to cart'); $('#quick').close(); }
  if (b = t('quick')) { const p = get(b.dataset.quick); $('#quick').innerHTML = `<button class="x" data-x aria-label="Close">&times;</button><img src="assets/${p.id}.webp" alt="${p.name}"><div><h2>${p.name}</h2><p>${p.text}</p>${cost(p)}<button class="btn" data-add="${p.id}">Add to cart</button></div>`; $('#quick').showModal(); }
  if (b = t('save')) { const id = b.dataset.save; saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]; save('saved', saved); $$(`[data-save="${id}"]`).forEach(x => x.setAttribute('aria-pressed', saved.includes(id))); toast(saved.includes(id) ? 'Saved' : 'Removed from saved'); if ($('#list') && list.c === 'saved') list('saved'); }
  if (b = t('q')) { const l = cart.find(x => x.id === b.dataset.q), d = +b.dataset.d; l.qty = d ? Math.min(20, l.qty + d) : 0; cart = cart.filter(x => x.qty > 0); sync(); drawCart(); if (location.hash === '#/checkout') route(); }
  if (b = t('page')) { page = +b.dataset.page; list(list.c); scrollTo({ top: 0, behavior: 'smooth' }); }
  if (b = t('again')) { orders.find(o => o.no === b.dataset.again).items.filter(i => get(i.id)).forEach(i => add(i.id, i.qty)); toast('Added to cart'); }
  if (t('out')) { user = null; orders = []; cart = []; saved = []; save('user', null); save('orders', []); save('saved', []); sync(); route(true); toast('Your data was cleared'); }
  if (t('x')) e.target.closest('dialog').close(); else if (e.target.matches('dialog')) e.target.close();
});

/* Forms */
function check(f) {
  $$('.err', f).forEach(x => x.remove()); let ok = true;
  $$('[required]', f).forEach(i => { const v = i.value.trim(), m = !v ? 'Please fill this in' : i.type === 'email' && !/^\S+@\S+\.\S+$/.test(v) ? 'Check the email address' : i.type === 'tel' && !/^(09|\+?639)\d{9}$/.test(v.replace(/[\s-]/g, '')) ? 'Use a number like 0917 123 4567' : ''; i.setAttribute('aria-invalid', !!m); if (m) { (f.id === 'news' ? i.parentElement : i).insertAdjacentHTML('afterend', `<span class="err">${m}</span>`); if (ok) i.focus(); ok = false; } }); return ok;
}
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target; if (!check(f)) return; const v = n => f.elements[n].value.trim();
  if (f.id === 'news') { f.reset(); $('[role=status]', f).textContent = 'Thanks! This is a demo, so your email was not stored.'; }
  else if (f.dataset.form === 'contact') { f.reset(); toast('Thanks! This is a demo, so nothing was sent.'); }
  else { user = { name: v('name'), email: v('email') }; save('user', user);
    if (f.dataset.form === 'order') { orders.unshift({ no: 'CD' + String(Date.now()).slice(-6), name: user.name.split(' ')[0], pay: v('pay'), total: sub() + fee(), items: cart, at: Date.now() }); save('orders', orders); cart = []; sync(); location.hash = '#/thanks'; } else route(true); }
});
const menu = o => { $('#nav').classList.toggle('open', o); $('#burger').setAttribute('aria-expanded', o); };
$('#burger').onclick = () => menu(!$('#nav').classList.contains('open'));
addEventListener('hashchange', () => route(true)); sync(); route();
