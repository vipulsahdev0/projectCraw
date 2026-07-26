import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Store, Package } from 'lucide-react';
import { useSellerListings } from '../hooks/useSellerListings';
import { usePriceHistory } from '../hooks/usePriceHistory';
import { detectScam } from '../lib/scam';
import ProductForm from '../components/product/ProductForm';
import ScamBadge from '../components/ui/ScamBadge';
import { EmptyState } from '../components/ui/States';

export default function SellerPage() {
  const { listings, add, update, remove } = useSellerListings();
  const [editing, setEditing] = useState(null); // { id } or 'new' or null
  const [confirmDelete, setConfirmDelete] = useState(null);

  const editingProduct = useMemo(() => {
    if (editing && editing !== 'new') return listings.find((p) => p.id === editing.id) || null;
    return null;
  }, [editing, listings]);

  const handleSubmit = (data) => {
    if (editing === 'new') {
      add(data);
    } else if (editingProduct) {
      update(editingProduct.id, data);
    }
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Seller Portal</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your listings. Price changes are automatically logged to each product's price history.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setEditing('new')}>
          <Plus className="h-4 w-4" /> Add product
        </button>
      </div>

      {editing ? (
        <div className="card p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-800">
            {editing === 'new' ? 'Add a new product' : 'Edit product'}
          </h2>
          <ProductForm
            initialValues={editingProduct || {}}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
            submitLabel={editing === 'new' ? 'Create listing' : 'Save changes'}
          />
        </div>
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No listings yet"
          message="Add your first product to start selling. Price updates are tracked automatically."
          action={
            <button className="btn-primary mt-2" onClick={() => setEditing('new')}>
              <Plus className="h-4 w-4" /> Add product
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl ring-1 ring-slate-200">
          <table className="min-w-full divide-y divide-slate-200 bg-white">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Price</th>
                <th className="hidden px-4 py-3 sm:table-cell">Seller</th>
                <th className="hidden px-4 py-3 md:table-cell">Scam check</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listings.map((p) => (
                <SellerRow
                  key={p.id}
                  product={p}
                  onEdit={() => setEditing({ id: p.id })}
                  onDelete={() => setConfirmDelete(p)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-800">Delete listing?</h3>
            <p className="mt-1 text-sm text-slate-500">
              "{confirmDelete.title}" will be permanently removed from your listings.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button
                className="btn-danger"
                onClick={() => {
                  remove(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SellerRow({ product, onEdit, onDelete }) {
  const { average } = usePriceHistory(product.id);
  const scam = detectScam({
    price: product.price,
    average,
    sellerUrl: product.sellerUrl,
  });
  return (
    <tr className="text-sm">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
            {product.image ? (
              <img src={product.image} alt={product.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-300">
                <Package className="h-5 w-5" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <Link
              to={`/product/${encodeURIComponent(product.id)}`}
              className="line-clamp-1 font-medium text-slate-800 hover:text-brand-600"
            >
              {product.title}
            </Link>
            <p className="line-clamp-1 text-xs text-slate-500">{product.category || 'Uncategorized'}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 font-semibold text-slate-900">${Number(product.price).toFixed(2)}</td>
      <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{product.seller}</td>
      <td className="hidden px-4 py-3 md:table-cell">
        <ScamBadge isScam={scam.isScam} reasons={scam.reasons} safe={!scam.isScam} hideWhenNeutral={false} />
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <button onClick={onEdit} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600" aria-label="Edit">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={onDelete} className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
