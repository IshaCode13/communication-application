/*
Authentication functions for login and registration
*/

/*
Login function - check email and password and log user in
*/
function checkLogin() {
    // Get form values
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // Validate empty fields
    if (email === "" || password === "") {
        alert('Please fill in all fields');
        return false;
    }

    // Validate email format
    if (!isValidEmail(email)) {
        alert('Please enter a valid email address');
        return false;
    }

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem("users") || "[]");

    // Check if user exists with matching credentials
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        // Store logged-in user info
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        // Redirect to login successful page
        window.location.href = "loginSuccessful.html";
    } else {
        alert('Invalid email or password');
    }
    
    return false;
}

/*
Registration function - create new user account
*/
function validateRegistration() {
    // Clear previous error
    const errorElement = document.getElementById('error');
    if (errorElement) {
        errorElement.classList.add('d-none');
    }

    // Get form values
    const fullname = document.getElementById('fullname').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate empty fields
    if (fullname === "" || email === "" || password === "" || confirmPassword === "") {
        showError('Please fill in all fields');
        return false;
    }

    // Validate email format
    if (!isValidEmail(email)) {
        showError('Please enter a valid email address');
        return false;
    }

    // Validate password length
    if (password.length < 6) {
        showError('Password must be at least 6 characters long');
        return false;
    }

    // Validate password match
    if (password !== confirmPassword) {
        showError('Password and confirm password do not match');
        return false;
    }

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        showError('User with this email already exists');
        return false;
    }

    // Create new user object
    const user = {
        id: Number(new Date()),
        fullname: fullname,
        email: email,
        password: password
    };

    // Add user to array and save to localStorage
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));

    // Redirect to success page
    window.location.href = 'registerSuccessful.html';
    return false;
}
