// Global variables to store data
let students = [];
let books = [];

// DOM elements
const studentList = document.getElementById('student-list');
const booksTableBody = document.querySelector('#books-table tbody');
const studentModal = document.getElementById('student-modal');
const closeModal = document.querySelector('.close');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Event listeners for forms
    document.getElementById('add-student-form').addEventListener('submit', addStudent);
    document.getElementById('add-book-form').addEventListener('submit', addBook);
    document.getElementById('issue-book-form').addEventListener('submit', issueBook);
    document.getElementById('return-book-form').addEventListener('submit', returnBook);
    document.getElementById('search-books').addEventListener('input', searchBooks);

    // Modal close
    closeModal.addEventListener('click', () => studentModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === studentModal) {
            studentModal.style.display = 'none';
        }
    });

    // Initial render
    updateDashboard();
    renderStudents();
    renderBooks();
    populateSelects();
});

// Function to show different sections
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected section
    document.getElementById(sectionId).classList.add('active');

    // Add active class to clicked button
    event.target.classList.add('active');
}

// Function to add a new student
function addStudent(e) {
    e.preventDefault();

    const name = document.getElementById('student-name').value;
    const id = document.getElementById('student-id').value;
    const dept = document.getElementById('student-dept').value;
    const email = document.getElementById('student-email').value;

    // Create student object
    const student = {
        name: name,
        id: id,
        department: dept,
        email: email,
        issuedBooks: [] // Array to store issued books
    };

    // Add to students array
    students.push(student);

    // Clear form
    e.target.reset();

    // Update UI
    renderStudents();
    updateDashboard();
    populateSelects();
}

// Function to add a new book
function addBook(e) {
    e.preventDefault();

    const title = document.getElementById('book-title').value;
    const author = document.getElementById('book-author').value;
    const isbn = document.getElementById('book-isbn').value;
    const category = document.getElementById('book-category').value;
    const publisher = document.getElementById('book-publisher').value;
    const year = document.getElementById('book-year').value;
    const quantity = parseInt(document.getElementById('book-quantity').value);

    // Create book object
    const book = {
        title: title,
        author: author,
        isbn: isbn,
        category: category,
        publisher: publisher,
        year: year,
        totalQuantity: quantity,
        availableQuantity: quantity
    };

    // Add to books array
    books.push(book);

    // Clear form
    e.target.reset();

    // Update UI
    renderBooks();
    updateDashboard();
    populateSelects();
}

// Function to render students list
function renderStudents() {
    studentList.innerHTML = '';

    students.forEach((student, index) => {
        const studentCard = document.createElement('div');
        studentCard.className = 'student-card';
        studentCard.onclick = () => showStudentProfile(index);

        studentCard.innerHTML = `
            <h4>${student.name}</h4>
            <p>ID: ${student.id}</p>
            <p>Department: ${student.department}</p>
            <p>Issued Books: ${student.issuedBooks.length}</p>
        `;

        studentList.appendChild(studentCard);
    });
}

