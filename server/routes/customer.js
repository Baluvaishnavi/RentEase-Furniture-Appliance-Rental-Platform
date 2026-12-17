import express from 'express';
import { calculateTenureRent, convertFromInr } from '../../shared/pricing.js';
import { requireAuth } from '../auth.js';
import {
  findOrderById,
  findResaleItemById,
  findUserById,
  insertTicket,
  listOrdersByUser,
  listProducts,
  listResaleOrdersByUser,
  listServiceAreas,
  listTicketsByUser,
  purchaseResaleItem,
  reserveStockAndCreateOrder,
  updateOrderDoc,
} from '../store.js';
import { addMonthsIso, validatePostalCode } from '../helpers.js';

export function createCustomerRouter() {
  const router = express.Router();

  router.get('/rentals/mine', requireAuth, async (req, res, next) => {
    try {
      const userId = req.auth.sub;
      const [orders, tickets, resaleOrders] = await Promise.all([
        listOrdersByUser(userId),
        listTicketsByUser(userId),
        listResaleOrdersByUser(userId),
      ]);
      res.json({ orders, tickets, resaleOrders });
    } catch (err) {
      next(err);
    }
  });

  router.post('/rentals', requireAuth, async (req, res, next) => {
    try {
      const { city, pincode, address, deliveryDate, items } = req.body ?? {};
      if (
        typeof city !== 'string' ||
        typeof pincode !== 'string' ||
        typeof address !== 'string' ||
        typeof deliveryDate !== 'string' ||
        !Array.isArray(items) ||
        items.length === 0
      ) {
        res.status(400).json({ error: 'Delivery city, postal code, address, date, and at least one item are required.' });
        return;
      }
      if (address.trim().length < 8) {
        res.status(400).json({ error: 'Please enter a complete street/apartment delivery address.' });
        return;
      }

      const [user, allAreas, allProducts] = await Promise.all([
        findUserById(req.auth.sub),
        listServiceAreas(),
        listProducts(),
      ]);

      if (!user) {
        res.status(404).json({ error: 'Customer profile not found.' });
        return;
      }
      if (user.status === 'Suspended') {
        res.status(403).json({ error: 'Your account is suspended and cannot place new rental orders.' });
        return;
      }

      const area = allAreas.find((a) => a.city.toLowerCase() === city.trim().toLowerCase() && a.active);
      if (!area) {
        res.status(400).json({ error: 'Selected city is not currently serviceable.' });
        return;
      }

      const postalCheck = validatePostalCode(area, pincode);
      if (!postalCheck.valid) {
        res.status(400).json({ error: postalCheck.message });
        return;
      }

      const orderItems = [];
      let maxTenureMonths = 3;

      for (const rawItem of items) {
        const productId = typeof rawItem?.productId === 'string' ? rawItem.productId : '';
        const quantity = Number(rawItem?.quantity);
        const tenureMonths = Number(rawItem?.tenureMonths);

        if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 5) {
          res.status(400).json({ error: 'Invalid item quantity (must be between 1 and 5).' });
          return;
        }
        const product = allProducts.find((p) => p.id === productId && p.active);
        if (!product) {
          res.status(404).json({ error: `Product ${productId} is unavailable.` });
          return;
        }
        if (!Array.isArray(product.cities) || !product.cities.includes(area.city)) {
          res.status(400).json({ error: `${product.name} is not available for delivery in ${area.city}.` });
          return;
        }
        if (!product.tenureOptions.includes(tenureMonths)) {
          res.status(400).json({ error: `Invalid rental tenure for ${product.name}.` });
          return;
        }
        if (product.stockAvailable < quantity) {
          res.status(409).json({ error: `Insufficient stock for ${product.name}. Available: ${product.stockAvailable}.` });
          return;
        }

        const pricing = calculateTenureRent(product.baseMonthlyRent12, tenureMonths);
        orderItems.push({
          productId: product.id,
          productName: product.name,
          category: product.category,
          tenureMonths,
          quantity,
          monthlyRentInr: pricing.monthlyRent,
          monthlyRent: convertFromInr(pricing.monthlyRent, area),
          securityDepositInr: product.securityDeposit,
          securityDeposit: convertFromInr(product.securityDeposit, area),
        });
        if (tenureMonths > maxTenureMonths) {
          maxTenureMonths = tenureMonths;
        }
      }

      const monthlyTotalInr = orderItems.reduce((sum, i) => sum + i.monthlyRentInr * i.quantity, 0);
      const monthlyTotal = orderItems.reduce((sum, i) => sum + i.monthlyRent * i.quantity, 0);
      const depositTotalInr = orderItems.reduce((sum, i) => sum + i.securityDepositInr * i.quantity, 0);
      const depositTotal = orderItems.reduce((sum, i) => sum + i.securityDeposit * i.quantity, 0);
      const deliveryFeeInr = monthlyTotalInr >= area.freeDeliveryAbove ? 0 : area.deliveryFee;
      const crossBorderFeeInr = area.isCrossBorder ? area.crossBorderFeeInr || 0 : 0;
      const nowIso = new Date().toISOString();

      const newOrder = {
        id: `ORD-${Math.floor(261200 + Math.random() * 8800)}`,
        userId: user.id,
        customerName: user.name,
        customerEmail: user.email,
        city: area.city,
        country: area.country || 'India',
        currency: area.currency || 'INR',
        currencySymbol: area.currencySymbol || '₹',
        pincode: postalCheck.code,
        address: address.trim().slice(0, 220),
        deliveryDate: deliveryDate.trim(),
        items: orderItems,
        monthlyTotalInr,
        monthlyTotal,
        depositTotalInr,
        depositTotal,
        deliveryFee: convertFromInr(deliveryFeeInr, area),
        crossBorderFee: convertFromInr(crossBorderFeeInr, area),
        status: 'Scheduled',
        startDate: deliveryDate.trim(),
        endDate: addMonthsIso(deliveryDate.trim(), maxTenureMonths),
        damageClaimAmount: 0,
        damageNotes: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const reserved = await reserveStockAndCreateOrder(newOrder);
      if (!reserved.ok) {
        res.status(reserved.status).json({ error: reserved.error });
        return;
      }

      res.status(201).json({ order: newOrder });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/rentals/:id/action', requireAuth, async (req, res, next) => {
    try {
      const order = await findOrderById(String(req.params.id));
      if (!order || order.userId !== req.auth.sub) {
        res.status(404).json({ error: 'Rental order not found.' });
        return;
      }

      const { action, extraMonths } = req.body ?? {};
      if (action === 'extend') {
        const months = Number(extraMonths);
        if (![3, 6, 12].includes(months)) {
          res.status(400).json({ error: 'Select a valid extension period (3, 6, or 12 months).' });
          return;
        }
        if (order.status === 'Returned' || order.status === 'Disputed') {
          res.status(400).json({ error: 'Cannot extend a returned or disputed order.' });
          return;
        }
        const updated = await updateOrderDoc(order.id, {
          endDate: addMonthsIso(order.endDate, months),
          status: 'Extension Requested',
          updatedAt: new Date().toISOString(),
        });
        res.json({ order: updated });
        return;
      }

      if (action === 'schedule_pickup') {
        if (order.status === 'Returned') {
          res.status(400).json({ error: 'Order has already been returned.' });
          return;
        }
        const updated = await updateOrderDoc(order.id, {
          status: 'Pickup Scheduled',
          updatedAt: new Date().toISOString(),
        });
        res.json({ order: updated });
        return;
      }

      res.status(400).json({ error: 'Unsupported rental action.' });
    } catch (err) {
      next(err);
    }
  });

  router.post('/maintenance', requireAuth, async (req, res, next) => {
    try {
      const { orderId, productName, issueType, description, preferredSlot } = req.body ?? {};
      const validTypes = ['Repair', 'Replacement', 'Relocation', 'Inspection'];

      if (
        typeof orderId !== 'string' ||
        typeof productName !== 'string' ||
        !validTypes.includes(issueType) ||
        typeof description !== 'string' ||
        description.trim().length < 6
      ) {
        res.status(400).json({ error: 'Provide order ID, product, issue type, and description (min 6 chars).' });
        return;
      }

      const order = await findOrderById(orderId);
      if (!order || order.userId !== req.auth.sub) {
        res.status(404).json({ error: 'Matching rental order not found for your account.' });
        return;
      }

      const ticket = {
        id: `TKT-${Math.floor(9100 + Math.random() * 899)}`,
        orderId: order.id,
        userId: order.userId,
        customerName: order.customerName,
        productName: productName.trim().slice(0, 120),
        city: order.city,
        issueType,
        description: description.trim().slice(0, 500),
        preferredSlot:
          typeof preferredSlot === 'string' && preferredSlot.trim()
            ? preferredSlot.trim()
            : 'Morning (9 AM - 12 PM)',
        status: 'Open',
        technicianName: 'Pending Dispatch',
        resolutionNotes: '',
        createdAt: new Date().toISOString(),
      };

      await insertTicket(ticket);
      res.status(201).json({ ticket });
    } catch (err) {
      next(err);
    }
  });

  router.post('/resale/buy', requireAuth, async (req, res, next) => {
    try {
      const { resaleItemId, city, pincode, address } = req.body ?? {};
      if (
        typeof resaleItemId !== 'string' ||
        typeof city !== 'string' ||
        typeof pincode !== 'string' ||
        typeof address !== 'string' ||
        address.trim().length < 8
      ) {
        res.status(400).json({ error: 'Item ID, delivery city, postal code, and complete address are required.' });
        return;
      }

      const [user, allAreas, item] = await Promise.all([
        findUserById(req.auth.sub),
        listServiceAreas(),
        findResaleItemById(resaleItemId),
      ]);

      if (!user) {
        res.status(404).json({ error: 'Customer profile not found. Sign in with a customer account.' });
        return;
      }
      if (user.status === 'Suspended') {
        res.status(403).json({ error: 'Your account is suspended. Contact RentEase support.' });
        return;
      }
      if (!item || !item.active) {
        res.status(404).json({ error: 'Selected refurbished item is unavailable.' });
        return;
      }

      const area = allAreas.find((a) => a.city.toLowerCase() === city.trim().toLowerCase() && a.active);
      if (!area) {
        res.status(400).json({ error: 'Selected city is not currently serviceable.' });
        return;
      }

      const check = validatePostalCode(area, pincode);
      if (!check.valid) {
        res.status(400).json({ error: check.message });
        return;
      }

      const deliveryFeeInr = area.isCrossBorder ? area.deliveryFee : 0;
      const crossBorderFeeInr = area.isCrossBorder ? area.crossBorderFeeInr || 0 : 0;
      const totalAmountInr = item.resalePriceInr + deliveryFeeInr + crossBorderFeeInr;

      const newResaleOrder = {
        id: `RORD-${Math.floor(81100 + Math.random() * 18000)}`,
        userId: user.id,
        customerName: user.name,
        customerEmail: user.email,
        resaleItemId: item.id,
        itemName: item.name,
        conditionGrade: item.conditionGrade,
        warrantyMonths: item.warrantyMonths,
        city: area.city,
        country: area.country || 'India',
        pincode: check.code,
        address: address.trim().slice(0, 220),
        currency: area.currency || 'INR',
        currencySymbol: area.currencySymbol || '₹',
        totalAmountLocal: convertFromInr(totalAmountInr, area),
        totalAmountInr,
        status: 'Scheduled',
        createdAt: new Date().toISOString(),
      };

      const purchased = await purchaseResaleItem(item.id, newResaleOrder);
      if (!purchased.ok) {
        res.status(purchased.status).json({ error: purchased.error });
        return;
      }

      res.status(201).json({ order: newResaleOrder, item: purchased.item });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
