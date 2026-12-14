const AppError = require('../utils/AppError');

function validateStockMovementInput(body) {
  const errors = [];
  const type = typeof body?.type === 'string' ? body.type.trim().toUpperCase() : '';
  const quantity = Number(body?.quantity);
  const note = typeof body?.note === 'string' ? body.note.trim() : '';

  if (type !== 'IN' && type !== 'OUT') {
    errors.push({ field: 'type', message: 'Movement type must be IN or OUT' });
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.push({ field: 'quantity', message: 'Quantity must be a whole number >= 1' });
  }
  if (note.length > 300) {
    errors.push({ field: 'note', message: 'Note cannot exceed 300 characters' });
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed', 400, 'VALIDATION_ERROR', errors);
  }

  return { type, quantity, note };
}

module.exports = { validateStockMovementInput };
