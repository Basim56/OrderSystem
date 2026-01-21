import Joi from "joi";

class OrderValidator {
  createOrderSchema = Joi.object({
    customer_name: Joi.string().min(2).max(255).required().messages({
      "string.empty": "Customer name is required",
      "string.min": "Customer name must be at least 2 characters",
      "string.max": "Customer name must not exceed 255 characters",
    }),

    product_name: Joi.string().min(2).max(255).required().messages({
      "string.empty": "Product name is required",
      "string.min": "Product name must be at least 2 characters",
    }),

    quantity: Joi.number().integer().min(1).max(10000).required().messages({
      "number.base": "Quantity must be a number",
      "number.min": "Quantity must be at least 1",
      "number.max": "Quantity cannot exceed 10000",
    }),

    price: Joi.number()
      .positive()
      .precision(2)
      .max(999999.99)
      .required()
      .messages({
        "number.base": "Price must be a number",
        "number.positive": "Price must be positive",
        "number.max": "Price cannot exceed 999999.99",
      }),
  });

  updateOrderSchema = Joi.object({
    customer_name: Joi.string().min(2).max(255),
    product_name: Joi.string().min(2).max(255),
    quantity: Joi.number().integer().min(1).max(10000),
    price: Joi.number().positive().precision(2).max(999999.99),
  }).min(1); // At least one field must be provided

  updateStatusSchema = Joi.object({
    status: Joi.string()
      .valid(
        "pending",
        "processing",
        "shipped",
        "delivered",
        "completed",
        "cancelled",
      )
      .required()
      .messages({
        "any.only":
          "Status must be one of: pending, processing, shipped, delivered, completed, cancelled",
      }),
  });

  getOrdersQuerySchema = Joi.object({
    status: Joi.string().valid(
      "pending",
      "processing",
      "shipped",
      "delivered",
      "completed",
      "cancelled",
    ),
    customer_name: Joi.string().max(255),
    min_price: Joi.number().positive(),
    max_price: Joi.number().positive(),
  });

  orderIdSchema = Joi.object({
    id: Joi.number().integer().positive().required(),
  });
  validateCreateOrder(data) {
    return this.createOrderSchema.validate(data, { abortEarly: false });
  }

  validateUpdateOrder(data) {
    return this.updateOrderSchema.validate(data, { abortEarly: false });
  }

  validateUpdateStatus(data) {
    return this.updateStatusSchema.validate(data, { abortEarly: false });
  }

  validateGetOrdersQuery(data) {
    return this.getOrdersQuerySchema.validate(data, { abortEarly: false });
  }

  validateOrderId(data) {
    return this.orderIdSchema.validate(data, { abortEarly: false });
  }
}

export default new OrderValidator();
