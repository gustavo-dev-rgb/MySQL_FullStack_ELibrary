const BookService = require('../services/book.service');
const AppError = require('../utils/app-error.util');

class BookController {
    async getAll(req, res, next) {
        try {
            const books = await BookService.getAllBooks();
            res.status(200).json({
                status: 'success',
                data: books
            });
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { title, author_id, published_year, stock } = req.body;
            const id = await BookService.createBook(title, author_id, published_year, stock);

            if (req.originalUrl === '/books/add' && req.accepts('html')) {
                return res.redirect('/dashboard');
            }

            res.status(201).json({
                status: 'success',
                data: { id, title, author_id, published_year, stock }
            });
        } catch (error) {
            next(error);
        }
    }

    async updateTitle(req, res, next) {
        try {
            const { id } = req.params;
            const { title } = req.body;
            const updated = await BookService.updateBookTitle(id, title);
            if (!updated) {
                return next(new AppError('Buku tidak ditemukan', 404));
            }
            res.status(200).json({
                status: 'success',
                message: 'Judul buku berhasil diperbarui'
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new BookController();