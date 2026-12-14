import { useState } from 'react';
import StatusBanner from './StatusBanner';

export default function StockAdjustForm({
  currentQuantity,
  submitting = false,
  serverError = '',
  onSubmit,
}) {
  const [type, setType] = useState('IN');
  const [quantity, setQuantity] = useState('1');
  const [note, setNote] = useState('');
  const [clientError, setClientError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setClientError('');

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return setClientError('Quantity must be a whole number of at least 1.');
    }
    if (type === 'OUT' && qty > currentQuantity) {
      return setClientError(`Cannot remove ${qty}. Only ${currentQuantity} in stock.`);
    }
    if (note.trim().length > 300) {
      return setClientError('Note cannot exceed 300 characters.');
    }

    const ok = await onSubmit({ type, quantity: qty, note: note.trim() });
    if (ok) {
      setQuantity('1');
      setNote('');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card stock-form" noValidate>
      <h3>Adjust Stock</h3>
      <StatusBanner type="error" message={clientError || serverError} />

      <div className="field-row">
        <div className="field">
          <label htmlFor="stock-type">Movement Type</label>
          <select id="stock-type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="IN">Stock In (+)</option>
            <option value="OUT">Stock Out (-)</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="stock-qty">Quantity</label>
          <input
            id="stock-qty"
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="stock-note">Note (optional)</label>
        <input
          id="stock-note"
          type="text"
          maxLength={300}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Supplier delivery or Sold to walk-in customer"
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Updating...' : type === 'IN' ? 'Add Stock' : 'Remove Stock'}
      </button>
    </form>
  );
}
