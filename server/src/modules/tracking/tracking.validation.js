import Joi from 'joi';

export const updateLocationSchema = Joi.object({
  lat: Joi.number().min(-90).max(90).required(),
  lng: Joi.number().min(-180).max(180).required(),
  heading: Joi.number().allow(null).optional(),        // ← allow null
  speed: Joi.number().allow(null).optional(),  
  accuracy: Joi.number().optional(),
});

export const historyQuerySchema = Joi.object({
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  limit: Joi.number().min(1).max(1000).default(200),
});