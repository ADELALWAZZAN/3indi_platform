const defaultThemes = {
    snack_at: {
      id: 'snack_at',
      name: 'سناك ات',
      logo: 'https://via.placeholder.com/120x120/d97706/ffffff?text=Snack+At',
      banner: 'https://via.placeholder.com/900x260/fef3c7/92400e?text=Snack+At+Storefront',
      primaryColor: '#d97706',
      secondaryColor: '#1f2937',
      accentBg: '#fffbeb'
    },
    rose_garden: {
      id: 'rose_garden',
      name: 'Rose Garden',
      logo: 'https://via.placeholder.com/120x120/be185d/ffffff?text=Rose+Garden',
      banner: 'https://via.placeholder.com/900x260/fdf2f8/9d174d?text=Rose+Garden+Collection',
      primaryColor: '#be185d',
      secondaryColor: '#312e81',
      accentBg: '#fdf2f8'
    }
  };
  
  function applyStoreBrand(theme) {
    if (!theme) return;
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', theme.primaryColor || '#d97706');
    root.style.setProperty('--brand-secondary', theme.secondaryColor || '#1f2937');
    root.style.setProperty('--brand-accent', theme.accentBg || '#fffbeb');
  
    const nameEl = document.getElementById('store-name');
    const logoEl = document.getElementById('store-logo');
    const bannerEl = document.getElementById('store-banner');
    const colorPicker = document.getElementById('brand-color-picker');
    const logoInput = document.getElementById('brand-logo-input');
  
    if (nameEl) nameEl.textContent = theme.name;
    if (logoEl && theme.logo) logoEl.src = theme.logo;
    if (bannerEl && theme.banner) bannerEl.src = theme.banner;
    if (colorPicker && theme.primaryColor) colorPicker.value = theme.primaryColor;
    if (logoInput) logoInput.value = theme.logo || '';
  
    document.querySelectorAll('button[type="submit"], .brand-btn').forEach((btn) => {
      btn.style.backgroundColor = theme.primaryColor || '#d97706';
      btn.style.color = '#ffffff';
    });
  
    localStorage.setItem('3indi_active_store', theme.id);
    localStorage.setItem(`3indi_theme_${theme.id}`, JSON.stringify(theme));
  }
  
  function getThemeById(storeId) {
    const saved = localStorage.getItem(`3indi_theme_${storeId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (_) {}
    }
    return defaultThemes[storeId] || defaultThemes.snack_at;
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    const selector = document.getElementById('store-selector');
    const colorPicker = document.getElementById('brand-color-picker');
    const logoInput = document.getElementById('brand-logo-input');
    const applyBtn = document.getElementById('apply-brand-btn');
  
    const initialId = localStorage.getItem('3indi_active_store') || 'snack_at';
    if (selector) selector.value = initialId;
    applyStoreBrand(getThemeById(initialId));
  
    selector?.addEventListener('change', (e) => {
      applyStoreBrand(getThemeById(e.target.value));
    });
  
    applyBtn?.addEventListener('click', () => {
      const currentId = selector?.value || 'snack_at';
      const currentTheme = getThemeById(currentId);
      const updatedTheme = {
        ...currentTheme,
        primaryColor: colorPicker?.value || currentTheme.primaryColor,
        logo: logoInput?.value.trim() || currentTheme.logo
      };
      applyStoreBrand(updatedTheme);
    });
  });