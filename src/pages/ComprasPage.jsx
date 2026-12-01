import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  Check,
  ShoppingBag,
  Receipt,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { emptyNutrition, formatCurrency } from '../lib/utils';
import PageHeader from '../components/PageHeader';
import ModalSheet from '../components/ModalSheet';
import ImagePicker from '../components/ImagePicker';
import { NutritionFields } from '../components/NutritionCard';

const INITIAL_FORM = {
  name: '',
  price: '',
  quantity: '1',
  image: '',
  productUrl: '',
  nutrition: emptyNutrition(),
};

export default function ComprasPage() {
  const { products, addProduct, deleteProduct, loading } = useTrip();
  const [editMode, setEditMode] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const grandTotal = products.reduce(
    (sum, p) => sum + (Number(p.price) || 0) * (Number(p.quantity) || 1),
    0
  );

  const totalUnits = products.reduce(
    (sum, p) => sum + (Number(p.quantity) || 1),
    0
  );

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('El nombre es obligatorio.');
      return;
    }
    if (form.price === '' || Number.isNaN(Number(form.price)) || Number(form.price) < 0) {
      setFormError('Ingresá un precio válido.');
      return;
    }

    setSaving(true);
    try {
      await addProduct({
        name: form.name.trim(),
        price: Number(form.price),
        quantity: Math.max(1, Number(form.quantity) || 1),
        image: form.image.trim(),
        productUrl: form.productUrl.trim(),
        nutrition: form.nutrition,
      });
      setForm(INITIAL_FORM);
      setFormError('');
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Compras"
        subtitle="Orlando 2027 · Lista de compras"
        rightActions={
          <>
            <button
              type="button"
              onClick={() => {
                setForm(INITIAL_FORM);
                setFormError('');
                setShowAdd(true);
              }}
              className="p-2 rounded-full bg-brand-600 text-white hover:bg-brand-700 active:scale-95 transition shadow-sm"
              aria-label="Agregar producto"
            >
              <Plus className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`p-2 rounded-full transition active:scale-95 ${
                editMode
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              aria-label={editMode ? 'Terminar edición' : 'Editar lista'}
            >
              {editMode ? (
                <Check className="w-5 h-5" />
              ) : (
                <Pencil className="w-4 h-4" />
              )}
            </button>
          </>
        }
      />

      <div className="px-4 py-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-16 rounded-2xl bg-slate-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : (
          /* Ticket-like container */
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
            {/* Ticket Top Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-brand-300" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Ticket de compras
                </span>
              </div>
              <span className="text-xs text-slate-300 font-medium">
                {products.length} {products.length === 1 ? 'ítem' : 'ítems'} ({totalUnits} u.)
              </span>
            </div>

            {/* Product rows */}
            {products.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-500">
                  Todavía no hay productos en la lista.
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Tocá el botón + arriba para agregar el primero.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-dashed divide-slate-200">
                {products.map((product) => {
                  const qty = Number(product.quantity) || 1;
                  return (
                    <li
                      key={product.id}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/80 transition"
                    >
                      {editMode && (
                        <button
                          type="button"
                          onClick={() => deleteProduct(product.id)}
                          className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 transition shrink-0"
                          aria-label={`Eliminar ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                      <Link
                        to={`/compras/${product.id}`}
                        className="flex-1 flex items-center gap-3 min-w-0"
                      >
                        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200/70 overflow-hidden shrink-0 flex items-center justify-center">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ShoppingBag className="w-5 h-5 text-slate-400" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {product.name}
                          </p>
                          <p className="text-xs font-medium text-slate-500 mt-0.5">
                            Cantidad: <span className="text-slate-700 font-semibold">x{qty}</span>
                          </p>
                        </div>

                        <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Ticket perforated divider */}
            <div className="relative h-5 ticket-divider flex items-center px-5">
              <div className="w-full border-t-2 border-dashed border-slate-200" />
            </div>

            {/* Ticket Total Footer */}
            <div className="px-5 pb-5 pt-1 flex items-baseline justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Total estimado
                </p>
                <p className="text-[11px] text-slate-400">
                  Suma de precio × cantidad
                </p>
              </div>
              <p className="text-2xl font-extrabold text-slate-900 tracking-tight font-mono">
                {formatCurrency(grandTotal)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      <ModalSheet
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Nuevo producto"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
              Nombre *
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Pechuga de pollo"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                placeholder="0.00"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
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
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <ImagePicker
            label="Foto (opcional)"
            value={form.image}
            onChange={(img) => setForm({ ...form, image: img })}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
              Link del producto (opcional)
            </label>
            <input
              type="url"
              placeholder="https://www.walmart.com/ip/..."
              value={form.productUrl}
              onChange={(e) => setForm({ ...form, productUrl: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <NutritionFields
            value={form.nutrition}
            onChange={(nutrition) => setForm({ ...form, nutrition })}
          />

          {formError && (
            <p className="text-xs font-medium text-rose-600">{formError}</p>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Agregar'}
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
}
