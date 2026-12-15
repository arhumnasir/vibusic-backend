const mongoose = require('mongoose');
const AppError = require('./AppError');
module.exports = (id, label = 'id') => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(`Invalid ${label}.`, 400);
  return id;
};
