const mongoose = require('mongoose')

const productmodel = new mongoose.Schema({
    brand:{
        type:String,

    },
    title:{
        type:String
    },
    sellingPrice:{
        type:Number
    },
    mrp:{
        type:Number
    },
    size:{
        type:String
    },
    bulletPoints: {
        type: [{ point: { type: String } }],
        default: [],
    },
    productDetails:{
        type:String
    },
    material:{
        type:String
    },
    specification: {
        type: [{ point: { type: String } }],
        default: [],
    },
    category:{
        type:String
    },
    style_no:{
        type:String
    },
    images: {
        type: [{ url: { type: String } }],
        default: [],
    },
    createDate:{
        type:Date,
        default: Date.now
    },
    color:{
        type:String
    },
    gender:{
        type:String
    },
    stock:{
        type:Number,
        min:0,
        validate: {
            validator: Number.isSafeInteger,
            message: 'Stock must be a whole number',
        },
    },
    isDraft:{
        type:Boolean,
        default:false
    },
    imagekitFileId:{
        type:String
    },
    ratings: {
        type: Number,
        default: 0
    },
    numOfReviews: {
        type: Number,
        default: 0
    },
    reviews: {
        type: [{
            user: {
                type: mongoose.Schema.ObjectId,
                ref: "MynUser",
                required: true,
            },
            name: {
                type: String,
                required: true,
            },
            rating: {
                type: Number,
                required: true,
            },
            comment: {
                type: String,
                required: true,
            }
        }],
        default: [],
    }

})

productmodel.index({title: 1})
productmodel.index({imagekitFileId: 1}, {unique: true, sparse: true})

module.exports = mongoose.model('Product', productmodel, 'myntraproducts')