/*
Group chat functions for messaging
*/

let currentUser = null;

/*
Start the group chat page and load messages
*/
function initGroupChat() {
    currentUser = checkAuth();
    if (!currentUser) return;

    document.getElementById('currentUserEmail').textContent = currentUser.email;
    loadMessages();
    scrollToBottom();
}

/*
Load and show all chat messages
*/
function loadMessages() {
    const messages = JSON.parse(localStorage.getItem('groupChatMessages') || '[]');
    const messagesArea = document.getElementById('messagesArea');
    const emptyState = document.getElementById('emptyState');

    // Show empty state if no messages
    if (messages.length === 0) {
        emptyState.classList.remove('d-none');
        messagesArea.innerHTML = '';
        return;
    }

    // Display messages
    emptyState.classList.add('d-none');
    messagesArea.innerHTML = '';

    messages.forEach(message => {
        const messageDiv = createMessageElement(message);
        messagesArea.appendChild(messageDiv);
    });
}

/*
Create a message box HTML element
*/
function createMessageElement(message) {
    const isMyMessage = message.userId === currentUser.id;
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message';
    
    messageDiv.innerHTML = `
        <div class="row ${isMyMessage ? 'justify-content-end' : ''}">
            <div class="col-md-8 col-lg-6">
                <div class="card message-card ${isMyMessage ? 'my-message' : 'other-message'}">
                    <div class="card-body">
                        <div class="message-header mb-2">
                            <strong>${message.userName}</strong> • ${formatDateTime(message.timestamp)}
                        </div>
                        <div class="message-body">
                            ${message.text}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return messageDiv;
}

/*
Send a new message to group chat
*/
function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const messageText = messageInput.value.trim();

    // Validate message is not empty
    if (messageText === "") {
        alert("Please enter a message");
        return false;
    }

    // Create message object
    const message = {
        id: Number(new Date()),
        userId: currentUser.id,
        userName: currentUser.fullname,
        userEmail: currentUser.email,
        text: messageText,
        timestamp: new Date().toISOString()
    };

    // Get existing messages and add new one
    const messages = JSON.parse(localStorage.getItem('groupChatMessages') || '[]');
    messages.push(message);
    localStorage.setItem('groupChatMessages', JSON.stringify(messages));

    // Clear input
    messageInput.value = '';

    // Reload messages
    loadMessages();

    // Scroll to bottom
    scrollToBottom();

    return false;
}

/*
Convert date to readable format for message timestamp
*/
function formatDateTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
}

/*
Scroll chat to bottom to show latest messages
*/
function scrollToBottom() {
    const chatContainer = document.getElementById('chatContainer');
    chatContainer.scrollTop = chatContainer.scrollHeight;
}
