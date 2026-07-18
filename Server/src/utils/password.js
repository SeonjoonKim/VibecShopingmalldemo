const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$/;

const isPasswordHashed = (password) => {
  return typeof password === 'string' && BCRYPT_HASH_PATTERN.test(password);
};

const hashPassword = async (password) => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

module.exports = {
  isPasswordHashed,
  hashPassword,
  comparePassword,
};
