const express = require("express");
const requireAuth = require("../middleware/requireAuth")
const generateQuiz = require("../services/quizService")

const router = express.Router()

router.post('/generate', requireAuth, async (req, res) => {
    try {
        const { topic, difficulty, questionCount } = req.body ?? {}
        if (typeof topic !== "string" || topic.trim() === "" || topic.trim().length > 100) {
            return res.status(400).json({ "message": "Topic must be between 1 and 100 characters!" })
        }
        const allowedDiff = ["easy", "medium", "hard"]

        if (difficulty !== allowedDiff[0] && difficulty !== allowedDiff[1] && difficulty !== allowedDiff[2]) {
            return res.status(400).json({ "message": "Difficulty must be easy, medium, or hard!" })
        }

        if (Number.isInteger(questionCount) === false || questionCount < 1 || questionCount > 10) {
            return res.status(400).json({ "message": "Question count must be an integer between 1 and 10!" })
        }

        const quiz = await generateQuiz(topic.trim(), difficulty, questionCount)

        return res.status(200).json({ quiz: quiz })
    } catch (error) {
        console.error(error)
        if(error.status === 429){
            return res.status(429).json({ "message": "Quiz generation limit reached. Please try again later!" })
        }
        else if(error.status === 503){
            return res.status(503).json({ "message": "AI service is temporarily unavailable. Please try again later!" })
        }
        else{
            return res.status(500).json({ "message": "Failed to generate quiz. Please try again!" })
        }
        
    }

})

module.exports = router