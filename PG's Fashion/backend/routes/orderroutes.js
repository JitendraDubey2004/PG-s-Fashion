const express = require('express');
const { createorder, createwishlist, getwishlist, createbag, getbag, updateqtybag, deletebag, deletewish, myOrders } = require('../controller/ordercontroller');
const { isAuthenticateuser } = require('../Middelwares/authuser');
const route = express.Router();

route.post('/create_order', isAuthenticateuser, createorder)
route.post('/create_wishlist', isAuthenticateuser, createwishlist)
route.get('/get_wishlist/:id', isAuthenticateuser, getwishlist)
route.post('/create_bag', isAuthenticateuser, createbag)
route.get('/bag/:id', isAuthenticateuser, getbag)
route.put('/update_bag', isAuthenticateuser, updateqtybag)
route.put('/delete_bag', isAuthenticateuser, deletebag)
route.put('/delete_wish', isAuthenticateuser, deletewish)
route.get('/orders/me/:id', isAuthenticateuser, myOrders)

module.exports = route