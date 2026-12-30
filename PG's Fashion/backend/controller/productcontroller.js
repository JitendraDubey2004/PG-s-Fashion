const A = require('../Middelwares/resolveandcatch')
const Product = require('../model/productmodel')
const Wishlist = require('../model/wishlist')
const Bag = require('../model/bag')
const Order = require('../model/ordermodel')
const Errorhandler = require('../utilis/errorhandel')
const Apifeature = require('../utilis/Apifeatures')
const generateGeminiContent = require("../utilis/gemini");

exports.createProduct = A( async(req, res, next)=>{
    const product = await Product.create(req.body)

    res.status(200).json({
        success:true,
        product
    })
})

exports.getallproducts = A(async (req, res, next)=>{
    const {low,date, width} = req.query
    const publicProducts = { isDraft: { $ne: true } };
    const apifeature = new Apifeature(Product.find(publicProducts), req.query).filter().sort(low, date).pagination(width).search()
    const apifeature1 = new Apifeature(Product.find(publicProducts), req.query).search()
    const apifeature3 = new Apifeature(Product.find(publicProducts), req.query).filter().sort(low, date).search()
    let products
    let length

    if (req.query.sort === 'discount') {
        const query = new Apifeature(null, req.query).filter().search().getQuery()
        const pipeline = [
            { $match: { $and: [publicProducts, query] } },
            {
                $addFields: {
                    discountPercent: {
                        $cond: [
                            { $gt: ['$mrp', 0] },
                            { $multiply: [{ $divide: [{ $subtract: ['$mrp', '$sellingPrice'] }, '$mrp'] }, 100] },
                            0,
                        ],
                    },
                },
            },
            {
                $facet: {
                    products: [
                        { $sort: { discountPercent: -1, createDate: -1 } },
                        ...(Number(width) >= 1024
                            ? [
                                { $skip: 50 * (Math.max(1, Number(req.query.page) || 1) - 1) },
                                { $limit: 50 },
                            ]
                            : []),
                    ],
                    total: [{ $count: 'count' }],
                },
            },
        ];
        const [result] = await Product.aggregate(pipeline);
        products = result ? result.products : [];
        length = result && result.total[0] ? result.total[0].count : 0;
    } else {
        products = await apifeature.Product_find;
        length = (await apifeature3.Product_find).length;
    }

    const pro = await apifeature1.Product_find;
    res.status(200).json({
        products,
        pro,
        length
    })
})

exports.SendSingleProduct = A(async (req, res, next)=>{
    const product = await Product.findOne({ _id: req.params.id, isDraft: { $ne: true } })
    if (!product) {
        return next(new Errorhandler("product not found", 404));
    }
    
    const similarFilter = { _id: { $ne: product._id }, isDraft: { $ne: true } }
    if (product.category) similarFilter.category = product.category
    if (product.brand) similarFilter.brand = product.brand
    const similar_product = await Product.find(similarFilter).limit(15)
    
    res.status(200).json({
        success:true,
        product,
        similar_product
    })
})

exports.createProductReview = A(async (req, res, next) => {
    const { rating, comment, productId } = req.body;
    const numericRating = Number(rating)
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5 || !String(comment || '').trim()) {
        return next(new Errorhandler("A rating from 1 to 5 and a review comment are required.", 400))
    }

    const review = {
        user: req.user._id,
        name: req.user.name || 'Customer',
        rating: numericRating,
        comment: String(comment).trim(),
    };

    const product = await Product.findOne({ _id: productId, isDraft: { $ne: true } });

    if (!product) {
         return next(new Errorhandler("Product not found", 404));
    }

    const isReviewed = product.reviews.find(
        (rev) => rev.user.toString() === review.user.toString()
    );

    if (isReviewed) {
        product.reviews.forEach((rev) => {
            if (rev.user.toString() === review.user.toString())
                (rev.rating = rating), (rev.comment = comment);
        });
    } else {
        product.reviews.push(review);
        product.numOfReviews = product.reviews.length;
    }

    let avg = 0;
    product.reviews.forEach((rev) => {
        avg += rev.rating;
    });
    product.ratings = avg / product.reviews.length;

    await product.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
    });
});

