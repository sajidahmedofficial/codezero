import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  createStockMovement,
  fetchProduct,
  fetchStockMovements,
} from '../api/productApi';
import { getErrorMessage } from '../api/axiosClient';
import StatusBanner from '../components/StatusBanner';
import StockAdjustForm from '../components/StockAdjustForm';

export default function ProductDetailPage() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [movements, setMovements] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [stockError, setStockError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prod, history] = await Promise.all([
        fetchProduct(id),
        fetchStockMovements(id, { page, limit: 10 }),
      ]);
      setProduct(prod);
      setMovements(history.movements);
      setMeta(history.meta);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load product details'));
    } finally {
      setLoading(false);
    }
  }, [id, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleStockSubmit(payload) {
    setSubmitting(true);
    setStockError('');
    setSuccess('');
    try {
      const result = await createStockMovement(id, payload);
      setProduct(result.product);
      setSuccess(
        `Stock ${payload.type === 'IN' ? 'added' : 'removed'} (${payload.quantity}). New quantity: ${result.product.quantity}.`
      );
      setPage(1);
      const history = await fetchStockMovements(id, { page: 1, limit: 10 });
      setMovements(history.movements);
      setMeta(history.meta);
      return true;
    } catch (err) {
      setStockError(getErrorMessage(err, 'Failed to update stock'));
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="container page-loading">Loading product...</div>;
  }

  if (error && !product) {
    return (
      <div className="container page">
        <StatusBanner type="error" message={error} />
        <Link to="/products" className="btn btn-secondary">
          Back to Products
        </Link>
      </div>
    );
  }

  const isLow = product.quantity <= product.lowStockThreshold;

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <Link to="/products" className="back-link">
            ← Back to Products
          </Link>
          <h1>{product.name}</h1>
          <p className="muted">
            SKU: <code>{product.sku}</code> · Category: {product.category}
          </p>
        </div>
      </div>

      <StatusBanner type="success" message={success} onClose={() => setSuccess('')} />

      <div className="detail-grid">
        <div className="card">
          <h2>Product Summary</h2>
          <dl className="detail-list">
            <div>
              <dt>Price</dt>
              <dd>${Number(product.price).toFixed(2)}</dd>
            </div>
            <div>
              <dt>Current Stock</dt>
              <dd>
                <span className={`badge ${isLow ? 'badge-warn' : 'badge-ok'}`}>
                  {product.quantity}
                </span>
              </dd>
            </div>
            <div>
              <dt>Low-Stock Threshold</dt>
              <dd>{product.lowStockThreshold}</dd>
            </div>
            <div>
              <dt>Total Value</dt>
              <dd>${(product.price * product.quantity).toFixed(2)}</dd>
            </div>
          </dl>
        </div>

        <StockAdjustForm
          currentQuantity={product.quantity}
          submitting={submitting}
          serverError={stockError}
          onSubmit={handleStockSubmit}
        />
      </div>

      <section className="card section-card">
        <h2>Movement History ({meta.total})</h2>

        {movements.length === 0 ? (
          <p className="empty-state">No stock movements recorded yet.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Qty</th>
                    <th>Before → After</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((m) => (
                    <tr key={m._id}>
                      <td>{new Date(m.createdAt).toLocaleString()}</td>
                      <td>
                        <span className={`badge ${m.type === 'IN' ? 'badge-ok' : 'badge-warn'}`}>
                          {m.type}
                        </span>
                      </td>
                      <td>{m.type === 'IN' ? `+${m.quantity}` : `-${m.quantity}`}</td>
                      <td>
                        {m.previousQuantity} → {m.newQuantity}
                      </td>
                      <td>{m.note || <span className="muted">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {meta.totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span className="muted">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
