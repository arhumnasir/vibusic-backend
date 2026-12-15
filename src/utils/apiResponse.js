exports.ok = (res, data = {}, message = 'Request completed successfully', status = 200, pagination = null) =>
  res.status(status).json({ success: true, message, data, pagination });
exports.fail = (res, message, status = 400, errors = []) =>
  res.status(status).json({ success: false, message, errors });
