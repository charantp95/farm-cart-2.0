/**
 * Stage 7 Backend Foundation — Lightweight REST API Server
 *
 * Uses Node.js built-in HTTP module (zero extra npm packages required to start)
 * and loads initial records from src/data/sampleData.js.
 *
 * Endpoints:
 *  - GET    /api/health
 *  - GET    /api/crops
 *  - POST   /api/crops
 *  - PATCH  /api/crops/:id
 *  - DELETE /api/crops/:id
 *  - GET    /api/orders
 *  - POST   /api/orders          (deducts stock & creates farmer + buyer orders)
 *  - PATCH  /api/orders/:id/status
 *  - GET    /api/market-prices
 *  - POST   /api/market-prices
 *  - PATCH  /api/market-prices/:id
 *  - DELETE /api/market-prices/:id
 *
 * Run locally: node server/server.js
 */

import http from 'node:http';
import process from 'node:process';
import {
  sampleCrops,
  sampleFarmerOrders,
  sampleMarketPrices,
} from '../src/data/sampleData.js';

const PORT = Number(process.env.PORT) || 5000;

// In-memory store (Stage 7 starter; swap with PostgreSQL/Supabase queries using server/schema.sql)
const db = {
  crops: structuredClone(sampleCrops),
  farmerOrders: structuredClone(sampleFarmerOrders),
  buyerOrders: [],
  marketPrices: structuredClone(sampleMarketPrices),
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON request body'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    // ── Health Check ──
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        status: 'ok',
        stage: 'Stage 7 Backend Foundation',
        cropsCount: db.crops.length,
        ordersCount: db.farmerOrders.length,
      });
    }

    // ── Crops CRUD ──
    if (req.method === 'GET' && pathname === '/api/crops') {
      return sendJson(res, 200, db.crops);
    }

    if (req.method === 'POST' && pathname === '/api/crops') {
      const body = await readBody(req);
      if (!body.name || Number(body.price) <= 0 || Number(body.stock) < 0) {
        return sendJson(res, 400, { error: 'Valid crop name, price > 0, and stock >= 0 are required.' });
      }
      const newCrop = {
        ...body,
        id: body.id || Date.now(),
        price: Number(body.price),
        stock: Number(body.stock),
      };
      db.crops.unshift(newCrop);
      return sendJson(res, 201, newCrop);
    }

    const cropMatch = pathname.match(/^\/api\/crops\/([^/]+)$/);
    if (cropMatch) {
      const cropId = Number(cropMatch[1]);
      if (req.method === 'PATCH') {
        const body = await readBody(req);
        let updated = null;
        db.crops = db.crops.map((c) => {
          if (c.id === cropId) {
            updated = {
              ...c,
              ...body,
              price: body.price !== undefined ? Number(body.price) : c.price,
              stock: body.stock !== undefined ? Number(body.stock) : c.stock,
            };
            return updated;
          }
          return c;
        });
        return updated
          ? sendJson(res, 200, updated)
          : sendJson(res, 404, { error: 'Crop not found' });
      }
      if (req.method === 'DELETE') {
        db.crops = db.crops.filter((c) => c.id !== cropId);
        return sendJson(res, 200, { deleted: cropId });
      }
    }

    // ── Orders & Stock Deduction ──
    if (req.method === 'GET' && pathname === '/api/orders') {
      return sendJson(res, 200, {
        farmerOrders: db.farmerOrders,
        buyerOrders: db.buyerOrders,
      });
    }

    if (req.method === 'POST' && pathname === '/api/orders') {
      const order = await readBody(req);
      const items = Array.isArray(order.items) ? order.items : [];
      if (items.length === 0) {
        return sendJson(res, 400, { error: 'Order must include at least one item.' });
      }

      // Check and deduct stock atomically in memory
      for (const item of items) {
        const crop = db.crops.find((c) => c.id === item.id);
        if (!crop || crop.stock < Number(item.quantity)) {
          return sendJson(res, 409, {
            error: `Insufficient stock for ${item.name || 'crop'}.`,
          });
        }
      }

      for (const item of items) {
        const crop = db.crops.find((c) => c.id === item.id);
        crop.stock = Math.max(0, Number(crop.stock) - Number(item.quantity));
      }

      const newFarmerEntries = items.map((item, idx) => ({
        id: items.length === 1 ? order.orderId : `${order.orderId}-${idx + 1}`,
        parentOrderId: order.orderId,
        cropId: item.id,
        date: order.date,
        buyerName: order.buyer?.name || 'Customer',
        buyerPhone: order.buyer?.phone || '',
        cropName: item.name,
        farmer: item.farmer,
        quantity: Number(item.quantity),
        unit: item.unit,
        pricePerUnit: Number(item.price),
        totalPrice: Number(item.price) * Number(item.quantity),
        status: 'Confirmed',
        deliveryAddress: order.buyer?.address || '',
      }));

      db.farmerOrders.unshift(...newFarmerEntries);
      db.buyerOrders.unshift(order);

      return sendJson(res, 201, { order, farmerOrders: newFarmerEntries });
    }

    const orderStatusMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
    if (req.method === 'PATCH' && orderStatusMatch) {
      const farmerOrderId = decodeURIComponent(orderStatusMatch[1]);
      const body = await readBody(req);
      const status = body.status;

      db.farmerOrders = db.farmerOrders.map((ord) =>
        ord.id === farmerOrderId ? { ...ord, status } : ord
      );
      return sendJson(res, 200, { id: farmerOrderId, status });
    }

    // ── Market Prices ──
    if (req.method === 'GET' && pathname === '/api/market-prices') {
      return sendJson(res, 200, db.marketPrices);
    }

    if (req.method === 'POST' && pathname === '/api/market-prices') {
      const body = await readBody(req);
      db.marketPrices.unshift(body);
      return sendJson(res, 201, body);
    }

    const mpMatch = pathname.match(/^\/api\/market-prices\/([^/]+)$/);
    if (mpMatch) {
      const mpId = decodeURIComponent(mpMatch[1]);
      if (req.method === 'PATCH') {
        const body = await readBody(req);
        db.marketPrices = db.marketPrices.map((m) =>
          m.id === mpId ? { ...m, ...body } : m
        );
        return sendJson(res, 200, { updated: mpId });
      }
      if (req.method === 'DELETE') {
        db.marketPrices = db.marketPrices.filter((m) => m.id !== mpId);
        return sendJson(res, 200, { deleted: mpId });
      }
    }

    return sendJson(res, 404, { error: 'Endpoint not found' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, () => {
  console.log(`🌾 Farmer Marketplace Stage 7 API listening on http://localhost:${PORT}/api`);
});
