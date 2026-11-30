const AuthorService = require('../services/author.service');
const AppError = require('../utils/app-error.util');

class AuthorController {
    async create(req, res, next) {
        try {
            const { name, email } = req.body;
            const id = await AuthorService.createAuthor(name, email);
            res.status(201).json({
                status: 'success',
                data: { id, name, email }
            });
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return next(new AppError('Email penulis sudah terdaftar!', 400));
            }
            next(error);
        }
    }

    async remove(req, res, next) {
        try {
            const { id } = req.params;
            const deleted = await AuthorService.deleteAuthor(id);
            if (!deleted) {
                return next(new AppError('Penulis tidak ditemukan', 404));
            }
            res.status(200).json({
                status: 'success',
                message: 'Penulis berhasil dihapus'
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthorController();