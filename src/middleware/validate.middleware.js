'use strict';

const { error } = require('../utils/response');

function validate(schema, prop = 'body') {
  return (req, res, next) => {
    const { error: err } = schema.validate(req[prop], { abortEarly: false });
    if (err) {
      return error(res, 'Validation failed.', 422,
        err.details.map((d) => ({ field: d.path.join('.'), message: d.message.replace(/['"]/g, '') }))
      );
    }
    next();
  };
}

module.exports = { validate };
