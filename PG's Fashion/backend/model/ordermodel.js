const mongoose = require('mongoose')

const orders = new mongoose.Schema({
    user:{
        type:mongoose.ObjectId,
        ref:"MynUser",
        required:true
    },
    orderItems: [{
        product: {
            type:mongoose.ObjectId,
            ref:"Product",
            required:true
        },
        qty:{
            type:Number,
            required:true
        }
    }],
    createdAt:{
        type:Date,
        default: Date.now
    },
    paymentInfo:{
        status: { type: String, required: true },
        id: { type: String },
        razorpayOrderId: { type: String },
    },
    amountPaid: {
        type: Number,
        min: 0,
    },
    couponCode: {
        type: String,
    },

})

orders.index({ 'paymentInfo.razorpayOrderId': 1 }, { unique: true, sparse: true })

module.exports = mongoose.model('MynOrder', orders)