import { api } from './api'

const CACHE_TTL = 30000; // 30 giây giảm tải liên hoàn chuyển tab
const cache = {
    users: {},
    transactions: {},
    lowStock: {},
    returns: {},
    coupons: {},
    timestamps: {}
}

const isCacheValid = (key) => cache.timestamps[key] && (Date.now() - cache.timestamps[key] < CACHE_TTL);

export const adminService = {
    // Catalog Admin
    createProduct: (data) => api.post('/catalog/products', data),
    updateProduct: (id, data) => api.put(`/catalog/products/${id}`, data),
    deleteProduct: (id) => api.delete(`/catalog/products/${id}`),

    createProductVariant: (data) => api.post('/catalog/product-variants', data),
    updateProductVariant: (id, data) => api.put(`/catalog/product-variants/${id}`, data),
    deleteProductVariant: (id) => api.delete(`/catalog/product-variants/${id}`),
    getProductVariants: () => api.get('/catalog/product-variants'),

    createCategory: (data) => api.post('/catalog/categories', data),
    updateCategory: (id, data) => api.put(`/catalog/categories/${id}`, data),
    deleteCategory: (id) => api.delete(`/catalog/categories/${id}`),

    // Users (Auth Service)
    getUsers: async (params = {}) => {
        const query = new URLSearchParams(params).toString();
        const key = `users_${query}`;
        if (cache.users[query] && isCacheValid(key)) return cache.users[query];
        const res = await api.get('/auth/users', { params });
        cache.users[query] = res; cache.timestamps[key] = Date.now();
        return res;
    },
    updateUserRole: (id, data) => { cache.timestamps = {}; return api.put(`/auth/users/${id}/role`, data) },
    updateUserStatus: (id, data) => { cache.timestamps = {}; return api.put(`/auth/users/${id}/status`, data) },

    // Inventory Transactions
    restockInventory: (data) => { cache.timestamps = {}; return api.post('/inventory/transactions', data) },
    manualInventoryTransaction: (data) => { cache.timestamps = {}; return api.post('/inventory/manual', data) },
    checkStock: (productId, variantId) => api.get(`/inventory/check?product_id=${productId}${variantId ? `&product_variant_id=${variantId}` : ''}`),
    checkStockBatch: (productIds) => api.post('/inventory/check-batch', { product_ids: productIds }),

    getInventoryTransactions: async (params = {}) => {
        const query = new URLSearchParams(params).toString();
        const key = `trans_${query}`;
        if (cache.transactions[query] && isCacheValid(key)) return cache.transactions[query];
        const res = await api.get('/inventory/transactions', { params });
        cache.transactions[query] = res; cache.timestamps[key] = Date.now();
        return res;
    },
    getLowStockAlerts: async (threshold) => {
        const key = `lowStock_${threshold}`;
        if (cache.lowStock[threshold] && isCacheValid(key)) return cache.lowStock[threshold];
        const res = await api.get(`/inventory/low-stock?threshold=${threshold || 10}`);
        cache.lowStock[threshold] = res; cache.timestamps[key] = Date.now();
        return res;
    },

    // Return Requests (Order Service)
    getReturnRequests: async (params = {}) => {
        const query = new URLSearchParams(params).toString();
        const key = `returns_${query}`;
        if (cache.returns[query] && isCacheValid(key)) return cache.returns[query];
        const res = await api.get('/order/return-requests', { params });
        cache.returns[query] = res; cache.timestamps[key] = Date.now();
        return res;
    },
    updateReturnRequestStatus: (id, data) => { cache.timestamps = {}; return api.patch(`/order/return-requests/${id}/status`, data) },

    // Coupons (Promotion Service)
    getCoupons: async (params = {}) => {
        const query = new URLSearchParams(params).toString();
        const key = `coupons_${query}`;
        if (cache.coupons[query] && isCacheValid(key)) return cache.coupons[query];
        const res = await api.get('/promotion/coupons', { params });
        cache.coupons[query] = res; cache.timestamps[key] = Date.now();
        return res;
    },
    createCoupon: (data) => { cache.timestamps = {}; return api.post('/promotion/coupons', data) },
    updateCoupon: (id, data) => { cache.timestamps = {}; return api.put(`/promotion/coupons/${id}`, data) },
    deleteCoupon: (id) => { cache.timestamps = {}; return api.delete(`/promotion/coupons/${id}`) },

    // Media Upload
    uploadImage: (file) => {
        const formData = new FormData()
        formData.append('file', file)
        return api.upload('/media/upload', formData)
    },
}
