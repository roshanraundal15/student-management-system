const pool = require('../config/db');

const generateAdmissionNo = async () => {
  const year = new Date().getFullYear();
  const result = await pool.query('SELECT COUNT(*) FROM students');
  const count = parseInt(result.rows[0].count) + 1;
  const padded = String(count).padStart(4, '0');
  return `ADM${year}${padded}`;
};

module.exports = generateAdmissionNo;