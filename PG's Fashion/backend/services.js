const app = require('./app.js')
const connectdatabse = require('./database/Database.js')


process.on('uncaughtException', (err)=>{
    console.error(`Uncaught exception: ${err.message || err}`)
    process.exit(1)
})

const port = Number(process.env.PORT) || 4000
let server

const startServer = async () => {
    try {
        const database = await connectdatabse()
        console.log(`Database connected ${database.connection.host}`)
        server = app.listen(port, ()=>{
            console.log(`Server on http://localhost:${port}`)
        })
    } catch (err) {
        const errorName = err && err.name ? err.name : 'UnknownError'
        const errorCode = err && err.code ? ` (${err.code})` : ''
        console.error(`Database connection failed: ${errorName}${errorCode}. Check DB_URI and database network access.`)
        process.exit(1)
    }
}

startServer()

process.on('unhandledRejection', (reason)=>{
    console.error(`Unhandled promise rejection: ${reason && (reason.message || reason)}`)
    if (server) {
        server.close(()=>{
            process.exit(1)
        })
    } else {
        process.exit(1)
    }
})

