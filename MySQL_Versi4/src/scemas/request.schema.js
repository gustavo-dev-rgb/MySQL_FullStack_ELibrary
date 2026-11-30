const Joi = require('joi');

const createRequestSchema = Joi.object({
    title: Joi.string().max(150).required(),
    author_name: Joi.string().max(100).required(),
    reason: Joi.string().allow('', null)
});

module.exports = { createRequestSchema };