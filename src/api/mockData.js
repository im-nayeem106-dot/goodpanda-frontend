const STORAGE_KEY = 'gp_standalone_db_v1';

/** Crisp inline SVG artwork so all cards work 100% offline on VS Code Live Server. */
function artSvg(bg1, bg2, accent, title, subtitle) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <circle cx="670" cy="90" r="140" fill="${accent}" opacity="0.22"/>
    <circle cx="120" cy="390" r="110" fill="#ffffff" opacity="0.24"/>
    <rect x="48" y="295" width="380" height="106" rx="22" fill="#ffffff" fill-opacity="0.9"/>
    <text x="76" y="344" font-family="Inter,system-ui,sans-serif" font-size="30" font-weight="700" fill="#0f172a">${title}</text>
    <text x="76" y="378" font-family="Inter,system-ui,sans-serif" font-size="18" font-weight="500" fill="#475569">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function dishSvg(bg, fg, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <rect width="320" height="320" rx="28" fill="${bg}"/>
    <circle cx="160" cy="140" r="76" fill="#ffffff" fill-opacity="0.9"/>
    <circle cx="160" cy="140" r="54" fill="${fg}" fill-opacity="0.16"/>
    <circle cx="160" cy="140" r="22" fill="${fg}"/>
    <text x="160" y="264" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="20" font-weight="700" fill="#0f172a">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const ago = (mins) => new Date(Date.now() - mins * 60 * 1000).toISOString();
const daysAgo = (d) => new Date(Date.now() - d * 86400000).toISOString();
const future = (mins) => new Date(Date.now() + mins * 60 * 1000).toISOString();

export function createInitialDb() {
  const users = [
    {
      _id: '660000000000000000000001',
      name: 'Nadia Rahman',
      email: 'customer@goodpanda.test',
      password: 'customer123',
      role: 'customer',
      phone: '01712345678',
      address: 'Road 7, Dhanmondi, Dhaka',
      isActive: true,
      favorites: ['661000000000000000000001', '661000000000000000000002'],
      notificationPrefs: { email: true, sms: false, push: true, marketing: true },
      referralCode: 'NADIA50',
      createdAt: daysAgo(42),
    },
    {
      _id: '660000000000000000000002',
      name: 'Rafiq Ahmed',
      email: 'owner1@goodpanda.test',
      password: 'owner123',
      role: 'owner',
      phone: '01711002233',
      address: 'Satmasjid Road, Dhanmondi',
      isActive: true,
      favorites: [],
      notificationPrefs: { email: true, sms: true, push: true, marketing: false },
      createdAt: daysAgo(60),
    },
    {
      _id: '660000000000000000000003',
      name: 'Tanvir Hasan',
      email: 'owner2@goodpanda.test',
      password: 'owner123',
      role: 'owner',
      phone: '01811223344',
      address: 'Road 11, Banani, Dhaka',
      isActive: true,
      favorites: [],
      notificationPrefs: { email: true, sms: false, push: true, marketing: false },
      createdAt: daysAgo(35),
    },
    {
      _id: '660000000000000000000004',
      name: 'Farhana Kabir',
      email: 'admin@goodpanda.test',
      password: 'admin123',
      role: 'admin',
      phone: '01911009988',
      address: 'Gulshan HQ, Dhaka',
      isActive: true,
      favorites: [],
      notificationPrefs: { email: true, sms: true, push: true, marketing: false },
      createdAt: daysAgo(90),
    },
    {
      _id: '660000000000000000000005',
      name: 'Tariq Islam',
      email: 'hubop@goodpanda.test',
      password: 'hub123',
      role: 'hub_operator',
      phone: '01611007766',
      address: 'Dhanmondi Drone Hub',
      hub: '662000000000000000000001',
      isActive: true,
      favorites: [],
      notificationPrefs: { email: true, sms: false, push: true, marketing: false },
      createdAt: daysAgo(25),
    },
  ];

  const hubs = [
    {
      _id: '662000000000000000000001',
      name: 'Dhanmondi Drone Hub',
      address: 'House 14, Road 27, Dhanmondi, Dhaka',
      location: { lat: 23.7511, lng: 90.3765 },
      isActive: true,
      createdAt: daysAgo(80),
    },
    {
      _id: '662000000000000000000002',
      name: 'Banani Sky Hub',
      address: 'Block E, Road 11, Banani, Dhaka',
      location: { lat: 23.7937, lng: 90.4066 },
      isActive: true,
      createdAt: daysAgo(75),
    },
    {
      _id: '662000000000000000000003',
      name: 'Gulshan Circle Hub',
      address: 'Avenue 1, Gulshan-1, Dhaka',
      location: { lat: 23.7808, lng: 90.4167 },
      isActive: true,
      createdAt: daysAgo(60),
    },
    {
      _id: '662000000000000000000004',
      name: 'Uttara Sector 7 Hub',
      address: 'Lake Drive Road, Sector 7, Uttara',
      location: { lat: 23.8682, lng: 90.3982 },
      isActive: true,
      createdAt: daysAgo(45),
    },
  ];

  const restaurants = [
    {
      _id: '661000000000000000000001',
      owner: '660000000000000000000002',
      name: 'Saffron Spice Kitchen',
      description: 'Slow-cooked kacchi biryani, charcoal kebabs and traditional Bengali comfort platters.',
      address: 'Satmasjid Road, Dhanmondi, Dhaka',
      phone: '01711002233',
      location: { lat: 23.7435, lng: 90.3721 },
      categories: ['Biryani', 'Grill', 'Bengali'],
      coverUrl: artSvg('#e0f2fe', '#bae6fd', '#0284c7', 'Saffron Spice Kitchen', 'Biryani · Charcoal Grill · Dhaka'),
      logoUrl: '',
      status: 'APPROVED',
      isOpen: true,
      ratingAvg: 4.8,
      ratingCount: 42,
      commissionRate: 0.12,
      documents: [
        {
          _id: 'doc_1',
          type: 'FOOD_LICENCE',
          label: 'BSTI & Food Safety Permit',
          fileUrl: '#licence-demo',
          verifiedAt: daysAgo(30),
          expiresAt: new Date(Date.now() + 240 * 86400000).toISOString(),
        },
      ],
      createdAt: daysAgo(58),
    },
    {
      _id: '661000000000000000000002',
      owner: '660000000000000000000003',
      name: 'Skyline Bowls & Salads',
      description: 'Fresh grain bowls, grilled salmon salads and cold-pressed juices packed for crisp aerial delivery.',
      address: 'Road 11, Banani, Dhaka',
      phone: '01811223344',
      location: { lat: 23.7918, lng: 90.4021 },
      categories: ['Healthy', 'Salads', 'Drinks'],
      coverUrl: artSvg('#e1f7f5', '#ccfbf1', '#14968c', 'Skyline Bowls', 'Fresh Salads · Grain Bowls · Cold Press'),
      logoUrl: '',
      status: 'APPROVED',
      isOpen: true,
      ratingAvg: 4.7,
      ratingCount: 29,
      commissionRate: 0.12,
      documents: [],
      createdAt: daysAgo(40),
    },
    {
      _id: '661000000000000000000003',
      owner: '660000000000000000000003',
      name: 'Dhaka Craft Burgers',
      description: 'Double-smashed Angus beef burgers, brioche buns, truffle fries and creamy shakes.',
      address: 'Gulshan Avenue, Dhaka',
      phone: '01811223344',
      location: { lat: 23.7841, lng: 90.4139 },
      categories: ['Burgers', 'Fast Food', 'Drinks'],
      coverUrl: artSvg('#ecebff', '#e0e7ff', '#6960cc', 'Dhaka Craft Burgers', 'Smashed Burgers · Loaded Fries'),
      logoUrl: '',
      status: 'APPROVED',
      isOpen: true,
      ratingAvg: 4.6,
      ratingCount: 35,
      commissionRate: 0.12,
      documents: [],
      createdAt: daysAgo(32),
    },
    {
      _id: '661000000000000000000004',
      owner: '660000000000000000000003',
      name: 'Chai & Pastry Atelier',
      description: 'Artisan croissants, cardamom masala chai and warm cinnamon rolls.',
      address: 'Dhanmondi 9/A, Dhaka',
      phone: '01811223344',
      location: { lat: 23.748, lng: 90.371 },
      categories: ['Café', 'Bakery', 'Desserts'],
      coverUrl: artSvg('#fdeaf0', '#fce7f3', '#db6790', 'Chai & Pastry Atelier', 'Artisan Bakery · Specialty Chai'),
      logoUrl: '',
      status: 'APPROVED',
      isOpen: false,
      ratingAvg: 4.9,
      ratingCount: 18,
      commissionRate: 0.12,
      documents: [],
      createdAt: daysAgo(28),
    },
    {
      _id: '661000000000000000000005',
      owner: '660000000000000000000003',
      name: 'Noodle House Express',
      description: 'Wok-fired ramen, crispy wontons and handmade dumplings awaiting admin approval.',
      address: 'Sector 7, Uttara, Dhaka',
      phone: '01811223344',
      location: { lat: 23.869, lng: 90.395 },
      categories: ['Asian', 'Noodles'],
      coverUrl: artSvg('#fff1e3', '#ffedd5', '#d97706', 'Noodle House Express', 'Wok Noodles · Dumplings'),
      logoUrl: '',
      status: 'PENDING',
      isOpen: false,
      ratingAvg: 0,
      ratingCount: 0,
      commissionRate: 0.12,
      documents: [
        {
          _id: 'doc_2',
          type: 'TRADE_LICENCE',
          label: 'DNCC Trade Licence 2026',
          fileUrl: '#trade-demo',
          verifiedAt: null,
          expiresAt: new Date(Date.now() + 180 * 86400000).toISOString(),
        },
      ],
      createdAt: daysAgo(2),
    },
  ];

  const menuItems = [
    // Saffron Spice Kitchen (r_1)
    {
      _id: '663000000000000000000001',
      restaurant: '661000000000000000000001',
      name: 'Royal Mutton Kacchi Biryani',
      description: 'Aromatic chinigura rice layered with saffron, tender mutton and spiced potato.',
      price: 420,
      category: 'Biryani',
      isAvailable: true,
      imageUrl: dishSvg('#e0f2fe', '#0284c7', 'Kacchi Biryani'),
    },
    {
      _id: '663000000000000000000002',
      restaurant: '661000000000000000000001',
      name: 'Chicken Tehari Platter',
      description: 'Mustard-oil infused rice cooked with succulent chicken pieces and green chillies.',
      price: 290,
      category: 'Biryani',
      isAvailable: true,
      imageUrl: dishSvg('#e0f2fe', '#0369a1', 'Chicken Tehari'),
    },
    {
      _id: '663000000000000000000003',
      restaurant: '661000000000000000000001',
      name: 'Charcoal Beef Seekh Kebab',
      description: 'Four juicy minced-beef skewers served with mint chutney and butter naan.',
      price: 340,
      category: 'Grill',
      isAvailable: true,
      imageUrl: dishSvg('#fff1e3', '#d97706', 'Seekh Kebab'),
    },
    {
      _id: '663000000000000000000004',
      restaurant: '661000000000000000000001',
      name: 'Borhani (500ml)',
      description: 'Traditional spiced yogurt drink with roasted cumin and fresh mint.',
      price: 120,
      category: 'Drinks',
      isAvailable: true,
      imageUrl: dishSvg('#e1f7f5', '#14968c', 'Borhani'),
    },
    {
      _id: '663000000000000000000005',
      restaurant: '661000000000000000000001',
      name: 'Shahi Firni Cup',
      description: 'Chilled saffron rice pudding topped with pistachios and almonds.',
      price: 150,
      category: 'Desserts',
      isAvailable: false,
      imageUrl: dishSvg('#fdeaf0', '#db6790', 'Shahi Firni'),
    },
    // Skyline Bowls & Salads (r_2)
    {
      _id: '663000000000000000000006',
      restaurant: '661000000000000000000002',
      name: 'Grilled Chicken Quinoa Bowl',
      description: 'Herb-grilled chicken, tri-color quinoa, roasted sweet potato and lemon tahini.',
      price: 390,
      category: 'Bowls',
      isAvailable: true,
      imageUrl: dishSvg('#e1f7f5', '#14968c', 'Quinoa Bowl'),
    },
    {
      _id: '663000000000000000000007',
      restaurant: '661000000000000000000002',
      name: 'Mediterranean Halloumi Salad',
      description: 'Seared halloumi, cherry tomatoes, cucumber, olives and pomegranate glaze.',
      price: 360,
      category: 'Salads',
      isAvailable: true,
      imageUrl: dishSvg('#e8f8ed', '#16a34a', 'Halloumi Salad'),
    },
    {
      _id: '663000000000000000000008',
      restaurant: '661000000000000000000002',
      name: 'Citrus Mint Cooler',
      description: 'Cold-pressed orange, lime and fresh garden mint with zero added sugar.',
      price: 160,
      category: 'Drinks',
      isAvailable: true,
      imageUrl: dishSvg('#e0f2fe', '#0284c7', 'Citrus Cooler'),
    },
    // Dhaka Craft Burgers (r_3)
    {
      _id: '663000000000000000000009',
      restaurant: '661000000000000000000003',
      name: 'Double Smash Cheeseburger',
      description: 'Two crispy-edge beef patties, aged cheddar, house pickles and smoky sauce.',
      price: 410,
      category: 'Burgers',
      isAvailable: true,
      imageUrl: dishSvg('#ecebff', '#6960cc', 'Smash Burger'),
    },
    {
      _id: '663000000000000000000010',
      restaurant: '661000000000000000000003',
      name: 'Parmesan Truffle Fries',
      description: 'Golden hand-cut fries tossed with garlic herb oil and grated parmesan.',
      price: 190,
      category: 'Sides',
      isAvailable: true,
      imageUrl: dishSvg('#fff1e3', '#d97706', 'Truffle Fries'),
    },
    // Chai & Pastry Atelier (r_4)
    {
      _id: '663000000000000000000011',
      restaurant: '661000000000000000000004',
      name: 'Butter Almond Croissant',
      description: 'Flaky laminated pastry filled with roasted almond frangipane.',
      price: 220,
      category: 'Bakery',
      isAvailable: true,
      imageUrl: dishSvg('#fdeaf0', '#db6790', 'Croissant'),
    },
  ];

  const drones = [
    {
      _id: '664000000000000000000001',
      identifier: 'GP-DRONE-01',
      status: 'IDLE',
      battery: 94,
      capacityUnits: 12,
      tripsCompleted: 18,
      serviceDue: false,
      location: { lat: 23.7511, lng: 90.3765 },
      assignedOrder: null,
      batteryHistory: [
        { at: ago(180), event: 'CHARGED', level: 100 },
        { at: ago(90), event: 'LANDED', level: 94 },
      ],
      updatedAt: ago(15),
    },
    {
      _id: '664000000000000000000002',
      identifier: 'GP-DRONE-02',
      status: 'IN_FLIGHT',
      battery: 78,
      capacityUnits: 12,
      tripsCompleted: 31,
      serviceDue: false,
      location: { lat: 23.7482, lng: 90.3748 },
      assignedOrder: '665000000000000000000003',
      batteryHistory: [
        { at: ago(60), event: 'DISPATCHED', level: 88 },
        { at: ago(4), event: 'IN_FLIGHT', level: 78 },
      ],
      updatedAt: ago(1),
    },
    {
      _id: '664000000000000000000003',
      identifier: 'GP-DRONE-03',
      status: 'IDLE',
      battery: 86,
      capacityUnits: 15,
      tripsCompleted: 12,
      serviceDue: false,
      location: { lat: 23.7937, lng: 90.4066 },
      assignedOrder: null,
      batteryHistory: [{ at: ago(240), event: 'CHARGED', level: 96 }],
      updatedAt: ago(30),
    },
    {
      _id: '664000000000000000000004',
      identifier: 'GP-DRONE-04',
      status: 'MAINTENANCE',
      battery: 42,
      capacityUnits: 10,
      tripsCompleted: 52,
      serviceDue: true,
      maintenanceNote: 'Scheduled rotor inspection after 50 trips',
      maintenanceDueAt: future(720),
      location: { lat: 23.7808, lng: 90.4167 },
      assignedOrder: null,
      batteryHistory: [
        { at: daysAgo(1), event: 'LANDED', level: 42 },
        { at: ago(300), event: 'MAINTENANCE', level: 42 },
      ],
      updatedAt: ago(120),
    },
  ];

  const orders = [
    {
      _id: '665000000000000000000001',
      customer: '660000000000000000000001',
      restaurant: '661000000000000000000001',
      hub: '662000000000000000000001',
      drone: null,
      items: [
        { menuItem: '663000000000000000000001', name: 'Royal Mutton Kacchi Biryani', price: 420, quantity: 2, note: 'Extra potato please' },
        { menuItem: '663000000000000000000004', name: 'Borhani (500ml)', price: 120, quantity: 1, note: '' },
      ],
      subtotal: 960,
      deliveryFee: 60,
      speedFee: 30,
      deliverySpeed: 'PRIORITY',
      discountAmount: 0,
      total: 1050,
      commissionAmount: 115.2,
      payoutAmount: 844.8,
      payoutStatus: 'PENDING',
      customerNote: 'Serve hot, pack chutney separately',
      status: 'PLACED',
      paymentMethod: 'CASH_ON_COLLECTION',
      paymentStatus: 'PENDING',
      pickupCode: '482910',
      pickupToken: 'gp-pickup-482910',
      needsAdminIntervention: false,
      statusHistory: [{ status: 'PLACED', at: ago(5), note: 'Order placed by customer' }],
      createdAt: ago(5),
      updatedAt: ago(5),
    },
    {
      _id: '665000000000000000000002',
      customer: '660000000000000000000001',
      restaurant: '661000000000000000000001',
      hub: '662000000000000000000001',
      drone: null,
      items: [
        { menuItem: '663000000000000000000003', name: 'Charcoal Beef Seekh Kebab', price: 340, quantity: 2, note: '' },
      ],
      subtotal: 680,
      deliveryFee: 60,
      speedFee: 0,
      deliverySpeed: 'STANDARD',
      discountAmount: 0,
      total: 740,
      commissionAmount: 81.6,
      payoutAmount: 598.4,
      payoutStatus: 'PENDING',
      customerNote: 'Less spicy',
      status: 'PREPARING',
      paymentMethod: 'CASH_ON_COLLECTION',
      paymentStatus: 'PENDING',
      pickupCode: '739204',
      pickupToken: 'gp-pickup-739204',
      needsAdminIntervention: false,
      statusHistory: [
        { status: 'PLACED', at: ago(18) },
        { status: 'ACCEPTED', at: ago(15) },
        { status: 'PREPARING', at: ago(10) },
      ],
      createdAt: ago(18),
      updatedAt: ago(10),
    },
    {
      _id: '665000000000000000000003',
      customer: '660000000000000000000001',
      restaurant: '661000000000000000000001',
      hub: '662000000000000000000001',
      drone: '664000000000000000000002',
      items: [
        { menuItem: '663000000000000000000002', name: 'Chicken Tehari Platter', price: 290, quantity: 2, note: '' },
        { menuItem: '663000000000000000000004', name: 'Borhani (500ml)', price: 120, quantity: 2, note: '' },
      ],
      subtotal: 820,
      deliveryFee: 60,
      speedFee: 65,
      deliverySpeed: 'LIGHTNING',
      discountAmount: 0,
      total: 945,
      commissionAmount: 98.4,
      payoutAmount: 721.6,
      payoutStatus: 'PENDING',
      customerNote: 'Serve hot',
      status: 'IN_FLIGHT',
      estimatedArrivalAt: future(4),
      paymentMethod: 'CASH_ON_COLLECTION',
      paymentStatus: 'PENDING',
      pickupCode: '519082',
      pickupToken: 'gp-pickup-519082',
      needsAdminIntervention: false,
      statusHistory: [
        { status: 'PLACED', at: ago(28) },
        { status: 'ACCEPTED', at: ago(25) },
        { status: 'PREPARING', at: ago(20) },
        { status: 'READY_FOR_DRONE', at: ago(9) },
        { status: 'IN_FLIGHT', at: ago(4) },
      ],
      createdAt: ago(28),
      updatedAt: ago(4),
    },
    {
      _id: '665000000000000000000004',
      customer: '660000000000000000000001',
      restaurant: '661000000000000000000002',
      hub: '662000000000000000000001',
      drone: null,
      items: [
        { menuItem: '663000000000000000000006', name: 'Grilled Chicken Quinoa Bowl', price: 390, quantity: 1, note: '' },
        { menuItem: '663000000000000000000008', name: 'Citrus Mint Cooler', price: 160, quantity: 1, note: '' },
      ],
      subtotal: 550,
      deliveryFee: 60,
      speedFee: 0,
      deliverySpeed: 'STANDARD',
      discountAmount: 55,
      couponCode: 'WELCOME10',
      total: 555,
      commissionAmount: 66,
      payoutAmount: 484,
      payoutStatus: 'PENDING',
      customerNote: '',
      status: 'ARRIVED_AT_HUB',
      paymentMethod: 'CASH_ON_COLLECTION',
      paymentStatus: 'PENDING',
      pickupCode: '842160',
      pickupToken: 'gp-pickup-842160',
      needsAdminIntervention: false,
      statusHistory: [
        { status: 'PLACED', at: ago(45) },
        { status: 'ACCEPTED', at: ago(41) },
        { status: 'PREPARING', at: ago(34) },
        { status: 'READY_FOR_DRONE', at: ago(21) },
        { status: 'IN_FLIGHT', at: ago(14) },
        { status: 'ARRIVED_AT_HUB', at: ago(3) },
      ],
      createdAt: ago(45),
      updatedAt: ago(3),
    },
    {
      _id: '665000000000000000000005',
      customer: '660000000000000000000001',
      restaurant: '661000000000000000000001',
      hub: '662000000000000000000002',
      drone: null,
      items: [
        { menuItem: '663000000000000000000001', name: 'Royal Mutton Kacchi Biryani', price: 420, quantity: 2, note: '' },
        { menuItem: '663000000000000000000003', name: 'Charcoal Beef Seekh Kebab', price: 340, quantity: 1, note: '' },
      ],
      subtotal: 1180,
      deliveryFee: 60,
      speedFee: 0,
      deliverySpeed: 'STANDARD',
      discountAmount: 0,
      total: 1240,
      commissionAmount: 141.6,
      payoutAmount: 1038.4,
      payoutStatus: 'PAID',
      collectedAt: daysAgo(1),
      customerNote: '',
      status: 'COLLECTED',
      paymentMethod: 'CASH_ON_COLLECTION',
      paymentStatus: 'PAID',
      pickupCode: '193844',
      pickupToken: 'gp-pickup-193844',
      needsAdminIntervention: false,
      statusHistory: [
        { status: 'PLACED', at: daysAgo(1) },
        { status: 'ACCEPTED', at: daysAgo(1) },
        { status: 'PREPARING', at: daysAgo(1) },
        { status: 'READY_FOR_DRONE', at: daysAgo(1) },
        { status: 'IN_FLIGHT', at: daysAgo(1) },
        { status: 'ARRIVED_AT_HUB', at: daysAgo(1) },
        { status: 'COLLECTED', at: daysAgo(1) },
      ],
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      _id: '665000000000000000000006',
      customer: '660000000000000000000001',
      restaurant: '661000000000000000000001',
      hub: '662000000000000000000001',
      drone: null,
      items: [
        { menuItem: '663000000000000000000002', name: 'Chicken Tehari Platter', price: 290, quantity: 3, note: '' },
      ],
      subtotal: 870,
      deliveryFee: 60,
      speedFee: 0,
      deliverySpeed: 'STANDARD',
      discountAmount: 0,
      total: 930,
      commissionAmount: 104.4,
      payoutAmount: 765.6,
      payoutStatus: 'PENDING',
      collectedAt: daysAgo(3),
      customerNote: '',
      status: 'COLLECTED',
      paymentMethod: 'CASH_ON_COLLECTION',
      paymentStatus: 'PAID',
      pickupCode: '601928',
      pickupToken: 'gp-pickup-601928',
      needsAdminIntervention: false,
      statusHistory: [
        { status: 'PLACED', at: daysAgo(3) },
        { status: 'ACCEPTED', at: daysAgo(3) },
        { status: 'PREPARING', at: daysAgo(3) },
        { status: 'READY_FOR_DRONE', at: daysAgo(3) },
        { status: 'IN_FLIGHT', at: daysAgo(3) },
        { status: 'ARRIVED_AT_HUB', at: daysAgo(3) },
        { status: 'COLLECTED', at: daysAgo(3) },
      ],
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
  ];

  const messages = [
    {
      _id: 'msg_1',
      order: '665000000000000000000003',
      sender: '660000000000000000000001',
      senderName: 'Nadia Rahman',
      senderRole: 'customer',
      text: 'Hi! Please include extra napkins with the tehari.',
      createdAt: ago(22),
    },
    {
      _id: 'msg_2',
      order: '665000000000000000000003',
      sender: '660000000000000000000002',
      senderName: 'Rafiq Ahmed',
      senderRole: 'owner',
      text: 'Done! Sealed warm and loaded onto GP-DRONE-02.',
      createdAt: ago(11),
    },
  ];

  const reviews = [
    {
      _id: 'rev_1',
      order: '665000000000000000000005',
      restaurant: '661000000000000000000001',
      customer: { _id: '660000000000000000000001', name: 'Nadia Rahman' },
      rating: 5,
      comment: 'Arrived piping hot at the Banani hub in under 10 minutes. Best kacchi in town!',
      reply: { text: 'Thank you so much Nadia! Glad it reached you fresh and warm.', at: ago(600) },
      createdAt: daysAgo(1),
    },
    {
      _id: 'rev_2',
      order: '665000000000000000000006',
      restaurant: '661000000000000000000001',
      customer: { _id: '660000000000000000000001', name: 'Nadia Rahman' },
      rating: 4,
      comment: 'Generous portions and fast kitchen prep. A little extra mint chutney would make it 5/5.',
      reply: null,
      createdAt: daysAgo(3),
    },
  ];

  const notifications = [
    {
      _id: 'notif_1',
      type: 'ORDER_STATUS',
      title: 'Food arrived at Dhanmondi Drone Hub',
      body: 'Order #000004 is ready. Show pickup code 842160 to collect.',
      order: '665000000000000000000004',
      read: false,
      createdAt: ago(3),
    },
    {
      _id: 'notif_2',
      type: 'ORDER_STATUS',
      title: 'Drone GP-DRONE-02 is in flight',
      body: 'Your Saffron Spice Kitchen order is flying to Dhanmondi Drone Hub.',
      order: '665000000000000000000003',
      read: false,
      createdAt: ago(4),
    },
    {
      _id: 'notif_3',
      type: 'REVIEW_REPLY',
      title: 'Saffron Spice Kitchen replied to your review',
      body: 'Thank you so much Nadia! Glad it reached you fresh and warm.',
      order: '665000000000000000000005',
      read: true,
      createdAt: ago(600),
    },
  ];

  const coupons = [
    {
      _id: 'coup_1',
      code: 'WELCOME10',
      description: '10% off your drone delivery food order',
      type: 'PERCENT',
      value: 10,
      minSubtotal: 250,
      maxDiscount: 120,
      usageLimit: 500,
      usedCount: 42,
      perCustomerLimit: 3,
      active: true,
      endsAt: new Date(Date.now() + 60 * 86400000).toISOString(),
      createdAt: daysAgo(20),
    },
    {
      _id: 'coup_2',
      code: 'SKY50',
      description: 'Flat ৳50 off orders over ৳500',
      type: 'FIXED',
      value: 50,
      minSubtotal: 500,
      maxDiscount: null,
      usageLimit: 200,
      usedCount: 19,
      perCustomerLimit: 2,
      active: true,
      endsAt: null,
      createdAt: daysAgo(10),
    },
  ];

  const campaigns = [
    {
      _id: 'camp_1',
      title: 'Weekend Free Priority Upgrade',
      body: 'Try Priority drone dispatch across Dhanmondi and Banani hubs this weekend.',
      segment: 'all_customers',
      recipients: 124,
      delivered: 121,
      createdAt: daysAgo(4),
    },
  ];

  const disputes = [
    {
      _id: 'disp_1',
      order: '665000000000000000000006',
      customer: { _id: '660000000000000000000001', name: 'Nadia Rahman', email: 'customer@goodpanda.test' },
      category: 'MISSING_ITEM',
      description: 'Mint chutney cup was missing from the bag.',
      status: 'OPEN',
      resolution: null,
      refundAmount: 0,
      createdAt: daysAgo(2),
    },
  ];

  const auditLogs = [
    {
      _id: 'aud_1',
      actor: { name: 'Farhana Kabir', email: 'admin@goodpanda.test' },
      actorRole: 'admin',
      action: 'RESTAURANT_APPROVED',
      targetType: 'Restaurant',
      summary: 'Approved Saffron Spice Kitchen for public ordering',
      createdAt: daysAgo(5),
    },
    {
      _id: 'aud_2',
      actor: { name: 'Farhana Kabir', email: 'admin@goodpanda.test' },
      actorRole: 'admin',
      action: 'SETTINGS_UPDATED',
      targetType: 'Setting',
      summary: 'Set standard delivery fee to ৳60.00',
      createdAt: daysAgo(2),
    },
    {
      _id: 'aud_3',
      actor: { name: 'Farhana Kabir', email: 'admin@goodpanda.test' },
      actorRole: 'admin',
      action: 'PAYOUT_MARKED_PAID',
      targetType: 'Order',
      summary: 'Marked payout ৳1,038.40 paid to Saffron Spice Kitchen',
      createdAt: daysAgo(1),
    },
  ];

  const settings = {
    deliveryFee: 60,
    mode: 'flat',
    perKm: 15,
    max: 180,
    priorityFee: 30,
    lightningFee: 65,
    announcement: null,
  };

  return {
    users,
    hubs,
    restaurants,
    menuItems,
    drones,
    orders,
    messages,
    reviews,
    notifications,
    coupons,
    campaigns,
    disputes,
    auditLogs,
    settings,
  };
}

export function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

export function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors
  }
}

export function resetDb() {
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}
