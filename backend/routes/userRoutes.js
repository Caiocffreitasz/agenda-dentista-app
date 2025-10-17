const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

router.post('/login', userController.login);
router.post('/register', /* protect, admin, */ userController.createUserByAdmin);
router.get('/', protect, admin, userController.getAllUsers);
router.put('/:id', protect, admin, userController.updateUser);
router.delete('/:id', protect, admin, userController.deleteUser);
router.get('/me', protect, userController.getMe);
router.get('/dentistas', protect, userController.getDentists);

module.exports = router;