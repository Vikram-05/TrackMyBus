import Joi from 'joi';

export const linkStudentSchema = Joi.object({
  studentId: Joi.string().hex().length(24).required(),
  relation: Joi.string().valid('FATHER', 'MOTHER', 'GUARDIAN').default('GUARDIAN'),
});