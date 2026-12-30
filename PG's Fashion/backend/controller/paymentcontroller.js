const A = require("../Middelwares/resolveandcatch");
const Bag = require("../model/bag");
const Errorhandler = require("../utilis/errorhandel");
const calculateOrderPricing = require("../utilis/orderPricing");
const { getRazorpayClient, verifyPaymentSignature } = require("../utilis/razorpay");

exports.processPayment = A(async (req, res, next) => {
  const bag = await Bag.findOne({ user: req.user._id }).populate({
    path: "orderItems.product",
    match: { isDraft: { $ne: true } },
  });
  if (!bag || !bag.orderItems || bag.orderItems.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Bag is empty"
    });
  }

  if (bag.orderItems.some((item) => !item.product || !Number.isSafeInteger(item.qty) || item.qty < 1)) {
    return next(new Errorhandler("The bag contains an unavailable product or invalid quantity.", 409));
  }

  const requestedByProduct = new Map();
  for (const item of bag.orderItems) {
    const productId = item.product._id.toString();
    const totalQuantity = (requestedByProduct.get(productId)?.quantity || 0) + item.qty;
    requestedByProduct.set(productId, { product: item.product, quantity: totalQuantity });
  }
  for (const { product, quantity } of requestedByProduct.values()) {
    if (!Number.isSafeInteger(product.stock) || product.stock < quantity) {
      return next(new Errorhandler(`${product.title || "A product"} does not have enough stock.`, 409));
    }
  }

  const { amount } = await calculateOrderPricing(bag.orderItems, req.body.couponCode);
  if (amount <= 0) {
    return next(new Errorhandler("The payable amount must be greater than zero.", 400));
  }
  const instance = getRazorpayClient();

  const options = {
    amount: Math.round(amount * 100), // amount in the smallest currency unit (paise)
    currency: "INR",
    receipt: `pgf_${Date.now()}_${String(req.user._id).slice(-8)}`,
  };

  const myOrder = await instance.orders.create(options);

  res.status(200).json({
    success: true,
    amount,
    order: myOrder,
  });
});

exports.sendRazorpayApiKey = A(async (req, res, next) => {
  if (!process.env.RAZORPAY_API_KEY || !process.env.RAZORPAY_API_SECRET) {
    return next(new Errorhandler("Razorpay is not configured.", 503));
  }
  res.status(200).json({ stripeApiKey: process.env.RAZORPAY_API_KEY });
});

exports.paymentVerification = A(async (req, res, next) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    return next(new Errorhandler("Payment verification failed.", 400));
  }

  res.status(200).json({ success: true });
});