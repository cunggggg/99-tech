import Joi from 'joi';

export const listProductSchema = Joi.object({
  name: Joi.string().trim().optional(),
  category: Joi.string().trim().optional(),
  minPrice: Joi.number().positive().optional(),
  maxPrice: Joi.number().positive().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});
