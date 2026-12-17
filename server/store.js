import fs from 'node:fs';
import path from 'node:path';
import { MongoClient } from 'mongodb';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'rentease.json');
const INDIAN_CITIES = ['Chennai', 'Bengaluru', 'Mumbai', 'Hyderabad', 'Pune', 'Delhi NCR'];
const CROSS_BORDER_CITIES = ['Singapore', 'Dubai', 'London'];
const ALL_CITIES = [...INDIAN_CITIES, ...CROSS_BORDER_CITIES];

function createSeedServiceAreas() {
  return [
    {
      id: 'area-chennai',
      city: 'Chennai',
      country: 'India',
      currency: 'INR',
      currencySymbol: '₹',
      exchangeRateFromInr: 1,
      hubName: 'Guindy & OMR Thoraipakkam Hub',
      pincodePrefixes: ['600'],
      postalRegex: '^\\d{6}$',
      postalHint: '6-digit pincode (e.g. 600042)',
      deliveryFee: 399,
      freeDeliveryAbove: 1500,
      crossBorderFeeInr: 0,
      isCrossBorder: false,
      slaDays: 2,
      active: true,
    },
    {
      id: 'area-bengaluru',
      city: 'Bengaluru',
      country: 'India',
      currency: 'INR',
      currencySymbol: '₹',
      exchangeRateFromInr: 1,
      hubName: 'HSR Layout & Whitefield Hub',
      pincodePrefixes: ['560'],
      postalRegex: '^\\d{6}$',
      postalHint: '6-digit pincode (e.g. 560102)',
      deliveryFee: 399,
      freeDeliveryAbove: 1500,
      crossBorderFeeInr: 0,
      isCrossBorder: false,
      slaDays: 2,
      active: true,
    },
    {
      id: 'area-mumbai',
      city: 'Mumbai',
      country: 'India',
      currency: 'INR',
      currencySymbol: '₹',
      exchangeRateFromInr: 1,
      hubName: 'Andheri East & Navi Mumbai Hub',
      pincodePrefixes: ['400', '401'],
      postalRegex: '^\\d{6}$',
      postalHint: '6-digit pincode (e.g. 400069)',
      deliveryFee: 449,
      freeDeliveryAbove: 1800,
      crossBorderFeeInr: 0,
      isCrossBorder: false,
      slaDays: 3,
      active: true,
    },
    {
      id: 'area-hyderabad',
      city: 'Hyderabad',
      country: 'India',
      currency: 'INR',
      currencySymbol: '₹',
      exchangeRateFromInr: 1,
      hubName: 'Madhapur & Gachibowli Hub',
      pincodePrefixes: ['500'],
      postalRegex: '^\\d{6}$',
      postalHint: '6-digit pincode (e.g. 500081)',
      deliveryFee: 349,
      freeDeliveryAbove: 1500,
      crossBorderFeeInr: 0,
      isCrossBorder: false,
      slaDays: 2,
      active: true,
    },
    {
      id: 'area-pune',
      city: 'Pune',
      country: 'India',
      currency: 'INR',
      currencySymbol: '₹',
      exchangeRateFromInr: 1,
      hubName: 'Hinjewadi & Viman Nagar Hub',
      pincodePrefixes: ['411'],
      postalRegex: '^\\d{6}$',
      postalHint: '6-digit pincode (e.g. 411057)',
      deliveryFee: 349,
      freeDeliveryAbove: 1400,
      crossBorderFeeInr: 0,
      isCrossBorder: false,
      slaDays: 2,
      active: true,
    },
    {
      id: 'area-delhi-ncr',
      city: 'Delhi NCR',
      country: 'India',
      currency: 'INR',
      currencySymbol: '₹',
      exchangeRateFromInr: 1,
      hubName: 'Gurugram Sector 18 & Noida Hub',
      pincodePrefixes: ['110', '122', '201'],
      postalRegex: '^\\d{6}$',
      postalHint: '6-digit pincode (e.g. 110016)',
      deliveryFee: 449,
      freeDeliveryAbove: 1800,
      crossBorderFeeInr: 0,
      isCrossBorder: false,
      slaDays: 3,
      active: true,
    },
    {
      id: 'area-singapore',
      city: 'Singapore',
      country: 'Singapore',
      currency: 'SGD',
      currencySymbol: 'S$',
      exchangeRateFromInr: 0.018,
      hubName: 'Jurong East & Alexandra Cross-Border Hub',
      pincodePrefixes: ['0', '1', '2', '3', '4', '5', '6', '7', '8'],
      postalRegex: '^\\d{6}$',
      postalHint: '6-digit SG postal code (e.g. 608549)',
      deliveryFee: 1400,
      freeDeliveryAbove: 3000,
      crossBorderFeeInr: 950,
      isCrossBorder: true,
      slaDays: 4,
      active: true,
    },
    {
      id: 'area-dubai',
      city: 'Dubai',
      country: 'UAE',
      currency: 'AED',
      currencySymbol: 'AED ',
      exchangeRateFromInr: 0.045,
      hubName: 'Al Quoz & Jebel Ali Cross-Border Hub',
      pincodePrefixes: ['DXB', '00', '1', '2', '3', '4', '5'],
      postalRegex: '^[A-Za-z0-9\\s-]{3,12}$',
      postalHint: 'Dubai area/Makani code (e.g. DXB-104)',
      deliveryFee: 1600,
      freeDeliveryAbove: 3200,
      crossBorderFeeInr: 1100,
      isCrossBorder: true,
      slaDays: 5,
      active: true,
    },
    {
      id: 'area-london',
      city: 'London',
      country: 'United Kingdom',
      currency: 'GBP',
      currencySymbol: '£',
      exchangeRateFromInr: 0.011,
      hubName: 'Stratford & Park Royal UK Hub',
      pincodePrefixes: ['E', 'EC', 'N', 'NW', 'SE', 'SW', 'W', 'WC'],
      postalRegex: '^[A-Za-z]{1,2}\\d[A-Za-z\\d]?\\s?\\d[A-Za-z]{2}$',
      postalHint: 'UK postcode (e.g. EC1A 1BB)',
      deliveryFee: 1800,
      freeDeliveryAbove: 3500,
      crossBorderFeeInr: 1350,
      isCrossBorder: true,
      slaDays: 5,
      active: true,
    },
  ];
}

