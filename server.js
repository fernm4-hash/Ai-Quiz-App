const express = require('express');
const mongoose = require('mongoose')
const authRoutes = require('./routes/authRoutes')
const session = require('express-session')
const { MongoStore } = require('connect-mongo')

const dotenv = require('dotenv')
dotenv.config()

const quizRoutes = require('./routes/quizRoutes')
const resultRoutes = require('./routes/resultRoutes')

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json())

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1)
}

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    }),
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}))

function requirePageAuth(req, res, next) {
    if (req.session.userId) {
        next()
    } else {
        res.redirect("/login.html")
    }
}

app.use("/dashboard.html", requirePageAuth)
app.use("/quiz.html", requirePageAuth)
app.use("/stats.html", requirePageAuth)


app.use(express.static("public"))

app.use("/api/auth", authRoutes)
app.use("/api/quiz", quizRoutes)
app.use("/api/results", resultRoutes)

app.get('/', (req, res) => {
    res.redirect("/login.html")
});

mongoose.connect(process.env.MONGODB_URI).then(() => {
    console.log("Connected to MongoDB successfully!")
    app.listen(port, () => {
        console.log(`Connected to port ${port}`)
    })
}).catch((error) => {
    console.error(error.message)
})



