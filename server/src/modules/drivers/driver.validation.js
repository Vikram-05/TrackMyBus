import Joi from 'joi';

export const createDriverSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().required(),
  password: Joi.string().min(8).required(),
  licenseNumber: Joi.string().allow(''),
});

export const updateDriverSchema = Joi.object({
  name: Joi.string().min(2),
  phone: Joi.string(),
  licenseNumber: Joi.string().allow(''),
  isActive: Joi.boolean(),
});