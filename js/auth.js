// ALEXERA Auth — shared across all pages

function openAuth(tab) {
  document.getElementById('authOverlay').classList.add('open');
  switchAuthTab(tab || 'login');
}
function closeAuth() {
  document.getElementById('authOverlay').classList.remove('open');
}
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  document.querySelector(`.auth-tab[data-tab="${tab}"]`).classList.add('active');
  document.getElementById('form-' + tab).classList.add('active');
}
function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPass').value;
  const users = JSON.parse(localStorage.getItem('ax_users') || '[]');
  const user  = users.find(u => u.email === email && u.password === btoa(pass));
  if (!user) return alert('Неверный email или пароль');
  localStorage.setItem('ax_user', JSON.stringify(user));
  closeAuth();
  refreshAuthUI();
}
function doRegister() {
  const name    = document.getElementById('regName').value.trim();
  const email   = document.getElementById('regEmail').value.trim();
  const pass    = document.getElementById('regPass').value;
  const confirm = document.getElementById('regConfirm').value;
  if (!name || !email || !pass) return alert('Заполните все поля');
  if (pass !== confirm) return alert('Пароли не совпадают');
  const users = JSON.parse(localStorage.getItem('ax_users') || '[]');
  if (users.find(u => u.email === email)) return alert('Email уже зарегистрирован');
  const user = { name, email, password: btoa(pass), wishlist: [], orders: [] };
  users.push(user);
  localStorage.setItem('ax_users', JSON.stringify(users));
  localStorage.setItem('ax_user', JSON.stringify(user));
  closeAuth();
  refreshAuthUI();
}
function doLogout() {
  localStorage.removeItem('ax_user');
  refreshAuthUI();
  const p = window.location.pathname;
  if (p.includes('account') || p.includes('wishlist')) window.location.href = 'index.html';
}
function toggleAccountDropdown() {
  const user = getUser();
  if (!user) { openAuth('login'); return; }
  document.getElementById('accountDropdown').classList.toggle('open');
}
function getUser() {
  return JSON.parse(localStorage.getItem('ax_user') || 'null');
}
function refreshAuthUI() {
  const user = getUser();
  const btn  = document.getElementById('accountBtn');
  if (!btn) return;
  if (user) {
    btn.innerHTML = `<span class="user-initial">${user.name.charAt(0).toUpperCase()}</span>`;
  } else {
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
  }
}
function toggleWishlist(e, id, name, price, img) {
  e.preventDefault(); e.stopPropagation();
  const user = getUser();
  if (!user) { openAuth('login'); return; }
  const idx = user.wishlist.findIndex(w => w.id === id);
  if (idx > -1) { user.wishlist.splice(idx, 1); }
  else { user.wishlist.push({ id, name, price, img }); }
  // Save
  const users = JSON.parse(localStorage.getItem('ax_users') || '[]');
  const ui = users.findIndex(u => u.email === user.email);
  if (ui > -1) users[ui] = user;
  localStorage.setItem('ax_users', JSON.stringify(users));
  localStorage.setItem('ax_user', JSON.stringify(user));
  // Update button
  const btn = document.querySelector(`.wishlist-btn[data-id="${id}"]`);
  if (btn) btn.classList.toggle('active', user.wishlist.findIndex(w => w.id === id) > -1);
}
function updateWishlistButtons() {
  const user = getUser();
  if (!user) return;
  document.querySelectorAll('.wishlist-btn[data-id]').forEach(btn => {
    const inList = user.wishlist.findIndex(w => w.id === btn.dataset.id) > -1;
    btn.classList.toggle('active', inList);
  });
}
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('ax_cart') || '[]');
  document.querySelectorAll('.cart-badge').forEach(el => el.textContent = cart.length);
}
// Close dropdown on outside click
document.addEventListener('click', e => {
  const wrap = document.querySelector('.account-wrap');
  if (wrap && !wrap.contains(e.target)) {
    document.getElementById('accountDropdown')?.classList.remove('open');
  }
});
// Close auth on overlay click
document.addEventListener('DOMContentLoaded', () => {
  refreshAuthUI();
  updateCartCount();
  updateWishlistButtons();
  document.getElementById('authOverlay')?.addEventListener('click', e => {
    if (e.target.id === 'authOverlay') closeAuth();
  });
});
