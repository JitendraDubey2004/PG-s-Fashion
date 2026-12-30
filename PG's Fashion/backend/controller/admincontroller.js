const A = require('../Middelwares/resolveandcatch');
const Product = require('../model/productmodel');
const Order = require('../model/ordermodel');
const User = require('../model/usermodel');
const Errorhandler = require('../utilis/errorhandel');
const sendEmail = require('../utilis/sendEmail');
const ImageKit = require('imagekit');
const mongoose = require('mongoose');

const imageKitClient = () => {
    const { IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT } = process.env;
    if (!IMAGEKIT_PUBLIC_KEY || !IMAGEKIT_PRIVATE_KEY || !IMAGEKIT_URL_ENDPOINT) {
        throw new Errorhandler(
            'ImageKit is not configured. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT.',
            503
        );
    }

    return new ImageKit({
        publicKey: IMAGEKIT_PUBLIC_KEY,
        privateKey: IMAGEKIT_PRIVATE_KEY,
        urlEndpoint: IMAGEKIT_URL_ENDPOINT,
    });
};

// Get all Products (Admin)
exports.getAdminProducts = A(async (req, res, next) => {
    const products = await Product.find();
    res.status(200).json({
        success: true,
        products,
    });
});

exports.importImageKitProducts = A(async (req, res) => {
    const configuredFolder = process.env.IMAGEKIT_PRODUCT_FOLDER || '/products';
    const folder = `/${configuredFolder.replace(/^\/+|\/+$/g, '')}`;
    const imagekit = imageKitClient();
    const files = [];
    const limit = 1000;
    let skip = 0;
    let page;

    do {
        page = await imagekit.listFiles({ path: folder, fileType: 'image', limit, skip });
        files.push(...page);
        skip += page.length;
    } while (page.length === limit);

    const imageFiles = files.filter((file) => file.fileId && file.url && file.name);
    const operations = imageFiles.map((file) => {
        const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Untitled image';
        return {
            updateOne: {
                filter: { imagekitFileId: file.fileId },
                update: {
                    $setOnInsert: {
                        title,
                        images: [{ url: file.url }],
                        imagekitFileId: file.fileId,
                        isDraft: true,
                    },
                },
                upsert: true,
            },
        };
    });

    const result = operations.length > 0
        ? await Product.bulkWrite(operations, { ordered: false })
        : { upsertedCount: 0 };

    res.status(200).json({
        success: true,
        folder,
        imported: result.upsertedCount || 0,
        alreadyImported: imageFiles.length - (result.upsertedCount || 0),
        skipped: files.length - imageFiles.length,
    });
});

exports.updateProductStock = A(async (req, res, next) => {
    const stock = Number(req.body.stock);
    if (!Number.isSafeInteger(stock) || stock < 0) {
        return next(new Errorhandler('Stock must be a non-negative whole number.', 400));
    }
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return next(new Errorhandler('Product not found.', 404));
    }

    const product = await Product.findByIdAndUpdate(
        req.params.id,
        { stock },
        { new: true, runValidators: true }
    );
    if (!product) {
        return next(new Errorhandler('Product not found.', 404));
    }

    res.status(200).json({ success: true, product });
});

// Delete Product
exports.deleteProduct = A(async (req, res, next) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
        return next(new Errorhandler("Product not found", 404));
    }

    await product.remove();

    res.status(200).json({
        success: true,
        message: "Product Delete Successfully",
    });
});

// Get all Orders (Admin)
exports.getAllOrders = A(async (req, res, next) => {
    const orders = await Order.find().populate("user", "name email").populate("orderItems.product");

    const totalAmount = orders.reduce((total, order) => {
        if (Number.isFinite(order.amountPaid)) return total + order.amountPaid;
        return total + order.orderItems.reduce((orderTotal, item) => (
            orderTotal + (item.product ? item.product.sellingPrice * item.qty : 0)
        ), 0);
    }, 0);

    res.status(200).json({
        success: true,
        totalAmount,
        orders,
    });
});

// Update Order Status (Admin)
exports.updateOrder = A(async (req, res, next) => {
    const order = await Order.findById(req.params.id).populate("user", "name email");

    if (!order) {
        return next(new Errorhandler("Order not found with this Id", 404));
    }

    if (order.paymentInfo.status === "Delivered") {
        return next(new Errorhandler("You have already delivered this order", 400));
    }

    order.paymentInfo.status = req.body.status;

    await order.save({ validateBeforeSave: false });

    // Send Status Update Email
    try {
        await sendEmail({
            email: order.user.email,
            subject: `Order Status Updated - PG's Fashion`,
            message: `Hello ${order.user.name},\n\nYour order (ID: ${order._id}) status has been updated to: ${req.body.status}.\n\nThank you for shopping with us!`,
            html: `<h1>Order Status Update</h1><p>Hello ${order.user.name},</p><p>Your order status has been updated.</p><p><strong>Order ID:</strong> ${order._id}</p><p><strong>New Status:</strong> ${req.body.status}</p>`
        });
    } catch (error) {
        console.error("Status update email could not be sent", error);
    }

    res.status(200).json({
        success: true,
    });
});

// Get all Users (Admin)
exports.getAllUsers = A(async (req, res, next) => {
    const users = await User.find();
    res.status(200).json({
        success: true,
        users,
    });
});

// Make a user an admin (Helper function)
exports.makeAdmin = A(async (req, res, next) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        return next(new Errorhandler(`User does not exist with Id: ${req.params.id}`, 400));
    }
    
    user.role = 'admin';
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: "User role updated to admin"
    })
});

// Get Admin Dashboard Stats
exports.getStats = A(async (req, res, next) => {
    const productsCount = await Product.countDocuments({ isDraft: { $ne: true } });
    const orders = await Order.find().populate("orderItems.product");
    const usersCount = await User.countDocuments();

    const totalRevenue = orders.reduce((total, order) => {
        if (Number.isFinite(order.amountPaid)) return total + order.amountPaid;
        return total + order.orderItems.reduce((orderTotal, item) => (
            orderTotal + (item.product ? item.product.sellingPrice * item.qty : 0)
        ), 0);
    }, 0);
    let outOfStock = 0;
    
    // Count out of stock products
    const products = await Product.find({ isDraft: { $ne: true } });
    products.forEach(p => {
        if (!Number.isSafeInteger(p.stock) || p.stock <= 0) outOfStock++;
    });

    // Categories breakdown for charts
    const categories = await Product.aggregate([
        { $match: { isDraft: { $ne: true } } },
        { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);

    res.status(200).json({
        success: true,
        stats: {
            productsCount,
            ordersCount: orders.length,
            usersCount,
            totalRevenue,
            outOfStock,
            categories
        }
    });
});
