import Joi from 'joi';

export const startTripSchema = Joi.object({
  busId: Joi.string().hex().length(24).optional(),
});

export const endTripSchema = Joi.object({});

export const toggleScanSchema = Joi.object({
  enabled: Joi.boolean().required(),
});

export const listTripsSchema = Joi.object({
  status: Joi.string().valid('NOT_STARTED', 'ACTIVE', 'ENDED'),
  busId: Joi.string().hex().length(24),
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(100).default(20),
});