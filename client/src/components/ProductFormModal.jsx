import { useEffect, useState } from 'react';
import StatusBanner from './StatusBanner';

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  quantity: '0',
  lowStockThreshold: '5',
};

export default function ProductFormModal({
  open,
  product = null,
  submitting = false,
  serverError = '',
  onSubmit,
  onClose,
}) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState(INITIAL_FORM);
  const [clientError, setClientError] = useState('');

  useEffect(() => {
    if (open) {
      setClientError('');
      if (product) {
        setForm({
          name: product.name || '',
          sku: product.sku || '',
          category: product.category || '',
          price: String(product.price ?? ''),
          quantity: String(product.quantity ?? 0),
          lowStockThreshold: String(product.lowStockThreshold ?? 5),
        });
      } else {
        setForm(INITIAL_FORM);
      }
    }
  }, [open, product]);

  if (!open) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setClientError('');

    const name = form.name.trim();
    const sku = form.sku.trim().toUpperCase();
    const category = form.category.trim();
    const price = Number(form.price);
    const quantity = Number(form.quantity);
    const lowStockThreshold = Number(form.lowStockThreshold);

    if (!name || name.length > 120) {
      return setClientError('Product name must be 1 to 120 characters.');
    }
    if (!sku || sku.length > 40) {
      return setClientError('SKU must be 1 to 40 characters.');
    }
    if (!category || category.length > 60) {
      return setClientError('Category must be 1 to 60 characters.');
    }
    if (form.price === '' || Number.isNaN(price) || price < 0) {
      return setClientError('Price must be 0 or greater.');
    }
    if (!isEdit && (!Number.isInteger(quantity) || quantity < 0)) {
      return setClientError('Initial quantity must be a whole number >= 0.');
    }
    if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
      return setClientError('Low-stock threshold must be a whole number >= 0.');
    }

    const payload = { name, sku, category, price, lowStockThreshold };
    if (!isEdit) {
      payload.quantity = quantity;
    }

    onSubmit(payload);
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h3>{isEdit ? 'Edit Product' : 'Add Product'}</h3>

        <StatusBanner type="error" message={clientError || serverError} />

        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <div className="field">
            <label htmlFor="prod-name">Name</label>
            <input
              id="prod-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. AA Batteries (4-pack)"
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="prod-sku">SKU</label>
              <input
                id="prod-sku"
                name="sku"
                value={form.sku}
                onChange={handleChange}
                placeholder="e.g. BAT-AA-04"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="prod-category">Category</label>
              <input
                id="prod-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. Electronics"
                required
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="prod-price">Price ($)</label>
              <input
                id="prod-price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="prod-threshold">Low-Stock Threshold</label>
              <input
                id="prod-threshold"
                name="lowStockThreshold"
                type="number"
                min="0"
                step="1"
                value={form.lowStockThreshold}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {!isEdit ? (
            <div className="field">
              <label htmlFor="prod-quantity">Initial Quantity</label>
              <input
                id="prod-quantity"
                name="quantity"
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </div>
          ) : (
            <p className="hint">
              Current stock is <strong>{product.quantity}</strong>. Use Stock In / Stock Out on the
              product page to change quantity.
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
