const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
// كشف الدولة واللغة والعملة من الترويسة أو الاستعلام
function detectRegion(req) {
  const country = (
    req.headers['x-vercel-ip-country'] ||
    req.query.country ||
    'KW'
  ).toUpperCase();

  const isUS = country === 'US';
  return {
    country,
    language: isUS ? 'en' : 'ar',
    currency: isUS ? 'USD' : 'KWD',
  };
}

// فحص حالة الخادم والإعدادات الأساسية لمنصة عندي
app.get('/api/health', (req, res) => {
  const region = detectRegion(req);
  res.json({
    status: 'ok',
    platform: '3indi',
    platformMode: 'free_listing_launch',
    defaultCommissionRate: 0.09,
    region,
  });
});

// تسجيل مستخدم جديد (تاجر مع رخصة أو عميل)
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, role, licenseNumber, country } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({ error: 'الاسم والبريد الإلكتروني ونوع الحساب مطلوبة' });
  }

  if (!['merchant', 'customer'].includes(role)) {
    return res.status(400).json({ error: 'نوع الحساب يجب أن يكون merchant أو customer' });
  }

  if (role === 'merchant' && !licenseNumber) {
    return res.status(400).json({ error: 'رقم الرخصة مطلوب لتسجيل التاجر' });
  }

  const user = {
    id: `usr_${Date.now()}`,
    name,
    email,
    phone: phone || null,
    role,
    licenseNumber: role === 'merchant' ? licenseNumber : null,
    country: (country || 'KW').toUpperCase(),
    plan: 'free',
    createdAt: new Date().toISOString(),
  };

  return res.status(201).json({
    message: 'تم إنشاء الحساب مجاناً بنجاح',
    user,
  });
});

// عرض المنتجات مع دعم السلايدر (حتى 5 صور) والتصفية حسب الدولة
app.get('/api/listings', (req, res) => {
  const region = detectRegion(req);
  const sampleListings = [
    {
      id: 'lst_101',
      title: region.language === 'en' ? 'Sample Merchant Item' : 'منتج تجريبي للمتجر',
      price: region.currency === 'USD' ? 25 : 8,
      currency: region.currency,
      country: region.country,
      sellerRole: 'merchant',
      images: [
        'https://example.com/img1.jpg',
        'https://example.com/img2.jpg',
      ].slice(0, 5),
    },
  ];

  res.json({
    region,
    maxSliderImages: 5,
    listings: sampleListings,
  });
});

// إنشاء طلب أو صفقة بين المشتري والبائع مع حساب العمولة 9%
// إنشاء طلب أو صفقة بين المشتري والبائع مع حساب العمولة 9% والكاش باك 5%
app.post('/api/orders', (req, res) => {
  const {
    listingId,
    buyerId,
    sellerId,
    amount,
    paymentMode = 'direct',
    customerPhone,
    storeChannel
  } = req.body;

  if (!listingId || !buyerId || !sellerId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'بيانات الطلب غير مكتملة أو المبلغ غير صحيح' });
  }

  const commissionRate = 0.09; // 9% عمولة
  const commissionAmount = Number((amount * commissionRate).toFixed(3));
  const sellerNetAmount = Number((amount - commissionAmount).toFixed(3));

  const cashbackRate = 0.05; // 5% كاش باك لمحفظة الشراء فقط
  const cashbackAmount = Number((amount * cashbackRate).toFixed(3));
  const cashback = {
    cashbackRate,
    cashbackAmount,
    walletType: 'purchase_wallet_only',
    withdrawable: false
  };

  const order = {
    id: `ord_${Date.now()}`,
    listingId,
    buyerId,
    sellerId,
    grossAmount: amount,
    commissionRate,
    commissionAmount,
    sellerNetAmount,
    cashback,
    paymentMode,
    status: paymentMode === 'direct' ? 'pending_direct_settlement' : 'pending_gateway',
    createdAt: new Date().toISOString()
  };

  const notifications = {
    whatsappPhone: customerPhone || null,
    storeChannel: storeChannel || `store_${sellerId}`,
    status: 'ready_to_send'
  };

  return res.status(201).json({
    message: 'تم تسجيل الطلب بنجاح',
    order,
    cashback,
    notifications
  });
});
// إنشاء طلب أو صفقة بين المشتري والبائع مع حساب العمولة 9% والكاش باك 5%
app.post('/api/orders', (req, res) => {
  const {
    listingId,
    buyerId,
    sellerId,
    amount,
    paymentMode = 'direct',
    customerPhone,
    storeChannel
  } = req.body;

  if (!listingId || !buyerId || !sellerId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'بيانات الطلب غير مكتملة أو المبلغ غير صحيح' });
  }

  const commissionRate = 0.09; // 9% عمولة
  const commissionAmount = Number((amount * commissionRate).toFixed(3));
  const sellerNetAmount = Number((amount - commissionAmount).toFixed(3));

  const cashbackRate = 0.05; // 5% كاش باك لمحفظة الشراء فقط
  const cashbackAmount = Number((amount * cashbackRate).toFixed(3));
  const cashback = {
    cashbackRate,
    cashbackAmount,
    walletType: 'purchase_wallet_only',
    withdrawable: false
  };

  const order = {
    id: `ord_${Date.now()}`,
    listingId,
    buyerId,
    sellerId,
    grossAmount: amount,
    commissionRate,
    commissionAmount,
    sellerNetAmount,
    cashback,
    paymentMode,
    status: paymentMode === 'direct' ? 'pending_direct_settlement' : 'pending_gateway',
    createdAt: new Date().toISOString()
  };

  const notifications = {
    whatsappPhone: customerPhone || null,
    storeChannel: storeChannel || `store_${sellerId}`,
    status: 'ready_to_send'
  };

  return res.status(201).json({
    message: 'تم تسجيل الطلب بنجاح',
    order,
    cashback,
    notifications
  });
});
  if (!listingId || !buyerId || !sellerId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'بيانات الطلب غير مكتملة أو المبلغ غير صحيح' });
  }

  const commissionRate = 0.09;
  const commissionAmount = Number((amount * commissionRate).toFixed(3));
  const sellerNetAmount = Number((amount - commissionAmount).toFixed(3));

  const order = {
    id: `ord_${Date.now()}`,
    listingId,
    buyerId,
    sellerId,
    grossAmount: amount,
    commissionRate,
    commissionAmount,
    sellerNetAmount,
    paymentMode,
    status: paymentMode === 'direct' ? 'pending_direct_settlement' : 'pending_gateway_payment',
    createdAt: new Date().toISOString(),
  };

  return res.status(201).json({
    message: 'تم تسجيل الطلب بنجاح',
    order,
    cashback: {
      cashbackRate: 0.05,
      cashbackAmount: Number((order.grossAmount * 0.05).toFixed(3)),
      walletType: 'purchase_wallet_only',
      withdrawable: false
    },
    notifications: {
      whatsappPhone: req.body.customerPhone || null,
      storeChannel: req.body.storeChannel || `store_${order.sellerId}`,
      status: 'ready_to_send'
    }
  });
});
app.get("/", (req, res) => {
  res.status(200).json({ ok: true, service: "3indi-platform" });
});app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});