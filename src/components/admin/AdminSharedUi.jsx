import { Upload, X } from 'lucide-react';
import { ProductVisual } from '../ProductVisual.jsx';
import { TENURE_PLAN_OPTIONS } from './adminHelpers.js';

export function StatCard({ label, value, valueClass = 'text-zinc-900', onClick = null }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick || undefined}
      className={`text-left bg-white border border-zinc-200 rounded-xl p-4 ${
        onClick ? 'hover:border-zinc-300 cursor-pointer transition-colors' : ''
      }`}
    >
      <div className="text-xs text-zinc-500">{label}</div>
      <div className={`mt-1 font-mono tabular-nums text-2xl font-semibold ${valueClass}`}>
        {value}
      </div>
    </Tag>
  );
}

export function ModalShell({ title, titleId, onClose, maxWidth = 'max-w-lg', children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 backdrop-blur-[2px] p-4 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${maxWidth} bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden my-auto`}
      >
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-3">
          <h2 id={titleId} className="font-display text-base font-semibold text-zinc-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ProductPhotoField({
  imageUrl,
  onImageUrlChange,
  visualKey,
  previewName,
  uploadingImage,
  onUploadFile,
  uploadLabel = 'Upload Image',
  showHint = false,
}) {
  return (
    <div className="sm:col-span-2">
      <label className="block text-xs font-medium text-zinc-700 mb-1.5">Product Photo</label>
      <div className="flex flex-col sm:flex-row gap-4 p-3 border border-zinc-200 rounded-lg bg-zinc-50">
        <div className="w-full sm:w-40 aspect-[4/3] rounded-md overflow-hidden border border-zinc-200 bg-white shrink-0">
          <ProductVisual
            imageUrl={imageUrl.trim() || undefined}
            visualKey={visualKey}
            name={previewName || 'Product preview'}
          />
        </div>
        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 hover:bg-zinc-100 rounded-lg cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingImage ? 'Uploading...' : uploadLabel}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingImage}
                onChange={(e) => {
                  onUploadFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>
            {imageUrl.trim() && (
              <button
                type="button"
                onClick={() => onImageUrlChange('')}
                className="px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 border border-zinc-200 bg-white rounded-lg cursor-pointer whitespace-nowrap"
              >
                Remove Photo
              </button>
            )}
            <span className="text-[11px] text-zinc-500">JPG, PNG, or WebP (max 2 MB)</span>
          </div>
          <div>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => onImageUrlChange(e.target.value)}
              placeholder="Or paste an image URL (https://... or /uploads/...)"
              className="w-full px-3 py-1.5 text-xs border border-zinc-300 rounded-lg bg-white"
            />
            {showHint && (
              <p className="text-[11px] text-zinc-500 mt-1">
                Leave blank to display the selected architectural studio illustration.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TenureAndCitySelectors({
  selectedTenures,
  onToggleTenure,
  selectedCities,
  onToggleCity,
  allCities,
}) {
  return (
    <>
      <div className="sm:col-span-2">
        <div className="block text-xs font-medium text-zinc-700 mb-1.5">
          Rental Tenure Options (select at least one)
        </div>
        <div className="flex flex-wrap gap-2">
          {TENURE_PLAN_OPTIONS.map((months) => {
            const checked = selectedTenures.includes(months);
            return (
              <label
                key={months}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-lg border cursor-pointer ${
                  checked
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-zinc-300 bg-white text-zinc-700'
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => onToggleTenure(months)}
                />
                <span>{months} months</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="sm:col-span-2">
        <div className="block text-xs font-medium text-zinc-700 mb-1.5">Available Cities</div>
        <div className="flex flex-wrap gap-2">
          {allCities.map((city) => {
            const checked = selectedCities.includes(city);
            return (
              <label
                key={city}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border cursor-pointer ${
                  checked
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-300 bg-white text-zinc-700'
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => onToggleCity(city)}
                />
                <span>{city}</span>
              </label>
            );
          })}
        </div>
      </div>
    </>
  );
}
