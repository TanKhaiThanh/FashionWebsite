import { api } from './api';

export const promotionService = {
    getCoupons: () => {
        return api.get('/promotion/coupons');
    },
    validateCoupon: (code, order_value) => {
        return api.post('/promotion/coupons/validate', { code, order_value });
    }
};
