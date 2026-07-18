const userService = require('../services/userService');

const handleUserError = (res, error, fallbackMessage) => {
  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid user id' });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: '이미 사용 중인 이메일입니다.' });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: fallbackMessage });
};

const createUser = async (req, res) => {
  try {
    const user = await userService.createUser(req.body);

    res.status(201).json({
      message: '회원가입이 완료되었습니다.',
      user,
    });
  } catch (error) {
    handleUserError(res, error, '회원가입에 실패했습니다.');
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await userService.getUsers();

    res.json({
      count: users.length,
      users,
    });
  } catch (error) {
    handleUserError(res, error, 'Failed to fetch users');
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);

    res.json({ user });
  } catch (error) {
    handleUserError(res, error, 'Failed to fetch user');
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);

    res.json({
      message: 'User updated successfully',
      user,
    });
  } catch (error) {
    handleUserError(res, error, 'Failed to update user');
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await userService.deleteUser(req.params.id);

    res.json({
      message: 'User deleted successfully',
      user,
    });
  } catch (error) {
    handleUserError(res, error, 'Failed to delete user');
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await userService.loginUser({ email, password });

    res.json({
      message: '로그인에 성공했습니다.',
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    handleUserError(res, error, '로그인에 실패했습니다.');
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  loginUser,
};
