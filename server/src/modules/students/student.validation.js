import Joi from 'joi';

export const createStudentSchema = Joi.object({
  name: Joi.string().min(2).required(),
  grade: Joi.string().allow(''),
  rollNumber: Joi.string().allow(''),
  busId: Joi.string().hex().length(24).required(),
  routeId: Joi.string().hex().length(24).allow(null, ''),
  stopId: Joi.string().allow(null, ''),
  parentIds: Joi.array().items(Joi.string().hex().length(24)).default([]),
});

export const updateStudentSchema = Joi.object({
  name: Joi.string().min(2),
  grade: Joi.string().allow(''),
  rollNumber: Joi.string().allow(''),
  busId: Joi.string().hex().length(24),
  routeId: Joi.string().hex().length(24).allow(null, ''),
  stopId: Joi.string().allow(null, ''),
  parentIds: Joi.array().items(Joi.string().hex().length(24)),
  isActive: Joi.boolean(),
}).min(1);

export const linkParentSchema = Joi.object({
  parentId: Joi.string().hex().length(24).required(),
  relation: Joi.string().valid('FATHER', 'MOTHER', 'GUARDIAN').default('GUARDIAN'),
});