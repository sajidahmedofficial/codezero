import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDashboard } from '../api/dashboardApi';
import { getErrorMessage } from '../api/axiosClient';
import StatusBanner from '../components/StatusBanner';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchDashboard()
      .then((summary) => {
        if (active) setData(summary);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load dashboard'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="container page-loading">Loading dashboard...</div>;
  }

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Overview of your shop inventory and low-stock alerts.</p>
        </div>
        <Link to="/products" className="btn btn-primary">
          Manage Products
        </Link>
      </div>

      <StatusBanner type="error" message={error} />

      {data && (
        <>
          <div className="stats-grid">
            <div className="card stat-card">
              <span className="stat-label">Total Products</span>
              <strong className="stat-value">{data.totalProducts}</strong>
            </div>

            <div className="card stat-card">
              <span className="stat-label">Total Stock Value</span>
              <strong className="stat-value">${data.totalStockValue.toFixed(2)}</strong>
            </div>

            <div className="card stat-card">
              <span className="stat-label">Low-Stock Items</span>
              <strong className={`stat-value ${data.lowStockCount > 0 ? 'text-warn' : ''}`}>
                {data.lowStockCount}
              </strong>
            </div>
          </div>

          <section className="card section-card">
            <h2>Low-Stock Alerts</h2>

            {data.lowStockProducts.length === 0 ? (
              <p className="empty-state">
                All products are above their low-stock thresholds.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Category</th>
                      <th>In Stock</th>
                      <th>Threshold</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.lowStockProducts.map((item) => (
                      <tr key={item._id}>
                        <td>{item.name}</td>
                        <td><code>{item.sku}</code></td>
                        <td>{item.category}</td>
                        <td>
                          <span className="badge badge-warn">{item.quantity}</span>
                        </td>
                        <td>{item.lowStockThreshold}</td>
                        <td>
                          <Link to={`/products/${item._id}`} className="btn btn-secondary btn-sm">
                            Restock
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
