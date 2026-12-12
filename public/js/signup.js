const signupForm = document.getElementById("signupForm")
const username = document.getElementById("username")
const email = document.getElementById("email")
const password = document.getElementById("password")
const confirmPassword = document.getElementById("confirmPassword")
const message = document.getElementById("message")

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault()
    const usernameValue = username.value.trim()
    const emailValue = email.value.trim()
    const passwordValue = password.value
    const confirmPasswordValue = confirmPassword.value

    if (passwordValue.length < 12) {
        message.textContent = "Password must be at least 12 characters!"
        return
    }

    if (new TextEncoder().encode(passwordValue).length > 72) {
        message.textContent = "Password must not exceed 72 bytes!"
        return
    }

    if (passwordValue !== confirmPasswordValue) {
        message.textContent = "Passwords do not match!"
        return
    }

    try {
        const response = await fetch("/api/auth/signup", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username: usernameValue, email: emailValue, password: passwordValue })
        })
        const data = await response.json()
        if (response.ok === true) {
            message.textContent = data.message
            window.location.href = "/login.html"
        } else {
            message.textContent = data.message
        }
    } catch (error) {
        console.log(error)
        message.textContent = "Something went wrong. Please try again!"
    }
})