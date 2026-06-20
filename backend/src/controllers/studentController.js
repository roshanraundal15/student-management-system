const pool = require('../config/db');
const generateAdmissionNo = require('../utils/generateAdmissionNo');
const logActivity = require('../utils/logger');

const getAllStudents = async (req, res, next) => {
  try {
    const { search, course, year, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const conditions = [];
    const values = [];
    let idx = 1;

    if (search) {
      conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx} OR admission_no ILIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }
    if (course) {
      conditions.push(`course = $${idx}`);
      values.push(course);
      idx++;
    }
    if (year) {
      conditions.push(`year = $${idx}`);
      values.push(parseInt(year));
      idx++;
    }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
    const countResult = await pool.query(`SELECT COUNT(*) FROM students ${where}`, values);
    const total = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT * FROM students ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      [...values, limit, offset]
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getStudentById = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM students WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

const createStudent = async (req, res, next) => {
  try {
    const { name, email, mobile, course, year, dob, gender, address } = req.body;
    const admission_no = await generateAdmissionNo();
    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await pool.query(
      `INSERT INTO students 
        (admission_no, name, email, mobile, course, year, dob, gender, address, photo_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [admission_no, name, email, mobile, course, parseInt(year), dob, gender, address, photo_url]
    );

    const student = result.rows[0];
    await logActivity(student.id, student.admission_no, 'CREATE');
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const { name, email, mobile, course, year, dob, gender, address } = req.body;
    const existing = await pool.query('SELECT * FROM students WHERE id = $1', [req.params.id]);
    if (existing.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Student not found' });

    const photo_url = req.file ? `/uploads/${req.file.filename}` : existing.rows[0].photo_url;

    const result = await pool.query(
      `UPDATE students SET
        name=$1, email=$2, mobile=$3, course=$4, year=$5,
        dob=$6, gender=$7, address=$8, photo_url=$9, updated_at=NOW()
       WHERE id=$10 RETURNING *`,
      [name, email, mobile, course, parseInt(year), dob, gender, address, photo_url, req.params.id]
    );

    const student = result.rows[0];
    await logActivity(student.id, student.admission_no, 'UPDATE');
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const existing = await pool.query('SELECT * FROM students WHERE id = $1', [req.params.id]);
    if (existing.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Student not found' });

    const student = existing.rows[0];
    await logActivity(student.id, student.admission_no, 'DELETE');
    await pool.query('DELETE FROM students WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM students');
    const byCourse = await pool.query(
      'SELECT course, COUNT(*) as count FROM students GROUP BY course ORDER BY count DESC'
    );
    const byYear = await pool.query(
      'SELECT year, COUNT(*) as count FROM students GROUP BY year ORDER BY year'
    );
    res.json({
      success: true,
      data: {
        total: parseInt(total.rows[0].count),
        byCourse: byCourse.rows,
        byYear: byYear.rows,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent, getStats };