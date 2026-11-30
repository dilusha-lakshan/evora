const router = require('express').Router();
const users = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.patch('/me', users.updateMe);

router.get('/', authorize('admin'), users.getUsers);
router.patch('/:id/status', authorize('admin'), users.setUserStatus);

module.exports = router;