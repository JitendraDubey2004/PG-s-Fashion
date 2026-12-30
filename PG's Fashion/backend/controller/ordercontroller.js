const A = require('../Middelwares/resolveandcatch')
const Order = require('../model/ordermodel')
const Wishlist = require('../model/wishlist')
const Bag = require('../model/bag')
const Errorhandler = require('../utilis/errorhandel')
const sendEmail = require('../utilis/sendEmail')
const User = require('../model/usermodel')
const Product = require('../model/productmodel')
const mongoose = require('mongoose')
const calculateOrderPricing = require('../utilis/orderPricing')
const { getRazorpayClient, verifyPaymentSignature } = require('../utilis/razorpay')


exports.createorder = A(async (req, res, next) => {
    const paymentInfo = req.body.paymentInfo || {}
    const { razorpay_order_id: razorpayOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = paymentInfo

    if (!verifyPaymentSignature(razorpayOrderId, paymentId, signature)) {
        return next(new Errorhandler('Payment verification failed.', 400))
    }

    if (await Order.exists({ 'paymentInfo.razorpayOrderId': razorpayOrderId })) {
        return next(new Errorhandler('This payment has already been used for an order.', 409))
    }

    const bag = await Bag.findOne({ user: req.user._id }).populate({
        path: 'orderItems.product',
        match: { isDraft: { $ne: true } },
    })
    if (!bag || bag.orderItems.length === 0) {
        return next(new Errorhandler('Your bag is empty.', 400))
    }
    if (bag.orderItems.some((item) => !item.product || !Number.isSafeInteger(item.qty) || item.qty < 1)) {
        return next(new Errorhandler('The bag contains an unavailable product or invalid quantity.', 409))
    }

    const pricing = await calculateOrderPricing(bag.orderItems, req.body.couponCode)
    const razorpayOrder = await getRazorpayClient().orders.fetch(razorpayOrderId)
    if (razorpayOrder.currency !== 'INR' || Number(razorpayOrder.amount) !== Math.round(pricing.amount * 100)) {
        return next(new Errorhandler('The verified payment amount does not match the current bag.', 400))
    }

    const session = await mongoose.startSession()
    let order
    try {
        await session.withTransaction(async () => {
            const currentBag = await Bag.findOne({ user: req.user._id })
                .populate({
                    path: 'orderItems.product',
                    match: { isDraft: { $ne: true } },
                })
                .session(session)

            if (!currentBag || currentBag.orderItems.length === 0) {
                throw new Errorhandler('Your bag is empty.', 400)
            }
            if (currentBag.orderItems.some((item) => !item.product || !Number.isSafeInteger(item.qty) || item.qty < 1)) {
                throw new Errorhandler('The bag contains an unavailable product or invalid quantity.', 409)
            }

            const currentPricing = await calculateOrderPricing(currentBag.orderItems, req.body.couponCode, session)
            if (Math.round(currentPricing.amount * 100) !== Number(razorpayOrder.amount)) {
                throw new Errorhandler('The bag changed after payment was started. Please contact support.', 409)
            }

            for (const item of currentBag.orderItems) {
                const updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: item.product._id,
                        isDraft: { $ne: true },
                        stock: { $gte: item.qty },
                    },
                    { $inc: { stock: -item.qty } },
                    { new: true, session }
                )
                if (!updatedProduct) {
                    throw new Errorhandler(`${item.product.title || 'A product'} no longer has enough stock.`, 409)
                }
            }

            const createdOrders = await Order.create([{
                user: req.user._id,
                orderItems: currentBag.orderItems.map((item) => ({
                    product: item.product._id,
                    qty: item.qty,
                })),
                paymentInfo: {
                    status: 'Succeeded',
                    id: paymentId,
                    razorpayOrderId,
                },
                amountPaid: currentPricing.amount,
                couponCode: req.body.couponCode ? String(req.body.couponCode).trim().toUpperCase() : undefined,
                createdAt: Date.now(),
            }], { session })
            order = createdOrders[0]

            await Bag.deleteOne({ user: req.user._id }, { session })
        })
    } catch (error) {
        if (error && error.code === 11000) {
            return next(new Errorhandler('This payment has already been used for an order.', 409))
        }
        throw error
    } finally {
        await session.endSession()
    }

    if (!order) {
        return next(new Errorhandler('The order could not be created.', 500))
    }

    // Fetch user details for email
    const userData = await User.findById(req.user._id);

    if (userData) {
      try {
        await sendEmail({
          email: userData.email,
          subject: "Order Placed Successfully - PG's Fashion",
          message: `Hello ${userData.name},\n\nYour order has been placed successfully. Order ID: ${order._id}\n\nThank you for shopping with us!`,
          html: `<h1>Order Confirmation</h1><p>Hello ${userData.name},</p><p>Your order has been placed successfully.</p><p><strong>Order ID:</strong> ${order._id}</p><p>Thank you for shopping with PG's Fashion!</p>`
        });
      } catch (error) {
        console.error("Email could not be sent", error);
      }
    }

    res.status(201).json({
        success: true,
        order
    })
  })

