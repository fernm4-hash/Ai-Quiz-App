const { GoogleGenAI } = require('@google/genai')


const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

async function generateQuiz(topic, difficulty, questionCount) {
    const prompt = `
Generate a multiple-choice quiz about ${topic}.

Requirements:
- Generate exactly ${questionCount} questions.
- The difficulty level must be ${difficulty}.
- Each question must have four answer choices.
- Each question must have exactly one correct answer.
- Provide a brief explanation of why the answer is correct.
- Avoid duplicate questions and answer choices.
- Ensure all questions and answers are factually accurate.

Return only valid JSON using the following structure:

{
    "title": "Quiz title",
    "questions": [
        {
            "question": "Question text",
            "options": [
                "Option A",
                "Option B",
                "Option C",
                "Option D"
            ],
            "correctAnswer": 0,
            "explanation": "Explanation of the correct answer"
        }
    ]
}

The correctAnswer must be the index of the correct option,
ranging from 0 to 3.

Do not include Markdown, code fences, or additional text.
`

    const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
    })

    const quiz = JSON.parse(response.text)

    if (!quiz || !quiz.title || typeof quiz.title !== "string" || quiz.title.trim() === "") {
        throw new Error("Invalid quiz title received from Gemini!")
    }

    if (Array.isArray(quiz.questions) === false || quiz.questions.length !== questionCount) {
        throw new Error("Invalid questions array received from Gemini!")
    }

    for (const question of quiz.questions) {
        if (!question || typeof question.question !== "string" || question.question.trim() === "") {
            throw new Error("Invalid question text received from Gemini!")
        }
        if (Array.isArray(question.options) === false || question.options.length !== 4) {
            throw new Error("Invalid answer options received from Gemini!")
        }
        for (const option of question.options) {
            if (typeof option !== "string" || option.trim() === "") {
                throw new Error("Invalid answer option received from Gemini!")
            }
        }
        const uniqueOptions = new Set(question.options)
        if (uniqueOptions.size !== 4) {
            throw new Error("Duplicate answer options received from Gemini!")
        }

        if (Number.isInteger(question.correctAnswer) === false || question.correctAnswer < 0 || question.correctAnswer > 3) {
            throw new Error("Invalid correct answer received from Gemini!")
        }

        if (typeof question.explanation !== "string" || question.explanation.trim() === "") {
            throw new Error("Invalid explanation received from Gemini!")
        }
    }

    return quiz
}

module.exports = generateQuiz