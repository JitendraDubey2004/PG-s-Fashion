const express = require('express');
const { createProduct, getallproducts, SendSingleProduct, createProductReview, getProductSentiment, getRecommendations } = require('../controller/productcontroller');
const { isAuthenticateuser, authorizeRoles } = require('../Middelwares/authuser');
const route = express.Router();

route.post('/create_product', isAuthenticateuser, authorizeRoles("admin"), createProduct)
route.get('/products', getallproducts)
route.get('/products/recommendations', isAuthenticateuser, getRecommendations)
route.get('/products/:id',SendSingleProduct)
route.put('/review', isAuthenticateuser, createProductReview)
route.get('/products/:id/sentiment', getProductSentiment)

module.exports = route