exports.createwishlist = A(async (req, res, next) => {
   const item = req.body.orderItems && req.body.orderItems[0]
   if (!item || typeof item.product !== 'string' || !mongoose.Types.ObjectId.isValid(item.product)) {
     return next(new Errorhandler('A valid product is required.', 400))
   }

   const product = await Product.findOne({ _id: item.product, isDraft: { $ne: true } })
   if (!product) return next(new Errorhandler('Product not found.', 404))

   let wishlist = await Wishlist.findOne({ user: req.user._id })
   if (!wishlist) {
     wishlist = await Wishlist.create({
       user: req.user._id,
       orderItems: [{ product: product._id }],
     })
   } else {
     const alreadySaved = wishlist.orderItems.some(
       (entry) => entry.product.toString() === product._id.toString()
     )
     if (alreadySaved) return next(new Errorhandler('Product is already in your wishlist.', 409))
     wishlist.orderItems.push({ product: product._id })
     await wishlist.save()
   }

   res.status(200).json({ success: true })
})

exports.getwishlist = A(async (req, res, next) => {
    if (req.params.id !== req.user._id.toString()) {
      return next(new Errorhandler("Not allowed to access this wishlist", 403));
    }

    const wishlist = await Wishlist.findOne({user: req.user._id}).populate({
      path: 'orderItems.product',
      match: { isDraft: { $ne: true } },
    })
    if (wishlist) {
      wishlist.orderItems = wishlist.orderItems.filter((item) => item.product)
    }

    res.status(200).json({
      success:true,
      wishlist
      
  })
  
})

exports.createbag = A(async (req, res, next) => {
  const item = req.body.orderItems && req.body.orderItems[0]
  const qty = item ? Number(item.qty === undefined ? 1 : item.qty) : NaN
  if (!item || typeof item.product !== 'string' || !mongoose.Types.ObjectId.isValid(item.product) || !Number.isSafeInteger(qty) || qty < 1) {
    return next(new Errorhandler('A valid product and positive whole-number quantity are required.', 400))
  }

  const session = await mongoose.startSession()
  try {
    await session.withTransaction(async () => {
      const product = await Product.findOne({
        _id: item.product,
        isDraft: { $ne: true },
      }).session(session)
      if (!product) {
        throw new Errorhandler('Product not found.', 404)
      }
      if (!Number.isSafeInteger(product.stock) || product.stock < qty) {
        throw new Errorhandler('The requested quantity is not available in stock.', 409)
      }

      const bag = await Bag.findOne({ user: req.user._id }).session(session)
      if (!bag) {
        await Bag.create([{
          user: req.user._id,
          orderItems: [{ product: product._id, qty }],
        }], { session })
        return
      }

      const existingItem = bag.orderItems.find((entry) => entry.product.toString() === product._id.toString())
      if (existingItem) {
        const updatedQty = existingItem.qty + qty
        if (updatedQty > product.stock) {
          throw new Errorhandler('The requested quantity is not available in stock.', 409)
        }
        existingItem.qty = updatedQty
      } else {
        bag.orderItems.push({ product: product._id, qty })
      }
      await bag.save({ session })
    })
  } finally {
    await session.endSession()
  }

  res.status(200).json({ success: true })
})

 exports.getbag = A(async (req, res, next) => {
   if (req.params.id !== req.user._id.toString()) {
     return next(new Errorhandler("Not allowed to access this bag", 403));
   }

   const bag = await Bag.findOne({user: req.user._id}).populate({
     path: 'orderItems.product',
     match: { isDraft: { $ne: true } },
   })
   if (bag) {
     bag.orderItems = bag.orderItems.filter((item) => item.product)
   }

  
  res.status(200).json({
    success:true,
    bag
    
})

})

exports.updateqtybag = A(async (req, res, next) => {
 
  const { id, qty } = req.body
  const numericQty = Number(qty)
  if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id) || !Number.isSafeInteger(numericQty) || numericQty < 1) {
    return next(new Errorhandler("Quantity must be a positive integer", 400));
  }

  const ownedBag = await Bag.findOne({
    user: req.user._id,
    "orderItems._id": id
  }).populate('orderItems.product');
  if (!ownedBag) {
    return next(new Errorhandler("Bag item not found", 404));
  }

  const item = ownedBag.orderItems.id(id)
  if (!item || !item.product || item.product.isDraft || !Number.isSafeInteger(item.product.stock) || numericQty > item.product.stock) {
    return next(new Errorhandler("The requested quantity is not available in stock.", 409));
  }

  await Bag.updateOne({
    user: req.user._id,
    'orderItems._id': id,
  }, {
    $set: { 'orderItems.$.qty': numericQty }
  })

   res.status(200).json({
     success:true
     
 })
 
 })

 exports.deletebag = A(async (req, res, next) => {
    const { product } = req.body
    if (typeof product !== 'string' || !mongoose.Types.ObjectId.isValid(product)) {
      return next(new Errorhandler('A valid product is required.', 400))
    }
    const result = await Bag.updateOne({ user: req.user._id }, {
      $pull: { orderItems: { product } }
    })
    if (result.modifiedCount === 0) {
      return next(new Errorhandler('Bag item not found.', 404))
    }
   
   res.status(200).json({
      success: true
     
 })
 
 })

 exports.deletewish = A(async (req, res, next) => {
   const {product} = req.body
   if (typeof product !== 'string' || !mongoose.Types.ObjectId.isValid(product)) {
     return next(new Errorhandler('A valid product is required.', 400))
   }

   await Wishlist.updateOne({user: req.user._id}, {$pull:{
        orderItems: {product:product}
      }})
   
   res.status(200).json({
     success:true
     
 })
 
 })

exports.myOrders = A(async (req, res, next) => {
    if (req.params.id !== req.user._id.toString()) {
      return next(new Errorhandler("Not allowed to access these orders", 403));
    }

    const orders = await Order.find({ user: req.user._id }).populate('orderItems.product').sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        orders,
    });
});