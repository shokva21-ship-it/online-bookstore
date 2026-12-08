const FREE_SHIPPING_MIN = 35, SHIPPING_FEE = 4.99;
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const drawer = $('#cartDrawer'), backdrop = $('#cartBackdrop'), cartItemsEl = $('#cartItems');

let cart = [];

const toggleDrawer = open => {
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
};

function addToCart(id, title, author, price) {
    const item = cart.find(i => i.id === id);
    item ? item.qty++ : cart.push({ id, title, author, price, qty: 1 });
    renderCart();
}

function renderCart() {
    const qty = cart.reduce((s, i) => s + i.qty, 0);
    const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const rem = Math.max(0, FREE_SHIPPING_MIN - sub);
    const pct = Math.min(100, Math.round((sub / FREE_SHIPPING_MIN) * 100));
    const ship = sub === 0 || sub >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;

    $('.cart-count').textContent = $('#drawerCount').textContent = $('#summaryQty').textContent = qty;
    $('#subtotalVal').textContent = sub.toFixed(2);
    $('#shippingMsg').innerHTML = sub >= FREE_SHIPPING_MIN
        ? 'You unlocked <strong>FREE shipping</strong>!'
        : `Add <strong>${rem.toFixed(2)}</strong> more for <strong>FREE shipping</strong>`;
    $('#shippingPct').textContent = `${pct}%`;
    $('#shippingFill').style.width = `${pct}%`;
    $('#shippingVal').textContent = ship ? ship.toFixed(2) : 'FREE';
    $('#totalVal').textContent = (sub + ship).toFixed(2);

    cartItemsEl.innerHTML = cart.length
        ? cart.map((item, i) => `
      <div class="cart-item">
        <div class="cart-thumb"><span>${item.title}</span><i class="fa-solid fa-key" style="color:#FCD34D;"></i></div>
        <div class="cart-item-info">
          <h4>${item.title}</h4><p>${item.author}</p>
          <div class="cart-item-price">${item.price.toFixed(2)}</div>
          <div class="qty-box">
            <button type="button" class="qty-btn" onclick="updateQty(${i}, -1)">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" onclick="updateQty(${i}, 1)">+</button>
          </div>
        </div>
        <button type="button" class="remove-btn" onclick="updateQty(${i}, -${item.qty})" aria-label="Remove"><i class="fa-regular fa-trash-can"></i></button>
      </div>`).join('')
        : '<p style="text-align:center;color:var(--text-muted);padding:40px 0;">Your bag is empty.</p>';
}

window.updateQty = (i, d) => { cart[i].qty += d; if (cart[i].qty <= 0) cart.splice(i, 1); renderCart(); };

document.addEventListener('click', e => {
    const btn = e.target.closest('.btn-add');
    if (!btn) return;
    const c = btn.closest('.book-card');
    const title = c.querySelector('h3').textContent.trim();
    addToCart(title, title, c.querySelector('.card-author').textContent.trim(), parseFloat(c.querySelector('.card-price').textContent.replace(/[^0-9.]/g, '')));
});

$('.cart-btn').addEventListener('click', () => toggleDrawer(true));
$('#closeCart').addEventListener('click', () => toggleDrawer(false));
backdrop.addEventListener('click', () => toggleDrawer(false));

$('.search-box input').addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    $$('.book-card').forEach(c => c.style.display = c.textContent.toLowerCase().includes(q) ? '' : 'none');
});

$$('.tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const cat = tab.textContent.toLowerCase();
    $$('.book-card').forEach(c => c.style.display = cat === 'all books' || c.querySelector('.card-genre').textContent.toLowerCase().includes(cat) ? '' : 'none');
}));

renderCart();