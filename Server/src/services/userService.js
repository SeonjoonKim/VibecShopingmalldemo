const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken } = require('../utils/token');

const USER_TYPES = ['customer', 'admin'];

const omitPassword = (user) => {
  const userObject = user.toObject();
  delete userObject.password;
  return userObject;
};

const validateUserType = (user_type) => {
  if (user_type && !USER_TYPES.includes(user_type)) {
    const error = new Error('회원 유형은 customer 또는 admin만 가능합니다.');
    error.status = 400;
    throw error;
  }
};

const validateCreateInput = ({ email, name, password, user_type }) => {
  if (!email || !name || !password) {
    const error = new Error('이메일, 이름, 비밀번호는 필수입니다.');
    error.status = 400;
    throw error;
  }

  validateUserType(user_type);
};

const buildUpdateData = async (data) => {
  const { email, name, password, user_type, address } = data;
  const updateData = {};

  if (email !== undefined) updateData.email = email;
  if (name !== undefined) updateData.name = name;
  if (password !== undefined) updateData.password = await hashPassword(password);
  if (user_type !== undefined) updateData.user_type = user_type;
  if (address !== undefined) updateData.address = address;

  return updateData;
};

const createUser = async (userData) => {
  validateCreateInput(userData);

  const user = await User.create({
    ...userData,
    password: await hashPassword(userData.password),
  });

  return omitPassword(user);
};

const getUsers = async () => {
  return User.find().select('-password').sort({ createdAt: -1 });
};

const getUserById = async (id) => {
  const user = await User.findById(id).select('-password');

  if (!user) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }

  return user;
};

const updateUser = async (id, data) => {
  validateUserType(data.user_type);

  const updateData = await buildUpdateData(data);

  if (Object.keys(updateData).length === 0) {
    const error = new Error('No fields to update');
    error.status = 400;
    throw error;
  }

  const user = await User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!user) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }

  return user;
};

const deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);

  if (!user) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }

  return omitPassword(user);
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    const error = new Error('이메일과 비밀번호를 입력해주세요.');
    error.status = 400;
    throw error;
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (!user) {
    const error = new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
    error.status = 401;
    throw error;
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    const error = new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
    error.status = 401;
    throw error;
  }

  const token = generateToken(user);

  return {
    user: omitPassword(user),
    token,
  };
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  loginUser,
};
