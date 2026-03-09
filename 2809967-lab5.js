const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory storage
let books = [];
const STUDENT_NUMBER = '2809967';

// Helper: find book by id
function findBook(id) {
    return books.find(b => b.id === id);
}

// GET /whoami
app.get('/whoami', (req, res) => {
    return res.status(200).json({ studentNumber: STUDENT_NUMBER });
});

// GET /books - return all books
app.get('/books', (req, res) => {
    return res.status(200).json(books);
});

// GET /books/:id - return a specific book
app.get('/books/:id', (req, res) => {
    const book = findBook(req.params.id);
    if (!book) {
        return res.status(404).json({ error: 'Book not found' });
    }
    return res.status(200).json(book);
});

// POST /books - create a new book
app.post('/books', (req, res) => {
    const { id, title, details } = req.body || {};
    if (!id || !title) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const newBook = {
        id: String(id),
        title: String(title),
        details: Array.isArray(details) ? details : []
    };

    books.push(newBook);
    return res.status(201).json(newBook);
});

// PUT /books/:id - update an existing book
app.put('/books/:id', (req, res) => {
    const book = findBook(req.params.id);
    if (!book) {
        return res.status(404).json({ error: 'Book not found' });
    }

    const { title, details } = req.body || {};
    if (title !== undefined) book.title = String(title);
    if (details !== undefined && Array.isArray(details)) book.details = details;

    return res.status(200).json(book);
});

// DELETE /books/:id - delete a book
app.delete('/books/:id', (req, res) => {
    const idx = books.findIndex(b => b.id === req.params.id);
    if (idx === -1) {
        return res.status(404).json({ error: 'Book not found' });
    }
    books.splice(idx, 1);
    return res.status(200).json({ message: 'Book deleted' });
});

// POST /books/:id/details - add a detail to a book
app.post('/books/:id/details', (req, res) => {
    const book = findBook(req.params.id);
    if (!book) {
        return res.status(404).json({ error: 'Book not found' });
    }

    const { id, author, genre, publicationYear } = req.body || {};
    // require full detail fields
    if (!id || !author || !genre || publicationYear === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const newDetail = {
        id: String(id),
        author: String(author),
        genre: String(genre),
        publicationYear: Number(publicationYear)
    };

    book.details.push(newDetail);
    return res.status(201).json(book);
});

// DELETE /books/:id/details/:detailId - remove a detail
app.delete('/books/:id/details/:detailId', (req, res) => {
    const book = findBook(req.params.id);
    if (!book) {
        return res.status(404).json({ error: 'Book or detail not found' });
    }

    const detailIdx = book.details.findIndex(d => d.id === req.params.detailId);
    if (detailIdx === -1) {
        return res.status(404).json({ error: 'Book or detail not found' });
    }

    book.details.splice(detailIdx, 1);
    return res.status(200).json(book);
});

// Fallback for unknown routes to return JSON 404
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});