function createSeedResaleItems() {
  const now = '2026-11-20T10:00:00.000Z';
  return [
    {
      id: 'RSL-BED-01',
      productId: 'nordic-oak-queen-bed',
      name: 'Nordic Oak Queen Platform Bed (Certified)',
      category: 'Furniture',
      subCategory: 'Bedroom',
      conditionGrade: 'Mint',
      ageMonths: 8,
      warrantyMonths: 12,
      originalMrpInr: 28990,
      resalePriceInr: 15490,
      stockAvailable: 3,
      cities: ALL_CITIES,
      imageUrl: '/src/assets/images/prod_queen_bed_1795884628724.jpg',
      visualKey: 'bed',
      dimensions: '212 cm L × 162 cm W × 92 cm H',
      inspectionNotes: '42-point joinery tighten, fresh wood oil polish, sanitized slat base.',
      active: true,
      createdAt: now,
    },
    {
      id: 'RSL-SOFA-02',
      productId: 'oslo-3str-sofa',
      name: 'Oslo 3-Seater Charcoal Sofa (Refurbished)',
      category: 'Furniture',
      subCategory: 'Living Room',
      conditionGrade: 'Refurbished',
      ageMonths: 14,
      warrantyMonths: 6,
      originalMrpInr: 34500,
      resalePriceInr: 17900,
      stockAvailable: 2,
      cities: ALL_CITIES,
      imageUrl: '/src/assets/images/prod_fabric_sofa_1795884629097.jpg',
      visualKey: 'sofa',
      dimensions: '204 cm W × 86 cm D × 80 cm H',
      inspectionNotes: 'Steam deep-cleaned upholstery, new pocket-spring foam core installed.',
      active: true,
      createdAt: now,
    },
    {
      id: 'RSL-FRIDGE-03',
      productId: 'frostfree-double-fridge',
      name: '265L Frost-Free Double Door Fridge',
      category: 'Appliances',
      subCategory: 'Kitchen',
      conditionGrade: 'Gently Used',
      ageMonths: 11,
      warrantyMonths: 12,
      originalMrpInr: 26900,
      resalePriceInr: 13900,
      stockAvailable: 4,
      cities: ALL_CITIES,
      imageUrl: '/src/assets/images/prod_refrigerator_1795884629426.jpg',
      visualKey: 'fridge',
      dimensions: '57 cm W × 64 cm D × 154 cm H',
      inspectionNotes: 'Compressor pressure-tested, fresh door gasket, 48h cooling burn-in passed.',
      active: true,
      createdAt: now,
    },
    {
      id: 'RSL-WASHER-04',
      productId: 'frontload-washer-7kg',
      name: '7kg Direct-Drive Front Load Washer',
      category: 'Appliances',
      subCategory: 'Laundry',
      conditionGrade: 'Mint',
      ageMonths: 6,
      warrantyMonths: 12,
      originalMrpInr: 31990,
      resalePriceInr: 17490,
      stockAvailable: 2,
      cities: ALL_CITIES,
      imageUrl: '/src/assets/images/prod_washing_machine_1795884629504.jpg',
      visualKey: 'washer',
      dimensions: '60 cm W × 55 cm D × 85 cm H',
      inspectionNotes: 'Drum descaled, new inlet hose kit included, spin balance calibrated.',
      active: true,
      createdAt: now,
    },
    {
      id: 'RSL-TV-05',
      productId: 'uhd-smart-tv-43',
      name: '43-Inch 4K UHD Frameless Smart TV',
      category: 'Appliances',
      subCategory: 'Entertainment',
      conditionGrade: 'Mint',
      ageMonths: 7,
      warrantyMonths: 9,
      originalMrpInr: 29990,
      resalePriceInr: 16200,
      stockAvailable: 3,
      cities: ALL_CITIES,
      imageUrl: '/src/assets/images/prod_smart_tv_1795884629050.jpg',
      visualKey: 'tv',
      dimensions: '96 cm W × 8 cm D × 56 cm H',
      inspectionNotes: 'Zero dead pixels verified, HDMI ports & Google TV OS factory reset.',
      active: true,
      createdAt: now,
    },
    {
      id: 'RSL-DESK-06',
      productId: 'ergo-wfh-desk-combo',
      name: 'Ergo Study Desk & Mesh Chair Set',
      category: 'Furniture',
      subCategory: 'Work From Home',
      conditionGrade: 'Gently Used',
      ageMonths: 10,
      warrantyMonths: 6,
      originalMrpInr: 18500,
      resalePriceInr: 8990,
      stockAvailable: 5,
      cities: ALL_CITIES,
      visualKey: 'desk',
      imageUrl: '/src/assets/images/prod_desk_combo.jpg',
      dimensions: '120 cm W × 60 cm D × 75 cm H',
      inspectionNotes: 'New gas-lift cylinder & caster wheels fitted, laminate scratch-free.',
      active: true,
      createdAt: now,
    },
  ];
}

