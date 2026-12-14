const asyncHandler = require('../utils/asyncHandler');
const { validateRegisterInput, validateLoginInput } = require('../validators/authValidator');
const authService = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const input = validateRegisterInput(req.body);
  const result = await authService.registerUser(input);

  res.status(201).json({
    success: true,
    data: result,
  });
});

const login = asyncHandler(async (req, res) => {
  const input = validateLoginInput(req.body);
  const result = await authService.loginUser(input);

  res.status(200).json({
    success: true,
    data: result,
  });
});

const logout = asyncHandler(async (_req, res) => {
  // Stateless JWT: client clears the token on logout.
  res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully' },
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);

  res.status(200).json({
    success: true,
    data: { user },
  });
});

module.exports = { register, login, logout, me };
