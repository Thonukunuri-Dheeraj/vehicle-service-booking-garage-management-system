// Backend API Base URL
const API_BASE_URL = "https://vehicle-service-booking-garage.onrender.com";

// Get HTML elements
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const loginBtn = document.getElementById("loginBtn");
const loginBtnText = document.getElementById("loginBtnText");
const messageBox = document.getElementById("messageBox");

// Helper: show error or success message
function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = `message-box show ${type}`;
}

// Helper: clear message box
function clearMessage() {
    messageBox.textContent = "";
    messageBox.className = "message-box";
}

// Helper: switch button loading state
function setLoading(isLoading) {
    loginBtn.disabled = isLoading;

    if (isLoading) {
        loginBtn.classList.add("loading");
        loginBtnText.textContent = "Logging in...";
    } else {
        loginBtn.classList.remove("loading");
        loginBtnText.textContent = "Login";
    }
}

// Show / Hide password toggle
togglePasswordBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
});

// Handle Login form submit
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Simple client-side validation
    if (!email || !password) {
        showMessage("Please enter both email and password.", "error");
        return;
    }

    setLoading(true);

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        // Check backend response format: { success, message, token, user }
        if (!response.ok || !data.success || !data.token) {
            showMessage(data.message || "Invalid email or password.", "error");
            return;
        }

        // Save JWT token and basic user info only after successful login
        localStorage.setItem("token", data.token);
        if (data.user) {
            localStorage.setItem("user", JSON.stringify(data.user));
        }

        const userName = data.user && data.user.name ? `, ${data.user.name}` : "";
        showMessage(`${data.message || "Login successful"}! Welcome${userName}.`, "success");

        // Redirect back to home page after a short delay
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1200);

    } catch (error) {
        console.error("Login Error:", error);
        showMessage(
            "Unable to connect to the server. Please make sure the backend is online.",
            "error"
        );
    } finally {
        setLoading(false);
    }
});
