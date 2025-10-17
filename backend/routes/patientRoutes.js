const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, patientController.createPatient);
router.get('/', protect, patientController.getAllPatients);
router.get('/:id', protect, patientController.getPatientById);
router.put('/:id', protect, patientController.updatePatient);
router.delete('/:id', protect, patientController.deletePatient);

module.exports = router;