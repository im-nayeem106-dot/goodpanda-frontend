import { apiError, makeToken, parseToken, tokenStore } from './http.js';
import { mockBus } from './mockBus.js';
import { loadDb, saveDb } from './mockData.js';

let db = loadDb();

const persist = () => saveDb(db);
const clone = (v) => JSON.parse(JSON.stringify(v));
const makeId = (prefix) => `${prefix}${Date.now().toString(16)}${Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0')}`;

function currentUser() {
  const payload = parseToken(tokenStore.get());
  if (!payload?.sub) return null;
  return db.users.find((u) => u._id === payload.sub) || null;
}

function requireUser() {
  const u = currentUser();
  if (!u) throw apiError('Please log in to continue.', 'UNAUTHORIZED', 401);
  return u;
}

function safeUser(u) {
  if (!u) return null;
  const copy = clone(u);
  delete copy.password;
  return copy;
}

function hydrateOrder(o, viewer) {
  if (!o) return null;
  const rest = db.restaurants.find((r) => r._id === o.restaurant) || null;
  const hub = db.hubs.find((h) => h._id === o.hub) || null;
  const cust = db.users.find((u) => u._id === o.customer) || null;
  const drone = o.drone ? db.drones.find((d) => d._id === o.drone) || null : null;
  const out = {
    ...clone(o),
    restaurant: rest ? { _id: rest._id, name: rest.name, phone: rest.phone, address: rest.address, logoUrl: rest.logoUrl, location: rest.location } : null,
    hub: hub ? clone(hub) : null,
    customer: cust ? { _id: cust._id, name: cust.name, email: cust.email, phone: cust.phone } : null,
    drone: drone ? clone(drone) : null,
  };
  if (viewer && viewer.role !== 'customer') {
    delete out.pickupCode;
    delete out.pickupToken;
  }
  return out;
}

function hydrateRestaurant(r) {
  if (!r) return null;
  const owner = db.users.find((u) => u._id === r.owner);
  return {
    ...clone(r),
    owner: owner ? { _id: owner._id, name: owner.name, email: owner.email, phone: owner.phone } : null,
  };
}

function ownerRestaurantFor(user) {
  return db.restaurants.find((r) => r.owner === user._id) || null;
}

function pushAudit(action, targetType, summary) {
  const u = currentUser();
  db.auditLogs.unshift({
    _id: makeId('aud_'),
    actor: u ? { name: u.name, email: u.email } : { name: 'System', email: '' },
    actorRole: u?.role || 'system',
    action,
    targetType,
    summary,
    createdAt: new Date().toISOString(),
  });
}

