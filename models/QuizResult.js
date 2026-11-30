const mongoose = require('mongoose')

const quizResultSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    topic: {
        type: String,
        required: true,
        trim: true,
        maxLength: 100
    },

    difficulty: {
        type: String,
        required: true,
        enum: ["easy", "medium", "hard"]
    },

    correctAnswer: {
        type: Number,
        required: true,
        min: 0,
        max: 10
    },

    questionCount: {
        type: Number,
        required: true,
        min: 1,
        max: 10
    },

    completedAt: {
        type: Date,
        default: Date.now
    }
})

const QuizResult = mongoose.model("QuizResult", quizResultSchema)

module.exports = QuizResult