const validateRequest = (validator, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = validator(req[property]);
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    
    // Replace request data with validated and sanitized data
    req[property] = value;
    next();
  };
};

export default validateRequest;