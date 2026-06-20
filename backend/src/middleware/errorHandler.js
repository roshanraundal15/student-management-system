const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.code === '23505') {
    const field = err.detail && err.detail.includes('email') ? 'email' : 'admission_no';
    return res.status(409).json({
      success: false,
      message: `A student with this ${field} already exists`,
    });
  }

  if (err.message && err.message.includes('Only JPEG')) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
};

module.exports = errorHandler;