import Joi from 'joi';

export const createProductSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required().messages({
    'string.empty': 'Name is required',
    'string.max': 'Name must not exceed 255 characters',
    'any.required': 'Name is required',
  }),
  description: Joi.string().trim().max(1000).optional().allow(''),
  price: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Price must be a positive number',
    'any.required': 'Price is required',
  }),
  category: Joi.string().trim().min(1).max(100).required().messages({
    'string.empty': 'Category is required',
    'any.required': 'Category is required',
  }),
  stock: Joi.number().integer().min(0).default(0),
});
