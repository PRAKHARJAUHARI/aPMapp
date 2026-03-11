const authService = require("../services/authService");

async function signup(req, res, next) {
  try {
    const data = await authService.signupOrganization(req.body);
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const data = await authService.login(req.body);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function me(req, res, next) {
  try {
    const data = await authService.getCurrentUser(req.user.user_id);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function acceptInvitation(req, res, next) {
  try {
    const data = await authService.acceptInvitation(req.body);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const data = await authService.forgotPassword(req.body);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const data = await authService.resetPassword(req.body);
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  signup,
  login,
  logout,
  me,
  acceptInvitation,
  forgotPassword,
  resetPassword,
};