function createSeedDatabase() {
  return {
    businessProfile: {
      brandName: 'RentEase',
      legalName: 'RentEase Urban Living Solutions',
      primaryHub: 'Chennai OMR · Global Cross-Border Fulfillment',
      supportPhone: '+91 44 4812 9400',
      supportEmail: 'care@rentease.in',
      servicesOffered: [
        'Monthly Furniture & Appliance Rentals (India & Cross-Border)',
        '72-Hour Doorstep Delivery & Installation',
        'Free Intra-City & Cross-Hub Relocation Support',
        'AI Dynamic Pricing Optimization',
        'Certified Second-Hand Resale Marketplace',
      ],
      relocationPromise:
        'Complimentary dismantling, transport, and re-installation within metro limits—plus cross-border transfers across Singapore, Dubai, and London.',
    },
    products: [
      {
        id: 'nordic-oak-queen-bed',
        name: 'Nordic Oak Queen Platform Bed',
        category: 'Furniture',
        subCategory: 'Bedroom',
        description:
          'Kiln-dried solid European oak platform bed with ventilated slatted base and optional orthopedic foam mattress upgrade. Built for zero-squeak durability across multiple relocations.',
        dimensions: '212 cm L × 162 cm W × 92 cm H',
        highlights: ['Solid oak joinery', 'Includes assembly', 'Free relocation'],
        baseMonthlyRent12: 849,
        securityDeposit: 1500,
        tenureOptions: [3, 6, 12, 24],
        stockTotal: 28,
        stockAvailable: 27,
        imageUrl: '/src/assets/images/prod_queen_bed_1795884628724.jpg',
        visualKey: 'bed',
        cities: ALL_CITIES,
        active: true,
        rating: 4.8,
        rentedCount: 142,
      },
      {
        id: 'oslo-3str-sofa',
        name: 'Oslo 3-Seater Charcoal Fabric Sofa',
        category: 'Furniture',
        subCategory: 'Living Room',
        description:
          'High-resilience pocketed cushion sofa wrapped in stain-resistant woven charcoal fabric with tapered solid ash legs. Fits comfortably in compact urban apartments.',
        dimensions: '204 cm W × 86 cm D × 80 cm H',
        highlights: ['Stain-guard fabric', 'Deep 3-seat comfort', 'Free steam refresh'],
        baseMonthlyRent12: 999,
        securityDeposit: 1800,
        tenureOptions: [3, 6, 12, 24],
        stockTotal: 22,
        stockAvailable: 21,
        imageUrl: '/src/assets/images/prod_fabric_sofa_1795884629097.jpg',
        visualKey: 'sofa',
        cities: ALL_CITIES,
        active: true,
        rating: 4.9,
        rentedCount: 118,
      },
      {
        id: 'frostfree-double-fridge',
        name: '265L Frost-Free Double Door Fridge',
        category: 'Appliances',
        subCategory: 'Kitchen',
        description:
          '3-Star inverter compressor refrigerator with toughened glass shelves, convertible freezer zone, and moisture-lock crisper for humid coastal cities.',
        dimensions: '57 cm W × 64 cm D × 154 cm H',
        highlights: ['3-Star inverter cooling', 'Stabilizer-free operation', '24-hr swap guarantee'],
        baseMonthlyRent12: 749,
        securityDeposit: 1400,
        tenureOptions: [3, 6, 12, 24],
        stockTotal: 34,
        stockAvailable: 33,
        imageUrl: '/src/assets/images/prod_refrigerator_1795884629426.jpg',
        visualKey: 'fridge',
        cities: ALL_CITIES,
        active: true,
        rating: 4.7,
        rentedCount: 205,
      },
      {
        id: 'frontload-washer-7kg',
        name: '7kg Direct-Drive Front Load Washer',
        category: 'Appliances',
        subCategory: 'Laundry',
        description:
          'Fully automatic 1200 RPM front-loading washing machine with inbuilt heater, 15-minute quick wash, and silent inverter motor. Installed with inlet plumbing by our technicians.',
        dimensions: '60 cm W × 55 cm D × 85 cm H',
        highlights: ['Inbuilt water heater', 'Free plumbing setup', 'Low water usage'],
        baseMonthlyRent12: 829,
        securityDeposit: 1600,
        tenureOptions: [3, 6, 12, 24],
        stockTotal: 26,
        stockAvailable: 26,
        imageUrl: '/src/assets/images/prod_washing_machine_1795884629504.jpg',
        visualKey: 'washer',
        cities: ALL_CITIES,
        active: true,
        rating: 4.8,
        rentedCount: 164,
      },
      {
        id: 'uhd-smart-tv-43',
        name: '43-Inch 4K UHD Frameless Smart TV',
        category: 'Appliances',
        subCategory: 'Entertainment',
        description:
          'Ultra-slim 4K HDR10 Google TV with Dolby Audio, dual-band Wi-Fi, and 3 HDMI ports. Includes tabletop stand or complimentary wall mounting.',
        dimensions: '96 cm W × 8 cm D × 56 cm H',
        highlights: ['4K HDR10 display', 'Wall-mount included', 'Pre-tested HDMI/Wi-Fi'],
        baseMonthlyRent12: 949,
        securityDeposit: 1800,
        tenureOptions: [3, 6, 12, 24],
        stockTotal: 20,
        stockAvailable: 19,
        imageUrl: '/src/assets/images/prod_smart_tv_1795884629050.jpg',
        visualKey: 'tv',
        cities: ALL_CITIES,
        active: true,
        rating: 4.9,
        rentedCount: 132,
      },
      {
        id: 'ergo-wfh-desk-combo',
        name: 'Ergo Study Desk & Mesh Task Chair',
        category: 'Furniture',
        subCategory: 'Work From Home',
        description:
          'Engineered matte-walnut work desk paired with an adjustable lumbar-support breathable mesh chair. Ideal for students, remote developers, and hybrid professionals.',
        dimensions: '120 cm W × 60 cm D × 75 cm H',
        highlights: ['Cable grommet tray', 'Lumbar mesh chair', 'Student favorite'],
        baseMonthlyRent12: 599,
        securityDeposit: 1000,
        tenureOptions: [3, 6, 12, 24],
        stockTotal: 40,
        stockAvailable: 40,
        imageUrl: '/src/assets/images/prod_desk_combo.jpg',
        visualKey: 'desk',
        cities: ALL_CITIES,
        active: true,
        rating: 4.7,
        rentedCount: 189,
      },
      {
        id: 'split-inverter-ac-15t',
        name: '1.5 Ton 5-Star Inverter Split AC',
        category: 'Appliances',
        subCategory: 'Climate',
        description:
          'High-ambient tropical cooling split AC engineered for warm summers with copper condenser coils, anti-dust filter, and zero-cost seasonal gas top-up.',
        dimensions: '90 cm W × 21 cm D × 30 cm H (Indoor)',
        highlights: ['100% copper coil', 'Free seasonal servicing', '5-Star energy rating'],
        baseMonthlyRent12: 1399,
        securityDeposit: 2500,
        tenureOptions: [6, 12, 24],
        stockTotal: 18,
        stockAvailable: 18,
        visualKey: 'ac',
        cities: ['Chennai', 'Hyderabad', 'Mumbai', 'Delhi NCR', 'Singapore', 'Dubai'],
        active: true,
        rating: 4.8,
        rentedCount: 97,
      },
      {
        id: 'studio-1bhk-starter',
        name: '1BHK Student & Pro Essential Combo',
        category: 'Combos',
        subCategory: 'Full Room Bundle',
        description:
          'Complete move-in package bundling the Nordic Oak Queen Bed, 265L Frost-Free Fridge, 7kg Front-Load Washer, and Ergo Study Desk at 18% bundle savings.',
        dimensions: '4-Piece Apartment Set',
        highlights: ['18% bundle savings', 'Single-slot delivery', 'Free city relocation'],
        baseMonthlyRent12: 2499,
        securityDeposit: 4000,
        tenureOptions: [6, 12, 24],
        stockTotal: 15,
        stockAvailable: 14,
        imageUrl: '/src/assets/images/hero_living_room_1795884629141.jpg',
        visualKey: 'combo',
        cities: ALL_CITIES,
        active: true,
        rating: 4.9,
        rentedCount: 84,
      },
    ],
    serviceAreas: createSeedServiceAreas(),
    resaleItems: createSeedResaleItems(),
    resaleOrders: [
      {
        id: 'RORD-81042',
        userId: 'usr-sample-1',
        customerName: 'Karthik Subramanian',
        customerEmail: 'karthik.s@example.in',
        resaleItemId: 'RSL-DESK-06',
        itemName: 'Ergo Study Desk & Mesh Chair Set',
        conditionGrade: 'Gently Used',
        warrantyMonths: 6,
        city: 'Chennai',
        country: 'India',
        pincode: '600042',
        address: 'Flat 4B, Casa Grande Vista, Velachery Main Rd, Chennai',
        currency: 'INR',
        currencySymbol: '₹',
        totalAmountLocal: 8990,
        totalAmountInr: 8990,
        status: 'Delivered',
        createdAt: '2026-10-12T09:30:00.000Z',
      },
    ],
    users: [
      {
        id: 'usr-sample-1',
        name: 'Karthik Subramanian',
        email: 'karthik.s@example.in',
        phone: '+91 98401 22310',
        city: 'Chennai',
        role: 'customer',
        status: 'Active',
        passwordHash: '',
        createdAt: '2026-08-14T10:15:00.000Z',
      },
      {
        id: 'usr-sample-2',
        name: 'Meera Krishnan',
        email: 'meera.k@example.in',
        phone: '+91 98842 55109',
        city: 'Chennai',
        role: 'customer',
        status: 'Active',
        passwordHash: '',
        createdAt: '2026-09-02T14:20:00.000Z',
      },
      {
        id: 'usr-sample-3',
        name: 'Arjun Deshmukh',
        email: 'arjun.d@example.in',
        phone: '+91 97654 31022',
        city: 'Bengaluru',
        role: 'customer',
        status: 'Active',
        passwordHash: '',
        createdAt: '2026-10-05T09:00:00.000Z',
      },
    ],
    orders: [
      {
        id: 'ORD-261101',
        userId: 'usr-sample-1',
        customerName: 'Karthik Subramanian',
        customerEmail: 'karthik.s@example.in',
        city: 'Chennai',
        country: 'India',
        currency: 'INR',
        currencySymbol: '₹',
        pincode: '600042',
        address: 'Flat 4B, Casa Grande Vista, Velachery Main Rd, Chennai',
        deliveryDate: '2026-09-10',
        items: [
          {
            productId: 'nordic-oak-queen-bed',
            productName: 'Nordic Oak Queen Platform Bed',
            category: 'Furniture',
            tenureMonths: 12,
            quantity: 1,
            monthlyRent: 849,
            securityDeposit: 1500,
          },
          {
            productId: 'frostfree-double-fridge',
            productName: '265L Frost-Free Double Door Fridge',
            category: 'Appliances',
            tenureMonths: 12,
            quantity: 1,
            monthlyRent: 749,
            securityDeposit: 1400,
          },
        ],
        monthlyTotal: 1598,
        depositTotal: 2900,
        deliveryFee: 0,
        crossBorderFee: 0,
        status: 'Active',
        startDate: '2026-09-10',
        endDate: '2027-09-10',
        damageClaimAmount: 0,
        damageNotes: '',
        createdAt: '2026-09-08T11:30:00.000Z',
        updatedAt: '2026-09-10T16:00:00.000Z',
      },
      {
        id: 'ORD-261102',
        userId: 'usr-sample-2',
        customerName: 'Meera Krishnan',
        customerEmail: 'meera.k@example.in',
        city: 'Chennai',
        country: 'India',
        currency: 'INR',
        currencySymbol: '₹',
        pincode: '600096',
        address: 'No. 18, Perungudi OMR Phase 2, Chennai',
        deliveryDate: '2026-10-18',
        items: [
          {
            productId: 'studio-1bhk-starter',
            productName: '1BHK Student & Pro Essential Combo',
            category: 'Combos',
            tenureMonths: 12,
            quantity: 1,
            monthlyRent: 2499,
            securityDeposit: 4000,
          },
        ],
        monthlyTotal: 2499,
        depositTotal: 4000,
        deliveryFee: 0,
        crossBorderFee: 0,
        status: 'Active',
        startDate: '2026-10-18',
        endDate: '2027-10-18',
        damageClaimAmount: 0,
        damageNotes: '',
        createdAt: '2026-10-16T08:40:00.000Z',
        updatedAt: '2026-10-18T12:15:00.000Z',
      },
      {
        id: 'ORD-261103',
        userId: 'usr-sample-3',
        customerName: 'Arjun Deshmukh',
        customerEmail: 'arjun.d@example.in',
        city: 'Bengaluru',
        country: 'India',
        currency: 'INR',
        currencySymbol: '₹',
        pincode: '560102',
        address: '302, Silver Oak Residency, HSR Sector 2, Bengaluru',
        deliveryDate: '2026-11-29',
        items: [
          {
            productId: 'oslo-3str-sofa',
            productName: 'Oslo 3-Seater Charcoal Fabric Sofa',
            category: 'Furniture',
            tenureMonths: 6,
            quantity: 1,
            monthlyRent: 1119,
            securityDeposit: 1800,
          },
          {
            productId: 'uhd-smart-tv-43',
            productName: '43-Inch 4K UHD Frameless Smart TV',
            category: 'Appliances',
            tenureMonths: 6,
            quantity: 1,
            monthlyRent: 1063,
            securityDeposit: 1800,
          },
        ],
        monthlyTotal: 2182,
        depositTotal: 3600,
        deliveryFee: 0,
        crossBorderFee: 0,
        status: 'Scheduled',
        startDate: '2026-11-29',
        endDate: '2027-05-29',
        damageClaimAmount: 0,
        damageNotes: '',
        createdAt: '2026-11-27T17:10:00.000Z',
        updatedAt: '2026-11-27T17:10:00.000Z',
      },
      {
        id: 'ORD-261088',
        userId: 'usr-sample-1',
        customerName: 'Karthik Subramanian',
        customerEmail: 'karthik.s@example.in',
        city: 'Chennai',
        country: 'India',
        currency: 'INR',
        currencySymbol: '₹',
        pincode: '600020',
        address: '14, Gandhi Nagar 3rd Main Rd, Adyar, Chennai',
        deliveryDate: '2026-04-01',
        items: [
          {
            productId: 'ergo-wfh-desk-combo',
            productName: 'Ergo Study Desk & Mesh Task Chair',
            category: 'Furniture',
            tenureMonths: 6,
            quantity: 1,
            monthlyRent: 671,
            securityDeposit: 1000,
          },
        ],
        monthlyTotal: 671,
        depositTotal: 1000,
        deliveryFee: 399,
        crossBorderFee: 0,
        status: 'Returned',
        startDate: '2026-04-01',
        endDate: '2026-10-01',
        damageClaimAmount: 0,
        damageNotes: 'Returned in clean condition; full deposit refunded.',
        createdAt: '2026-03-29T10:00:00.000Z',
        updatedAt: '2026-10-02T15:40:00.000Z',
      },
    ],
    tickets: [
      {
        id: 'TKT-9041',
        orderId: 'ORD-261101',
        userId: 'usr-sample-1',
        customerName: 'Karthik Subramanian',
        productName: '265L Frost-Free Double Door Fridge',
        city: 'Chennai',
        issueType: 'Inspection',
        description: 'Door gasket feels slightly loose on lower vegetable shelf hinge.',
        preferredSlot: 'Morning (9 AM - 12 PM)',
        status: 'Technician Assigned',
        technicianName: 'Senthil Kumar (Guindy Team)',
        resolutionNotes: 'Replacement magnetic gasket dispatched for morning slot.',
        createdAt: '2026-11-26T09:15:00.000Z',
      },
      {
        id: 'TKT-9012',
        orderId: 'ORD-261102',
        userId: 'usr-sample-2',
        customerName: 'Meera Krishnan',
        productName: '7kg Direct-Drive Front Load Washer',
        city: 'Chennai',
        issueType: 'Repair',
        description: 'Inlet hose clamp minor drip after building water pressure surge.',
        preferredSlot: 'Afternoon (2 PM - 5 PM)',
        status: 'Resolved',
        technicianName: 'Ramesh Babu',
        resolutionNotes: 'Replaced brass coupler washer and pressure-tested cycle.',
        createdAt: '2026-11-12T11:00:00.000Z',
        resolvedAt: '2026-11-12T17:30:00.000Z',
      },
    ],
    adminPasscodeHash: null,
  };
}

