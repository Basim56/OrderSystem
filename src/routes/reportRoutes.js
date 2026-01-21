import express from 'express';
import reportValidator from '../validators/reportValidator.js';
import validateRequest from '../middleware/validateRequest.js';
import reportController from '../controller/reportController.js';

const router = express.Router();

router.post(
  '/generate',
  validateRequest(reportValidator.validateGenerateReport.bind(reportValidator)),
  reportController.generateReport.bind(reportController)
);

export default router;