const CUSTOMERS_STORAGE_KEY = '3indi_customers_sellers';

function loadCustomerSellers() {
  try {
    return JSON.parse(localStorage.getItem(CUSTOMERS_STORAGE_KEY) || '[]');
  } catch (_) {
    return [];
  }
}

function saveCustomerSellers(list) {
  localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(list));
}

function syncOrderFormFields(seller, phone, pickup, dropoff) {
  const sellerIdInput = document.getElementById('sellerId') || document.querySelector('[name="sellerId"]');
  const phoneInput = document.getElementById('customerPhone') || document.querySelector('[name="customerPhone"]');
  const channelInput = document.getElementById('storeChannel') || document.querySelector('[name="storeChannel"]');

  if (sellerIdInput && seller) {
    sellerIdInput.value = `cust_${seller.replace(/\s+/g, '_').toLowerCase()}`;
  }
  if (phoneInput && phone) {
    phoneInput.value = phone;
  }
  if (channelInput) {
    channelInput.value = `courier_customers_${pickup || 'pickup'}_to_${dropoff || 'dropoff'}`;
  }
}

function renderCustomerSellers() {
  const container = document.getElementById('customers-list');
  if (!container) return;

  const list = loadCustomerSellers();
  if (!list.length) {
    container.innerHTML = '<p style="color:#6b7280;margin:6px 0;">لا يوجد بائعون فرديون محفوظون بعد في خانة كاستمرز.</p>';
    return;
  }

  container.innerHTML = list
    .map(
      (item, idx) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;background:#fff;border:1px solid #e5e7eb;border-radius:8px;margin-top:6px;">
        <div>
          <strong>${item.name}</strong> — واتساب: <code>${item.phone || 'غير محدد'}</code>
          <div style="font-size:0.8rem;color:#4b5563;">استلام: ${item.pickup || '-'} ← توصيل: ${item.dropoff || '-'} (عبر المندوب)</div>
        </div>
        <button type="button" data-idx="${idx}" class="select-customer-btn" style="width:auto;padding:5px 10px;margin:0;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;color:#111827;">
          اختيار للطلب
        </button>
      </div>
    `
    )
    .join('');

  container.querySelectorAll('.select-customer-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = list[Number(btn.dataset.idx)];
      if (target) {
        syncOrderFormFields(target.name, target.phone, target.pickup, target.dropoff);
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('toggle-customers-panel');
  const panel = document.getElementById('customers-panel');
  const saveBtn = document.getElementById('register-customer-seller-btn');
  const fillBtn = document.getElementById('fill-order-from-customer-btn');

  toggleBtn?.addEventListener('click', () => {
    if (!panel) return;
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  });

  saveBtn?.addEventListener('click', () => {
    const name = document.getElementById('cust-seller-name')?.value.trim();
    const phone = document.getElementById('cust-phone')?.value.trim();
    const pickup = document.getElementById('cust-pickup-addr')?.value.trim();
    const dropoff = document.getElementById('cust-dropoff-addr')?.value.trim();

    if (!name) return;

    const list = loadCustomerSellers();
    list.unshift({ name, phone, pickup, dropoff, deliveryMode: 'courier' });
    saveCustomerSellers(list);
    renderCustomerSellers();
    syncOrderFormFields(name, phone, pickup, dropoff);
  });

  fillBtn?.addEventListener('click', () => {
    const name = document.getElementById('cust-seller-name')?.value.trim() || 'فرد';
    const phone = document.getElementById('cust-phone')?.value.trim() || '';
    const pickup = document.getElementById('cust-pickup-addr')?.value.trim() || '';
    const dropoff = document.getElementById('cust-dropoff-addr')?.value.trim() || '';
    syncOrderFormFields(name, phone, pickup, dropoff);
  });

  renderCustomerSellers();
});