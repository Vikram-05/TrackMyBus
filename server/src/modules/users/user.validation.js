import Joi from 'joi';

export const updateUserSchema = Joi.object({
  name: Joi.string().min(2),
  phone: Joi.string().allow(''),
  fcmToken: Joi.string().allow(''),
  avatarUrl: Joi.string().uri().allow(''),
});

export const createUserSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().allow(''),
  role: Joi.string().valid('DRIVER', 'PARENT', 'SCHOOL_ADMIN').required(),
  password: Joi.string().min(8).allow(''),
});