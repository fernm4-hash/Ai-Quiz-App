const welcomeMsg = document.getElementById("welcomeMsg")
const logoutBtn = document.getElementById("logoutBtn")
const message = document.getElementById("message")
const quizForm = document.getElementById("quizForm")
const topic = document.getElementById("topic")
const difficulty = document.getElementById("difficulty")
const questionCount = document.getElementById("questionCount")
const generateQuiz = document.getElementById("generateQuiz")

async function loadUser() {
    try {
        const response = await fetch("/api/auth/me", {
            method: "GET",
        })
        const data = await response.json()
        if (response.ok === true) {
            welcomeMsg.textContent = `Welcome, ${data.username}! 👋`
        } else if (response.status === 401) {
            window.location.href = "/login.html"
        } else {
            message.textContent = data.message
        }
    } catch (error) {
        console.log(error)
        message.textContent = "Something went wrong. Please try again!"
    }
}
loadUser()

logoutBtn.addEventListener("click", async (event) => {
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST",
        })
        const data = await response.json()
        if (response.ok === true) {
            window.location.href = "/login.html"
            sessionStorage.removeItem("currentQuiz")
        } else {
            message.textContent = data.message
        }
    } catch (error) {
        console.log(error)
        message.textContent = "Something went wrong. Please try again!"
    }
})

quizForm.addEventListener("submit", async (event) => {
    event.preventDefault()
    const topicValue = topic.value.trim()
    const difficultyValue = difficulty.value
    const questionCountValue = Number(questionCount.value)

    generateQuiz.disabled = true
    generateQuiz.value = "Creating Quiz..."
    message.textContent = "AI is generating your quiz. Please wait..."

    try {
        const response = await fetch("/api/quiz/generate", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ topic: topicValue, difficulty: difficultyValue, questionCount: questionCountValue })
        })
        const data = await response.json()
        if (response.ok === true) {
            message.textContent = "Quiz generated successfully!"
            const quizData = {
                quiz: data.quiz,
                topic: topicValue,
                difficulty: difficultyValue,
                questionCount: questionCountValue
            }

            sessionStorage.setItem("currentQuiz", JSON.stringify(quizData))
            window.location.href = "/quiz.html"
        } else if (response.status === 401) {
            window.location.href = "/login.html"
        } else {
            message.textContent = data.message
        }
    } catch (error) {
        console.log(error)
        message.textContent = "Something went wrong. Please try again!"
    } finally {
        generateQuiz.disabled = false
        generateQuiz.value = "Generate Quiz"
    }

})