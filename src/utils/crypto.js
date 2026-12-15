const crypto = require('crypto');
exports.sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
exports.randomToken = () => crypto.randomBytes(32).toString('hex');
