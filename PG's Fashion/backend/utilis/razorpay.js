const crypto = require('crypto');
const Razorpay = require('razorpay');
const Errorhandler = require('./errorhandel');

exports.getRazorpayClient = () => {
    const { RAZORPAY_API_KEY, RAZORPAY_API_SECRET } = process.env;
    if (!RAZORPAY_API_KEY || !RAZORPAY_API_SECRET) {
        throw new Errorhandler('Razorpay is not configured.', 503);
    }

    return new Razorpay({
        key_id: RAZORPAY_API_KEY,
        key_secret: RAZORPAY_API_SECRET,
    });
};

exports.verifyPaymentSignature = (orderId, paymentId, signature) => {
    if (!process.env.RAZORPAY_API_SECRET
        || typeof orderId !== 'string'
        || typeof paymentId !== 'string'
        || typeof signature !== 'string') {
        return false;
    }

    const expected = crypto
        .createHmac('sha256', process.env.RAZORPAY_API_SECRET || '')
        .update(`${orderId}|${paymentId}`)
        .digest();
    const provided = Buffer.from(signature, 'hex');
    return provided.length === expected.length && crypto.timingSafeEqual(provided, expected);
};