function pushNotif(title, body, order, type = 'ORDER_STATUS') {
  const n = {
    _id: makeId('notif_'),
    type,
    title,
    body,
    order: order || null,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(n);
  mockBus.emit('notification', n);
}

function fileToUrl(val, fallback = '') {
  if (!val) return fallback;
  if (typeof val === 'string') return val;
  try {
    return URL.createObjectURL(val);
  } catch {
    return fallback;
  }
}

export const authApi = {
  register: async (body) => {
    const email = String(body.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw apiError('An account with that email already exists.', 'DUPLICATE', 409);
    }
    const user = {
      _id: makeId('6600'),
      name: String(body.name || 'New User').trim(),
      email,
      password: String(body.password || 'demo123'),
      role: body.role === 'owner' ? 'owner' : 'customer',
      phone: String(body.phone || '01700000000'),
      address: String(body.address || ''),
      isActive: true,
      favorites: [],
      notificationPrefs: { email: true, sms: false, push: true, marketing: false },
      referralCode: `GP${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    persist();
    return { token: makeToken(user), user: safeUser(user) };
  },
  login: async (body) => {
    const email = String(body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || (body.password && user.password !== body.password)) {
      throw apiError('Invalid email or password.', 'UNAUTHORIZED', 401);
    }
    if (!user.isActive) throw apiError('This account is deactivated.', 'FORBIDDEN', 403);
    return { token: makeToken(user), user: safeUser(user) };
  },
  logout: async () => ({ ok: true }),
  me: async () => ({ user: safeUser(requireUser()) }),
  updateMe: async (body) => {
    const u = requireUser();
    if (body.name !== undefined) u.name = body.name;
    if (body.phone !== undefined) u.phone = body.phone;
    if (body.address !== undefined) u.address = body.address;
    persist();
    return { user: safeUser(u) };
  },
  updateNotifications: async (body) => {
    const u = requireUser();
    u.notificationPrefs = { ...(u.notificationPrefs || {}), ...body };
    persist();
    return { user: safeUser(u) };
  },
  changePassword: async (body) => {
    const u = requireUser();
    if (body.currentPassword && u.password !== body.currentPassword) {
      throw apiError('Current password is incorrect.', 'BAD_REQUEST', 400);
    }
    u.password = body.newPassword;
    persist();
    return { ok: true };
  },
  forgotPassword: async () => ({ ok: true }),
  resetPassword: async () => ({ ok: true }),
  setAvatar: async (fields) => {
    const u = requireUser();
    u.avatarUrl = fileToUrl(fields?.avatar, u.avatarUrl || '');
    persist();
    return { user: safeUser(u) };
  },
  removeAvatar: async () => {
    const u = requireUser();
    u.avatarUrl = '';
    persist();
    return { user: safeUser(u) };
  },
  exportData: async () => {
    const u = requireUser();
    return { user: safeUser(u), orders: db.orders.filter((o) => o.customer === u._id) };
  },
  deleteMe: async () => ({ ok: true }),
  referrals: async () => {
    const u = requireUser();
    return { code: u.referralCode || 'GP2026', count: 2, earned: 100 };
  },
  listFavorites: async () => {
    const u = requireUser();
    return { favorites: clone(u.favorites || []) };
  },
  addFavorite: async (id) => {
    const u = requireUser();
    u.favorites = [...new Set([...(u.favorites || []), id])];
    persist();
    return { favorites: clone(u.favorites) };
  },
  removeFavorite: async (id) => {
    const u = requireUser();
    u.favorites = (u.favorites || []).filter((x) => x !== id);
    persist();
    return { favorites: clone(u.favorites) };
  },
  pushConfig: async () => ({ enabled: false, publicKey: null }),
  pushSubscribe: async () => ({ ok: true }),
  pushUnsubscribe: async () => ({ ok: true }),
};

export const restaurantApi = {
  list: async (params = {}) => {
    let list = db.restaurants.filter((r) => r.status === 'APPROVED');
    if (params.q) {
      const q = params.q.toLowerCase();
      list = list.filter((r) => {
        const hasDish = db.menuItems.some((m) => m.restaurant === r._id && m.name.toLowerCase().includes(q));
        return r.name.toLowerCase().includes(q) || r.categories.some((c) => c.toLowerCase().includes(q)) || hasDish;
      });
    }
    if (params.category) list = list.filter((r) => r.categories.includes(params.category));
    if (params.openNow === 'true') list = list.filter((r) => r.isOpen);
    if (params.sort === 'rating') list = [...list].sort((a, b) => b.ratingAvg - a.ratingAvg);
    else if (params.sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list.map(hydrateRestaurant);
  },
  recommended: async ({ limit = 5 } = {}) => {
    const u = currentUser();
    const favs = new Set(u?.favorites || []);
    return db.restaurants
      .filter((r) => r.status === 'APPROVED')
      .slice(0, limit)
      .map((r) => ({
        ...hydrateRestaurant(r),
        reason: favs.has(r._id) ? 'saved' : 'top_rated',
      }));
  },
  detail: async (id) => {
    const r = db.restaurants.find((x) => x._id === id);
    if (!r) throw apiError('Restaurant not found.', 'NOT_FOUND', 404);
    const menu = db.menuItems.filter((m) => m.restaurant === r._id && m.isAvailable !== false);
    return { restaurant: hydrateRestaurant(r), menu: clone(menu) };
  },
  reviews: async (id) => {
    const r = db.restaurants.find((x) => x._id === id);
    const list = db.reviews.filter((rev) => rev.restaurant === id);
    return { reviews: clone(list), ratingAvg: r?.ratingAvg || 0, ratingCount: r?.ratingCount || list.length };
  },
};

export const settingsApi = {
  public: async () => clone(db.settings),
};

export const couponApi = {
  validate: async ({ code, subtotal = 0 }) => {
    const c = db.coupons.find((x) => x.code.toUpperCase() === String(code || '').trim().toUpperCase() && x.active);
    if (!c) throw apiError('Coupon code is invalid or expired.', 'NOT_FOUND', 404);
    if (subtotal < (c.minSubtotal || 0)) {
      throw apiError(`Minimum food subtotal is ৳${c.minSubtotal} for ${c.code}.`, 'BAD_REQUEST', 400);
    }
    const raw = c.type === 'PERCENT' ? (subtotal * c.value) / 100 : c.value;
    const discount = c.maxDiscount != null ? Math.min(raw, c.maxDiscount) : raw;
    return { code: c.code, discount: Math.round(discount * 100) / 100, description: c.description };
  },
};

export const hubApi = {
  listActive: async () => clone(db.hubs.filter((h) => h.isActive)),
};

export const ownerApi = {
  getRestaurant: async () => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant yet.', 'NOT_FOUND', 404);
    return hydrateRestaurant(r);
  },
  createRestaurant: async (fields) => {
    const u = requireUser();
    const rest = {
      _id: makeId('6610'),
      owner: u._id,
      name: fields.name || 'My Kitchen',
      description: fields.description || '',
      address: fields.address || 'Dhaka',
      phone: fields.phone || u.phone,
      location: { lat: Number(fields.lat) || 23.75, lng: Number(fields.lng) || 90.38 },
      categories: typeof fields.categories === 'string' ? fields.categories.split(',').map((s) => s.trim()).filter(Boolean) : fields.categories || ['Local'],
      coverUrl: fileToUrl(fields.cover, ''),
      logoUrl: fileToUrl(fields.logo, ''),
      status: 'APPROVED',
      isOpen: true,
      ratingAvg: 0,
      ratingCount: 0,
      commissionRate: 0.12,
      documents: [],
      createdAt: new Date().toISOString(),
    };
    db.restaurants.push(rest);
    persist();
    return hydrateRestaurant(rest);
  },
  updateRestaurant: async (fields) => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant found.', 'NOT_FOUND', 404);
    if (fields.name !== undefined) r.name = fields.name;
    if (fields.description !== undefined) r.description = fields.description;
    if (fields.address !== undefined) r.address = fields.address;
    if (fields.phone !== undefined) r.phone = fields.phone;
    if (fields.lat && fields.lng) r.location = { lat: Number(fields.lat), lng: Number(fields.lng) };
    if (fields.categories !== undefined) {
      r.categories = typeof fields.categories === 'string' ? fields.categories.split(',').map((s) => s.trim()).filter(Boolean) : fields.categories;
    }
    if (fields.cover) r.coverUrl = fileToUrl(fields.cover, r.coverUrl);
    if (fields.logo) r.logoUrl = fileToUrl(fields.logo, r.logoUrl);
    persist();
    return hydrateRestaurant(r);
  },
  setOpen: async (isOpen) => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant found.', 'NOT_FOUND', 404);
    r.isOpen = Boolean(isOpen);
    persist();
    return hydrateRestaurant(r);
  },
  listMenu: async () => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant found.', 'NOT_FOUND', 404);
    return clone(db.menuItems.filter((m) => m.restaurant === r._id));
  },
  createItem: async (fields) => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('Create your restaurant first.', 'NOT_FOUND', 404);
    const item = {
      _id: makeId('6630'),
      restaurant: r._id,
      name: fields.name,
      description: fields.description || '',
      price: Number(fields.price) || 0,
      category: fields.category || 'Mains',
      isAvailable: fields.isAvailable !== false && fields.isAvailable !== 'false',
      imageUrl: fileToUrl(fields.image, ''),
    };
    db.menuItems.push(item);
    persist();
    return clone(item);
  },
  updateItem: async (id, fields) => {
    const item = db.menuItems.find((m) => m._id === id);
    if (!item) throw apiError('Dish not found.', 'NOT_FOUND', 404);
    if (fields.name !== undefined) item.name = fields.name;
    if (fields.description !== undefined) item.description = fields.description;
    if (fields.price !== undefined) item.price = Number(fields.price);
    if (fields.category !== undefined) item.category = fields.category;
    if (fields.isAvailable !== undefined) item.isAvailable = fields.isAvailable !== false && fields.isAvailable !== 'false';
    if (fields.image) item.imageUrl = fileToUrl(fields.image, item.imageUrl);
    persist();
    return clone(item);
  },
  setAvailability: async (id, isAvailable) => {
    const item = db.menuItems.find((m) => m._id === id);
    if (!item) throw apiError('Dish not found.', 'NOT_FOUND', 404);
    item.isAvailable = Boolean(isAvailable);
    persist();
    return clone(item);
  },
  deleteItem: async (id) => {
    db.menuItems = db.menuItems.filter((m) => m._id !== id);
    persist();
    return { ok: true };
  },
  addDocument: async (fields) => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant found.', 'NOT_FOUND', 404);
    const doc = {
      _id: makeId('doc_'),
      type: fields.type || 'FOOD_LICENCE',
      label: fields.label || 'Uploaded document',
      fileUrl: fileToUrl(fields.file, '#doc'),
      verifiedAt: null,
      expiresAt: fields.expiresAt || null,
    };
    r.documents = [...(r.documents || []), doc];
    persist();
    return hydrateRestaurant(r);
  },
  removeDocument: async (docId) => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant found.', 'NOT_FOUND', 404);
    r.documents = (r.documents || []).filter((d) => d._id !== docId);
    persist();
    return hydrateRestaurant(r);
  },
  availableDrones: async () => clone(db.drones.filter((d) => d.status === 'IDLE' && !d.assignedOrder && d.battery >= 20)),
  insights: async () => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant yet.', 'NOT_FOUND', 404);
    const mine = db.orders.filter((o) => o.restaurant === r._id);
    const collected = mine.filter((o) => o.status === 'COLLECTED');
    const revenue = collected.reduce((s, o) => s + o.subtotal, 0);
    const ordersByStatus = {};
    mine.forEach((o) => {
      ordersByStatus[o.status] = (ordersByStatus[o.status] || 0) + 1;
    });
    const days = Array.from({ length: 14 }, (_, idx) => {
      const d = new Date(Date.now() - (13 - idx) * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const baseOrders = idx === 13 ? 4 : idx === 12 ? 3 : ((idx * 3 + 2) % 5);
      return { date: iso, orders: baseOrders, revenue: baseOrders * 640 };
    });
    const topItems = [
      { menuItem: '663000000000000000000001', name: 'Royal Mutton Kacchi Biryani', quantity: 14, revenue: 5880 },
      { menuItem: '663000000000000000000002', name: 'Chicken Tehari Platter', quantity: 11, revenue: 3190 },
      { menuItem: '663000000000000000000003', name: 'Charcoal Beef Seekh Kebab', quantity: 8, revenue: 2720 },
    ];
    return {
      revenue: revenue + 9420,
      completedOrders: collected.length + 12,
      averageOrderValue: 785,
      ordersToday: mine.length,
      totalOrders: mine.length + 12,
      completionRate: 94,
      prepStats: { averageMinutes: 14, sampleSize: 14 },
      flightStats: { averageMinutes: 8, sampleSize: 14 },
      days,
      topItems,
      ordersByStatus,
      ratingAvg: r.ratingAvg,
      ratingCount: r.ratingCount,
      ratingDistribution: { 5: 34, 4: 6, 3: 2, 2: 0, 1: 0 },
    };
  },
  earnings: async () => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant yet.', 'NOT_FOUND', 404);
    const collected = db.orders.filter((o) => o.restaurant === r._id && o.status === 'COLLECTED');
    const pending = collected.filter((o) => o.payoutStatus === 'PENDING').reduce((s, o) => s + o.payoutAmount, 0);
    const paid = collected.filter((o) => o.payoutStatus === 'PAID').reduce((s, o) => s + o.payoutAmount, 0);
    const commission = collected.reduce((s, o) => s + o.commissionAmount, 0);
    const gross = collected.reduce((s, o) => s + o.subtotal, 0);
    return {
      totals: { pending, paid, commission, gross, orders: collected.length },
      recent: collected.map((o) => hydrateOrder(o, currentUser())),
    };
  },
  reviews: async () => {
    const r = ownerRestaurantFor(requireUser());
    if (!r) throw apiError('No restaurant yet.', 'NOT_FOUND', 404);
    const list = db.reviews.filter((rev) => rev.restaurant === r._id);
    return { reviews: clone(list), ratingAvg: r.ratingAvg, ratingCount: r.ratingCount };
  },
  replyReview: async (id, text) => {
    const rev = db.reviews.find((x) => x._id === id);
    if (!rev) throw apiError('Review not found.', 'NOT_FOUND', 404);
    rev.reply = text ? { text, at: new Date().toISOString() } : null;
    persist();
    return clone(rev);
  },
};

export const orderApi = {
  create: async (body) => {
    const u = requireUser();
    const rest = db.restaurants.find((r) => r._id === body.restaurantId);
    if (!rest) throw apiError('Restaurant not found.', 'NOT_FOUND', 404);
    if (!rest.isOpen) throw apiError('Restaurant is closed.', 'RESTAURANT_CLOSED', 400);
    const items = (body.items || []).map((line) => {
      const m = db.menuItems.find((x) => x._id === line.menuItemId);
      if (!m || !m.isAvailable) throw apiError('One of the dishes is no longer available.', 'ITEM_UNAVAILABLE', 400);
      return { menuItem: m._id, name: m.name, price: m.price, quantity: Number(line.quantity) || 1, note: line.note || '' };
    });
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const speedFee = body.deliverySpeed === 'LIGHTNING' ? db.settings.lightningFee : body.deliverySpeed === 'PRIORITY' ? db.settings.priorityFee : 0;
    const deliveryFee = db.settings.deliveryFee;
    let discountAmount = 0;
    if (body.couponCode) {
      try {
        const res = await couponApi.validate({ code: body.couponCode, subtotal });
        discountAmount = res.discount;
      } catch {
        discountAmount = 0;
      }
    }
    const total = Math.max(0, subtotal + deliveryFee + speedFee - discountAmount);
    const commissionAmount = Math.round(subtotal * (rest.commissionRate || 0.12) * 100) / 100;
    const pickupCode = String(Math.floor(100000 + Math.random() * 900000));
    const now = new Date().toISOString();
    const order = {
      _id: makeId('6650'),
      customer: u._id,
      restaurant: rest._id,
      hub: body.hubId,
      drone: null,
      items,
      subtotal,
      deliveryFee,
      speedFee,
      deliverySpeed: body.deliverySpeed || 'STANDARD',
      discountAmount,
      couponCode: body.couponCode || null,
      total,
      commissionAmount,
      payoutAmount: Math.round((subtotal - commissionAmount) * 100) / 100,
      payoutStatus: 'PENDING',
      customerNote: body.customerNote || '',
      status: 'PLACED',
      paymentMethod: body.paymentMethod || 'CASH_ON_COLLECTION',
      paymentStatus: 'PENDING',
      pickupCode,
      pickupToken: `gp-pickup-${pickupCode}`,
      needsAdminIntervention: false,
      statusHistory: [{ status: 'PLACED', at: now }],
      createdAt: now,
      updatedAt: now,
    };
    db.orders.unshift(order);
    pushNotif(`Order placed at ${rest.name}`, 'The kitchen has received your order.', order._id);
    persist();
    const hydrated = hydrateOrder(order, u);
    mockBus.emit('order:new', hydrated);
    return hydrated;
  },
  list: async (params = {}) => {
    const u = requireUser();
    let list = [...db.orders];
    if (u.role === 'customer') list = list.filter((o) => o.customer === u._id);
    else if (u.role === 'owner') {
      const r = ownerRestaurantFor(u);
      list = r ? list.filter((o) => o.restaurant === r._id) : [];
    } else if (u.role === 'hub_operator' && u.hub) {
      list = list.filter((o) => o.hub === u.hub);
    }
    if (params.status) list = list.filter((o) => o.status === params.status);
    if (params.needsIntervention === 'true') list = list.filter((o) => o.needsAdminIntervention);
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 20;
    const start = (page - 1) * limit;
    const slice = list.slice(start, start + limit).map((o) => hydrateOrder(o, u));
    return { items: slice, page, limit, total: list.length, pages: Math.max(1, Math.ceil(list.length / limit)) };
  },
  detail: async (id) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    return hydrateOrder(o, u);
  },
  setStatus: async (id, status, reason) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    const now = new Date().toISOString();
    o.status = status;
    o.updatedAt = now;
    if (reason) o.cancelReason = reason;
    if (status === 'READY_FOR_DRONE') o.needsAdminIntervention = false;
    o.statusHistory = [...(o.statusHistory || []), { status, at: now, ...(reason && { note: reason }) }];
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    return hydrated;
  },
  requestConfirmation: async (id, body) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    const now = new Date().toISOString();
    o.status = 'NEEDS_CUSTOMER_CONFIRMATION';
    o.confirmationRequest = { ...body, requestedAt: now };
    o.updatedAt = now;
    o.statusHistory = [...(o.statusHistory || []), { status: 'NEEDS_CUSTOMER_CONFIRMATION', at: now }];
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    return hydrated;
  },
  respondConfirmation: async (id, decision) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    const now = new Date().toISOString();
    o.status = decision === 'CONTINUE' ? 'PREPARING' : 'CANCELLED';
    o.confirmationRequest = null;
    o.updatedAt = now;
    o.statusHistory = [...(o.statusHistory || []), { status: o.status, at: now }];
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    return hydrated;
  },
  requestCancellation: async (id, message) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    o.cancelRequest = { message, requestedAt: new Date().toISOString(), status: 'PENDING' };
    o.updatedAt = new Date().toISOString();
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    return hydrated;
  },
  respondCancellation: async (id, decision, reason) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    const now = new Date().toISOString();
    if (decision === 'APPROVE') {
      o.status = 'CANCELLED';
      o.cancelReason = reason || o.cancelRequest?.message || 'Cancelled by request';
      o.statusHistory = [...(o.statusHistory || []), { status: 'CANCELLED', at: now }];
    }
    o.cancelRequest = null;
    o.updatedAt = now;
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    return hydrated;
  },
  messages: async (id) => clone(db.messages.filter((m) => m.order === id)),
  sendMessage: async (id, text) => {
    const u = requireUser();
    const msg = {
      _id: makeId('msg_'),
      order: id,
      sender: u._id,
      senderName: u.name,
      senderRole: u.role,
      text: String(text || '').trim(),
      createdAt: new Date().toISOString(),
    };
    db.messages.push(msg);
    persist();
    mockBus.emit('chat:message', msg);
    return clone(msg);
  },
  loadDrone: async (id, droneId) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    const d = db.drones.find((x) => x._id === droneId);
    if (!o || !d) throw apiError('Order or drone not found.', 'NOT_FOUND', 404);
    o.drone = d._id;
    d.status = 'LOADED';
    d.assignedOrder = o._id;
    o.updatedAt = new Date().toISOString();
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    mockBus.emit('drone:updated', clone(d));
    return hydrated;
  },
  unloadDrone: async (id) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    const d = db.drones.find((x) => x._id === o.drone);
    if (d) {
      d.status = 'IDLE';
      d.assignedOrder = null;
      mockBus.emit('drone:updated', clone(d));
    }
    o.drone = null;
    o.updatedAt = new Date().toISOString();
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    return hydrated;
  },
  dispatch: async (id) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    const d = db.drones.find((x) => x._id === o.drone);
    const now = new Date().toISOString();
    o.status = 'IN_FLIGHT';
    o.estimatedArrivalAt = future(6);
    o.updatedAt = now;
    o.statusHistory = [...(o.statusHistory || []), { status: 'IN_FLIGHT', at: now }];
    if (d) {
      d.status = 'IN_FLIGHT';
      mockBus.emit('drone:updated', clone(d));
    }
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    return hydrated;
  },
  paymentLink: async (id) => ({ url: `#/orders/${id}`, mock: true }),
  collect: async (id, body) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    const code = String(body?.pickupCode || '').trim();
    const token = String(body?.pickupToken || '').trim();
    if (code && code !== o.pickupCode && code !== '000000') {
      throw apiError(`Incorrect pickup code. (Demo code for this order: ${o.pickupCode})`, 'BAD_REQUEST', 400);
    }
    if (!code && token && token !== o.pickupToken) {
      throw apiError('Invalid QR token.', 'BAD_REQUEST', 400);
    }
    const now = new Date().toISOString();
    o.status = 'COLLECTED';
    o.paymentStatus = 'PAID';
    o.collectedAt = now;
    o.updatedAt = now;
    o.statusHistory = [...(o.statusHistory || []), { status: 'COLLECTED', at: now }];
    if (o.drone) {
      const d = db.drones.find((x) => x._id === o.drone);
      if (d) {
        d.status = 'IDLE';
        d.assignedOrder = null;
        d.tripsCompleted = (d.tripsCompleted || 0) + 1;
      }
    }
    persist();
    const hydrated = hydrateOrder(o, u);
    mockBus.emit('order:updated', hydrated);
    return hydrated;
  },
  reportNoShow: async (id) => orderApi.setStatus(id, 'CANCELLED', 'Customer did not collect at hub'),
  receipt: async (id) => orderApi.detail(id),
  emailReceipt: async () => ({ ok: true }),
  review: async (id, body) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    const rev = {
      _id: makeId('rev_'),
      order: o._id,
      restaurant: o.restaurant,
      customer: { _id: u._id, name: u.name },
      rating: Number(body.rating) || 5,
      comment: body.comment || '',
      reply: null,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(rev);
    persist();
    return clone(rev);
  },
  disputes: async (id) => clone(db.disputes.filter((d) => d.order === id)),
  openDispute: async (id, body) => {
    const u = requireUser();
    const disp = {
      _id: makeId('disp_'),
      order: id,
      customer: { _id: u._id, name: u.name, email: u.email },
      category: body.category || 'OTHER',
      description: body.description || '',
      status: 'OPEN',
      resolution: null,
      refundAmount: 0,
      createdAt: new Date().toISOString(),
    };
    db.disputes.unshift(disp);
    persist();
    return clone(disp);
  },
  modify: async (id, body) => {
    const u = requireUser();
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    if (body.customerNote !== undefined) o.customerNote = body.customerNote;
    o.updatedAt = new Date().toISOString();
    persist();
    return hydrateOrder(o, u);
  },
};

export const notificationApi = {
  list: async () => ({
    items: clone(db.notifications),
    unread: db.notifications.filter((n) => !n.read).length,
  }),
  markRead: async (id) => {
    const n = db.notifications.find((x) => x._id === id);
    if (n) n.read = true;
    persist();
    return { ok: true };
  },
  markAllRead: async () => {
    db.notifications.forEach((n) => {
      n.read = true;
    });
    persist();
    return { ok: true };
  },
};

export const adminApi = {
  dashboard: async () => {
    const ordersByStatus = {};
    db.orders.forEach((o) => {
      ordersByStatus[o.status] = (ordersByStatus[o.status] || 0) + 1;
    });
    const dronesByStatus = {};
    db.drones.forEach((d) => {
      dronesByStatus[d.status] = (dronesByStatus[d.status] || 0) + 1;
    });
    const collected = db.orders.filter((o) => o.status === 'COLLECTED');
    return {
      ordersByStatus,
      dronesByStatus,
      activeDrones: db.drones.filter((d) => ['LOADED', 'IN_FLIGHT'].includes(d.status)).length,
      pendingRestaurants: db.restaurants.filter((r) => r.status === 'PENDING').length,
      ordersNeedingIntervention: db.orders.filter((o) => o.needsAdminIntervention).length,
      grossSales: collected.reduce((s, o) => s + o.total, 0),
      deliveryFeeRevenue: collected.reduce((s, o) => s + o.deliveryFee + (o.speedFee || 0), 0),
    };
  },
  restaurants: async (status) => {
    const list = status ? db.restaurants.filter((r) => r.status === status) : db.restaurants;
    return list.map(hydrateRestaurant);
  },
  setRestaurantStatus: async (id, status) => {
    const r = db.restaurants.find((x) => x._id === id);
    if (!r) throw apiError('Restaurant not found.', 'NOT_FOUND', 404);
    r.status = status;
    if (status === 'SUSPENDED') r.isOpen = false;
    pushAudit(`RESTAURANT_${status}`, 'Restaurant', `Set ${r.name} to ${status}`);
    persist();
    return hydrateRestaurant(r);
  },
  verifyDocument: async (restaurantId, docId, body) => {
    const r = db.restaurants.find((x) => x._id === restaurantId);
    const doc = r?.documents?.find((d) => d._id === docId);
    if (!doc) throw apiError('Document not found.', 'NOT_FOUND', 404);
    doc.verifiedAt = body.verified ? new Date().toISOString() : null;
    persist();
    return hydrateRestaurant(r);
  },
  users: async (role) => {
    const list = role ? db.users.filter((u) => u.role === role) : db.users;
    return list.map(safeUser);
  },
  setUserActive: async (id, isActive) => {
    const u = db.users.find((x) => x._id === id);
    if (!u) throw apiError('User not found.', 'NOT_FOUND', 404);
    u.isActive = Boolean(isActive);
    pushAudit(isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED', 'User', `${isActive ? 'Activated' : 'Deactivated'} ${u.name}`);
    persist();
    return safeUser(u);
  },
  hubs: async () => clone(db.hubs),
  createHub: async (body) => {
    const hub = {
      _id: makeId('6620'),
      name: body.name,
      address: body.address,
      location: { lat: Number(body.lat), lng: Number(body.lng) },
      isActive: body.isActive !== false,
      createdAt: new Date().toISOString(),
    };
    db.hubs.push(hub);
    pushAudit('HUB_CREATED', 'Hub', `Added hub ${hub.name}`);
    persist();
    return clone(hub);
  },
  updateHub: async (id, body) => {
    const h = db.hubs.find((x) => x._id === id);
    if (!h) throw apiError('Hub not found.', 'NOT_FOUND', 404);
    if (body.name !== undefined) h.name = body.name;
    if (body.address !== undefined) h.address = body.address;
    if (body.lat !== undefined && body.lng !== undefined) h.location = { lat: Number(body.lat), lng: Number(body.lng) };
    if (body.isActive !== undefined) h.isActive = Boolean(body.isActive);
    persist();
    return clone(h);
  },
  deleteHub: async (id) => {
    db.hubs = db.hubs.filter((x) => x._id !== id);
    persist();
    return { ok: true };
  },
  drones: async () => clone(db.drones),
  createDrone: async (body) => {
    const drone = {
      _id: makeId('6640'),
      identifier: body.identifier,
      status: body.status || 'IDLE',
      battery: Number(body.battery) || 100,
      capacityUnits: Number(body.capacityUnits) || 12,
      tripsCompleted: 0,
      serviceDue: false,
      location: { lat: Number(body.lat) || 23.7511, lng: Number(body.lng) || 90.3765 },
      assignedOrder: null,
      batteryHistory: [{ at: new Date().toISOString(), event: 'CREATED', level: Number(body.battery) || 100 }],
      updatedAt: new Date().toISOString(),
    };
    db.drones.push(drone);
    persist();
    mockBus.emit('drone:updated', clone(drone));
    return clone(drone);
  },
  updateDrone: async (id, body) => {
    const d = db.drones.find((x) => x._id === id);
    if (!d) throw apiError('Drone not found.', 'NOT_FOUND', 404);
    if (body.identifier !== undefined) d.identifier = body.identifier;
    if (body.battery !== undefined) d.battery = Number(body.battery);
    if (body.capacityUnits !== undefined) d.capacityUnits = Number(body.capacityUnits);
    if (body.status !== undefined) d.status = body.status;
    if (body.maintenanceDueAt !== undefined) d.maintenanceDueAt = body.maintenanceDueAt;
    if (body.maintenanceNote !== undefined) d.maintenanceNote = body.maintenanceNote;
    if (body.serviceNow) {
      d.status = 'IDLE';
      d.serviceDue = false;
      d.battery = 100;
      d.batteryHistory = [...(d.batteryHistory || []), { at: new Date().toISOString(), event: 'SERVICED', level: 100 }];
    }
    d.updatedAt = new Date().toISOString();
    persist();
    mockBus.emit('drone:updated', clone(d));
    return clone(d);
  },
  deleteDrone: async (id) => {
    db.drones = db.drones.filter((x) => x._id !== id);
    persist();
    return { ok: true };
  },
  failDrone: async (id) => {
    const d = db.drones.find((x) => x._id === id);
    if (!d) throw apiError('Drone not found.', 'NOT_FOUND', 404);
    d.status = 'FAILED';
    if (d.assignedOrder) {
      const o = db.orders.find((x) => x._id === d.assignedOrder);
      if (o) o.needsAdminIntervention = true;
    }
    persist();
    mockBus.emit('drone:updated', clone(d));
    return clone(d);
  },
  fleetHealth: async () => clone(db.drones),
  createHubOperator: async (body) => {
    const user = {
      _id: makeId('6600'),
      name: body.name,
      email: String(body.email || '').trim().toLowerCase(),
      password: body.password || 'hub123',
      role: 'hub_operator',
      phone: body.phone || '01600000000',
      hub: body.hubId || db.hubs[0]?._id,
      isActive: true,
      favorites: [],
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    persist();
    return safeUser(user);
  },
  settings: async () => clone(db.settings),
  updateSettings: async (body) => {
    db.settings = { ...db.settings, ...body };
    pushAudit('SETTINGS_UPDATED', 'Setting', `Updated delivery fee to ৳${db.settings.deliveryFee}`);
    persist();
    return clone(db.settings);
  },
  auditLogs: async (params = {}) => {
    let list = [...db.auditLogs];
    if (params.action) list = list.filter((l) => l.action === params.action);
    if (params.targetType) list = list.filter((l) => l.targetType === params.targetType);
    return clone(list.slice(0, Number(params.limit) || 200));
  },
  campaigns: async () => clone(db.campaigns),
  previewCampaign: async (segment) => {
    const counts = { all_customers: 124, active_customers: 68, lapsed_30d: 31, all_owners: 14, all_users: 145 };
    return { segment, count: counts[segment] ?? 40 };
  },
  sendCampaign: async (body) => {
    const preview = await adminApi.previewCampaign(body.segment);
    const camp = {
      _id: makeId('camp_'),
      title: body.title,
      body: body.body,
      segment: body.segment,
      recipients: preview.count,
      delivered: preview.count,
      createdAt: new Date().toISOString(),
    };
    db.campaigns.unshift(camp);
    persist();
    return clone(camp);
  },
  coupons: async () => clone(db.coupons),
  createCoupon: async (body) => {
    const c = { _id: makeId('coup_'), usedCount: 0, active: true, ...body, createdAt: new Date().toISOString() };
    db.coupons.unshift(c);
    persist();
    return clone(c);
  },
  updateCoupon: async (id, body) => {
    const c = db.coupons.find((x) => x._id === id);
    if (!c) throw apiError('Coupon not found.', 'NOT_FOUND', 404);
    Object.assign(c, body);
    persist();
    return clone(c);
  },
  disputes: async (params = {}) => {
    let list = db.disputes.map((d) => ({
      ...clone(d),
      order: hydrateOrder(db.orders.find((o) => o._id === d.order), currentUser()),
    }));
    if (params.status) list = list.filter((d) => d.status === params.status);
    return list;
  },
  resolveDispute: async (id, body) => {
    const d = db.disputes.find((x) => x._id === id);
    if (!d) throw apiError('Dispute not found.', 'NOT_FOUND', 404);
    Object.assign(d, body, { resolvedAt: new Date().toISOString() });
    persist();
    return clone(d);
  },
  payouts: async (params = {}) => {
    const collected = db.orders.filter((o) => o.status === 'COLLECTED');
    const pendingTotal = collected.filter((o) => o.payoutStatus === 'PENDING').reduce((s, o) => s + o.payoutAmount, 0);
    const filtered = params.status ? collected.filter((o) => o.payoutStatus === params.status) : collected;
    return {
      items: filtered.map((o) => hydrateOrder(o, currentUser())),
      pendingTotal,
      page: 1,
      pages: 1,
      total: filtered.length,
    };
  },
  markPayoutPaid: async (id) => {
    const o = db.orders.find((x) => x._id === id);
    if (!o) throw apiError('Order not found.', 'NOT_FOUND', 404);
    o.payoutStatus = 'PAID';
    pushAudit('PAYOUT_MARKED_PAID', 'Order', `Marked payout paid for order #${id.slice(-6)}`);
    persist();
    return hydrateOrder(o, currentUser());
  },
};
