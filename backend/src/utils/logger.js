const pool = require('../config/db');

const logActivity = async (studentId, admissionNo, action) => {
  try {
    await pool.query(
      'INSERT INTO activity_logs (student_id, admission_no, action) VALUES ($1, $2, $3)',
      [studentId, admissionNo, action]
    );
  } catch (err) {
    console.error('Logging error:', err.message);
  }
};

module.exports = logActivity;