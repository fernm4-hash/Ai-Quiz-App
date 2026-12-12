const logoutBtn = document.getElementById("logoutBtn")
const message = document.getElementById("message")
const totalQuizzes = document.getElementById("totalQuizzes")
const averageScore = document.getElementById("averageScore")
const highestScore = document.getElementById("highestScore")
const totalQuestions = document.getElementById("totalQuestions")
const difficultyContainer = document.getElementById("difficultyContainer")

async function loadStats() {
    try {
        const response = await fetch("/api/results/stats", {
            method: "GET",
        })
        const data = await response.json()
        if (response.ok === true) {
            totalQuizzes.textContent = data.totalQuizzes
            averageScore.textContent = `${data.averageScore.toFixed(2)}%`
            highestScore.textContent = `${data.highestScore.toFixed(2)}%`
            totalQuestions.textContent = data.totalQuestions

            for (const difficulty in data.difficultyStats){
                const difficultyCard = document.createElement("div")
                difficultyCard.classList.add("difficultyCard")
                difficultyCard.classList.add(difficulty)

                const difficultyTitle = document.createElement("h3")
                if(difficulty === "easy"){
                    difficultyTitle.textContent = `😊 ${difficulty}`
                } else if(difficulty === "medium"){
                    difficultyTitle.textContent = `🔥 ${difficulty}`
                }else{
                    difficultyTitle.textContent = `☠️ ${difficulty}`
                }
                

                const quizCount = document.createElement("p")
                quizCount.textContent = `Games Played: ${data.difficultyStats[difficulty].count}`

                const difficultyAverage = document.createElement("p")
                difficultyAverage.textContent = `Average Score: ${data.difficultyStats[difficulty].averageScore.toFixed(2)}%`

                const progressBar = document.createElement("div")
                progressBar.classList.add("progressBar")

                const progressFill = document.createElement("div")
                progressFill.classList.add("progressFill")

                progressFill.style.width = `${data.difficultyStats[difficulty].averageScore}%`

                progressBar.appendChild(progressFill)
            
                difficultyCard.appendChild(difficultyTitle)
                difficultyCard.appendChild(quizCount)
                difficultyCard.appendChild(difficultyAverage)
                difficultyCard.appendChild(progressBar)
                difficultyContainer.appendChild(difficultyCard)
            }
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

logoutBtn.addEventListener("click", async (event) => {
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST",
        } )
        const data = await response.json()
        if(response.ok === true){
            sessionStorage.removeItem("currentQuiz")
            window.location.href = "/login.html"
        }else{
            message.textContent = data.message
        }
    } catch (error) {
        console.log(error)
        message.textContent = "Something went wrong. Please try again!"
    }
})


loadStats()