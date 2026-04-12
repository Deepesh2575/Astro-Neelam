document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    const currentUser = localStorage.getItem('astroUser');
    updateNavUI(currentUser);

    // Get Auth UI elements
    const loginBtns = document.querySelectorAll('.login-btn-nav');
    const authOverlay = document.getElementById('auth-modal-overlay');
    
    if(!authOverlay) return; // If this page doesn't have the auth HTML yet

    const closeBtn = document.getElementById('auth-close');
    const authForm = document.getElementById('auth-form');
    const formTitle = document.getElementById('auth-title');
    const formSubtitle = document.getElementById('auth-subtitle');
    const submitBtn = document.getElementById('auth-submit');
    const toggleLink = document.getElementById('auth-toggle-link');
    const toggleText = document.getElementById('auth-toggle-text');
    const nameGroup = document.getElementById('name-group');
    const nameInput = document.getElementById('auth-name');
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const errorMsg = document.getElementById('auth-error');

    let isLoginMode = true;

    // Open Modal
    loginBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            // If already logged in, maybe show profile or logout
            if(localStorage.getItem('astroUser')) {
                if(confirm("Do you want to log out?")) {
                    localStorage.removeItem('astroUser');
                    updateNavUI(null);
                }
                return;
            }
            authOverlay.classList.add('active');
            resetForm();
        });
    });

    // Close Modal
    closeBtn.addEventListener('click', () => {
        authOverlay.classList.remove('active');
    });

    // Close on click outside
    authOverlay.addEventListener('click', (e) => {
        if(e.target === authOverlay) {
            authOverlay.classList.remove('active');
        }
    });

    // Toggle Login / Register mode
    toggleLink.addEventListener('click', () => {
        isLoginMode = !isLoginMode;
        resetForm();

        if(isLoginMode) {
            formTitle.textContent = "Welcome Back";
            formSubtitle.textContent = "Sign in to continue your cosmic journey.";
            nameGroup.style.display = "none";
            submitBtn.textContent = "Sign In";
            toggleText.textContent = "Don't have an account? ";
            toggleLink.textContent = "Sign up";
            nameInput.removeAttribute('required');
        } else {
            formTitle.textContent = "Create Account";
            formSubtitle.textContent = "Join us to explore the stars.";
            nameGroup.style.display = "block";
            submitBtn.textContent = "Sign Up";
            toggleText.textContent = "Already have an account? ";
            toggleLink.textContent = "Log in";
            nameInput.setAttribute('required', 'true');
        }
    });

    // Handle Form Submit
    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        errorMsg.style.display = "none";

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const name = nameInput.value.trim();

        // Basic Validation
        if(password.length < 6) {
            showError("Password must be at least 6 characters.");
            return;
        }

        // Simulate Network Request
        submitBtn.textContent = "Processing...";
        submitBtn.style.opacity = "0.7";

        setTimeout(() => {
            submitBtn.style.opacity = "1";
            
            if(isLoginMode) {
                // Mock Login - check LocalStorage
                const savedUser = JSON.parse(localStorage.getItem('astroUserMockDB_' + email));
                if(savedUser && savedUser.password === password) {
                    loginSuccess(savedUser.name);
                } else {
                    showError("Invalid email or password. Or user doesn't exist.");
                    submitBtn.textContent = "Sign In";
                }
            } else {
                // Mock Register - save to LocalStorage
                if(localStorage.getItem('astroUserMockDB_' + email)) {
                    showError("Email already registered. Try logging in.");
                    submitBtn.textContent = "Sign Up";
                    return;
                }
                const newUser = { name, email, password };
                localStorage.setItem('astroUserMockDB_' + email, JSON.stringify(newUser));
                loginSuccess(name);
            }
        }, 1000);
    });

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.style.display = "block";
    }

    function resetForm() {
        authForm.reset();
        errorMsg.style.display = "none";
    }

    function loginSuccess(userName) {
        localStorage.setItem('astroUser', userName);
        updateNavUI(userName);
        authOverlay.classList.remove('active');
        
        // Show welcome alert
        setTimeout(() => {
            alert(`Welcome, ${userName}! Preparation complete.`);
        }, 300);
    }
});

function updateNavUI(userName) {
    const loginBtns = document.querySelectorAll('.login-btn-nav');
    
    loginBtns.forEach(btn => {
        if(userName) {
            btn.innerHTML = `<i class="fa-solid fa-user"></i> ${userName}`;
            btn.classList.add('user-profile-nav');
            btn.classList.remove('login-btn-nav'); // swap class style
            btn.title = "Click to log out";
        } else {
            btn.innerHTML = `Login / Sign Up`;
            btn.classList.remove('user-profile-nav');
            btn.classList.add('login-btn-nav');
            btn.title = "";
        }
    });

    // Reattach listener? It handles logic depending on localStorage anyway.
}