exports.getProductSentiment = A(async (req, res, next) => {
    const product = await Product.findOne({ _id: req.params.id, isDraft: { $ne: true } });

    if (!product) {
        return next(new Errorhandler("Product not found", 404));
    }

    if (!product.reviews || product.reviews.length === 0) {
        return res.status(200).json({
            success: true,
            sentiment: {
                pros: [],
                cons: [],
                summary: "Not enough reviews to analyze sentiment."
            }
        });
    }

    if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
            success: false,
            message: "GEMINI_API_KEY is not defined in environment variables.",
        });
    }

    const reviewTexts = product.reviews.map(rev => `Rating: ${rev.rating}, Comment: ${rev.comment}`).join('\n');

    const prompt = `
        You are an expert sentiment analyzer. Analyze the following product reviews and provide a summary.
        Extract the top pros, top cons, and provide a 1-2 sentence overall summary.
        
        Reviews:
        ${reviewTexts}

        Please return the response as a strict JSON object with this exact structure:
        {
            "pros": ["pro1", "pro2", ...],
            "cons": ["con1", "con2", ...],
            "summary": "overall summary text"
        }
        Return ONLY the JSON string. Do not include markdown code block syntax (like \`\`\`json).
    `;

    try {
        let text = await generateGeminiContent(prompt);
        
        if (text.startsWith('\`\`\`json')) {
            text = text.replace(/^\`\`\`json/i, '').replace(/\`\`\`$/i, '').trim();
        } else if (text.startsWith('\`\`\`')) {
             text = text.replace(/^\`\`\`/i, '').replace(/\`\`\`$/i, '').trim();
        }

        const sentiment = JSON.parse(text);

        res.status(200).json({
            success: true,
            sentiment
        });
    } catch (error) {
        console.error("Sentiment analysis error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate sentiment analysis."
        });
        }
        });

exports.getRecommendations = A(async (req, res) => {
    const [wishlist, bag, orders] = await Promise.all([
        Wishlist.findOne({ user: req.user._id })
            .select('orderItems.product')
            .populate('orderItems.product', 'category brand'),
        Bag.findOne({ user: req.user._id })
            .select('orderItems.product')
            .populate('orderItems.product', 'category brand'),
        Order.find({ user: req.user._id })
            .select('orderItems.product')
            .sort({ createdAt: -1 })
            .limit(50)
            .populate('orderItems.product', 'category brand'),
    ])
    const categoryWeights = new Map()
    const brandWeights = new Map()
    const excludedIds = new Set()

    const collectPreferences = (items, weight) => {
        for (const item of items || []) {
            const product = item.product
            if (!product) continue
            excludedIds.add(String(product._id))
            if (product.category) {
                categoryWeights.set(product.category, (categoryWeights.get(product.category) || 0) + weight)
            }
            if (product.brand) {
                brandWeights.set(product.brand, (brandWeights.get(product.brand) || 0) + weight)
            }
        }
    }

    collectPreferences(wishlist && wishlist.orderItems, 1)
    collectPreferences(bag && bag.orderItems, 2)
    orders.forEach((order) => collectPreferences(order.orderItems, 3))

    const hasPreferences = categoryWeights.size > 0 || brandWeights.size > 0
    const exclusionFilter = excludedIds.size > 0 ? { _id: { $nin: [...excludedIds] } } : {}
    let candidates

    if (hasPreferences) {
        const matchingFields = []
        if (categoryWeights.size > 0) matchingFields.push({ category: { $in: [...categoryWeights.keys()] } })
        if (brandWeights.size > 0) matchingFields.push({ brand: { $in: [...brandWeights.keys()] } })
        candidates = await Product.find({ ...exclusionFilter, isDraft: { $ne: true }, $or: matchingFields })
            .sort({ ratings: -1, createDate: -1 })
            .limit(100)
    } else {
        candidates = await Product.find({ ...exclusionFilter, isDraft: { $ne: true } })
            .sort({ ratings: -1, createDate: -1 })
            .limit(20)
    }

    const recommendations = hasPreferences
        ? candidates
            .map((product) => ({
                product,
                score: (categoryWeights.get(product.category) || 0)
                    + (brandWeights.get(product.brand) || 0)
                    + Math.max(0, Number(product.ratings) || 0) * 0.1,
            }))
            .sort((first, second) => second.score - first.score)
            .slice(0, 10)
            .map(({ product }) => product)
        : candidates.slice(0, 10)

    res.status(200).json({ success: true, recommendations })
})