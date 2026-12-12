const logoutBtn = document.getElementById("logoutBtn")
const quizTitle = document.getElementById("quizTitle")
const quizInfo = document.getElementById("quizInfo")
const message = document.getElementById("message")
const quizForm = document.getElementById("quizForm")
const questionsContainer = document.getElementById("questionsContainer")
const submitQuiz = document.getElementById("submitQuiz")
const resultsContainer = document.getElementById("resultsContainer")
const quizProgressText = document.getElementById("quizProgressText")
const quizProgressFill = document.getElementById("quizProgressFill")

const storedQuiz = sessionStorage.getItem("currentQuiz")

if (!storedQuiz) {
    window.location.href = "/dashboard.html"
} else {
    try {
        const quizData = JSON.parse(storedQuiz)
        quizTitle.textContent = quizData.quiz.title
        quizInfo.textContent = `Difficulty: ${quizData.difficulty} | Questions: ${quizData.questionCount}`
        quizData.quiz.questions.forEach((question, index) => {
            const questionCard = document.createElement("div")
            questionCard.classList.add("questionCard")

            const questionHeader = document.createElement("div")
            questionHeader.classList.add("questionHeader")
            const questionNumber = document.createElement("span")
            questionNumber.classList.add("questionNumber")
            questionNumber.textContent = `Q${index + 1}`
            const questionTitle = document.createElement("h3")
            questionTitle.textContent = question.question
            questionHeader.appendChild(questionNumber)
            questionHeader.appendChild(questionTitle)
            questionCard.appendChild(questionHeader)

            questionsContainer.appendChild(questionCard)

            question.options.forEach((option, optionIndex) => {
                const radioBtn = document.createElement("input")
                radioBtn.type = "radio"
                radioBtn.name = `question${index}`
                radioBtn.value = optionIndex
                radioBtn.id = `question${index}-option${optionIndex}`
                radioBtn.required = true
                const labelBtn = document.createElement("span")
                labelBtn.textContent = option
                const optionDiv = document.createElement("label")
                optionDiv.classList.add("option")
                optionDiv.appendChild(radioBtn)
                optionDiv.appendChild(labelBtn)
                questionCard.appendChild(optionDiv)
            })
        });

        let quizComplete = false

        function updateQuizProgress() {
            const answeredQuestions = questionsContainer.querySelectorAll('input[type="radio"]:checked').length
            const totalQuestions = quizData.quiz.questions.length
            const percentage = (answeredQuestions / totalQuestions) * 100
            quizProgressText.textContent = `${answeredQuestions} / ${totalQuestions} answered`
            quizProgressFill.style.width = `${percentage}%`
        }

        updateQuizProgress()

        questionsContainer.addEventListener("change", () => {
            updateQuizProgress()
        })

        quizForm.addEventListener("submit", async (event) => {
            event.preventDefault()
            if (quizComplete === true) {
                return
            }
            const userAnswers = []
            quizData.quiz.questions.forEach((question, index) => {
                const selectedAnswer = document.querySelector(`input[name=question${index}]:checked`)
                if (selectedAnswer) {
                    userAnswers.push(Number(selectedAnswer.value))
                }
            })
            if (userAnswers.length !== quizData.quiz.questions.length) {
                message.textContent = "Please Answer all the Questions!"
                return
            }

            quizComplete = true

            submitQuiz.disabled = true
            submitQuiz.value = "🏁 Finish Quiz!"

            const radioButtons = questionsContainer.querySelectorAll('input[type="radio"]')

            radioButtons.forEach((radioButton) => {
                radioButton.disabled = true
            })


            let correctAnswer = 0
            quizData.quiz.questions.forEach((question, index) => {
                if (userAnswers[index] === question.correctAnswer) {
                    correctAnswer++
                }
            })
            const score = (correctAnswer / quizData.quiz.questions.length) * 100

            let performanceTitle = ""
            let performanceMessage = ""

            if(score === 100){
                performanceTitle = "🏆 Perfect Score!"
                performanceMessage = "You nailed every question!"
            }
            else if(score >= 80){
                performanceTitle = "🎉 Amazing Job!"
                performanceMessage = "You're a trivia superstar!"
            }
            else if(score >= 60){
                performanceTitle = "👏 Nice Work!"
                performanceMessage = "You're getting the hang of it!"
            }
            else{
                performanceTitle = "💪 Keep Playing!"
                performanceMessage = "Every round is a chance to improve!"
            }


            const resultData = {
                topic: quizData.topic,
                difficulty: quizData.difficulty,
                correctAnswer: correctAnswer,
                questionCount: quizData.quiz.questions.length
            }

            const resultsTitle = document.createElement("h2")
            resultsTitle.textContent = performanceTitle

            const scoreDisplay = document.createElement("h3")
            scoreDisplay.textContent = `${correctAnswer} / ${quizData.quiz.questions.length}`
            scoreDisplay.classList.add("scoreDisplay")

            const scoreSummary = document.createElement("p")
            scoreSummary.textContent = `FINAL SCORE: ${score.toFixed(2)}%`
            scoreSummary.classList.add("scoreSummary")

            const starRating = document.createElement("div")
            starRating.classList.add("starRating")

            const filledStars = Math.floor(score/20)
            for(let i = 1; i < 6; i++){
                const star = document.createElement("span")
                star.textContent = "★"
                if(i <= filledStars){
                    star.classList.add("filledStar")
                }else{
                    star.classList.add("emptyStar")
                }
                starRating.appendChild(star)
            }

            const scoreCard = document.createElement("div")
            scoreCard.classList.add("scoreCard")

            const performanceDisplay = document.createElement("p")
            performanceDisplay.textContent = performanceMessage
            performanceDisplay.classList.add("performanceMessage")

            const retryButton = document.createElement("button")
            retryButton.textContent = "Play Again!"
            retryButton.classList.add("retryBtn")
            retryButton.disabled = true
            retryButton.type = "button"

            retryButton.addEventListener("click", (event) => {
                quizComplete = false
                submitQuiz.disabled = false
                submitQuiz.value = "🏁 Finish Quiz!"

                radioButtons.forEach((button) => {
                    button.disabled = false
                    button.checked = false
                })
                updateQuizProgress()
                resultsContainer.textContent = ""
                message.textContent = ""
                sessionStorage.setItem("currentQuiz", JSON.stringify(quizData))
                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                })
            })



            scoreCard.appendChild(resultsTitle)
            scoreCard.appendChild(scoreDisplay)
            scoreCard.appendChild(scoreSummary)
            scoreCard.appendChild(starRating)
            scoreCard.appendChild(performanceDisplay)
            scoreCard.appendChild(retryButton)
            resultsContainer.appendChild(scoreCard)

            const reviewTitle = document.createElement("h3")
            reviewTitle.textContent = "Answer Review"
            resultsContainer.appendChild(reviewTitle)

            quizData.quiz.questions.forEach((question, index) => {
                const reviewCard = document.createElement("div")
                reviewCard.classList.add("reviewCard")
                const reviewQuestion = document.createElement("h4")
                reviewQuestion.textContent = `${index + 1}. ${question.question}`
                const answerStatus = document.createElement("p")
                if (userAnswers[index] === question.correctAnswer) {
                    answerStatus.textContent = "✓ Correct!"
                    answerStatus.classList.add("correctAnswer")
                    reviewCard.classList.add("correctCard")
                } else {
                    answerStatus.textContent = "✕ Incorrect!"
                    answerStatus.classList.add("incorrectAnswer")
                    reviewCard.classList.add("incorrectCard")
                }
                reviewCard.appendChild(reviewQuestion)
                reviewCard.appendChild(answerStatus)


                const userAnswerDisplay = document.createElement("p")
                const correctAnswerDisplay = document.createElement("p")
                const explanationDisplay = document.createElement("p")
                explanationDisplay.classList.add("answerExplanation")

                userAnswerDisplay.textContent = `Your answer: ${question.options[userAnswers[index]]}`
                correctAnswerDisplay.textContent = `Correct answer: ${question.options[question.correctAnswer]}`
                explanationDisplay.textContent = `Explanation: ${question.explanation}`

                reviewCard.appendChild(userAnswerDisplay)
                reviewCard.appendChild(correctAnswerDisplay)
                reviewCard.appendChild(explanationDisplay)

                resultsContainer.appendChild(reviewCard)

            })
            try {
                const response = await fetch("/api/results/save", {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(resultData)
                })
                const data = await response.json()
                if (response.ok === true) {
                    message.textContent = data.message
                    sessionStorage.removeItem("currentQuiz")
                    retryButton.disabled = false
                } else if (response.status === 401) {
                    window.location.href = "/login.html"
                } else {
                    message.textContent = data.message
                }
            } catch (error) {
                message.textContent = "Failed to save quiz results. Please try again!"
            }
        })
    } catch (error) {
        console.log(error)
        sessionStorage.removeItem("currentQuiz")
        window.location.href = "/dashboard.html"
    }
}

logoutBtn.addEventListener("click", async (event) => {
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST",
        })
        const data = await response.json()
        if (response.ok === true) {
            sessionStorage.removeItem("currentQuiz")
            window.location.href = "/login.html"
        } else {
            message.textContent = data.message
        }
    } catch (error) {
        console.log(error)
        message.textContent = "Something went wrong. Please try again!"
    }
})


