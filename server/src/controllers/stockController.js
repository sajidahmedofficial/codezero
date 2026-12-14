const asyncHandler = require('../utils/asyncHandler');
const { validateStockMovementInput } = require('../validators/stockValidator');
const stockService = require('../services/stockService');

const createMovement = asyncHandler(async (req, res) => {
  const input = validateStockMovementInput(req.body);
  const result = await stockService.recordStockMovement(req.user.id, req.params.id, input);

  res.status(201).json({
    success: true,
    data: result,
  });
});

const getMovements = asyncHandler(async (req, res) => {
  const result = await stockService.listProductMovements(req.user.id, req.params.id, req.query);

  res.status(200).json({
    success: true,
    data: { movements: result.movements },
    meta: result.meta,
  });
});

module.exports = { createMovement, getMovements };
