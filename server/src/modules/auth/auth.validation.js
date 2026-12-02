import Joi from 'joi';

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const refreshSchema = Joi.object({
  refreshToken: Joi.string().optional(),
});

export const registerSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('DRIVER', 'PARENT').default('PARENT'),
  schoolCode: Joi.string().required(),
  phone: Joi.string().optional(),
});

export const registerAdminSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  phone: Joi.string().allow(''),
  school: Joi.object({
    name: Joi.string().min(2).required(),
    code: Joi.string().min(2).max(12).uppercase().required(),
    city: Joi.string().allow(''),
    address: Joi.string().allow(''),
  }).required(),
});