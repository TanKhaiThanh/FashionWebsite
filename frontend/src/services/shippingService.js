import { api } from './api'

export const shippingService = {
    getByOrder: (orderId) => {
        return api.get(`/shipping/shipping/order/${orderId}`)
    },
    updateStatus: (id, status) => {
        return api.patch(`/shipping/shipping/${id}/status`, { status })
    },
    create: (data) => {
        return api.post(`/shipping/shipping`, data)
    }
}
