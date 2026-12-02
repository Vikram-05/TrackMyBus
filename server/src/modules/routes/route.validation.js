import Joi from 'joi';

const stopSchema = Joi.object({
  name: Joi.string().required(),
  location: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2).required(),
  }).required(),
  order: Joi.number().required(),
  etaMinutes: Joi.number(),
});

export const createRouteSchema = Joi.object({
  name: Joi.string().required(),
  stops: Joi.array().items(stopSchema).min(1).required(),
});

export const updateRouteSchema = createRouteSchema.fork(
  ['name', 'stops'], (s) => s.optional()
).min(1);