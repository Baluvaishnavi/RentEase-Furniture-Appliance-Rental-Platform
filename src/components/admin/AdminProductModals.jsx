import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { api } from '../../lib/api.js';
import {
  ModalShell,
  ProductPhotoField,
  TenureAndCitySelectors,
} from './AdminSharedUi.jsx';
import {
  TENURE_PLAN_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  readAndOptimizeImage,
} from './adminHelpers.js';

function toggleInList(setter, value, minItems = 0, sortNumeric = false) {
  setter((prev) => {
    if (prev.includes(value)) {
      if (prev.length <= minItems) return prev;
      return prev.filter((item) => item !== value);
    }
    const next = [...prev, value];
    return sortNumeric ? next.sort((a, b) => a - b) : next;
  });
}

export function DeleteProductModal({ product, busy, onClose, onConfirm }) {
  if (!product) return null;

  return (
    <ModalShell
      title="Remove Catalog Item"
      titleId="delete-product-title"
      onClose={onClose}
      maxWidth="max-w-sm"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-start gap-2.5 text-xs text-zinc-600 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Delete <strong className="text-zinc-900">{product.name}</strong> from inventory? Items
            with active customer rentals cannot be deleted (hide them instead).
          </span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {busy ? 'Deleting...' : 'Delete Item'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function AddProductModal({
  open,
  presetCategory = 'Furniture',
  allCityOptions,
  token,
  onNotify,
  onError,
  onClose,
  onCreate,
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(presetCategory);
  const [subCategory, setSubCategory] = useState('Living Room');
  const [visualKey, setVisualKey] = useState('sofa');
  const [imageUrl, setImageUrl] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [description, setDescription] = useState('');
  const [rent, setRent] = useState('899');
  const [deposit, setDeposit] = useState('1600');
  const [stock, setStock] = useState('10');
  const [cities, setCities] = useState(allCityOptions);
  const [tenures, setTenures] = useState(TENURE_PLAN_OPTIONS);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName('');
    setCategory(presetCategory);
    setSubCategory(
      presetCategory === 'Furniture'
        ? 'Living Room'
        : presetCategory === 'Appliances'
          ? 'Kitchen'
          : 'Full Room Bundle'
    );
    setVisualKey(
      presetCategory === 'Furniture' ? 'sofa' : presetCategory === 'Appliances' ? 'ac' : 'combo'
    );
    setImageUrl('');
    setDimensions('');
    setDescription('');
    setRent('899');
    setDeposit('1600');
    setStock('10');
    setTenures(TENURE_PLAN_OPTIONS);
    setCities(
      allCityOptions.length > 0 ? allCityOptions : ['Chennai', 'Bengaluru', 'Mumbai', 'Hyderabad']
    );
  }, [open, presetCategory, allCityOptions]);

  if (!open) return null;

  async function handleFileUpload(file) {
    if (!file || !token) return;
    onError(null);
    setUploading(true);
    try {
      const dataUrl = await readAndOptimizeImage(file);
      const res = await api.uploadProductImage(token, dataUrl);
      setImageUrl(res.imageUrl);
      onNotify('Product photo uploaded and ready.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreate({
        name,
        category,
        subCategory: subCategory || category,
        description:
          description.trim() ||
          `Quality-verified ${name.trim()} serviced by RentEase technicians with free intra-city relocation.`,
        dimensions: dimensions.trim() || 'Standard Apartment Fit',
        baseMonthlyRent12: Number(rent),
        securityDeposit: Number(deposit),
        stockTotal: Number(stock),
        cities: cities.length > 0 ? cities : ['Chennai'],
        tenureOptions: tenures.length > 0 ? tenures : TENURE_PLAN_OPTIONS,
        visualKey,
        imageUrl: imageUrl.trim() || undefined,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      title="Add New Furniture or Appliance to Inventory"
      titleId="add-furniture-title"
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Furniture / Product Name
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Teakwood 4-Seater Dining Table Set"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              <option value="Furniture">Furniture</option>
              <option value="Appliances">Appliances</option>
              <option value="Combos">Combos</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Sub-Category / Room
            </label>
            <input
              type="text"
              required
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              placeholder="e.g. Dining, Bedroom, Living Room"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Catalog Illustration Style
            </label>
            <select
              value={visualKey}
              onChange={(e) => setVisualKey(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              {VISUAL_STYLE_OPTIONS.map((v) => (
                <option key={v.key} value={v.key}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Dimensions</label>
            <input
              type="text"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="e.g. 150 cm L × 90 cm W × 75 cm H"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <ProductPhotoField
            imageUrl={imageUrl}
            onImageUrlChange={setImageUrl}
            visualKey={visualKey}
            previewName={name || 'New furniture preview'}
            uploadingImage={uploading}
            onUploadFile={handleFileUpload}
            showHint
          />

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Material, finish, seating/capacity, and included setup..."
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-3 gap-3 sm:col-span-2">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                12-mo Rent (₹/mo)
              </label>
              <input
                type="number"
                required
                min={99}
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                required
                min={0}
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Initial Stock Units
              </label>
              <input
                type="number"
                required
                min={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
              />
            </div>
          </div>

          <TenureAndCitySelectors
            selectedTenures={tenures}
            onToggleTenure={(months) => toggleInList(setTenures, months, 1, true)}
            selectedCities={cities}
            onToggleCity={(city) => toggleInList(setCities, city)}
            allCities={allCityOptions}
          />
        </div>

        <div className="pt-3 border-t border-zinc-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {saving ? 'Adding to Catalog...' : 'Publish to Inventory & Storefront'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function EditProductModal({
  product,
  allCityOptions,
  token,
  onNotify,
  onError,
  onClose,
  onSave,
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Furniture');
  const [subCategory, setSubCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [description, setDescription] = useState('');
  const [rent, setRent] = useState('');
  const [deposit, setDeposit] = useState('');
  const [stockTotal, setStockTotal] = useState('');
  const [stockAvailable, setStockAvailable] = useState('');
  const [cities, setCities] = useState([]);
  const [tenures, setTenures] = useState(TENURE_PLAN_OPTIONS);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!product) return;
    setName(product.name);
    setCategory(product.category);
    setSubCategory(product.subCategory);
    setImageUrl(product.imageUrl ?? '');
    setDimensions(product.dimensions);
    setDescription(product.description);
    setRent(String(product.baseMonthlyRent12));
    setDeposit(String(product.securityDeposit));
    setStockTotal(String(product.stockTotal));
    setStockAvailable(String(product.stockAvailable));
    setCities(product.cities);
    setTenures(
      Array.isArray(product.tenureOptions) && product.tenureOptions.length > 0
        ? product.tenureOptions
        : TENURE_PLAN_OPTIONS
    );
  }, [product]);

  if (!product) return null;

  async function handleFileUpload(file) {
    if (!file || !token) return;
    onError(null);
    setUploading(true);
    try {
      const dataUrl = await readAndOptimizeImage(file);
      const res = await api.uploadProductImage(token, dataUrl);
      setImageUrl(res.imageUrl);
      onNotify('Product photo uploaded and ready.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const total = Math.max(0, Number(stockTotal));
      const available = Math.min(total, Math.max(0, Number(stockAvailable)));
      await onSave(product.id, {
        name,
        category,
        subCategory,
        dimensions,
        description,
        baseMonthlyRent12: Number(rent),
        securityDeposit: Number(deposit),
        stockTotal: total,
        stockAvailable: available,
        cities: cities.length > 0 ? cities : product.cities,
        tenureOptions: tenures.length > 0 ? tenures : TENURE_PLAN_OPTIONS,
        imageUrl: imageUrl.trim(),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      title="Edit Inventory Item"
      titleId="edit-furniture-title"
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 mb-1">Item Name</label>
            <input
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              <option value="Furniture">Furniture</option>
              <option value="Appliances">Appliances</option>
              <option value="Combos">Combos</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Sub-Category</label>
            <input
              type="text"
              required
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 mb-1">Dimensions</label>
            <input
              type="text"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <ProductPhotoField
            imageUrl={imageUrl}
            onImageUrlChange={setImageUrl}
            visualKey={product.visualKey}
            previewName={name || product.name}
            uploadingImage={uploading}
            onUploadFile={handleFileUpload}
            uploadLabel="Upload New Image"
          />

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              12-mo Rent (₹/mo)
            </label>
            <input
              type="number"
              required
              min={99}
              value={rent}
              onChange={(e) => setRent(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Security Deposit (₹)
            </label>
            <input
              type="number"
              required
              min={0}
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Available in Warehouse
            </label>
            <input
              type="number"
              required
              min={0}
              value={stockAvailable}
              onChange={(e) => setStockAvailable(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Total Owned Units
            </label>
            <input
              type="number"
              required
              min={0}
              value={stockTotal}
              onChange={(e) => setStockTotal(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>

          <TenureAndCitySelectors
            selectedTenures={tenures}
            onToggleTenure={(months) => toggleInList(setTenures, months, 1, true)}
            selectedCities={cities}
            onToggleCity={(city) => toggleInList(setCities, city)}
            allCities={allCityOptions}
          />
        </div>

        <div className="pt-3 border-t border-zinc-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function AiPricingModal({
  product,
  allCityOptions,
  token,
  onClose,
  onApply,
  onAuthError,
}) {
  const [targetCity, setTargetCity] = useState('Chennai');
  const [seasonContext, setSeasonContext] = useState('Peak Relocation Season');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [applying, setApplying] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (product) {
      setTargetCity(product.cities?.[0] || 'Chennai');
      setRecommendation(null);
      setError(null);
      setLoading(false);
    }
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, [product]);

  if (!product) return null;

  function handleClose() {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    onClose();
  }

  async function handleRun() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 11000);

    setLoading(true);
    setError(null);
    setRecommendation(null);
    try {
      const res = await api.getAiPricingRecommendation(
        {
          productId: product.id,
          city: targetCity,
          tenureMonths: 12,
          demandContext: seasonContext,
        },
        { signal: controller.signal }
      );
      if (!res || typeof res !== 'object') {
        throw new Error('AI pricing service returned an empty response. Please try again.');
      }
      if (typeof res.error === 'string' && !res.recommendation) {
        throw new Error(res.error);
      }
      if (!res.recommendation || typeof res.recommendation !== 'object') {
        throw new Error(
          'AI pricing service is temporarily unavailable. Please try again in a few seconds.'
        );
      }
      setRecommendation({
        ...res,
        recommendation: {
          ...res.recommendation,
          demandSignal:
            typeof res.recommendation.demandSignal === 'string' &&
            res.recommendation.demandSignal.trim()
              ? res.recommendation.demandSignal.trim()
              : 'Market Balanced',
        },
      });
    } catch (err) {
      if (controller.signal.aborted && !timedOut) return;
      setError(
        timedOut
          ? 'AI pricing took too long to respond. Please try again in a moment.'
          : err instanceof Error
            ? err.message
            : 'Failed to fetch AI pricing.'
      );
    } finally {
      clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  }

  async function handleApply() {
    if (!token || !recommendation?.recommendation) return;
    setApplying(true);
    setError(null);
    try {
      await onApply(product, {
        baseMonthlyRent12: recommendation.recommendation.recommendedMonthlyRentInr,
        securityDeposit: recommendation.recommendation.recommendedDepositInr,
      });
    } catch (err) {
      if (err && typeof err === 'object' && (err.status === 401 || err.status === 403)) {
        onAuthError(err, 'Failed to apply AI price.');
        return;
      }
      setError(err instanceof Error ? err.message : 'Failed to apply AI price.');
    } finally {
      setApplying(false);
    }
  }

  const rec = recommendation?.recommendation;

  return (
    <ModalShell
      title={
        <span className="inline-flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-rose-600" aria-hidden="true" />
          <span>AI Dynamic Pricing · {product.name}</span>
        </span>
      }
      titleId="ai-pricing-title"
      onClose={handleClose}
      maxWidth="max-w-lg"
    >
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Target Market Hub
            </label>
            <select
              value={targetCity}
              onChange={(e) => setTargetCity(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              {allCityOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Demand Context</label>
            <select
              value={seasonContext}
              onChange={(e) => setSeasonContext(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              <option value="Peak Relocation Season">Peak Relocation Season</option>
              <option value="University Move-In">University Move-In</option>
              <option value="Standard Quarter">Standard Quarter</option>
              <option value="Off-Peak Retention Push">Off-Peak Retention Push</option>
            </select>
          </div>
        </div>

        <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center justify-between text-xs">
          <div>
            <div className="text-zinc-500">Current Base Rent & Deposit</div>
            <div className="font-mono font-semibold text-zinc-900 mt-0.5">
              ₹{product.baseMonthlyRent12}/mo · ₹{product.securityDeposit} dep
            </div>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleRun}
            className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg cursor-pointer"
          >
            {loading ? 'Analyzing...' : 'Generate AI Price'}
          </button>
        </div>

        {error && (
          <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
            {error}
          </div>
        )}

        {rec && (
          <div className="p-4 border border-emerald-200 bg-emerald-50/50 rounded-xl space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-900">
                {rec.demandSignal ?? 'Market Balanced'} ({rec.demandMultiplier ?? 1}×)
              </span>
              <span className="font-mono text-emerald-700">
                {rec.confidenceScore ?? 85}% confidence
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-white p-2.5 rounded border border-zinc-200">
                <div className="text-zinc-500">AI 12-mo Rent</div>
                <div className="font-mono font-semibold text-zinc-900 mt-0.5">
                  ₹{rec.recommendedMonthlyRentInr ?? product.baseMonthlyRent12}/mo
                </div>
              </div>
              <div className="bg-white p-2.5 rounded border border-zinc-200">
                <div className="text-zinc-500">AI Deposit</div>
                <div className="font-mono font-semibold text-zinc-900 mt-0.5">
                  ₹{rec.recommendedDepositInr ?? product.securityDeposit}
                </div>
              </div>
              <div className="bg-white p-2.5 rounded border border-zinc-200">
                <div className="text-zinc-500">Resale Value</div>
                <div className="font-mono font-semibold text-zinc-900 mt-0.5">
                  ₹{rec.suggestedResalePriceInr ?? product.baseMonthlyRent12 * 18}
                </div>
              </div>
            </div>

            <p className="text-xs text-zinc-700 leading-relaxed">{rec.pricingRationale ?? ''}</p>

            <button
              type="button"
              disabled={applying}
              onClick={handleApply}
              className="w-full py-2.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              {applying ? 'Updating Catalog...' : 'Apply AI Rent & Deposit to Catalog'}
            </button>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export function AddResaleModal({
  open,
  initialProduct,
  allCityOptions,
  onClose,
  onCreate,
}) {
  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Furniture');
  const [subCategory, setSubCategory] = useState('Living Room');
  const [conditionGrade, setConditionGrade] = useState('Mint');
  const [ageMonths, setAgeMonths] = useState('8');
  const [warrantyMonths, setWarrantyMonths] = useState('12');
  const [mrpInr, setMrpInr] = useState('24990');
  const [priceInr, setPriceInr] = useState('13990');
  const [stock, setStock] = useState('2');
  const [notes, setNotes] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [visualKey, setVisualKey] = useState('sofa');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAgeMonths('8');
    setWarrantyMonths('12');
    if (initialProduct) {
      setProductId(initialProduct.id);
      setName(`${initialProduct.name} (Refurbished)`);
      setCategory(initialProduct.category);
      setSubCategory(initialProduct.subCategory);
      setConditionGrade('Mint');
      setMrpInr(String(initialProduct.baseMonthlyRent12 * 32));
      setPriceInr(String(initialProduct.baseMonthlyRent12 * 17));
      setStock('1');
      setImageUrl(initialProduct.imageUrl || '');
      setVisualKey(initialProduct.visualKey || 'sofa');
      setNotes('40-point technician inspection, deep sanitized & ready for resale.');
    } else {
      setProductId('');
      setName('');
      setCategory('Furniture');
      setSubCategory('Living Room');
      setConditionGrade('Mint');
      setMrpInr('24990');
      setPriceInr('13990');
      setStock('2');
      setImageUrl('');
      setVisualKey('sofa');
      setNotes('Technician inspected, sanitized, and warranty-backed.');
    }
  }, [open, initialProduct]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreate({
        productId,
        name,
        category,
        subCategory,
        conditionGrade,
        ageMonths: Number(ageMonths),
        warrantyMonths: Number(warrantyMonths),
        originalMrpInr: Number(mrpInr),
        resalePriceInr: Number(priceInr),
        stockAvailable: Number(stock),
        cities: allCityOptions.length > 0 ? allCityOptions : ['Chennai'],
        imageUrl: imageUrl.trim() || undefined,
        visualKey,
        inspectionNotes: notes,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      title="List Refurbished Unit in Resale Marketplace"
      titleId="add-resale-title"
      onClose={onClose}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Unit Name</label>
          <input
            type="text"
            required
            minLength={3}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Oslo 3-Seater Charcoal Sofa (Refurbished)"
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              <option value="Furniture">Furniture</option>
              <option value="Appliances">Appliances</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Condition Grade</label>
            <select
              value={conditionGrade}
              onChange={(e) => setConditionGrade(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              <option value="Mint">Mint</option>
              <option value="Gently Used">Gently Used</option>
              <option value="Refurbished">Refurbished</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Original MRP (₹)</label>
            <input
              type="number"
              required
              min={999}
              value={mrpInr}
              onChange={(e) => setMrpInr(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Resale Price (₹)</label>
            <input
              type="number"
              required
              min={499}
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Warranty (months)</label>
            <input
              type="number"
              required
              min={3}
              value={warrantyMonths}
              onChange={(e) => setWarrantyMonths(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Stock Available</label>
            <input
              type="number"
              required
              min={1}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Inspection & Refurbishment Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
        >
          {saving ? 'Publishing...' : 'Publish to Resale Store'}
        </button>
      </form>
    </ModalShell>
  );
}
