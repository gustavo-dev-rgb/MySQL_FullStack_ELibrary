const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

require('./config/db');

const authController = require('./controllers/auth.controller');
const authorController = require('./controllers/author.controller');
const bookController = require('./controllers/book.controller');
const requestController = require('./controllers/request.controller');

const BookService = require('./services/book.service');
const RequestService = require('./services/request.service');

const { isAuthenticated, authorizeRole } = require('./middlewares/auth.middleware');
const { validate } = require('./middlewares/validate.middleware');
const { errorHandler } = require('./middlewares/error.middleware');

const { registerSchema, loginSchema } = require('./schemas/auth.schema');
const { createAuthorSchema } = require('./schemas/author.schema');
const { createBookSchema, updateBookSchema } = require('./schemas/book.schema');
const { createRequestSchema } = require('./schemas/request.schema');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'rahasia_super_praktikum_12345',
    resave: false,
    saveUninitialized: false
}));

// Halaman Web (EJS)
app.get('/login', authController.renderLogin.bind(authController));
app.post('/login', validate(loginSchema), authController.login.bind(authController));

app.get('/register', authController.renderRegister.bind(authController));
app.post('/register', validate(registerSchema), authController.register.bind(authController));

app.get('/logout', authController.logout.bind(authController));

app.get('/dashboard', isAuthenticated, async (req, res, next) => {
    try {
        const books = await BookService.getAllBooks();
        const requests = await RequestService.getAllRequests();
        res.render('dashboard', {
            user: req.session.user,
            books,
            requests
        });
    } catch (error) {
        next(error);
    }
});

// Form Aksi di Dashboard
app.post(
    '/books/add',
    isAuthenticated,
    authorizeRole('admin'),
    validate(createBookSchema),
    bookController.create.bind(bookController)
);

app.post(
    '/books/propose',
    isAuthenticated,
    authorizeRole('member'),
    validate(createRequestSchema),
    requestController.submitProposal.bind(requestController)
);

// REST API Endpoints (/api/v1)
app.post('/api/v1/authors', validate(createAuthorSchema), authorController.create.bind(authorController));
app.delete('/api/v1/authors/:id', authorController.remove.bind(authorController));

app.get('/api/v1/books', bookController.getAll.bind(bookController));
app.post('/api/v1/books', validate(createBookSchema), bookController.create.bind(bookController));
app.patch('/api/v1/books/:id', validate(updateBookSchema), bookController.updateTitle.bind(bookController));

// Centralized Error Handler
app.use(errorHandler);

module.exports = app;