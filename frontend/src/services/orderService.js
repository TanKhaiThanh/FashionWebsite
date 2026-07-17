import { api } from './api';

const CACHE_TTL = 30000; // 30 giây TTL cho order để đảm bảo tính real-time tương đối

const cache = {
    orders: {},
    returnRequests: null,
    timestamps: {}
};

const isCacheValid = (key) => {
    return cache.timestamps[key] && (Date.now() - cache.timestamps[key] < CACHE_TTL);
};

export const orderService = {
    createOrder: (orderData) => {
        return api.post(`/order/orders`, orderData);
    },
    getOrderHistory: () => {
        return api.get(`/order/orders`);
    },
    getOrderDetails: (id) => {
        return api.get(`/order/orders/${id}`);
    },
    // Admin/Staff: lấy tất cả đơn hàng
    getAllOrders: async (params = {}) => {
        const query = new URLSearchParams(params).toString();
        const cacheKey = `all_orders_${query}`;

        if (cache.orders[query] && isCacheValid(cacheKey)) {
            return cache.orders[query];
        }

        const res = await api.get(`/order/orders${query ? `?${query}` : ''}`);
        cache.orders[query] = res;
        cache.timestamps[cacheKey] = Date.now();
        return res;
    },
    // Admin/Staff/Shipper: cập nhật trạng thái đơn
    updateOrderStatus: (id, status) => {
        // Xoá cache ngay để dữ liệu mới nhất
        cache.timestamps = {};
        return api.patch(`/order/orders/${id}/status`, { status });
    },
    // Return Requests
    getReturnRequests: async () => {
        if (cache.returnRequests && isCacheValid('returns')) {
            return cache.returnRequests;
        }
        const res = await api.get(`/order/return-requests`);
        cache.returnRequests = res;
        cache.timestamps['returns'] = Date.now();
        return res;
    },
    getReturnRequestDetails: (id) => {
        return api.get(`/order/return-requests/${id}`);
    },
    updateReturnStatus: (id, status) => {
        cache.timestamps['returns'] = 0; // invalidate
        return api.patch(`/order/return-requests/${id}/status`, { status });
    }
};
