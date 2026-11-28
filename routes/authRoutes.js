const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router()


router.post('/signup',async(req,res)=>{
    try{
    const {username, email, password} = req.body
    if(!username || !email || !password){
        return res.status(400).json({"message": "All fields are required!"})
    }

    const existUser = await User.findOne({
        $or: [
            {username},
            {email}
        ]
    })

    if(existUser){
        return res.status(409).json({"message": "Username or email already exists!"})
    }

    const hashedPass = await bcrypt.hash(password,10)

    const newUser = await User.create({username,email,"password": hashedPass})

    return res.status(201).json({"message": "User registered successfully!"})
}catch(error){
    console.error(error)
    return res.status(500).json({"message": "An error occurred during registration!"})
}
})

router.post('/login', async(req,res)=>{
    try{
        const {username, password} = req.body
           if(!username || !password){
            return res.status(400).json({"message": "Username and password are required!"})
    }
    const user = await User.findOne({ username })
    if(!user){
        return res.status(401).json({"message": "Invalid username or password!"})
    }

    const isPasswordValid = await bcrypt.compare(password,user.password)

    if(isPasswordValid === false){
        return res.status(401).json({"message": "Invalid username or password!"})
    }
    req.session.regenerate((error)=>{
        if(error){
            console.error(error)
            return res.status(500).json({"message": "Failed to create session!"})
        }

    })
    }catch(error){
     
    }
})






module.exports = router

