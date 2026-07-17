import { api } from './api';

const getUserId = () => {
    const user = JSON.parse(localStorage.getItem('auth_user') || 'null');
    if (user && user.id) return user.id;

    let guestId = localStorage.getItem('guest_id');
    if (!guestId) {
        // Sinh ra ID ẩn danh có độ dài 10 chữ số (từ 1 Tỷ tới 9 Tỷ)
        guestId = Math.floor(Math.random() * 8000000000) + 1000000000;
        localStorage.setItem('guest_id', guestId);
    }
    return guestId;
};

export const cartService = {
    getCart: () => api.get(`/cart?user_id=${getUserId()}`),
    addItem: (itemData) => api.post(`/cart/items`, { ...itemData, user_id: getUserId() }),
    updateItem: (id, quantity) => api.put(`/cart/items/${id}`, { quantity }),
    removeItem: (id) => api.delete(`/cart/items/${id}`)
};
