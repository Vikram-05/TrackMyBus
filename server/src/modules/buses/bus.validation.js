import Joi from 'joi';

export const createBusSchema = Joi.object({
  number: Joi.string().required(),
  capacity: Joi.number().min(1).max(100).default(40),
  driverId: Joi.string().hex().length(24).allow(null, ''),
  routeId: Joi.string().hex().length(24).allow(null, ''),
});

export const updateBusSchema = createBusSchema.fork(
  ['number'], (s) => s.optional()
).min(1);

export const assignSchema = Joi.object({
  driverId: Joi.string().hex().length(24).allow(null, ''),
  routeId: Joi.string().hex().length(24).allow(null, ''),
});