// Function to render books table
function renderBooks(filter = '') {
    booksTableBody.innerHTML = '';

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(filter.toLowerCase()) ||
        book.author.toLowerCase().includes(filter.toLowerCase()) ||
        book.category.toLowerCase().includes(filter.toLowerCase())
    );

    filteredBooks.forEach(book => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.isbn}</td>
            <td>${book.category}</td>
            <td>${book.publisher}</td>
            <td>${book.year}</td>
            <td>${book.availableQuantity}/${book.totalQuantity}</td>
        `;

        booksTableBody.appendChild(row);
    });
}

// Function to search books
function searchBooks(e) {
    const searchTerm = e.target.value;
    renderBooks(searchTerm);
}

// Function to show student profile in modal
function showStudentProfile(index) {
    const student = students[index];

    document.getElementById('student-profile-name').textContent = student.name;
    document.getElementById('student-profile-id').textContent = student.id;
    document.getElementById('student-profile-dept').textContent = student.department;
    document.getElementById('student-profile-email').textContent = student.email;

    const issuedBooksList = document.getElementById('student-issued-books');
    issuedBooksList.innerHTML = '';

    if (student.issuedBooks.length === 0) {
        issuedBooksList.innerHTML = '<li>No books issued</li>';
    } else {
        student.issuedBooks.forEach(issuedBook => {
            const li = document.createElement('li');
            li.textContent = `${issuedBook.title} by ${issuedBook.author} (Issued: ${issuedBook.issueDate})`;
            issuedBooksList.appendChild(li);
        });
    }

    studentModal.style.display = 'block';
}

// Function to populate select dropdowns
function populateSelects() {
    // Populate student selects
    const studentSelects = ['issue-student', 'return-student'];
    studentSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        select.innerHTML = '<option value="">Select Student</option>';

        students.forEach((student, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${student.name} (${student.id})`;
            select.appendChild(option);
        });
    });

    // Populate book selects for issuing
    const issueBookSelect = document.getElementById('issue-book');
    issueBookSelect.innerHTML = '<option value="">Select Book</option>';

    books.forEach((book, index) => {
        if (book.availableQuantity > 0) {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${book.title} by ${book.author}`;
            issueBookSelect.appendChild(option);
        }
    });

    // Populate return book select based on selected student
    document.getElementById('return-student').addEventListener('change', function() {
        const studentIndex = this.value;
        const returnBookSelect = document.getElementById('return-book');
        returnBookSelect.innerHTML = '<option value="">Select Book to Return</option>';

        if (studentIndex !== '') {
            const student = students[studentIndex];
            student.issuedBooks.forEach((issuedBook, bookIndex) => {
                const option = document.createElement('option');
                option.value = bookIndex;
                option.textContent = `${issuedBook.title} by ${issuedBook.author}`;
                returnBookSelect.appendChild(option);
            });
        }
    });
}

// Function to issue a book
function issueBook(e) {
    e.preventDefault();

    const studentIndex = document.getElementById('issue-student').value;
    const bookIndex = document.getElementById('issue-book').value;

    if (studentIndex === '' || bookIndex === '') {
        alert('Please select both student and book');
        return;
    }

    const student = students[studentIndex];
    const book = books[bookIndex];

    // Check if student already has this book
    const alreadyIssued = student.issuedBooks.some(issuedBook => issuedBook.isbn === book.isbn);
    if (alreadyIssued) {
        alert('Student already has this book issued');
        return;
    }

    // Issue the book
    const issuedBook = {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        issueDate: new Date().toLocaleDateString()
    };

    student.issuedBooks.push(issuedBook);
    book.availableQuantity--;

    // Clear form
    e.target.reset();

    // Update UI
    renderStudents();
    renderBooks();
    updateDashboard();
    populateSelects();

    alert('Book issued successfully!');
}

// Function to return a book
function returnBook(e) {
    e.preventDefault();

    const studentIndex = document.getElementById('return-student').value;
    const bookIndex = document.getElementById('return-book').value;

    if (studentIndex === '' || bookIndex === '') {
        alert('Please select both student and book');
        return;
    }

    const student = students[studentIndex];
    const issuedBook = student.issuedBooks[bookIndex];

    // Find the book in books array and increment quantity
    const book = books.find(b => b.isbn === issuedBook.isbn);
    if (book) {
        book.availableQuantity++;
    }

    // Remove from student's issued books
    student.issuedBooks.splice(bookIndex, 1);

    // Clear form
    e.target.reset();

    // Update UI
    renderStudents();
    renderBooks();
    updateDashboard();
    populateSelects();

    alert('Book returned successfully!');
}

// Function to update dashboard statistics
function updateDashboard() {
    document.getElementById('total-students').textContent = students.length;
    document.getElementById('total-books').textContent = books.length;

    const totalIssued = students.reduce((total, student) => total + student.issuedBooks.length, 0);
    document.getElementById('books-issued').textContent = totalIssued;
}
