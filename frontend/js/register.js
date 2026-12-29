// Backend API Base URL
const API_BASE_URL = "https://vehicle-service-booking-garage.onrender.com";

// Get HTML elements
const registerForm = document.getElementById("registerForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const toggleConfirmPasswordBtn = document.getElementById("toggleConfirmPasswordBtn");
const registerBtn = document.getElementById("registerBtn");
const registerBtnText = document.getElementById("registerBtnText");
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
    registerBtn.disabled = isLoading;

    if (isLoading) {
        registerBtn.classList.add("loading");
        registerBtnText.textContent = "Creating account...";
    } else {
        registerBtn.classList.remove("loading");
        registerBtnText.textContent = "Create Account";
    }
}

// Helper: toggle show/hide for any password field
function setupPasswordToggle(inputElement, buttonElement) {
    buttonElement.addEventListener("click", () => {
        const isHidden = inputElement.type === "password";
        inputElement.type = isHidden ? "text" : "password";
        buttonElement.textContent = isHidden ? "Hide" : "Show";
    });
}

setupPasswordToggle(passwordInput, togglePasswordBtn);
setupPasswordToggle(confirmPasswordInput, toggleConfirmPasswordBtn);

// Handle Registration form submit
registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // Validate all required fields (matches backend requirements)
    if (!name || !email || !phone || !password || !confirmPassword) {
        showMessage("All fields are required.", "error");
        return;
    }

    // Simple email format check
    if (!email.includes("@") || !email.includes(".")) {
        showMessage("Please enter a valid email address.", "error");
        return;
    }

    // Check password length (backend requires at least 6 characters)
    if (password.length < 6) {
        showMessage("Password must contain at least 6 characters.", "error");
        return;
    }

    // Check that password and confirm password match
    if (password !== confirmPassword) {
        showMessage("Password and Confirm Password do not match.", "error");
        return;
    }

    setLoading(true);

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                phone,
                password
            })
        });

        const data = await response.json();

        // Check backend response format: { success, message, user }
        if (!response.ok || !data.success) {
            showMessage(data.message || "Registration failed. Please try again.", "error");
            return;
        }

        showMessage(
            `${data.message || "User registered successfully"}! Redirecting to login...`,
            "success"
        );
        registerForm.reset();

        // Redirect to login page after short delay
        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {
        console.error("Registration Error:", error);
        showMessage(
            "Unable to connect to the server. Please make sure the backend is online.",
            "error"
        );
    } finally {
        setLoading(false);
    }
});
