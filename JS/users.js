/*
User management functions for user list and edit user pages
*/

let deleteUserId = null;

/*
Load all users and display them in a table
*/
function loadUsers() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    const tbody = document.getElementById('userBody');
    const emptyState = document.getElementById('emptyState');
    const tableContainer = document.getElementById('tableContainer');

    // Show empty state if no users
    if (users.length === 0) {
        emptyState.classList.remove('d-none');
        tableContainer.classList.add('d-none');
        return;
    }

    // Hide empty state and show table
    emptyState.classList.add('d-none');
    tableContainer.classList.remove('d-none');
    tbody.innerHTML = '';

    // Create table rows for each user
    users.forEach((user, index) => {
        const isCurrentUser = user.id === loggedInUser.id;
        const deleteButton = isCurrentUser 
            ? `<button class="btn btn-sm btn-secondary rounded-pill" disabled title="Cannot delete your own account">🗑️ Delete (You)</button>`
            : `<button onclick="openDeleteModal(${user.id})" class="btn btn-sm btn-danger rounded-pill" data-bs-toggle="modal" data-bs-target="#deleteModal">🗑️ Delete</button>`;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${user.fullname}</td>
            <td>${user.email}</td>
            <td class="text-center">
                <a href="editUser.html?id=${user.id}" class="btn btn-sm btn-primary rounded-pill me-2">
                    ✏️ Edit
                </a>
                ${deleteButton}
            </td>
        `;
        tbody.appendChild(row);
    });
}

/*
Open delete confirmation modal
*/
function openDeleteModal(id) {
    deleteUserId = id;
}

/*
Delete user and also delete their documents and messages
*/
function confirmDelete() {
    if (deleteUserId === null) {
        return;
    }

    // Delete user from users array
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    users = users.filter(user => user.id !== deleteUserId);
    localStorage.setItem('users', JSON.stringify(users));

    // Delete user's documents
    let documents = JSON.parse(localStorage.getItem('documents') || '[]');
    documents = documents.filter(doc => doc.ownerId !== deleteUserId);
    localStorage.setItem('documents', JSON.stringify(documents));

    // Delete user's chat messages
    let messages = JSON.parse(localStorage.getItem('groupChatMessages') || '[]');
    messages = messages.filter(msg => msg.userId !== deleteUserId);
    localStorage.setItem('groupChatMessages', JSON.stringify(messages));

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
    modal.hide();

    // Reset deleteUserId
    deleteUserId = null;
    
    // Reload users list
    loadUsers();
    alert('User deleted successfully!');
}

/*
Edit User Page Functions
*/

let currentUserId = null;

/*
Load user data for editing from URL parameter
*/
function initEditUser() {
    const loggedInUser = checkAuth();
    if (!loggedInUser) return;

    // Get user ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    currentUserId = parseInt(urlParams.get('id'));

    if (!currentUserId) {
        alert('Invalid user ID');
        window.location.href = 'userList.html';
        return;
    }

    // Load user data
    loadUserData();
}

/*
Fill the edit form with user data
*/
function loadUserData() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.id === currentUserId);

    if (!user) {
        alert('User not found');
        window.location.href = 'userList.html';
        return;
    }

    // Populate form fields
    document.getElementById('fullname').value = user.fullname;
    document.getElementById('email').value = user.email;
}

/*
Save updated user information
*/
function updateUser() {
    const fullname = document.getElementById('fullname').value;
    const email = document.getElementById('email').value;

    // Validate empty fields
    if (fullname === "" || email === "") {
        alert('Please fill in all fields');
        return false;
    }

    // Validate email format
    if (!isValidEmail(email)) {
        alert('Please enter a valid email address');
        return false;
    }

    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');

    // Find and update user
    const userIndex = users.findIndex(u => u.id === currentUserId);
    if (userIndex !== -1) {
        users[userIndex].fullname = fullname;
        users[userIndex].email = email;

        // Save to localStorage
        localStorage.setItem('users', JSON.stringify(users));

        // Update logged in user if editing self
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (loggedInUser.id === currentUserId) {
            loggedInUser.fullname = fullname;
            loggedInUser.email = email;
            localStorage.setItem('loggedInUser', JSON.stringify(loggedInUser));
        }

        alert('User updated successfully!');
        window.location.href = 'userList.html';
    } else {
        alert('User not found');
    }

    return false;
}
