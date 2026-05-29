'use strict';

const success = (res, data = {}, message = 'Success', code = 200) =>
  res.status(code).json({ success: true, message, data });
const created = (res, data, message = 'Created') => success(res, data, message, 201);
const paginated = (res, data, pagination) =>
  res.status(200).json({ success: true, message: 'Success', data, pagination });
const error = (res, message = 'Error', code = 500, errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(code).json(body);
};

module.exports = { success, created, paginated, error };
