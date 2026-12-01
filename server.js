const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const sampleListings = [
  {
    id: 'lst_1',
    title: 'منتج تجريبي',
    price: 10,
    sellerId: 'usr_seller',
    category: 'restaurants'
  }
];

const COUNTRY_CODES_MAP = {
  KW: 'KW_EID_2026',
  SA: 'SA_SEASON_2026',
  AE: 'AE_FEST_2026',
  US: 'US_HOLIDAY_2026'
};

app.get('/api/listings', (req, res) => {
  res.status(200).json({
    region: 'KW',
    maxSliderImages: 5,
    listings: sampleListings
  });
});

app.post('/api/orders', (req, res) => {
  const {
    listingId,
    buyerId,
    sellerId,
    amount,
    paymentMode = 'direct',
    customerPhone,
    storeChannel,
    promoCode,
    country = 'KW'
  } = req.body;

  const grossAmount = Number(amount);

  if (!listingId || !buyerId || !sellerId || !grossAmount || grossAmount <= 0) {
    return res.status(400).json({
      status: 400,
      error: 'بيانات الطلب غير مكتملة أو المبلغ غير صحيح'
    });
  }

  // منع دمج أكثر من كود أو تمرير أكواد متعددة في نفس الطلب
  const rawCode = typeof promoCode === 'string' ? promoCode.trim() : '';
  if (rawCode && (rawCode.includes(',') || rawCode.includes('+') || rawCode.includes(' '))) {
    return res.status(400).json({
      status: 400,
      error: 'غير مسموح بدمج أكثر من كود خصم أو مناسبة في الطلب الواحد'
    });
  }

  const appliedPromoCode = rawCode ? rawCode.toUpperCase() : null;
  const occasionCode = COUNTRY_CODES_MAP[String(country).toUpperCase()] || COUNTRY_CODES_MAP.KW;

  const commissionRate = 0.09; // 9% عمولة
  const commissionAmount = Number((grossAmount * commissionRate).toFixed(3));
  const sellerNetAmount = Number((grossAmount - commissionAmount).toFixed(3));

  const cashbackRate = 0.05; // 5% كاش باك لمحفظة الشراء فقط
  const cashbackAmount = Number((grossAmount * cashbackRate).toFixed(3));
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
    grossAmount,
    commissionRate,
    commissionAmount,
    sellerNetAmount,
    cashback,
    promoCode: appliedPromoCode,
    country: String(country).toUpperCase(),
    occasionCode,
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
    status: 201,
    data: {
      message: 'تم تسجيل الطلب بنجاح',
      order,
      cashback,
      notifications
    }
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: '3indi-platform' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});