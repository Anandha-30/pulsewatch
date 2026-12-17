const { body, param, query } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      data: errors.array(),
    });
  }
  next();
};

// ----------- CREATE / UPDATE body validation -----------
const monitorBodyValidators = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Name must be between 2 and 60 characters'),

  body('url')
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('URL must be a valid http or https URL'),

  body('method')
    .optional()
    .isIn(['GET', 'HEAD'])
    .withMessage('Method must be GET or HEAD'),

  body('intervalMinutes')
    .optional()
    .isIn([1, 5, 10, 30])
    .withMessage('intervalMinutes must be one of 1,5,10,30'),

  body('expectedStatus')
    .optional()
    .isInt({ min: 100, max: 599 })
    .withMessage('expectedStatus must be a valid HTTP status code (100‑599)'),
];

// ----------- QUERY string validators -----------
const monitorQueryValidators = [
  query('status')
    .optional()
    .isIn(['up', 'down', 'unknown'])
    .withMessage('status must be one of: up, down, unknown'),

  query('search')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('search must be a non‑empty string'),
];

const monitorIdParam = [
  param('id')
    .isMongoId()
    .withMessage('Monitor ID must be a valid ObjectId'),
];

module.exports = {
  monitorBodyValidators,
  monitorQueryValidators,
  monitorIdParam,
  handleValidationErrors,
};