function migrateJsonInPlace(db) {
  let dirty = false;
  const seedAreas = createSeedServiceAreas();
  const seedResale = createSeedResaleItems();

  if (!Array.isArray(db.serviceAreas)) {
    db.serviceAreas = [];
    dirty = true;
  }

  // Upgrade existing areas with cross-border / currency metadata
  for (const area of db.serviceAreas) {
    const match = seedAreas.find((s) => s.id === area.id);
    if (!area.country) {
      area.country = match?.country || 'India';
      area.currency = match?.currency || 'INR';
      area.currencySymbol = match?.currencySymbol || '₹';
      area.exchangeRateFromInr = match?.exchangeRateFromInr ?? 1;
      area.postalRegex = match?.postalRegex || '^\\d{6}$';
      area.postalHint = match?.postalHint || '6-digit pincode';
      area.crossBorderFeeInr = match?.crossBorderFeeInr ?? 0;
      area.isCrossBorder = match?.isCrossBorder ?? false;
      dirty = true;
    }
  }

  // Backfill cross-border cities if missing
  for (const sArea of seedAreas) {
    if (!db.serviceAreas.some((a) => a.id === sArea.id || a.city.toLowerCase() === sArea.city.toLowerCase())) {
      db.serviceAreas.push(sArea);
      dirty = true;
    }
  }

  // Extend products seeded from initial Indian-only list to cross-border hubs without overwriting admin custom lists
  if (Array.isArray(db.products)) {
    for (const prod of db.products) {
      if (Array.isArray(prod.cities) && prod.cities.length === INDIAN_CITIES.length && INDIAN_CITIES.every((c) => prod.cities.includes(c))) {
        prod.cities = [...ALL_CITIES];
        dirty = true;
      } else if (prod.id === 'split-inverter-ac-15t' && Array.isArray(prod.cities) && !prod.cities.includes('Dubai')) {
        prod.cities = [...new Set([...prod.cities, 'Singapore', 'Dubai'])];
        dirty = true;
      }
    }
  }

  if (!Array.isArray(db.resaleItems) || db.resaleItems.length === 0) {
    db.resaleItems = seedResale;
    dirty = true;
  }

  if (!Array.isArray(db.resaleOrders)) {
    db.resaleOrders = createSeedDatabase().resaleOrders;
    dirty = true;
  }

  if (Array.isArray(db.users)) {
    for (const u of db.users) {
      if (!u.status) {
        u.status = 'Active';
        dirty = true;
      }
    }
  }

  return dirty;
}

