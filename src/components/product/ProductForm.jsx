import { useState } from 'react';
import { Upload, X } from 'lucide-react';

// Reusable form for adding/editing seller listings. Image upload reads the
// file as a data URL so it persists in localStorage without a backend.
export default function ProductForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [form, setForm] = useState({
    title: '',
    price: '',
    description: '',
    seller: '',
    sellerUrl: '',
    category: '',
    image: '',
    rating: '',
    ...initialValues,
  });
  const [errors, setErrors] = useState({});

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, image: 'Image must be under 1.5MB.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const clearImage = () => setForm((f) => ({ ...f, image: '' }));

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required.';
    if (form.price === '' || Number(form.price) < 0) errs.price = 'Enter a valid price.';
    if (!form.seller.trim()) errs.seller = 'Seller name is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      price: Number(form.price),
      rating: form.rating === '' ? null : Number(form.rating),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Title</label>
        <input className="input" value={form.title} onChange={update('title')} placeholder="Product title" />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Price ($)</label>
          <input
            className="input"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={update('price')}
            placeholder="0.00"
          />
          {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}
        </div>
        <div>
          <label className="label">Rating (optional)</label>
          <input
            className="input"
            type="number"
            min="0"
            max="5"
            step="0.1"
            value={form.rating ?? ''}
            onChange={update('rating')}
            placeholder="e.g. 4.5"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Seller name</label>
          <input className="input" value={form.seller} onChange={update('seller')} placeholder="Your store name" />
          {errors.seller && <p className="mt-1 text-xs text-red-600">{errors.seller}</p>}
        </div>
        <div>
          <label className="label">Category</label>
          <input className="input" value={form.category} onChange={update('category')} placeholder="e.g. Electronics" />
        </div>
      </div>

      <div>
        <label className="label">Seller URL</label>
        <input className="input" value={form.sellerUrl} onChange={update('sellerUrl')} placeholder="https://your-store.com/product" />
        <p className="mt-1 text-xs text-slate-500">
          Used for scam detection. High-risk TLDs (.xyz, .top, .click, .zip, .gq, .tk) and phishing patterns are flagged.
        </p>
      </div>

      <div>
        <label className="label">Description</label>
        <textarea
          className="input min-h-[100px]"
          value={form.description}
          onChange={update('description')}
          placeholder="Describe your product"
        />
      </div>

      <div>
        <label className="label">Product image</label>
        <div className="flex items-center gap-3">
          {form.image ? (
            <div className="relative h-20 w-20 overflow-hidden rounded-lg ring-1 ring-slate-200">
              <img src={form.image} alt="preview" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute right-1 top-1 rounded-full bg-black/50 p-0.5 text-white"
                aria-label="Remove image"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 text-slate-400 hover:border-brand-400 hover:text-brand-500">
              <Upload className="h-5 w-5" />
              <span className="text-[10px]">Upload</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
            </label>
          )}
          <p className="text-xs text-slate-500">PNG/JPG, up to 1.5MB. Stored locally in your browser.</p>
        </div>
        {errors.image && <p className="mt-1 text-xs text-red-600">{errors.image}</p>}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
