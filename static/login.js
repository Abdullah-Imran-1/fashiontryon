// ================= MODALS =================
const signupModal = document.getElementById("signupModal")
const forgotModal = document.getElementById("forgotModal")

document.getElementById("openSignup").onclick = () => signupModal.style.display = "flex"
document.getElementById("openForgot").onclick = () => forgotModal.style.display = "flex"

window.onclick = (e) => {
    if (e.target === signupModal) signupModal.style.display = "none"
    if (e.target === forgotModal) forgotModal.style.display = "none"
}

// ================= LOGIN =================
document.getElementById("loginForm").addEventListener("submit", async e => {
    e.preventDefault()

    const email = document.getElementById("Email").value.trim()
    const password = document.getElementById("password").value.trim()

    // Fixed: Remove trailing slash for Flask
    const res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ email, password })
    })

    const data = await res.json()

    if (data.success) {
        // Redirect to /guest as defined in your app.py
        window.location.href = "/guest"
    } else {
        alert(data.message)
    }
})

// ================= SIGNUP =================
document.getElementById("signupForm").addEventListener("submit", async e => {
    e.preventDefault()

    const name = document.getElementById("signupName").value.trim()
    const email = document.getElementById("signupEmail").value.trim()
    const password = document.getElementById("signupPassword").value
    const confirm = document.getElementById("confirmPassword").value

    if (!name || !email || password.length < 6 || password !== confirm) {
        alert("Please check your inputs (Password must be 6+ chars and match)")
        return
    }

    // Fixed: Remove trailing slash for Flask
    const res = await fetch("/signup", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ name, email, password })
    })

    const data = await res.json()

    if (data.success) {
        window.location.href = "/guest"
    } else {
        alert(data.message)
    }
})

// ================= GOOGLE OAUTH =================
window.onload = () => {
    google.accounts.id.initialize({
        client_id: "625484007027-2228me73f6ji96lsamaaojdio0u7aqrc.apps.googleusercontent.com",
        callback: handleGoogleLogin,
        ux_mode: 'popup' // Ensuring stable popup behavior
    })

    google.accounts.id.renderButton(
        document.getElementById("googleSignIn"),
        { theme: "outline", size: "large", width: "100%" }
    )
}

async function handleGoogleLogin(res) {
    // Fixed: Remove trailing slash and ensure JSON format
    const response = await fetch("/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: res.credential })
    })

    const data = await response.json()

    if (data.success) {
        window.location.href = "/guest"
    } else {
        alert(data.message)
    }
}
