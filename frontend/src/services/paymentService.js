import { api } from './api';

export const paymentService = {
    /**
     * Call backend API to generate VNPay Payment URL
     * @param {Object} data - { order_id, amount, order_desc }
     * @returns {Promise<{payment_url: string}>}
     */
    createPaymentUrl: async (data) => {
        // Backend url expected to be POST /api/payment/vnpay/create
        return api.post('/payment/vnpay/create', data);
    },

    /**
     * Verify payment return from VNPay
     * @param {string} queryString - The parameters returned by VNPay (e.g. ?vnp_Amount=...&...)
     */
    verifyPayment: async (queryString) => {
        return api.get(`/payment/vnpay/return${queryString}`);
    }
};
