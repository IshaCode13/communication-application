/*
Utility functions for the Communication Application
Contains shared/reusable functions used across multiple pages
*/

/*
Check if user is logged in and redirect to login page if not
*/
function checkAuth() {
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (!loggedInUser) {
        window.location.href = 'login.html';
        return null;
    }
    return JSON.parse(loggedInUser);
}

/*
Convert ISO date string to readable date and time format
*/
function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
}

/*
Logout the user, remove from localStorage and go to home page
*/
function confirmLogout() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('logoutModal'));
    if (modal) {
        modal.hide();
    }
    
    setTimeout(() => {
        localStorage.removeItem('loggedInUser');
        alert('Logged out successfully!');
        window.location.href = 'index.html';
    }, 300);
}

/*
Check if email address is in valid format
*/
function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

/*
Show error message on the page
*/
function showError(message) {
    const errorTextElement = document.getElementById('errorText');
    const errorElement = document.getElementById('error');
    
    if (errorTextElement) {
        errorTextElement.textContent = message;
        errorElement.classList.remove('d-none');
    } else if (errorElement) {
        errorElement.textContent = message;
    } else {
        alert(message);
    }
}

/*
Hide error message from the page
*/
function hideError() {
    const errorElement = document.getElementById('error');
    if (errorElement) {
        errorElement.classList.add('d-none');
    }
}
