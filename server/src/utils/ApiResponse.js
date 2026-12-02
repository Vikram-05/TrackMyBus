export const success = (res, data = null, message = 'OK', statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

export const created = (res, data = null, message = 'Created') =>
  success(res, data, message, 201);

export const noContent = (res) => res.status(204).send();