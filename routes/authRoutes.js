const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth")

const router = express.Router()


router.post('/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body
        if (!username || !email || !password) {
            return res.status(400).json({ "message": "All fields are required!" })
        }
        if (typeof username !== "string" || typeof password !== "string" || typeof email !== "string") {
            return res.status(400).json({ "message": "Username, email, and password must be strings!" })
        }

        if (username.trim() === "" || password.trim() === "" || email.trim() === "") {
            return res.status(400).json({ "message": "Fields cannot contain only whitespace!" })
        }

        if (username.trim().length < 3 || username.trim().length > 30) {
            return res.status(400).json({ "message": "Username must be between 3 and 30 characters!" })
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({ "message": "Invalid email format!" })
        }

        if (password.length < 12) {
            return res.status(400).json({ "message": "Password must be at least 12 characters!" })
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({ "message": "Password must not exceed 72 bytes!" })
        }

        const normalizedUsername = username.trim()
        const normalizedEmail = email.trim().toLowerCase()


        const existUser = await User.findOne({
            $or: [
                { username: normalizedUsername },
                { email: normalizedEmail }
            ]
        })

        if (existUser) {
            return res.status(409).json({ "message": "Username or email already exists!" })
        }

        const hashedPass = await bcrypt.hash(password, 10)

        const newUser = await User.create({ username: normalizedUsername, email: normalizedEmail, "password": hashedPass })

        return res.status(201).json({ "message": "User registered successfully!" })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ "message": "An error occurred during registration!" })
    }
})

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body
        if (!username || !password) {
            return res.status(400).json({ "message": "Username and password are required!" })
        }
        if (typeof username !== "string" || typeof password !== "string") {
            return res.status(400).json({ "message": "Username and password must be strings!" })

        }
        const normalizedUsername = username.trim()
        const user = await User.findOne({ username: normalizedUsername })
        if (!user) {
            return res.status(401).json({ "message": "Invalid username or password!" })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (isPasswordValid === false) {
            return res.status(401).json({ "message": "Invalid username or password!" })
        }
        req.session.regenerate((error) => {
            if (error) {
                console.error(error)
                return res.status(500).json({ "message": "Failed to create session!" })
            }
            req.session.userId = user._id.toString()

            req.session.save((error) => {
                if (error) {
                    console.error(error)
                    return res.status(500).json({ "message": "Failed to save session!" })
                }
                return res.status(200).json({ "message": "Login successful!" })
            })

        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ "message": "An error occurred during login!" })
    }
})

router.get('/me', requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.session.userId)

        if (!user) {
            return res.status(401).json({ "message": "User not found!" })
        }

        return res.status(200).json({ id: user.id, username: user.username, email: user.email })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ "message": "Failed to retrieve user information!" })
    }
})

router.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error(error)
            return res.status(500).json({ "message": "Failed to log out!" })
        }
        res.clearCookie("connect.sid")
        return res.status(200).json({ "message": "Logout successful!" })
    })
})


module.exports = router

