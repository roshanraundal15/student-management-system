const express = require('express');
const router = express.Router();
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStats,
} = require('../controllers/studentController');
const { studentValidationRules, validate } = require('../middleware/validate');
const upload = require('../middleware/upload');

router.get('/stats', getStats);
router.get('/', getAllStudents);
router.get('/:id', getStudentById);
router.post('/', upload.single('photo'), studentValidationRules, validate, createStudent);
router.put('/:id', upload.single('photo'), studentValidationRules, validate, updateStudent);
router.delete('/:id', deleteStudent);

module.exports = router;