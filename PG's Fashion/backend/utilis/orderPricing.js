const Coupon = require('../model/couponmodel');
const Errorhandler = require('./errorhandel');

module.exports = async (items, couponCode, session) => {
    const subtotal = items.reduce((total, item) => {
        const price = Number(item.product && item.product.sellingPrice);
        if (!Number.isFinite(price) || price < 0) {
            throw new Errorhandler('A product in the bag does not have a valid price.', 400);
        }
        return total + price * item.qty;
    }, 0);

    if (!couponCode) {
        return { subtotal, discount: 0, amount: subtotal };
    }

    let couponQuery = Coupon.findOne({
        code: String(couponCode).trim().toUpperCase(),
        isActive: true,
    });
    if (session) couponQuery = couponQuery.session(session);
    const coupon = await couponQuery;

    if (!coupon) {
        throw new Errorhandler('This coupon is invalid or inactive.', 400);
    }
    if (subtotal < Number(coupon.minOrderAmount || 0)) {
        throw new Errorhandler("The bag total does not meet this coupon's minimum order amount.", 400);
    }

    const value = Number(coupon.discountValue);
    if (!Number.isFinite(value) || value < 0) {
        throw new Errorhandler('This coupon has an invalid discount.', 400);
    }

    const discount = coupon.discountType === 'fixed'
        ? Math.min(subtotal, value)
        : Math.min(subtotal, (subtotal * value) / 100);

    return {
        subtotal,
        discount,
        amount: Math.max(0, subtotal - discount),
    };
};
