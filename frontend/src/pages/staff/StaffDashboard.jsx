import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderService } from '../../services/orderService'

const statusColors = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-emerald-100 text-emerald-700',
}

export default function StaffDashboard() {
    const [stats, setStats] = useState({ pendingOrders: 0, pendingReturns: 0, todayProcessed: 0 })
    const [recentOrders, setRecentOrders] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [ordersRes, returnsRes] = await Promise.allSettled([
                    orderService.getAllOrders(),
                    orderService.getReturnRequests()
                ])

                const orders = ordersRes.status === 'fulfilled'
                    ? (Array.isArray(ordersRes.value) ? ordersRes.value : ordersRes.value?.data || [])
                    : []
                const returns = returnsRes.status === 'fulfilled'
                    ? (Array.isArray(returnsRes.value) ? returnsRes.value : returnsRes.value?.data || [])
                    : []

                const pending = orders.filter(o => o.status === 'pending').length
                const pendingReturns = returns.filter(r => r.status === 'pending').length

                setStats({ pendingOrders: pending, pendingReturns: pendingReturns, todayProcessed: 0 })
                setRecentOrders(orders.filter(o => o.status === 'pending' || o.status === 'confirmed').slice(0, 5))
            } catch { }
            setLoading(false)
        }
        fetchStats()
    }, [])

    const cards = [
        { label: 'Đơn chờ xử lý', value: stats.pendingOrders, icon: '⏳', color: 'bg-amber-50 text-amber-600', link: '/staff/don-hang' },
        { label: 'Yêu cầu hoàn trả', value: stats.pendingReturns, icon: '↩️', color: 'bg-red-50 text-red-600', link: '/staff/hoan-tra' },
    ]

    if (loading) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-semibold text-text-primary">Tổng quan nhân viên</h1>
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
            <h1 className="text-2xl font-semibold text-text-primary">Tổng quan nhân viên</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cards.map((card, i) => (
                    <Link key={i} to={card.link} className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow group">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium text-text-secondary">{card.label}</span>
                            <span className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg ${card.color}`}>{card.icon}</span>
                        </div>
                        <p className="text-3xl font-bold text-text-primary">{card.value}</p>
                        <p className="text-xs text-teal-brand mt-2 opacity-0 group-hover:opacity-100 transition-opacity">Xem chi tiết →</p>
                    </Link>
                ))}
            </div>

            {/* Pending Orders Quick View */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-text-primary">Đơn cần xử lý</h2>
                    <Link to="/staff/don-hang" className="text-xs text-teal-brand font-medium hover:underline">Xem tất cả →</Link>
                </div>
                {recentOrders.length === 0 ? (
                    <p className="text-sm text-text-muted py-6 text-center">Không có đơn nào cần xử lý 🎉</p>
                ) : (
                    <div className="space-y-3">
                        {recentOrders.map(order => (
                            <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                <div>
                                    <p className="text-sm font-medium text-text-primary">Đơn #{order.id}</p>
                                    <p className="text-xs text-text-muted">{new Date(order.created_at).toLocaleDateString('vi-VN')}</p>
                                </div>
                                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[order.status] || 'bg-gray-100'}`}>
                                    {order.status}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
