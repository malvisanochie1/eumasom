# ruff: noqa: E501 (the screens are one embedded script with long markup lines)
"""Phone screens for the shop film's owner and sales scenes, drawn inside the business's own
sample page so they use its fonts, button colour, products, photos and prices.

`SCREEN_SCRIPT` defines `window.filmScreen(kind)`, which replaces the page with one screen.
The products come from the page's own `shop-data`; nothing is fetched from anywhere else.
"""

SCREEN_KINDS = (
    "track",
    "reminder",
    "coupon",
    "owner",
    "stock",
    "export",
    "snap",
    "sold",
    "commission",
)

SCREEN_SCRIPT = r"""
(() => {
  const data = JSON.parse(document.getElementById('shop-data')?.textContent || '{}');
  const items = (data.items || []).slice(0, 8);
  const name = data.name || document.title.split('·')[0].trim();
  const naira = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
  const money = (amount) => `₦${naira.format(Math.round(amount))}`;
  const button = document.querySelector('[data-testid=hero-shop]');
  const accent = (button && getComputedStyle(button).backgroundColor) || '#1d1b17';
  const accentInk = (button && getComputedStyle(button).color) || '#fff';
  const font = getComputedStyle(document.body).fontFamily;
  const at = (index) => items[index % Math.max(items.length, 1)] || { name: 'New piece', price: 25000, photo: '' };
  const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const icon = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16l-1-4H5zM5 9v11h14V9M9 20v-6h6v6"/></svg>',
  };

  const css = `
    html, body { margin: 0; height: 100%; background: #f4f2ee; }
    .fm { position: relative; width: 390px; height: 844px; overflow: hidden; box-sizing: border-box;
      font-family: ${font}; color: #1d1b17; background: #f4f2ee; -webkit-font-smoothing: antialiased; }
    .fm *, .fm *::before { box-sizing: border-box; }
    .fm svg { width: 100%; height: 100%; display: block; }
    .fm-top { display: flex; align-items: center; gap: 12px; padding: 54px 22px 16px; background: #fff;
      border-bottom: 1px solid #ece8e1; }
    .fm-badge { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center;
      background: ${accent}; color: ${accentInk}; font-weight: 700; font-size: 15px; flex: none; }
    .fm-top strong { display: block; font-size: 17px; }
    .fm-top small { color: #7b766d; font-size: 13px; }
    .fm-body { padding: 18px 18px 0; display: grid; gap: 14px; }
    .fm-card { background: #fff; border-radius: 18px; padding: 16px; box-shadow: 0 10px 24px -18px rgb(0 0 0 / .35); }
    .fm-h { font-size: 13px; font-weight: 600; color: #7b766d; letter-spacing: .02em; margin: 0 0 10px; }
    .fm-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .fm-stats div { background: #fff; border-radius: 16px; padding: 14px 12px; box-shadow: 0 10px 24px -18px rgb(0 0 0 / .35); }
    .fm-stats span { display: block; font-size: 12px; color: #7b766d; }
    .fm-stats strong { display: block; margin-top: 4px; font-size: 21px; }
    .fm-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid #f0ece5; }
    .fm-row:first-of-type { border-top: 0; }
    .fm-row img { width: 52px; height: 52px; border-radius: 12px; object-fit: cover; flex: none; background: #eee; }
    .fm-row b { display: block; font-size: 15px; font-weight: 600; line-height: 1.25; }
    .fm-row small { color: #7b766d; font-size: 13px; }
    .fm-row .fm-grow { flex: 1; min-width: 0; }
    .fm-pill { padding: 5px 10px; border-radius: 99px; font-size: 12px; font-weight: 700; white-space: nowrap; }
    .fm-paid { background: #e3f3e6; color: #22713a; }
    .fm-instore { background: #efe9ff; color: #5a3fc0; }
    .fm-low { background: #fff0d9; color: #a45a00; }
    .fm-btn { display: flex; align-items: center; justify-content: center; gap: 8px; height: 54px; border-radius: 16px;
      background: ${accent}; color: ${accentInk}; font-size: 16px; font-weight: 700; }
    .fm-btn svg { width: 20px; height: 20px; }
    .fm-toast { position: absolute; left: 18px; right: 18px; bottom: 34px; display: flex; align-items: center; gap: 12px;
      padding: 16px; border-radius: 18px; background: #1d1b17; color: #fff; font-size: 15px; line-height: 1.35;
      box-shadow: 0 18px 40px -16px rgb(0 0 0 / .6); }
    .fm-toast i { width: 30px; height: 30px; border-radius: 50%; background: #2fa356; color: #fff; padding: 6px; flex: none; }
    .fm-toast small { display: block; color: #c9c3b8; font-size: 13px; }
  `;

  const page = (inner) => `<style>${css}</style><div class="fm">${inner}</div>`;
  const top = (title, sub) =>
    `<div class="fm-top"><span class="fm-badge">${esc(initials)}</span><span><strong>${esc(title)}</strong><small>${esc(sub)}</small></span></div>`;
  const row = (item, side, sub) =>
    `<div class="fm-row"><img src="${esc(item.photo)}" alt=""><span class="fm-grow"><b>${esc(item.name)}</b><small>${esc(sub)}</small></span>${side}</div>`;

  const screens = {
    // The email a customer who left without paying gets a little later.
    reminder: () => {
      const item = at(0);
      return page(`
        <div style="display:flex;align-items:center;gap:14px;padding:56px 20px 14px;background:#fff;border-bottom:1px solid #ece8e1">
          <span style="font-size:24px;line-height:1">&#8592;</span><b style="font-size:18px">Inbox</b>
        </div>
        <div style="background:#fff;padding:20px 20px 24px">
          <h2 style="margin:0 0 16px;font-size:23px;line-height:1.25">You left something in your bag</h2>
          <div style="display:flex;align-items:center;gap:12px">
            <span class="fm-badge">${esc(initials)}</span>
            <span><b style="font-size:15px">${esc(name)}</b><small style="display:block;color:#7b766d;font-size:13px">to me · 10:42</small></span>
          </div>
        </div>
        <div style="margin:16px 16px 0;background:#fff;border-radius:20px;padding:22px 18px;text-align:center;box-shadow:0 10px 24px -18px rgb(0 0 0 / .35)">
          <p style="margin:0;font-size:16px;line-height:1.5;color:#3d3a34">Hi, your bag is still waiting. Finish your order before it sells out.</p>
          <img src="${esc(item.photo)}" alt="" style="width:100%;height:250px;object-fit:cover;border-radius:16px;margin:18px 0 12px">
          <b style="display:block;font-size:17px">${esc(item.name)}</b>
          <span style="display:block;font-size:16px;color:#7b766d;margin-top:2px">${money(item.price)}</span>
          <div class="fm-btn" style="margin-top:18px">Complete your order</div>
        </div>`);
    },
    // A sale with a discount code, and what it does to a customer's bag.
    coupon: () => {
      const a = at(0), b = at(1);
      const subtotal = a.price + b.price, off = Math.round(subtotal * 0.1);
      return page(`${top('Discount codes', name)}
        <div class="fm-body">
          <div class="fm-card" style="text-align:center;padding:22px 16px">
            <p class="fm-h">YOUR SALE</p>
            <div style="display:inline-flex;align-items:center;gap:10px;padding:14px 22px;border:2px dashed ${accent};border-radius:16px">
              <span style="width:24px;height:24px;color:${accent}">${icon.tag}</span>
              <b style="font-size:30px;letter-spacing:.08em">SALE10</b>
            </div>
            <p style="margin:14px 0 0;font-size:18px;font-weight:700">10% off everything</p>
            <p style="margin:4px 0 0;font-size:14px;color:#7b766d">Ends Sunday night</p>
          </div>
          <div class="fm-card">
            <p class="fm-h">A CUSTOMER'S BAG</p>
            ${row(a, `<b style="font-size:15px">${money(a.price)}</b>`, 'Qty 1')}
            ${row(b, `<b style="font-size:15px">${money(b.price)}</b>`, 'Qty 1')}
            <div style="display:grid;gap:8px;margin-top:10px;padding-top:12px;border-top:1px solid #f0ece5;font-size:15px">
              <span style="display:flex;justify-content:space-between"><span>Items</span><span>${money(subtotal)}</span></span>
              <span style="display:flex;justify-content:space-between;color:#22713a;font-weight:700"><span>Discount SALE10</span><span>−${money(off)}</span></span>
              <span style="display:flex;justify-content:space-between;font-size:18px;font-weight:800"><span>Total</span><span>${money(subtotal - off)}</span></span>
            </div>
          </div>
        </div>`);
    },
    // The owner's day at a glance.
    owner: () => {
      const sales = at(0).price + at(1).price + at(2).price;
      return page(`${top('Good morning', name)}
        <div class="fm-body">
          <div class="fm-stats">
            <div><span>Sales today</span><strong>${money(sales)}</strong></div>
            <div><span>Orders</span><strong>6</strong></div>
            <div><span>Customers</span><strong>48</strong></div>
          </div>
          <div class="fm-card">
            <p class="fm-h">LATEST ORDERS</p>
            ${row(at(0), '<span class="fm-pill fm-paid">Paid</span>', 'Lekki · just now')}
            ${row(at(1), '<span class="fm-pill fm-paid">Paid</span>', 'Ikeja · 12 min ago')}
            ${row(at(2), '<span class="fm-pill fm-instore">Sold in shop</span>', 'Walk-in · 1 h ago')}
            ${row(at(3), '<span class="fm-pill fm-paid">Paid</span>', 'Ajah · 2 h ago')}
          </div>
        </div>`);
    },
    // Stock levels, with a warning before anything runs out.
    stock: () => page(`${top('Stock', name)}
        <div class="fm-body">
          <div class="fm-card" style="display:flex;gap:12px;align-items:center;background:#fff6e6;box-shadow:none;border:1.5px solid #f3c27a">
            <span style="width:34px;height:34px;color:#c77700;flex:none">${icon.alert}</span>
            <span><b style="display:block;font-size:16px">Running low</b><span style="font-size:14px;color:#5c4a2b">Only 2 left: ${esc(at(1).name)}</span></span>
          </div>
          <div class="fm-card">
            <p class="fm-h">IN STOCK</p>
            ${row(at(0), '<b>12</b>', money(at(0).price))}
            ${row(at(1), '<span class="fm-pill fm-low">2 left</span>', money(at(1).price))}
            ${row(at(2), '<b>7</b>', money(at(2).price))}
            ${row(at(3), '<b>9</b>', money(at(3).price))}
            ${row(at(4), '<b>5</b>', money(at(4).price))}
          </div>
        </div>`),
    // A customer asks where their order is, and the chat answers.
    track: () => {
      const item = at(0);
      const bubble = (me, text) => `<div style="max-width:80%;justify-self:${me ? 'end' : 'start'};padding:12px 14px;border-radius:18px;font-size:15px;line-height:1.4;${me ? 'background:#dcf8c6;border-bottom-right-radius:6px' : 'background:#fff;border-bottom-left-radius:6px'}">${text}</div>`;
      return page(`${top(name, 'replies instantly')}
        <div style="display:grid;align-content:start;gap:10px;padding:18px 14px;background:#efeae2;height:100%">
          ${bubble(true, 'Hi, where is my order?')}
          ${bubble(false, `Hi! Your order <b>#VSVT-1042</b> (${esc(item.name)}) left our shop this morning and is <b>out for delivery</b>. It reaches you today.`)}
          <div style="background:#fff;border-radius:18px;padding:14px;display:grid;gap:12px;font-size:14px;max-width:88%">
            ${[['Order confirmed', '9:02'], ['Packed', '9:40'], ['Out for delivery', '11:15'], ['Delivered', 'today']].map(([step, when], index) => `
              <span style="display:flex;align-items:center;gap:10px;color:${index < 3 ? '#1d1b17' : '#9b958b'}">
                <i style="width:22px;height:22px;border-radius:50%;flex:none;padding:4px;${index < 3 ? `background:${accent};color:${accentInk}` : 'border:2px solid #d8d2c8'}">${index < 3 ? icon.check : ''}</i>
                <b style="flex:1;font-weight:${index === 2 ? 800 : 600}">${step}</b><small style="color:#7b766d">${when}</small>
              </span>`).join('')}
          </div>
          ${bubble(true, 'Thank you!')}
        </div>`);
    },
    // Customers and orders downloaded in one tap.
    export: () => page(`${top('Customers', name)}
        <div class="fm-body">
          <div class="fm-card">
            <p class="fm-h">48 CUSTOMERS</p>
            ${['Amaka O.', 'Tolu A.', 'Chioma N.', 'Bisi K.'].map((person, index) => `
              <div class="fm-row"><span class="fm-badge" style="width:40px;height:40px;font-size:13px;background:#ece7df;color:#3d3a34">${person.split(' ').map((w) => w[0]).join('')}</span>
              <span class="fm-grow"><b>${person}</b><small>${[3, 1, 5, 2][index]} orders · ${money(at(index).price * [3, 1, 5, 2][index])}</small></span></div>`).join('')}
          </div>
          <div class="fm-btn"><span style="width:20px;height:20px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg></span>Download customers and orders</div>
        </div>
        <div class="fm-toast"><i>${icon.check}</i><span>Downloaded<small>customers.csv and orders.csv are on your phone</small></span></div>`),
    // What the shop keeps from its sales.
    commission: () => {
      const sales = at(0).price * 3 + at(1).price * 2 + at(2).price * 4;
      return page(`${top('This week', name)}
        <div class="fm-body">
          <div class="fm-card" style="text-align:center;padding:28px 16px">
            <p class="fm-h">COMMISSION ON YOUR SALES</p>
            <b style="display:block;font-size:92px;line-height:1;color:${accent};letter-spacing:-2px">0%</b>
            <p style="margin:12px 0 0;font-size:16px;color:#3d3a34">Your shop, your money</p>
          </div>
          <div class="fm-card" style="display:grid;gap:12px;font-size:16px">
            <span style="display:flex;justify-content:space-between"><span>Sales this week</span><b>${money(sales)}</b></span>
            <span style="display:flex;justify-content:space-between"><span>Commission</span><b style="color:#22713a">₦0</b></span>
            <span style="display:flex;justify-content:space-between;color:#7b766d"><span>Card fees</span><span>Normal bank charges</span></span>
          </div>
        </div>`);
    },
    // Snap a photo, type a price, and the piece is in the shop.
    snap: () => {
      const item = at(4);
      return page(`${top('Add a piece', name)}
        <div class="fm-body">
          <div style="position:relative;height:330px;border-radius:22px;overflow:hidden;background:#111">
            <img src="${esc(item.photo)}" alt="" style="width:100%;height:100%;object-fit:cover">
            <span style="position:absolute;inset:22px;border:3px solid rgb(255 255 255 / .85);border-radius:16px;clip-path:polygon(0 0,22% 0,22% 3%,3% 3%,3% 22%,0 22%,0 78%,3% 78%,3% 97%,22% 97%,22% 100%,78% 100%,78% 97%,97% 97%,97% 78%,100% 78%,100% 22%,97% 22%,97% 3%,78% 3%,78% 0,100% 0,100% 100%,0 100%)"></span>
          </div>
          <div class="fm-card" style="display:grid;gap:10px">
            <span style="font-size:13px;color:#7b766d;font-weight:600">PRICE</span>
            <span style="font-size:28px;font-weight:800;border-bottom:2px solid ${accent};padding-bottom:6px">${money(item.price)}</span>
          </div>
          <div class="fm-btn"><span style="width:20px;height:20px">${icon.camera}</span>Save to shop</div>
        </div>
        <div class="fm-toast"><i>${icon.check}</i><span>Added to your shop<small>${esc(item.name)} is live in your shop</small></span></div>`);
    },
    // A walk-in sale recorded in two taps, so stock stays right.
    sold: () => {
      const item = at(2);
      return page(`${top('Sold in shop', name)}
        <div class="fm-body">
          <div class="fm-card">
            <p class="fm-h">WHAT DID YOU SELL?</p>
            ${row(item, `<span style="width:30px;height:30px;border-radius:50%;background:${accent};color:${accentInk};padding:6px">${icon.check}</span>`, money(item.price))}
            ${row(at(3), '<span style="width:30px;height:30px;border-radius:50%;border:2px solid #ddd8cf"></span>', money(at(3).price))}
            ${row(at(5), '<span style="width:30px;height:30px;border-radius:50%;border:2px solid #ddd8cf"></span>', money(at(5).price))}
          </div>
          <div class="fm-btn"><span style="width:20px;height:20px">${icon.shop}</span>Record sale · ${money(item.price)}</div>
        </div>
        <div class="fm-toast"><i>${icon.check}</i><span>Sale recorded<small>${esc(item.name)}: 6 left in stock</small></span></div>`);
    },
  };

  window.filmScreen = (kind) => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    document.body.className = '';
    document.body.innerHTML = screens[kind]();
    return Promise.all([...document.images].map((img) =>
      img.complete ? null : new Promise((done) => { img.onload = img.onerror = done; })));
  };
})();
"""
