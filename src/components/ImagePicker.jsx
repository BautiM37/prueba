import React, { useRef, useState } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';
import { compressImageFile } from '../lib/utils';

export default function ImagePicker({ value, onChange, label = 'Imagen' }) {
  const fileInputRef = useRef(null);
  const [compressing, setCompressing] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const dataUrl = await compressImageFile(file);
      onChange(dataUrl);
    } catch (err) {
      console.error(err);
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide">
        {label}
      </label>

      {value ? (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-40">
          <img
            src={value}
            alt="Vista previa"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/70 text-white hover:bg-slate-900"
            aria-label="Quitar imagen"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 h-28 flex flex-col items-center justify-center text-slate-400 gap-1">
          <ImageIcon className="w-6 h-6" />
          <span className="text-xs">Sin imagen</span>
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="url"
          placeholder="Pegar URL de imagen..."
          value={value?.startsWith('data:') ? '' : value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={compressing}
          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium inline-flex items-center gap-1.5 shrink-0"
        >
          <Camera className="w-4 h-4" />
          <span>{compressing ? '...' : 'Foto'}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
}
