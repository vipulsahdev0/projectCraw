// Product data access layer.
// - fetchLiveProducts: queries a live public product API (DummyJSON).
// - fetchMockProducts: returns the local mock dataset.
// - mergeAndSort: combines results with LocalStorage seller listings,
//   deduplicates by normalized title, and sorts by price ascending.

import axios from 'axios';
import { mockProducts } from '../data/mockProducts';
import { readJSON } from './storage';

const LISTINGS_KEY = 'seller_listings';

// Normalize a product from the live API into our internal shape.
function normalizeApiProduct(p) {
  return {
    id: `api-${p.id}`,
    title: p.title,
    price: p.price,
    description: p.description || '',
    image: p.thumbnail || (p.images && p.images[0]) || '',
    seller: p.brand || p.meta?.brand || 'Unknown Seller',
    sellerUrl: p.meta?.sellerUrl || `https://dummyjson.com/products/${p.id}`,
    rating: p.rating || null,
    category: p.category || 'Other',
  };
}

export async function fetchLiveProducts(query) {
  const url = query
    ? `https://dummyjson.com/products/search?q=${encodeURIComponent(query)}`
    : 'https://dummyjson.com/products?limit=20';
  const res = await axios.get(url, { timeout: 8000 });
  const items = (res.data.products || []).map(normalizeApiProduct);
  return items;
}

export function fetchMockProducts(query) {
  if (!query) return mockProducts;
  const q = query.toLowerCase();
  return mockProducts.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.seller || '').toLowerCase().includes(q),
  );
}

function getSellerListings() {
  return readJSON(LISTINGS_KEY, []);
}

// Dedupe by normalized title + seller; later entries (seller listings) win.
export function mergeAndSort(apiResults, listings) {
  const seen = new Map();
  [...apiResults, ...listings].forEach((p) => {
    const key = `${(p.title || '').trim().toLowerCase()}::${(p.seller || '').trim().toLowerCase()}`;
    seen.set(key, p);
  });
  return Array.from(seen.values()).sort((a, b) => (a.price || 0) - (b.price || 0));
}

export async function fetchProducts(query, source) {
  const listings = getSellerListings();
  let apiResults = [];
  if (source === 'live') {
    try {
      apiResults = await fetchLiveProducts(query);
    } catch {
      throw new Error('Failed to reach the live product API. Try Mock Data instead.');
    }
  } else {
    apiResults = fetchMockProducts(query);
  }
  return mergeAndSort(apiResults, listings);
}
