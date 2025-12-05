/*
Document management functions for upload, edit, delete, and share
*/

let currentUser = null;
let currentDocId = null;

/*
Start the documents page and load documents
*/
function initDocuments() {
    currentUser = checkAuth();
    if (!currentUser) return;

    loadMyDocuments();
    loadSharedDocuments();
}

/*
Upload a new document
*/
function uploadDocument() {
    const docName = document.getElementById('docName').value;
    const docDescription = document.getElementById('docDescription').value;
    const docFile = document.getElementById('docFile').value;

    // Validate required fields
    if (docName === "" || docDescription === "") {
        alert('Please fill in all fields');
        return;
    }

    // Create new document object
    const newDocument = {
        id: Number(new Date()),
        name: docName,
        description: docDescription,
        fileName: docFile ? docFile.split('\\').pop() : 'No file',
        ownerId: currentUser.id,
        ownerName: currentUser.fullname,
        ownerEmail: currentUser.email,
        uploadDate: new Date().toISOString(),
        sharedWith: []
    };

    // Get existing documents and add new one
    const documents = JSON.parse(localStorage.getItem('documents') || '[]');
    documents.push(newDocument);
    localStorage.setItem('documents', JSON.stringify(documents));

    // Close modal and reset form
    const modalElement = document.getElementById('uploadModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
    document.getElementById('uploadForm').reset();

    // Reload documents
    loadMyDocuments();
    
    // Show success message
    setTimeout(() => {
        alert('Document uploaded successfully!');
    }, 300);
}

/*
Load and show my documents
*/
function loadMyDocuments() {
    const documents = JSON.parse(localStorage.getItem('documents') || '[]');
    const myDocs = documents.filter(doc => doc.ownerId === currentUser.id);
    const tbody = document.getElementById('myDocsBody');
    const emptyState = document.getElementById('myDocsEmptyState');
    const tableContainer = document.getElementById('myDocsTableContainer');

    // Show empty state if no documents
    if (myDocs.length === 0) {
        emptyState.classList.remove('d-none');
        tableContainer.classList.add('d-none');
        return;
    }

    // Show table with documents
    emptyState.classList.add('d-none');
    tableContainer.classList.remove('d-none');
    tbody.innerHTML = '';

    myDocs.forEach((doc, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${doc.name}</strong></td>
            <td>${doc.description}</td>
            <td>${formatDate(doc.uploadDate)}</td>
            <td class="text-center">
                <button onclick="openShareModal(${doc.id})" class="btn btn-sm btn-success rounded-pill me-1">
                    🔗 Share
                </button>
                <button onclick="openEditModal(${doc.id})" class="btn btn-sm btn-warning rounded-pill me-1">
                    ✏️ Edit
                </button>
                <button onclick="openDeleteModal(${doc.id})" class="btn btn-sm btn-danger rounded-pill">
                    🗑️ Delete
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/*
Load and show documents shared with me
*/
function loadSharedDocuments() {
    const documents = JSON.parse(localStorage.getItem('documents') || '[]');
    const sharedDocs = documents.filter(doc => 
        doc.sharedWith && doc.sharedWith.includes(currentUser.id)
    );

    const tbody = document.getElementById('sharedDocsBody');
    const emptyState = document.getElementById('sharedDocsEmptyState');
    const tableContainer = document.getElementById('sharedDocsTableContainer');

    // Show empty state if no shared documents
    if (sharedDocs.length === 0) {
        emptyState.classList.remove('d-none');
        tableContainer.classList.add('d-none');
        return;
    }

    // Show table with shared documents
    emptyState.classList.add('d-none');
    tableContainer.classList.remove('d-none');
    tbody.innerHTML = '';

    sharedDocs.forEach((doc, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${doc.name}</strong></td>
            <td>${doc.description}</td>
            <td>${doc.ownerName}</td>
            <td>${formatDate(doc.uploadDate)}</td>
        `;
        tbody.appendChild(row);
    });
}

/*
Open edit modal with document data
*/
function openEditModal(docId) {
    const documents = JSON.parse(localStorage.getItem('documents') || '[]');
    const doc = documents.find(d => d.id === docId);

    if (!doc) return;

    currentDocId = docId;
    document.getElementById('editDocName').value = doc.name;
    document.getElementById('editDocDescription').value = doc.description;

    const modal = new bootstrap.Modal(document.getElementById('editModal'));
    modal.show();
}

/*
Save updated document information
*/
function updateDocument() {
    const docName = document.getElementById('editDocName').value;
    const docDescription = document.getElementById('editDocDescription').value;

    // Validate required fields
    if (docName === "" || docDescription === "") {
        alert('Please fill in all fields');
        return;
    }

    // Update document in localStorage
    const documents = JSON.parse(localStorage.getItem('documents') || '[]');
    const docIndex = documents.findIndex(d => d.id === currentDocId);

    if (docIndex !== -1) {
        documents[docIndex].name = docName;
        documents[docIndex].description = docDescription;
        localStorage.setItem('documents', JSON.stringify(documents));

        const modal = bootstrap.Modal.getInstance(document.getElementById('editModal'));
        modal.hide();

        loadMyDocuments();
        alert('Document updated successfully!');
    }
}

/*
Open delete confirmation modal
*/
function openDeleteModal(docId) {
    currentDocId = docId;
    const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
    modal.show();
}

/*
Delete document from localStorage
*/
function confirmDelete() {
    let documents = JSON.parse(localStorage.getItem('documents') || '[]');
    documents = documents.filter(d => d.id !== currentDocId);
    localStorage.setItem('documents', JSON.stringify(documents));

    const modal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
    modal.hide();

    loadMyDocuments();
    alert('Document deleted successfully!');
}

/*
Open share modal and show list of users
*/
function openShareModal(docId) {
    currentDocId = docId;
    const documents = JSON.parse(localStorage.getItem('documents') || '[]');
    const doc = documents.find(d => d.id === docId);

    if (!doc) return;

    // Get all users except current user
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const otherUsers = users.filter(u => u.id !== currentUser.id);

    const userListDiv = document.getElementById('userListForShare');
    userListDiv.innerHTML = '';

    if (otherUsers.length === 0) {
        userListDiv.innerHTML = '<p class="text-muted">No other users available to share with.</p>';
    } else {
        otherUsers.forEach(user => {
            const isShared = doc.sharedWith && doc.sharedWith.includes(user.id);
            const checkbox = document.createElement('div');
            checkbox.className = 'form-check mb-2';
            checkbox.innerHTML = `
                <input class="form-check-input" type="checkbox" value="${user.id}" id="user_${user.id}" ${isShared ? 'checked' : ''}>
                <label class="form-check-label" for="user_${user.id}">
                    ${user.fullname} (${user.email})
                </label>
            `;
            userListDiv.appendChild(checkbox);
        });
    }

    const modal = new bootstrap.Modal(document.getElementById('shareModal'));
    modal.show();
}

/*
Share document with selected users
*/
function shareDocument() {
    const checkboxes = document.querySelectorAll('#userListForShare input[type="checkbox"]');
    const selectedUsers = [];

    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            selectedUsers.push(parseInt(checkbox.value));
        }
    });

    // Update document's sharedWith array
    const documents = JSON.parse(localStorage.getItem('documents') || '[]');
    const docIndex = documents.findIndex(d => d.id === currentDocId);

    if (docIndex !== -1) {
        documents[docIndex].sharedWith = selectedUsers;
        localStorage.setItem('documents', JSON.stringify(documents));

        const modal = bootstrap.Modal.getInstance(document.getElementById('shareModal'));
        modal.hide();

        loadSharedDocuments();
        alert('Document shared successfully!');
    }
}
