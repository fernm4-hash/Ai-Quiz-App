const loginForm = document.getElementById("loginForm")
const username = document.getElementById("username")
const password = document.getElementById("password")
const message = document.getElementById("message")

 loginForm.addEventListener("submit", async (event) =>{
    event.preventDefault()
    const usernameValue = username.value.trim()
    const passwordValue = password.value

    try{
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({username: usernameValue, password: passwordValue})
        } )
        const data = await response.json()
        if(response.ok === true){
            message.textContent = data.message
            window.location.href = "/dashboard.html"
        }else{
            message.textContent = data.message
        }
    }catch(error){
        console.log(error)
        message.textContent = "Something went wrong. Please try again!"
    }
})