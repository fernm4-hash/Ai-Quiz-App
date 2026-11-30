const express = require("express");
const requireAuth = require("../middleware/requireAuth")
const QuizResult = require("../models/QuizResult")

const router = express.Router()

router.post('/save', requireAuth, async (req, res) => {

    try {
        const { topic, difficulty, correctAnswer, questionCount } = req.body ?? {}
        const userId = req.session.userId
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
        if (Number.isInteger(correctAnswer) === false || correctAnswer < 0 || correctAnswer > 10) {
            return res.status(400).json({ "message": "Correct answer count must be an integer between 0 and 10!" })
        }
        if (correctAnswer > questionCount) {
            return res.status(400).json({ "message": "Correct answer count cannot exceed question count!" })
        }

        const newResult = await QuizResult.create({
            userId: userId, topic: topic.trim(), difficulty: difficulty,
            correctAnswer: correctAnswer, questionCount: questionCount
        })

        return res.status(201).json({ "message": "Quiz result saved successfully!" })

    } catch (error) {
        console.error(error)
        return res.status(500).json({ "message": "Failed to save quiz result!" })
    }
})

router.get('/stats', requireAuth, async (req, res) => {
    try {
        const userId = req.session.userId
        const results = await QuizResult.find({ userId: userId }).sort({completedAt: 1})
        const totalQuizzes = results.length
        let totalQuestions = 0
        let totalScore = 0
        let averageScore = 0
        let highestScore = 0
        const difficultyStats = {easy: {count: 0, totalScore: 0}, medium: {count: 0, totalScore: 0}, hard: {count: 0, totalScore: 0}}
        const performanceHistory = []

        for(const result of results){
            totalQuestions += result.questionCount
            const score = (result.correctAnswer/result.questionCount) * 100
            totalScore += score
            if(highestScore < score){
                highestScore = score
            }
            difficultyStats[result.difficulty].count++
            difficultyStats[result.difficulty].totalScore += score
            const performance = {
                topic: result.topic,
                completedAt: result.completedAt,
                score: score
            }
            performanceHistory.push(performance)
        }
        if(totalQuizzes > 0){
            averageScore = totalScore/totalQuizzes
        }
        for(const difficulty in difficultyStats){
            if(difficultyStats[difficulty].count > 0){
                difficultyStats[difficulty].averageScore = difficultyStats[difficulty].totalScore/difficultyStats[difficulty].count
            }else{
                difficultyStats[difficulty].averageScore = 0
            }
        }
        return res.status(200).json({totalQuizzes,totalQuestions,averageScore,highestScore,difficultyStats,performanceHistory})


        
    } catch (error) {
        console.error(error)
        return res.status(500).json({ "message": "Failed to retrieve quiz statistics!" })
    }

})

module.exports = router