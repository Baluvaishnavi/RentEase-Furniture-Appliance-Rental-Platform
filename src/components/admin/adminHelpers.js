export const TENURE_PLAN_OPTIONS = [3, 6, 12, 24];

export const VISUAL_STYLE_OPTIONS = [
  { key: 'bed', label: 'Bed / Bedroom' },
  { key: 'sofa', label: 'Sofa / Lounge' },
  { key: 'desk', label: 'Study Desk / Table' },
  { key: 'dining', label: 'Dining Table Set' },
  { key: 'wardrobe', label: 'Wardrobe / Storage' },
  { key: 'fridge', label: 'Refrigerator' },
  { key: 'washer', label: 'Washing Machine' },
  { key: 'tv', label: 'Smart TV' },
  { key: 'ac', label: 'Air Conditioner / Appliance' },
  { key: 'combo', label: 'Multi-Piece Combo' },
];

export function getOrderTone(status) {
  if (status === 'Active' || status === 'Scheduled') return 'text-emerald-700';
  if (status === 'Disputed') return 'text-rose-700';
  if (status === 'Returned') return 'text-zinc-500';
  return 'text-amber-700';
}

function escapeCsvCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function readAndOptimizeImage(file) {
  const allowed = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
  if (!allowed.has(file.type)) {
    throw new Error('Please choose a JPG, PNG, or WebP image file.');
  }

  if (file.size <= 1_400_000) {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Could not read image file.'));
      };
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });
  }

  return await new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1200;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Unable to process image in browser.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Selected image could not be decoded.'));
    };
    img.src = objectUrl;
  });
}

export function exportOperationsCsv(overview) {
  const rows = [];
  const pushRow = (...cells) => rows.push(cells.map(escapeCsvCell).join(','));

  pushRow('RentEase Operations & Analytics Report');
  pushRow('Generated At', new Date().toISOString());
  pushRow('');

  pushRow('SECTION 1: EXECUTIVE KPI SUMMARY');
  pushRow('Metric', 'Value');
  pushRow('Active Rentals', overview.kpis.activeRentals);
  pushRow('Monthly Recurring Revenue (INR)', overview.kpis.mrr);
  pushRow('Inventory Utilization (%)', overview.kpis.utilizationRate);
  pushRow('Customer Retention (%)', overview.kpis.retentionRate);
  pushRow('Avg Maintenance Resolution (Hours)', overview.kpis.avgResolutionHours);
  pushRow('Open Maintenance Tickets', overview.kpis.openTickets);
  pushRow('Registered Customers', overview.kpis.totalCustomers);
  pushRow('Disputed / Damage Claims Count', overview.kpis.disputedClaims);
  pushRow('Resale Revenue (INR)', overview.kpis.resaleRevenueInr || 0);
  pushRow('Cross-Border Orders', overview.kpis.crossBorderOrdersCount || 0);
  pushRow('');

  pushRow('SECTION 2: CITY MRR BREAKDOWN');
  pushRow('City', 'Active Orders', 'Monthly Recurring Revenue (INR)');
  for (const c of overview.kpis.cityBreakdown) {
    pushRow(c.city, c.orders, c.mrr);
  }
  pushRow('');

  pushRow('SECTION 3: CATEGORY MIX');
  pushRow('Category', 'Units Rented', 'Monthly Recurring Revenue (INR)');
  for (const cat of overview.kpis.categoryBreakdown) {
    pushRow(cat.category, cat.unitsRented, cat.mrr);
  }
  pushRow('');

  pushRow('SECTION 4: INVENTORY & TENURE PLANS');
  pushRow(
    'SKU ID',
    'Product Name',
    'Category',
    'Sub-Category',
    'Available Units',
    'Rented Out',
    'Total Owned',
    '12-Mo Rent (INR)',
    'Deposit (INR)',
    'Tenure Plans (Months)',
    'Cities',
    'Visibility'
  );
  for (const p of overview.products) {
    pushRow(
      p.id,
      p.name,
      p.category,
      p.subCategory,
      p.stockAvailable,
      Math.max(0, p.stockTotal - p.stockAvailable),
      p.stockTotal,
      p.baseMonthlyRent12,
      p.securityDeposit,
      (p.tenureOptions || TENURE_PLAN_OPTIONS).join(' / '),
      (p.cities || []).join(' | '),
      p.active ? 'Listed' : 'Hidden'
    );
  }
  pushRow('');

  pushRow('SECTION 5: RENTAL ORDERS & CLAIMS');
  pushRow(
    'Order ID',
    'Customer',
    'Email',
    'City',
    'Country',
    'Delivery Date',
    'End Date',
    'Monthly Local',
    'Currency',
    'Monthly INR',
    'Status',
    'Damage Claim (INR)',
    'Damage Notes'
  );
  for (const o of overview.orders) {
    pushRow(
      o.id,
      o.customerName,
      o.customerEmail,
      o.city,
      o.country || 'India',
      o.deliveryDate,
      o.endDate,
      o.monthlyTotal,
      o.currency || 'INR',
      o.monthlyTotalInr ?? o.monthlyTotal,
      o.status,
      o.damageClaimAmount || 0,
      o.damageNotes || ''
    );
  }

  const csvContent = `\uFEFF${rows.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rentease-operations-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
