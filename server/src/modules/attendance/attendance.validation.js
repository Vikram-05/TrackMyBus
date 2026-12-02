import Joi from 'joi';

export const scanSchema = Joi.object({
  tripId: Joi.string().hex().length(24).required(),
  qrToken: Joi.string().required(),
  type: Joi.string().valid('CHECK_IN', 'CHECK_OUT').default('CHECK_IN'),
});

export const manualSchema = Joi.object({
  tripId: Joi.string().hex().length(24).required(),
  studentId: Joi.string().hex().length(24).required(),
  type: Joi.string().valid('CHECK_IN', 'CHECK_OUT').default('CHECK_IN'),
});