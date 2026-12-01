import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil, Check, ShoppingBag, Trash2, X, ExternalLink } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { emptyNutrition, formatCurrency } from '../lib/utils';
import PageHeader from '../components/PageHeader';
import ImagePicker from '../components/ImagePicker';
import { NutritionCard, NutritionFields } from '../components/NutritionCard';

export default function CompraDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, updateProduct, deleteProduct } = useTrip();
  const product = products.find((p) => p.id === id);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setDraft({
        name: product.name || '',
        price: String(product.price ?? 0),
        quantity: String(product.quantity ?? 1),
        image: product.image || '',
        productUrl: product.productUrl || '',
        nutrition: { ...emptyNutrition(), ...(product.nutrition || {}) },
      });
    }
  }, [product]);

  if (!product) {
    return (
      <div>
        <PageHeader title="Producto" backTo="/compras" />
        <div className="p-8 text-center">
          <p className="text-sm text-slate-500">Producto no encontrado.</p>
        </div>
      </div>
    );
  }

  const qty = Number(product.quantity) || 1;
  const unitPrice = Number(product.price) || 0;
  const totalPrice = unitPrice * qty;

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!draft.name.trim()) return;
    setSaving(true);
    try {
      await updateProduct(product.id, {
        name: draft.name.trim(),
        price: Number(draft.price) || 0,
        quantity: Math.max(1, Number(draft.quantity) || 1),
        image: draft.image.trim(),
        productUrl: draft.productUrl.trim(),
        nutrition: draft.nutrition,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await deleteProduct(product.id);
    navigate('/compras', { replace: true });
  };

  return (
    <div>
      <PageHeader
        title={editing ? 'Editar producto' : 'Detalle de producto'}
        backTo="/compras"
        rightActions={
          editing ? (
            <>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                aria-label="Cancelar"
              >
                <X className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="p-2 rounded-full bg-brand-600 text-white hover:bg-brand-700"
                aria-label="Guardar"
              >
                <Check className="w-5 h-5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="p-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95 transition"
              aria-label="Editar producto"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )
        }
      />

      <div className="px-4 py-4 space-y-4">
        {editing && draft ? (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-4"
          >
            <ImagePicker
              label="Imagen del producto"
              value={draft.image}
              onChange={(image) => setDraft({ ...draft, image })}
            />

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                Nombre *
              </label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                  Precio unitario ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={draft.price}
                  onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                  Cantidad
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={draft.quantity}
                  onChange={(e) =>
                    setDraft({ ...draft, quantity: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <NutritionFields
              value={draft.nutrition}
              onChange={(nutrition) => setDraft({ ...draft, nutrition })}
            />

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                Link del producto (Walmart)
              </label>
              <input
                type="url"
                placeholder="https://www.walmart.com/ip/..."
                value={draft.productUrl}
                onChange={(e) =>
                  setDraft({ ...draft, productUrl: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="pt-2 space-y-2">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm"
              >
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-sm inline-flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar producto
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Hero Image */}
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
              <div className="h-56 bg-slate-100 flex items-center justify-center overflow-hidden">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ShoppingBag className="w-12 h-12 text-slate-300" />
                )}
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-slate-900 leading-snug">
                    {product.name}
                  </h2>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold shrink-0">
                    x{qty}
                  </span>
                </div>

                {/* Price Block */}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="px-3.5 py-2 rounded-2xl bg-brand-50 border border-brand-100">
                    <p className="text-[11px] font-medium text-brand-700">
                      Precio individual
                    </p>
                    <p className="text-lg font-extrabold text-brand-900 font-mono">
                      {formatCurrency(unitPrice)}
                    </p>
                  </div>

                  {qty > 1 && (
                    <div className="px-3.5 py-2 rounded-2xl bg-slate-900 text-white">
                      <p className="text-[11px] font-medium text-slate-300">
                        Total (x{qty})
                      </p>
                      <p className="text-lg font-extrabold font-mono">
                        {formatCurrency(totalPrice)}
                      </p>
                    </div>
                  )}
                </div>

                {product.productUrl && (
                  <a
                    href={product.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 w-full py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200/80 text-blue-700 font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
                  >
                    <span>Ver producto en Walmart</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Nutritional info */}
            <NutritionCard nutrition={product.nutrition} />
          </>
        )}
      </div>
    </div>
  );
}
