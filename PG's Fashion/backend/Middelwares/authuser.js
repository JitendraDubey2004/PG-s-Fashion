const jwt = require('jsonwebtoken')
const ErrorHandler = require('../utilis/errorhandel')
const User = require('../model/usermodel')
const A = require('./resolveandcatch')

exports.isAuthenticateuser = A(async(req, res, next)=>{
    const { token } = req.cookies;

    if (!token) {
       return next( new ErrorHandler('User token has been expired or not been genrated', 400)) 
    }

    const verifytoken = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(verifytoken.id)
    next()
})

exports.authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(
                new ErrorHandler(
                    `Role: ${req.user ? req.user.role : 'Guest'} is not allowed to access this resource`,
                    403
                )
            );
        }
        next();
    };
};