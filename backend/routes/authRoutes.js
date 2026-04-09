const express = require('express');
const {
  registerUser,
  loginUser,
  getUsers,
  deleteUserByEmail
} = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/users', getUsers);
router.delete('/users/:email', deleteUserByEmail);

module.exports = router;
