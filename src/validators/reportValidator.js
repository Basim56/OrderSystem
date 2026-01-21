import Joi from 'joi';

class ReportValidator {
  generateReportSchema = Joi.object({
    reportType: Joi.string()
      .valid('sales', 'revenue', 'customer', 'product')
      .required()
      .messages({
        'any.only': 'Report type must be one of: sales, revenue, customer, product'
      }),
    
    startDate: Joi.date()
      .iso()
      .required()
      .messages({
        'date.base': 'Start date must be a valid date',
        'date.format': 'Start date must be in ISO format (YYYY-MM-DD)'
      }),
    
    endDate: Joi.date()
      .iso()
      .min(Joi.ref('startDate'))
      .required()
      .messages({
        'date.base': 'End date must be a valid date',
        'date.min': 'End date must be after start date'
      })
  });

  validateGenerateReport(data) {
    return this.generateReportSchema.validate(data, { abortEarly: false });
  }
}

export default new ReportValidator();