import { useState, useEffect } from 'react'
import { orderService } from '../../services/orderService'

const statusColors = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-emerald-100 text-emerald-700',
}

export default function ShipperDashboard() {
    const [stats, setStats] = useState({ shipping: 0, delivered: 0 })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await orderService.getAllOrders()
                const orders = Array.isArray(res) ? res : (res.data || [])
                const shipping = orders.filter(o => o.status === 'shipped').length
                const delivered = orders.filter(o => o.status === 'delivered').length
                setStats({ shipping, delivered })
            } catch { }
            setLoading(false)
        }
        fetchStats()
    }, [])

    if (loading) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-semibold text-text-primary">Tổng quan giao vận</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[1, 2].map(i => (
                        <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
                            <div className="h-8 bg-gray-200 rounded w-12"></div>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-text-primary">Tổng quan giao vận</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-5 border border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-text-secondary">Đang giao</span>
                        <span className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-lg">🚚</span>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.shipping}</p>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-text-secondary">Đã giao</span>
                        <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">✅</span>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.delivered}</p>
                </div>
            </div>
        </div>
    )
}
