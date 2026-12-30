const mongoose = require('mongoose')

const connectdatabse = ()=>{
    return mongoose.connect(process.env.DB_URI, {useNewUrlParser: true,
         useUnifiedTopology:true,
        })
}

module.exports = connectdatabse