let mongoClient = null;
let mongoDb = null;
let jsonCache = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getJsonDb() {
  if (jsonCache) return jsonCache;
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    saveJsonDb(seed);
    jsonCache = seed;
    return jsonCache;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (migrateJsonInPlace(parsed)) {
      saveJsonDb(parsed);
    } else {
      jsonCache = parsed;
    }
    return jsonCache;
  } catch {
    const seed = createSeedDatabase();
    saveJsonDb(seed);
    jsonCache = seed;
    return jsonCache;
  }
}

function saveJsonDb(next) {
  ensureDataDir();
  const tmpPath = `${DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
  jsonCache = next;
}

export async function initStore() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    getJsonDb();
    return 'local-json';
  }

  const dbName = process.env.MONGODB_DB_NAME?.trim() || 'rentease';
  mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  await mongoClient.connect();
  mongoDb = mongoClient.db(dbName);

  await Promise.all([
    mongoDb.collection('products').createIndex({ id: 1 }, { unique: true }),
    mongoDb.collection('service_areas').createIndex({ id: 1 }, { unique: true }),
    mongoDb.collection('resale_items').createIndex({ id: 1 }, { unique: true }),
    mongoDb.collection('resale_orders').createIndex({ id: 1 }, { unique: true }),
    mongoDb.collection('users').createIndex({ id: 1 }, { unique: true }),
    mongoDb.collection('users').createIndex({ email: 1 }, { unique: true }),
    mongoDb.collection('orders').createIndex({ id: 1 }, { unique: true }),
    mongoDb.collection('tickets').createIndex({ id: 1 }, { unique: true }),
    mongoDb.collection('meta').createIndex({ id: 1 }, { unique: true }),
  ]);

  const seed = createSeedDatabase();
  const productCount = await mongoDb.collection('products').countDocuments();
  if (productCount === 0) {
    await mongoDb.collection('meta').updateOne(
      { id: 'app_meta' },
      { $setOnInsert: { id: 'app_meta', businessProfile: seed.businessProfile, adminPasscodeHash: seed.adminPasscodeHash } },
      { upsert: true }
    );
    if (seed.products.length > 0) await mongoDb.collection('products').insertMany(seed.products);
    if (seed.serviceAreas.length > 0) await mongoDb.collection('service_areas').insertMany(seed.serviceAreas);
    if (seed.resaleItems.length > 0) await mongoDb.collection('resale_items').insertMany(seed.resaleItems);
    if (seed.resaleOrders.length > 0) await mongoDb.collection('resale_orders').insertMany(seed.resaleOrders);
    if (seed.users.length > 0) await mongoDb.collection('users').insertMany(seed.users);
    if (seed.orders.length > 0) await mongoDb.collection('orders').insertMany(seed.orders);
    if (seed.tickets.length > 0) await mongoDb.collection('tickets').insertMany(seed.tickets);
  } else {
    // Non-destructive MongoDB backfill for cross-border hubs and resale marketplace
    const seedAreas = createSeedServiceAreas();
    for (const sArea of seedAreas) {
      await mongoDb.collection('service_areas').updateOne(
        { id: sArea.id },
        {
          $setOnInsert: sArea,
        },
        { upsert: true }
      );
      await mongoDb.collection('service_areas').updateOne(
        { id: sArea.id, country: { $exists: false } },
        {
          $set: {
            country: sArea.country,
            currency: sArea.currency,
            currencySymbol: sArea.currencySymbol,
            exchangeRateFromInr: sArea.exchangeRateFromInr,
            postalRegex: sArea.postalRegex,
            postalHint: sArea.postalHint,
            crossBorderFeeInr: sArea.crossBorderFeeInr,
            isCrossBorder: sArea.isCrossBorder,
          },
        }
      );
    }

    const resaleCount = await mongoDb.collection('resale_items').countDocuments();
    if (resaleCount === 0) {
      await mongoDb.collection('resale_items').insertMany(seed.resaleItems);
      await mongoDb.collection('resale_orders').insertMany(seed.resaleOrders);
    }

    await mongoDb.collection('products').updateMany(
      { cities: { $all: INDIAN_CITIES, $size: INDIAN_CITIES.length } },
      { $addToSet: { cities: { $each: CROSS_BORDER_CITIES } } }
    );
  }

  return 'mongodb';
}

export function getStorageMode() {
  return mongoDb ? 'mongodb' : 'local-json';
}

export async function getSnapshot() {
  if (!mongoDb) {
    return getJsonDb();
  }
  const [meta, products, serviceAreas, resaleItems, resaleOrders, users, orders, tickets] = await Promise.all([
    mongoDb.collection('meta').findOne({ id: 'app_meta' }, { projection: { _id: 0 } }),
    mongoDb.collection('products').find({}, { projection: { _id: 0 } }).toArray(),
    mongoDb.collection('service_areas').find({}, { projection: { _id: 0 } }).toArray(),
    mongoDb.collection('resale_items').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray(),
    mongoDb.collection('resale_orders').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray(),
    mongoDb.collection('users').find({}, { projection: { _id: 0 } }).toArray(),
    mongoDb.collection('orders').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray(),
    mongoDb.collection('tickets').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray(),
  ]);

  const fallbackSeed = createSeedDatabase();
  return {
    businessProfile: meta?.businessProfile ?? fallbackSeed.businessProfile,
    adminPasscodeHash: meta?.adminPasscodeHash ?? null,
    products,
    serviceAreas,
    resaleItems,
    resaleOrders,
    users,
    orders,
    tickets,
  };
}

export async function getMeta() {
  if (!mongoDb) {
    const db = getJsonDb();
    return { businessProfile: db.businessProfile, adminPasscodeHash: db.adminPasscodeHash };
  }
  const meta = await mongoDb.collection('meta').findOne({ id: 'app_meta' }, { projection: { _id: 0 } });
  return {
    businessProfile: meta?.businessProfile ?? createSeedDatabase().businessProfile,
    adminPasscodeHash: meta?.adminPasscodeHash ?? null,
  };
}

export async function setAdminPasscodeHash(hash) {
  if (!mongoDb) {
    const db = getJsonDb();
    db.adminPasscodeHash = hash;
    saveJsonDb(db);
    return;
  }
  await mongoDb.collection('meta').updateOne(
    { id: 'app_meta' },
    { $set: { adminPasscodeHash: hash } }
  );
}

export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (!mongoDb) {
    return getJsonDb().users.find((u) => u.email.toLowerCase() === normalized) ?? null;
  }
  return mongoDb.collection('users').findOne({ email: normalized }, { projection: { _id: 0 } });
}

export async function findUserById(id) {
  if (!mongoDb) {
    return getJsonDb().users.find((u) => u.id === id) ?? null;
  }
  return mongoDb.collection('users').findOne({ id }, { projection: { _id: 0 } });
}

export async function insertUser(user) {
  if (!mongoDb) {
    const db = getJsonDb();
    db.users.push(user);
    saveJsonDb(db);
    return;
  }
  await mongoDb.collection('users').insertOne({ ...user });
}

export async function updateUserDoc(id, patch) {
  if (!mongoDb) {
    const db = getJsonDb();
    const user = db.users.find((u) => u.id === id);
    if (!user) return null;
    Object.assign(user, patch);
    saveJsonDb(db);
    return user;
  }
  return mongoDb
    .collection('users')
    .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: 'after', projection: { _id: 0 } });
}

export async function listProducts() {
  if (!mongoDb) {
    return getJsonDb().products;
  }
  return mongoDb.collection('products').find({}, { projection: { _id: 0 } }).toArray();
}

export async function findProductById(id) {
  if (!mongoDb) {
    return getJsonDb().products.find((p) => p.id === id) ?? null;
  }
  return mongoDb.collection('products').findOne({ id }, { projection: { _id: 0 } });
}

export async function insertProduct(product) {
  if (!mongoDb) {
    const db = getJsonDb();
    db.products.unshift(product);
    saveJsonDb(db);
    return;
  }
  await mongoDb.collection('products').insertOne({ ...product });
}

export async function updateProductDoc(id, patch) {
  if (!mongoDb) {
    const db = getJsonDb();
    const product = db.products.find((p) => p.id === id);
    if (!product) return null;
    Object.assign(product, patch);
    saveJsonDb(db);
    return product;
  }
  return mongoDb
    .collection('products')
    .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: 'after', projection: { _id: 0 } });
}

export async function deleteProductDoc(id) {
  if (!mongoDb) {
    const db = getJsonDb();
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    db.products.splice(idx, 1);
    saveJsonDb(db);
    return true;
  }
  const res = await mongoDb.collection('products').deleteOne({ id });
  return res.deletedCount > 0;
}

export async function listServiceAreas() {
  if (!mongoDb) {
    return getJsonDb().serviceAreas;
  }
  return mongoDb.collection('service_areas').find({}, { projection: { _id: 0 } }).toArray();
}

export async function insertServiceArea(area) {
  if (!mongoDb) {
    const db = getJsonDb();
    db.serviceAreas.push(area);
    saveJsonDb(db);
    return;
  }
  await mongoDb.collection('service_areas').insertOne({ ...area });
}

export async function updateServiceAreaDoc(id, patch) {
  if (!mongoDb) {
    const db = getJsonDb();
    const area = db.serviceAreas.find((a) => a.id === id);
    if (!area) return null;
    Object.assign(area, patch);
    saveJsonDb(db);
    return area;
  }
  return mongoDb
    .collection('service_areas')
    .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: 'after', projection: { _id: 0 } });
}

// Second-Hand Resale Store Helpers
export async function listResaleItems() {
  if (!mongoDb) {
    return getJsonDb().resaleItems;
  }
  return mongoDb.collection('resale_items').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
}

export async function findResaleItemById(id) {
  if (!mongoDb) {
    return getJsonDb().resaleItems.find((r) => r.id === id) ?? null;
  }
  return mongoDb.collection('resale_items').findOne({ id }, { projection: { _id: 0 } });
}

export async function insertResaleItem(item) {
  if (!mongoDb) {
    const db = getJsonDb();
    db.resaleItems.unshift(item);
    saveJsonDb(db);
    return;
  }
  await mongoDb.collection('resale_items').insertOne({ ...item });
}

export async function updateResaleItemDoc(id, patch) {
  if (!mongoDb) {
    const db = getJsonDb();
    const item = db.resaleItems.find((r) => r.id === id);
    if (!item) return null;
    Object.assign(item, patch);
    saveJsonDb(db);
    return item;
  }
  return mongoDb
    .collection('resale_items')
    .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: 'after', projection: { _id: 0 } });
}

export async function purchaseResaleItem(itemId, resaleOrder) {
  if (!mongoDb) {
    const db = getJsonDb();
    const item = db.resaleItems.find((r) => r.id === itemId && r.active);
    if (!item) return { ok: false, status: 404, error: 'Resale item is unavailable.' };
    if (item.stockAvailable < 1) {
      return { ok: false, status: 409, error: `${item.name} is already sold out.` };
    }
    item.stockAvailable -= 1;
    db.resaleOrders.unshift(resaleOrder);
    saveJsonDb(db);
    return { ok: true, item };
  }

  const updated = await mongoDb.collection('resale_items').findOneAndUpdate(
    { id: itemId, active: true, stockAvailable: { $gte: 1 } },
    { $inc: { stockAvailable: -1 } },
    { returnDocument: 'after', projection: { _id: 0 } }
  );
  if (!updated) {
    return { ok: false, status: 409, error: 'This refurbished unit is sold out or unavailable.' };
  }
  await mongoDb.collection('resale_orders').insertOne({ ...resaleOrder });
  return { ok: true, item: updated };
}

export async function listResaleOrdersByUser(userId) {
  if (!mongoDb) {
    return getJsonDb()
      .resaleOrders.filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return mongoDb
    .collection('resale_orders')
    .find({ userId }, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function updateResaleOrderDoc(id, patch) {
  if (!mongoDb) {
    const db = getJsonDb();
    const order = db.resaleOrders.find((o) => o.id === id);
    if (!order) return null;
    Object.assign(order, patch);
    saveJsonDb(db);
    return order;
  }
  return mongoDb
    .collection('resale_orders')
    .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: 'after', projection: { _id: 0 } });
}

export async function listOrdersByUser(userId) {
  if (!mongoDb) {
    return getJsonDb()
      .orders.filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return mongoDb
    .collection('orders')
    .find({ userId }, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function findOrderById(id) {
  if (!mongoDb) {
    return getJsonDb().orders.find((o) => o.id === id) ?? null;
  }
  return mongoDb.collection('orders').findOne({ id }, { projection: { _id: 0 } });
}

export async function hasActiveOrdersForProduct(productId) {
  if (!mongoDb) {
    return getJsonDb().orders.some(
      (o) => o.status !== 'Returned' && o.items.some((item) => item.productId === productId)
    );
  }
  const match = await mongoDb.collection('orders').findOne({
    status: { $ne: 'Returned' },
    'items.productId': productId,
  });
  return Boolean(match);
}

export async function reserveStockAndCreateOrder(order) {
  if (!mongoDb) {
    const db = getJsonDb();
    for (const item of order.items) {
      const prod = db.products.find((p) => p.id === item.productId && p.active);
      if (!prod) return { ok: false, error: `Product ${item.productId} is unavailable.`, status: 404 };
      if (prod.stockAvailable < item.quantity) {
        return { ok: false, error: `Insufficient stock for ${prod.name}. Available: ${prod.stockAvailable}.`, status: 409 };
      }
    }
    for (const item of order.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      prod.stockAvailable -= item.quantity;
      prod.rentedCount += item.quantity;
    }
    db.orders.unshift(order);
    saveJsonDb(db);
    return { ok: true };
  }

  const decremented = [];
  for (const item of order.items) {
    const updated = await mongoDb.collection('products').findOneAndUpdate(
      { id: item.productId, active: true, stockAvailable: { $gte: item.quantity } },
      { $inc: { stockAvailable: -item.quantity, rentedCount: item.quantity } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      for (const prev of decremented) {
        await mongoDb.collection('products').updateOne(
          { id: prev.productId },
          { $inc: { stockAvailable: prev.quantity, rentedCount: -prev.quantity } }
        );
      }
      return { ok: false, error: `Insufficient stock for ${item.productName}.`, status: 409 };
    }
    decremented.push({ productId: item.productId, quantity: item.quantity });
  }

  await mongoDb.collection('orders').insertOne({ ...order });
  return { ok: true };
}

export async function updateOrderDoc(id, patch, restoreStockOnReturn = false) {
  if (!mongoDb) {
    const db = getJsonDb();
    const order = db.orders.find((o) => o.id === id);
    if (!order) return null;
    const prevStatus = order.status;
    Object.assign(order, patch);
    if (restoreStockOnReturn && patch.status === 'Returned' && prevStatus !== 'Returned') {
      for (const item of order.items) {
        const prod = db.products.find((p) => p.id === item.productId);
        if (prod) {
          prod.stockAvailable = Math.min(prod.stockTotal, prod.stockAvailable + item.quantity);
        }
      }
    }
    saveJsonDb(db);
    return order;
  }

  const existing = await findOrderById(id);
  if (!existing) return null;
  const updated = await mongoDb
    .collection('orders')
    .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: 'after', projection: { _id: 0 } });

  if (updated && restoreStockOnReturn && patch.status === 'Returned' && existing.status !== 'Returned') {
    for (const item of updated.items) {
      const prod = await findProductById(item.productId);
      if (prod) {
        const restored = Math.min(prod.stockTotal, prod.stockAvailable + item.quantity);
        await mongoDb.collection('products').updateOne({ id: prod.id }, { $set: { stockAvailable: restored } });
      }
    }
  }
  return updated;
}

export async function listTicketsByUser(userId) {
  if (!mongoDb) {
    return getJsonDb()
      .tickets.filter((t) => t.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return mongoDb
    .collection('tickets')
    .find({ userId }, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function insertTicket(ticket) {
  if (!mongoDb) {
    const db = getJsonDb();
    db.tickets.unshift(ticket);
    saveJsonDb(db);
    return;
  }
  await mongoDb.collection('tickets').insertOne({ ...ticket });
}

export async function updateTicketDoc(id, patch) {
  if (!mongoDb) {
    const db = getJsonDb();
    const ticket = db.tickets.find((t) => t.id === id);
    if (!ticket) return null;
    Object.assign(ticket, patch);
    saveJsonDb(db);
    return ticket;
  }
  return mongoDb
    .collection('tickets')
    .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: 'after', projection: { _id: 0 } });
}

export function computeAdminKPIs(db) {
  const activeStatuses = new Set(['Scheduled', 'Out for Delivery', 'Active', 'Extension Requested', 'Pickup Scheduled']);
  const activeOrders = db.orders.filter((o) => activeStatuses.has(o.status));
  const mrr = activeOrders.reduce((acc, o) => acc + (o.monthlyTotalInr ?? o.monthlyTotal), 0);

  const totalUnits = db.products.reduce((acc, p) => acc + p.stockTotal, 0);
  const rentedUnits = db.products.reduce((acc, p) => acc + Math.max(0, p.stockTotal - p.stockAvailable), 0);
  const utilizationRate = totalUnits > 0 ? Number(((rentedUnits / totalUnits) * 100).toFixed(1)) : 0;

  const customerOrderStats = new Map();
  for (const o of db.orders) {
    const entry = customerOrderStats.get(o.userId) ?? { count: 0, longTenure: false };
    entry.count += 1;
    if (o.status === 'Extension Requested' || o.items.some((i) => i.tenureMonths >= 12)) {
      entry.longTenure = true;
    }
    customerOrderStats.set(o.userId, entry);
  }
  const orderingCustomers = customerOrderStats.size;
  const retainedCustomers = Array.from(customerOrderStats.values()).filter(
    (v) => v.count > 1 || v.longTenure
  ).length;
  const retentionRate =
    orderingCustomers > 0 ? Math.round((retainedCustomers / orderingCustomers) * 100) : 0;

  const resolvedTickets = db.tickets.filter((t) => t.status === 'Resolved' && t.resolvedAt);
  const avgResolutionHours =
    resolvedTickets.length > 0
      ? Number(
          (
            resolvedTickets.reduce((sum, t) => {
              const diffMs = new Date(t.resolvedAt).getTime() - new Date(t.createdAt).getTime();
              return sum + Math.max(1, diffMs / (1000 * 60 * 60));
            }, 0) / resolvedTickets.length
          ).toFixed(1)
        )
      : 0;

  const cityMap = new Map();
  for (const o of activeOrders) {
    const prev = cityMap.get(o.city) ?? { orders: 0, mrr: 0 };
    cityMap.set(o.city, { orders: prev.orders + 1, mrr: prev.mrr + (o.monthlyTotalInr ?? o.monthlyTotal) });
  }
  const cityBreakdown = Array.from(cityMap.entries())
    .map(([city, val]) => ({ city, orders: val.orders, mrr: val.mrr }))
    .sort((a, b) => b.mrr - a.mrr);

  const catMap = new Map([
    ['Furniture', { unitsRented: 0, mrr: 0 }],
    ['Appliances', { unitsRented: 0, mrr: 0 }],
    ['Combos', { unitsRented: 0, mrr: 0 }],
  ]);
  for (const o of activeOrders) {
    for (const item of o.items) {
      const prev = catMap.get(item.category) ?? { unitsRented: 0, mrr: 0 };
      catMap.set(item.category, {
        unitsRented: prev.unitsRented + item.quantity,
        mrr: prev.mrr + (item.monthlyRentInr ?? item.monthlyRent) * item.quantity,
      });
    }
  }

  const resaleOrders = Array.isArray(db.resaleOrders) ? db.resaleOrders : [];
  const resaleItems = Array.isArray(db.resaleItems) ? db.resaleItems : [];

  return {
    activeRentals: activeOrders.length,
    mrr,
    utilizationRate,
    retentionRate,
    avgResolutionHours,
    openTickets: db.tickets.filter((t) => t.status !== 'Resolved').length,
    totalCustomers: db.users.filter((u) => u.role === 'customer').length,
    disputedClaims: db.orders.filter((o) => o.status === 'Disputed' || o.damageClaimAmount > 0).length,
    resaleRevenueInr: resaleOrders.reduce((sum, r) => sum + (r.totalAmountInr || 0), 0),
    resaleUnitsAvailable: resaleItems.filter((r) => r.active).reduce((sum, r) => sum + (r.stockAvailable || 0), 0),
    crossBorderOrdersCount: db.orders.filter((o) => o.country && o.country !== 'India').length,
    cityBreakdown,
    categoryBreakdown: Array.from(catMap.entries()).map(([category, val]) => ({
      category,
      unitsRented: val.unitsRented,
      mrr: val.mrr,
    })),
  };
}
