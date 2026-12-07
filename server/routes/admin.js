import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { requireAdmin } from '../auth.js';
import {
  computeAdminKPIs,
  deleteProductDoc,
  findProductById,
  findUserById,
  getSnapshot,
  hasActiveOrdersForProduct,
  insertProduct,
  insertResaleItem,
  insertServiceArea,
  listServiceAreas,
  updateOrderDoc,
  updateProductDoc,
  updateResaleItemDoc,
  updateResaleOrderDoc,
  updateServiceAreaDoc,
  updateTicketDoc,
  updateUserDoc,
} from '../store.js';
import { sanitizeImageUrl, toPublicUser, UPLOAD_DIR } from '../helpers.js';

const VALID_CATEGORIES = ['Furniture', 'Appliances', 'Combos'];
const VALID_VISUAL_KEYS = ['bed', 'sofa', 'desk', 'dining', 'wardrobe', 'fridge', 'washer', 'tv', 'ac', 'combo'];
const ALLOWED_TENURES = [3, 6, 12, 24];

export function createAdminRouter() {
  const router = express.Router();

  router.get('/overview', requireAdmin, async (_req, res, next) => {
    try {
      const snapshot = await getSnapshot();
      res.json({
        kpis: computeAdminKPIs(snapshot),
        products: snapshot.products,
        orders: snapshot.orders,
        tickets: snapshot.tickets,
        serviceAreas: snapshot.serviceAreas,
        resaleItems: snapshot.resaleItems ?? [],
        resaleOrders: snapshot.resaleOrders ?? [],
        users: snapshot.users.map(toPublicUser),
        businessProfile: snapshot.businessProfile,
      });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/upload-image',
    express.json({ limit: '4mb' }),
    requireAdmin,
    (req, res) => {
      const { dataUrl } = req.body ?? {};
      if (typeof dataUrl !== 'string') {
        res.status(400).json({ error: 'Image payload is required.' });
        return;
      }
      const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
      if (!match) {
        res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are supported.' });
        return;
      }

      const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
        res.status(400).json({ error: 'Image must be smaller than 2 MB.' });
        return;
      }

      const filename = `prod-${crypto.randomUUID()}.${ext}`;
      const targetPath = path.resolve(UPLOAD_DIR, filename);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }
      fs.writeFileSync(targetPath, buffer);
      res.status(201).json({ imageUrl: `/uploads/${filename}` });
    }
  );

  router.post('/products', requireAdmin, async (req, res, next) => {
    try {
      const {
        name,
        category,
        subCategory,
        description,
        dimensions,
        baseMonthlyRent12,
        securityDeposit,
        stockTotal,
        cities,
        visualKey,
        imageUrl,
        highlights,
        tenureOptions,
      } = req.body ?? {};

      if (
        typeof name !== 'string' ||
        name.trim().length < 3 ||
        !VALID_CATEGORIES.includes(category) ||
        typeof baseMonthlyRent12 !== 'number' ||
        baseMonthlyRent12 < 99 ||
        typeof securityDeposit !== 'number' ||
        securityDeposit < 0 ||
        typeof stockTotal !== 'number' ||
        stockTotal < 1
      ) {
        res.status(400).json({ error: 'Valid name, category, monthly rent, deposit, and stock count are required.' });
        return;
      }

      const safeImageUrl = sanitizeImageUrl(imageUrl);
      if (typeof imageUrl === 'string' && imageUrl.trim() && !safeImageUrl) {
        res.status(400).json({ error: 'Image URL must be an http(s) URL or uploaded image path.' });
        return;
      }

      const idSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40);

      const parsedTenures = Array.isArray(tenureOptions)
        ? [...new Set(tenureOptions.map(Number).filter((t) => ALLOWED_TENURES.includes(t)))].sort((a, b) => a - b)
        : [];

      const fallbackVisual = category === 'Furniture' ? 'desk' : category === 'Appliances' ? 'ac' : 'combo';
      const resolvedVisual =
        typeof visualKey === 'string' && VALID_VISUAL_KEYS.includes(visualKey) ? visualKey : fallbackVisual;

      const newProduct = {
        id: `${idSlug}-${crypto.randomBytes(2).toString('hex')}`,
        name: name.trim().slice(0, 90),
        category,
        subCategory: typeof subCategory === 'string' && subCategory.trim() ? subCategory.trim().slice(0, 40) : category,
        description:
          typeof description === 'string' && description.trim()
            ? description.trim().slice(0, 400)
            : 'Quality-verified rental unit serviced by RentEase technicians.',
        dimensions: typeof dimensions === 'string' && dimensions.trim() ? dimensions.trim().slice(0, 80) : 'Standard Urban Fit',
        highlights:
          Array.isArray(highlights) && highlights.length > 0
            ? highlights.map((h) => String(h).trim()).filter(Boolean).slice(0, 4)
            : ['Quality verified', 'Free maintenance', 'Flexible tenure'],
        baseMonthlyRent12: Math.round(baseMonthlyRent12),
        securityDeposit: Math.round(securityDeposit),
        tenureOptions: parsedTenures.length > 0 ? parsedTenures : ALLOWED_TENURES,
        stockTotal: Math.round(stockTotal),
        stockAvailable: Math.round(stockTotal),
        ...(safeImageUrl ? { imageUrl: safeImageUrl } : {}),
        visualKey: resolvedVisual,
        cities:
          Array.isArray(cities) && cities.length > 0
            ? cities.map((c) => String(c).trim()).filter(Boolean)
            : ['Chennai', 'Bengaluru', 'Mumbai', 'Hyderabad', 'Singapore'],
        active: true,
        rating: 4.8,
        rentedCount: 0,
      };

      await insertProduct(newProduct);
      res.status(201).json({ product: newProduct });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/products/:id', requireAdmin, async (req, res, next) => {
    try {
      const productId = String(req.params.id);
      const existing = await findProductById(productId);
      if (!existing) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      const {
        name,
        category,
        subCategory,
        description,
        dimensions,
        baseMonthlyRent12,
        securityDeposit,
        stockAvailable,
        stockTotal,
        cities,
        imageUrl,
        tenureOptions,
        active,
      } = req.body ?? {};

      const patch = {};
      if (typeof name === 'string' && name.trim().length >= 3) patch.name = name.trim().slice(0, 90);
      if (typeof category === 'string' && VALID_CATEGORIES.includes(category)) patch.category = category;
      if (typeof subCategory === 'string' && subCategory.trim()) patch.subCategory = subCategory.trim().slice(0, 40);
      if (typeof description === 'string' && description.trim()) patch.description = description.trim().slice(0, 400);
      if (typeof dimensions === 'string' && dimensions.trim()) patch.dimensions = dimensions.trim().slice(0, 80);

      if (typeof imageUrl === 'string') {
        if (!imageUrl.trim()) {
          patch.imageUrl = '';
        } else {
          const safeUrl = sanitizeImageUrl(imageUrl);
          if (!safeUrl) {
            res.status(400).json({ error: 'Image URL must be an http(s) URL or uploaded image path.' });
            return;
          }
          patch.imageUrl = safeUrl;
        }
      }

      if (typeof baseMonthlyRent12 === 'number' && baseMonthlyRent12 >= 99) {
        patch.baseMonthlyRent12 = Math.round(baseMonthlyRent12);
      }
      if (typeof securityDeposit === 'number' && securityDeposit >= 0) {
        patch.securityDeposit = Math.round(securityDeposit);
      }

      const nextStockTotal =
        typeof stockTotal === 'number' && stockTotal >= 0 ? Math.round(stockTotal) : existing.stockTotal;
      if (typeof stockTotal === 'number' && stockTotal >= 0) {
        patch.stockTotal = nextStockTotal;
      }
      if (typeof stockAvailable === 'number' && stockAvailable >= 0) {
        patch.stockAvailable = Math.min(nextStockTotal, Math.round(stockAvailable));
      }
      if (Array.isArray(cities) && cities.length > 0) {
        patch.cities = cities.map((c) => String(c).trim()).filter(Boolean);
      }
      if (tenureOptions !== undefined) {
        if (!Array.isArray(tenureOptions)) {
          res.status(400).json({ error: 'tenureOptions must be an array of valid durations.' });
          return;
        }
        const parsedTenures = [...new Set(tenureOptions.map(Number).filter((t) => ALLOWED_TENURES.includes(t)))].sort(
          (a, b) => a - b
        );
        if (parsedTenures.length === 0) {
          res.status(400).json({ error: 'Select at least one valid tenure option (3, 6, 12, or 24 months).' });
          return;
        }
        patch.tenureOptions = parsedTenures;
      }
      if (typeof active === 'boolean') {
        patch.active = active;
      }

      const updated = await updateProductDoc(productId, patch);
      res.json({ product: updated });
    } catch (err) {
      next(err);
    }
  });

  router.post('/products/:id/apply-ai-price', requireAdmin, async (req, res, next) => {
    try {
      const productId = String(req.params.id);
      const { baseMonthlyRent12, securityDeposit } = req.body ?? {};
      if (typeof baseMonthlyRent12 !== 'number' || baseMonthlyRent12 < 99) {
        res.status(400).json({ error: 'Valid AI-recommended monthly rent (>= 99 INR) is required.' });
        return;
      }
      const patch = { baseMonthlyRent12: Math.round(baseMonthlyRent12) };
      if (typeof securityDeposit === 'number' && securityDeposit >= 0) {
        patch.securityDeposit = Math.round(securityDeposit);
      }
      const updated = await updateProductDoc(productId, patch);
      if (!updated) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/products/:id', requireAdmin, async (req, res, next) => {
    try {
      const productId = String(req.params.id);
      if (await hasActiveOrdersForProduct(productId)) {
        res.status(409).json({
          error: 'This item has active customer rentals. Hide it from the storefront instead of deleting.',
        });
        return;
      }
      const deleted = await deleteProductDoc(productId);
      if (!deleted) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.post('/resale', requireAdmin, async (req, res, next) => {
    try {
      const {
        productId,
        name,
        category,
        subCategory,
        conditionGrade,
        ageMonths,
        warrantyMonths,
        originalMrpInr,
        resalePriceInr,
        stockAvailable,
        cities,
        imageUrl,
        visualKey,
        dimensions,
        inspectionNotes,
      } = req.body ?? {};

      const validConditions = ['Mint', 'Gently Used', 'Refurbished'];
      if (
        typeof name !== 'string' ||
        name.trim().length < 3 ||
        !VALID_CATEGORIES.includes(category) ||
        !validConditions.includes(conditionGrade) ||
        typeof originalMrpInr !== 'number' ||
        typeof resalePriceInr !== 'number' ||
        resalePriceInr < 499 ||
        typeof stockAvailable !== 'number' ||
        stockAvailable < 1
      ) {
        res.status(400).json({ error: 'Valid item name, category, condition grade, pricing, and stock are required.' });
        return;
      }

      const safeImageUrl = sanitizeImageUrl(imageUrl);
      const newResale = {
        id: `RSL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        productId: typeof productId === 'string' ? productId : '',
        name: name.trim().slice(0, 90),
        category,
        subCategory: typeof subCategory === 'string' && subCategory.trim() ? subCategory.trim().slice(0, 40) : category,
        conditionGrade,
        ageMonths: Math.max(1, Math.round(Number(ageMonths) || 9)),
        warrantyMonths: Math.max(3, Math.round(Number(warrantyMonths) || 6)),
        originalMrpInr: Math.max(Math.round(resalePriceInr), Math.round(originalMrpInr)),
        resalePriceInr: Math.round(resalePriceInr),
        stockAvailable: Math.round(stockAvailable),
        cities:
          Array.isArray(cities) && cities.length > 0
            ? cities.map((c) => String(c).trim()).filter(Boolean)
            : ['Chennai', 'Bengaluru', 'Mumbai', 'Singapore', 'Dubai', 'London'],
        ...(safeImageUrl ? { imageUrl: safeImageUrl } : {}),
        visualKey: typeof visualKey === 'string' ? visualKey : 'sofa',
        dimensions: typeof dimensions === 'string' && dimensions.trim() ? dimensions.trim() : 'Standard Fit',
        inspectionNotes:
          typeof inspectionNotes === 'string' && inspectionNotes.trim()
            ? inspectionNotes.trim().slice(0, 260)
            : '40-point technician refurbishment & sanitization completed.',
        active: true,
        createdAt: new Date().toISOString(),
      };

      await insertResaleItem(newResale);
      res.status(201).json({ item: newResale });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/resale/:id', requireAdmin, async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const { resalePriceInr, stockAvailable, active, conditionGrade, inspectionNotes } = req.body ?? {};
      const patch = {};
      if (typeof resalePriceInr === 'number' && resalePriceInr >= 499) patch.resalePriceInr = Math.round(resalePriceInr);
      if (typeof stockAvailable === 'number' && stockAvailable >= 0) patch.stockAvailable = Math.round(stockAvailable);
      if (typeof active === 'boolean') patch.active = active;
      if (['Mint', 'Gently Used', 'Refurbished'].includes(conditionGrade)) patch.conditionGrade = conditionGrade;
      if (typeof inspectionNotes === 'string' && inspectionNotes.trim()) {
        patch.inspectionNotes = inspectionNotes.trim().slice(0, 260);
      }

      const updated = await updateResaleItemDoc(id, patch);
      if (!updated) {
        res.status(404).json({ error: 'Resale item not found.' });
        return;
      }
      res.json({ item: updated });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/resale-orders/:id', requireAdmin, async (req, res, next) => {
    try {
      const { status } = req.body ?? {};
      if (!['Scheduled', 'Out for Delivery', 'Delivered'].includes(status)) {
        res.status(400).json({ error: 'Invalid resale order status.' });
        return;
      }
      const updated = await updateResaleOrderDoc(String(req.params.id), { status });
      if (!updated) {
        res.status(404).json({ error: 'Resale order not found.' });
        return;
      }
      res.json({ order: updated });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/orders/:id', requireAdmin, async (req, res, next) => {
    try {
      const validStatuses = [
        'Scheduled',
        'Out for Delivery',
        'Active',
        'Extension Requested',
        'Pickup Scheduled',
        'Returned',
        'Disputed',
      ];
      const { status, damageClaimAmount, damageNotes } = req.body ?? {};
      const patch = { updatedAt: new Date().toISOString() };

      if (typeof status === 'string' && validStatuses.includes(status)) patch.status = status;
      if (typeof damageClaimAmount === 'number' && damageClaimAmount >= 0) {
        patch.damageClaimAmount = Math.round(damageClaimAmount);
      }
      if (typeof damageNotes === 'string') patch.damageNotes = damageNotes.trim().slice(0, 300);

      const updated = await updateOrderDoc(String(req.params.id), patch, patch.status === 'Returned');
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({ order: updated });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/tickets/:id', requireAdmin, async (req, res, next) => {
    try {
      const validStatuses = ['Open', 'Technician Assigned', 'Resolved'];
      const { status, technicianName, resolutionNotes } = req.body ?? {};
      const patch = {};

      if (typeof status === 'string' && validStatuses.includes(status)) {
        patch.status = status;
        if (status === 'Resolved') patch.resolvedAt = new Date().toISOString();
      }
      if (typeof technicianName === 'string' && technicianName.trim()) {
        patch.technicianName = technicianName.trim().slice(0, 80);
      }
      if (typeof resolutionNotes === 'string') patch.resolutionNotes = resolutionNotes.trim().slice(0, 300);

      const updated = await updateTicketDoc(String(req.params.id), patch);
      if (!updated) {
        res.status(404).json({ error: 'Ticket not found.' });
        return;
      }
      res.json({ ticket: updated });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/service-areas/:id', requireAdmin, async (req, res, next) => {
    try {
      const { active, deliveryFee, slaDays, crossBorderFeeInr } = req.body ?? {};
      const patch = {};
      if (typeof active === 'boolean') patch.active = active;
      if (typeof deliveryFee === 'number' && deliveryFee >= 0) patch.deliveryFee = Math.round(deliveryFee);
      if (typeof slaDays === 'number' && slaDays >= 1) patch.slaDays = Math.round(slaDays);
      if (typeof crossBorderFeeInr === 'number' && crossBorderFeeInr >= 0) {
        patch.crossBorderFeeInr = Math.round(crossBorderFeeInr);
      }

      const updated = await updateServiceAreaDoc(String(req.params.id), patch);
      if (!updated) {
        res.status(404).json({ error: 'Service area not found.' });
        return;
      }
      res.json({ serviceArea: updated });
    } catch (err) {
      next(err);
    }
  });

  router.post('/service-areas', requireAdmin, async (req, res, next) => {
    try {
      const {
        city,
        country,
        currency,
        currencySymbol,
        exchangeRateFromInr,
        hubName,
        pincodePrefixes,
        postalRegex,
        postalHint,
        deliveryFee,
        freeDeliveryAbove,
        crossBorderFeeInr,
        slaDays,
      } = req.body ?? {};

      if (typeof city !== 'string' || city.trim().length < 2 || typeof hubName !== 'string' || !hubName.trim()) {
        res.status(400).json({ error: 'City and fulfillment hub name are required.' });
        return;
      }
      const cleanCountry = typeof country === 'string' && country.trim() ? country.trim() : 'India';
      const isCrossBorder = cleanCountry.toLowerCase() !== 'india';

      const area = {
        id: `area-${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        city: city.trim(),
        country: cleanCountry,
        currency: typeof currency === 'string' && currency.trim() ? currency.trim().toUpperCase().slice(0, 5) : 'INR',
        currencySymbol: typeof currencySymbol === 'string' && currencySymbol.trim() ? currencySymbol.trim().slice(0, 6) : '₹',
        exchangeRateFromInr:
          typeof exchangeRateFromInr === 'number' && exchangeRateFromInr > 0 ? Number(exchangeRateFromInr) : 1,
        hubName: hubName.trim(),
        pincodePrefixes:
          Array.isArray(pincodePrefixes) && pincodePrefixes.length > 0
            ? pincodePrefixes.map((p) => String(p).trim()).filter(Boolean)
            : [],
        postalRegex: typeof postalRegex === 'string' && postalRegex.trim() ? postalRegex.trim() : '^[A-Za-z0-9\\s-]{3,12}$',
        postalHint: typeof postalHint === 'string' && postalHint.trim() ? postalHint.trim() : 'Postal / ZIP code',
        deliveryFee: typeof deliveryFee === 'number' ? Math.round(deliveryFee) : isCrossBorder ? 1400 : 399,
        freeDeliveryAbove: typeof freeDeliveryAbove === 'number' ? Math.round(freeDeliveryAbove) : isCrossBorder ? 3000 : 1500,
        crossBorderFeeInr: typeof crossBorderFeeInr === 'number' ? Math.round(crossBorderFeeInr) : isCrossBorder ? 950 : 0,
        isCrossBorder,
        slaDays: typeof slaDays === 'number' ? Math.round(slaDays) : isCrossBorder ? 4 : 2,
        active: true,
      };
      await insertServiceArea(area);
      res.status(201).json({ serviceArea: area });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/users/:id', requireAdmin, async (req, res, next) => {
    try {
      const userId = String(req.params.id);
      const existing = await findUserById(userId);
      if (!existing) {
        res.status(404).json({ error: 'Customer account not found.' });
        return;
      }

      const { status, city } = req.body ?? {};
      const patch = {};

      if (status !== undefined) {
        if (status !== 'Active' && status !== 'Suspended') {
          res.status(400).json({ error: 'User status must be Active or Suspended.' });
          return;
        }
        patch.status = status;
      }

      if (city !== undefined) {
        if (typeof city !== 'string' || !city.trim()) {
          res.status(400).json({ error: 'Valid hub city is required.' });
          return;
        }
        const areas = await listServiceAreas();
        const matchedArea = areas.find((a) => a.city.toLowerCase() === city.trim().toLowerCase());
        if (!matchedArea) {
          res.status(400).json({ error: 'Selected city does not match a configured service hub.' });
          return;
        }
        patch.city = matchedArea.city;
      }

      if (Object.keys(patch).length === 0) {
        res.status(400).json({ error: 'Provide status or city to update.' });
        return;
      }

      const updated = await updateUserDoc(userId, patch);
      res.json({ user: toPublicUser(updated) });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
