import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '../api/productApi';
import { getErrorMessage } from '../api/axiosClient';
import { useDebounce } from '../hooks/useDebounce';
import StatusBanner from '../components/StatusBanner';
import ProductFormModal from '../components/ProductFormModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete Confirm state
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchProducts({
        search: debouncedSearch || undefined,
        category: category || undefined,
        page,
        limit: 10,
      });
      setProducts(result.products);
      setCategories(result.categories);
      setMeta(result.meta);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load products'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function openCreateModal() {
    setEditingProduct(null);
    setModalError('');
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingProduct(product);
    setModalError('');
    setModalOpen(true);
  }

  async function handleSaveProduct(payload) {
    setSaving(true);
    setModalError('');
    setSuccess('');
    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, payload);
        setSuccess(`Updated "${payload.name}".`);
      } else {
        await createProduct(payload);
        setSuccess(`Added "${payload.name}" to inventory.`);
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to save product'));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingProduct) return;
    setDeleting(true);
    setError('');
    setSuccess('');
    try {
      await deleteProduct(deletingProduct._id);
      setSuccess(`Deleted "${deletingProduct.name}".`);
      setDeletingProduct(null);
      await loadProducts();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete product'));
      setDeletingProduct(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p className="muted">{meta.total} total item(s) in your inventory</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + Add Product
        </button>
      </div>

      <StatusBanner type="error" message={error} onClose={() => setError('')} />
      <StatusBanner type="success" message={success} onClose={() => setSuccess('')} />

      <div className="toolbar card">
        <input
          type="search"
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <p className="page-loading">Loading products...</p>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p>No products found.</p>
            <button type="button" className="btn btn-secondary" onClick={openCreateModal}>
              Add your first product
            </button>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const isLow = product.quantity <= product.lowStockThreshold;
                    return (
                      <tr key={product._id}>
                        <td>
                          <Link to={`/products/${product._id}`} className="link-strong">
                            {product.name}
                          </Link>
                        </td>
                        <td><code>{product.sku}</code></td>
                        <td>{product.category}</td>
                        <td>${Number(product.price).toFixed(2)}</td>
                        <td>
                          <span className={`badge ${isLow ? 'badge-warn' : 'badge-ok'}`}>
                            {product.quantity}
                          </span>
                        </td>
                        <td className="actions-cell">
                          <Link to={`/products/${product._id}`} className="btn btn-secondary btn-sm">
                            Stock
                          </Link>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEditModal(product)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setDeletingProduct(product)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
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
      </div>

      <ProductFormModal
        open={modalOpen}
        product={editingProduct}
        submitting={saving}
        serverError={modalError}
        onSubmit={handleSaveProduct}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Delete Product"
        message={
          deletingProduct
            ? `Are you sure you want to delete "${deletingProduct.name}" (${deletingProduct.sku})? This will also remove its stock movement history.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingProduct(null)}
      />
    </div>
  );
}
