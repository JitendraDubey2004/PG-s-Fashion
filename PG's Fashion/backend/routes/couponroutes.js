const express = require('express');
const { applyCoupon, seedCoupons } = require('../controller/couponcontroller');
const { isAuthenticateuser, authorizeRoles } = require('../Middelwares/authuser');

const router = express.Router();

router.route('/coupon/apply').post(isAuthenticateuser, applyCoupon);
router.route('/coupon/seed').get(isAuthenticateuser, authorizeRoles("admin"), seedCoupons);

module.exports = router;
