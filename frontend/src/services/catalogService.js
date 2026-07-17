import { api } from './api';

const CACHE_TTL = 300000; // 5 phút — catalog data ít thay đổi, cache lâu hơn để giảm request

const cache = {
    products: {},
    productDetail: {},
    categories: null,
    timestamps: {}
};

const isCacheValid = (key) => {
    return cache.timestamps[key] && (Date.now() - cache.timestamps[key] < CACHE_TTL);
};

export const catalogService = {
    getProducts: async (params = {}) => {
        const queryParams = new URLSearchParams(params).toString();
        const queryString = queryParams ? `?${queryParams}` : '';
        const cacheKey = `products${queryString}`;

        if (cache.products[queryString] && isCacheValid(cacheKey)) {
            return cache.products[queryString];
        }

        const res = await api.get(`/catalog/products${queryString}`);
        cache.products[queryString] = res;
        cache.timestamps[cacheKey] = Date.now();
        return res;
    },

    getProductById: async (id) => {
        const cacheKey = `product_${id}`;

        if (cache.productDetail[id] && isCacheValid(cacheKey)) {
            return cache.productDetail[id];
        }

        const res = await api.get(`/catalog/products/${id}`);
        cache.productDetail[id] = res;
        cache.timestamps[cacheKey] = Date.now();
        return res;
    },

    getCategories: async (forceRefresh = false) => {
        if (!forceRefresh && cache.categories && isCacheValid('categories')) {
            return cache.categories;
        }

        const res = await api.get(`/catalog/categories`);
        cache.categories = res;
        cache.timestamps['categories'] = Date.now();
        return res;
    },

    getProductVariants: (productId) => {
        return api.get(`/catalog/products/${productId}/variants`);
    }
};
