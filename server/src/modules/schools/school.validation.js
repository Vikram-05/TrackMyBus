import Joi from 'joi';

export const createSchoolSchema = Joi.object({
  name: Joi.string().min(2).required(),
  code: Joi.string().min(2).required(),
  address: Joi.string().allow(''),
  city: Joi.string().allow(''),
  timezone: Joi.string().default('Asia/Kolkata'),
});

export const updateSchoolSchema = createSchoolSchema.fork(
  ['name', 'code'], (schema) => schema.optional()
);