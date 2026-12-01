const COUNTRY_OCCASIONS = {
    KW: {
      countryName: 'الكويت',
      lang: 'ar',
      code: 'KW_EID_2026',
      title: 'تهنئة وعرض مناسبات الكويت',
      message: 'مبارك عليكم المناسبة في الكويت — خصم فعّال بدون دمج أكواد مع كاش باك 5% في محفظة الشراء'
    },
    SA: {
      countryName: 'السعودية',
      lang: 'ar',
      code: 'SA_SEASON_2026',
      title: 'تهنئة وعرض مناسبات السعودية',
      message: 'حياكم الله في مناسبات السعودية — عرض مستقل غير قابل للدمج مع كاش باك 5% في محفظة الشراء'
    },
    AE: {
      countryName: 'الإمارات',
      lang: 'ar',
      code: 'AE_FEST_2026',
      title: 'تهنئة وعرض مناسبات الإمارات',
      message: 'مبروك عليكم المناسبة في الإمارات — كود واحد فقط مسموح بدون دمج مع كاش باك 5%'
    },
    US: {
      countryName: 'United States',
      lang: 'en',
      code: 'US_HOLIDAY_2026',
      title: 'Regional Holiday Offer',
      message: 'Happy holiday — single promo code only (no code stacking), 5% purchase-wallet cashback applies'
    }
  };
  
  let activeAppliedCode = null;
  
  function renderOccasionBanner(countryCode) {
    const banner = document.getElementById('occasion-banner');
    const titleEl = document.getElementById('occasion-title');
    const msgEl = document.getElementById('occasion-message');
    const info = COUNTRY_OCCASIONS[countryCode] || COUNTRY_OCCASIONS.KW;
  
    if (titleEl) titleEl.textContent = info.title;
    if (msgEl) msgEl.textContent = info.message;
    if (banner) {
      banner.setAttribute('lang', info.lang);
      banner.setAttribute('dir', info.lang === 'en' ? 'ltr' : 'rtl');
    }
  }
  
  function applyOccasionCode(newCode) {
    const statusEl = document.getElementById('occasion-status');
    const cleanCode = (newCode || '').trim().toUpperCase();
  
    if (!cleanCode) {
      if (statusEl) statusEl.textContent = 'أدخل كود المناسبة أولاً.';
      return;
    }
  
    if (activeAppliedCode && activeAppliedCode !== cleanCode) {
      if (statusEl) {
        statusEl.textContent = `غير مسموح بدمج الأكواد: الكود الفعّال حالياً هو (${activeAppliedCode}). ألغِه أولاً لتجربة كود آخر.`;
      }
      return;
    }
  
    activeAppliedCode = cleanCode;
    const codeField = document.getElementById('promoCode') || document.querySelector('[name="promoCode"]');
    if (codeField) codeField.value = activeAppliedCode;
  
    if (statusEl) {
      statusEl.textContent = `تم تفعيل الكود (${activeAppliedCode}) فقط — لا يمكن دمج أكواد إضافية.`;
    }
  }
  
  function clearOccasionCode() {
    activeAppliedCode = null;
    const inputEl = document.getElementById('occasion-code-input');
    const statusEl = document.getElementById('occasion-status');
    const codeField = document.getElementById('promoCode') || document.querySelector('[name="promoCode"]');
  
    if (inputEl) inputEl.value = '';
    if (codeField) codeField.value = '';
    if (statusEl) statusEl.textContent = 'تم إلغاء الكود الحالي. يمكنك إدخال كود واحد جديد.';
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    const countrySelect = document.getElementById('occasion-country-select');
    const applyBtn = document.getElementById('apply-occasion-code-btn');
    const clearBtn = document.getElementById('clear-occasion-code-btn');
  
    renderOccasionBanner(countrySelect?.value || 'KW');
  
    countrySelect?.addEventListener('change', (e) => {
      clearOccasionCode();
      renderOccasionBanner(e.target.value);
    });
  
    applyBtn?.addEventListener('click', () => {
      const val = document.getElementById('occasion-code-input')?.value;
      applyOccasionCode(val);
    });
  
    clearBtn?.addEventListener('click', clearOccasionCode);
  });