import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderService } from '../../services/orderService'
import { catalogService } from '../../services/catalogService'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import echo from '../../utils/echo'
import toast, { Toaster } from 'react-hot-toast'

const statusColors = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
}

export default function AdminDashboard() {
    const [stats, setStats] = useState({ orders: [], products: [], totalRevenue: 0 })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [ordersRes, productsRes] = await Promise.allSettled([
                    orderService.getAllOrders(),
                    catalogService.getProducts()
                ])

                const orders = ordersRes.status === 'fulfilled'
                    ? (Array.isArray(ordersRes.value) ? ordersRes.value : ordersRes.value?.data || [])
                    : []
                const products = productsRes.status === 'fulfilled'
                    ? (Array.isArray(productsRes.value) ? productsRes.value : productsRes.value?.data || [])
                    : []

                const totalRevenue = orders
                    .filter(o => o.status === 'delivered')
                    .reduce((sum, o) => sum + (parseFloat(o.total_amount || o.total || 0)), 0)

                setStats({ orders, products, totalRevenue })
            } catch (err) {
                console.error('Failed to load stats:', err)
            } finally {
                setLoading(false)
            }
        }
        fetchStats()
    }, [])

    useEffect(() => {
        // Khởi tạo listener cho Pusher
        const channel = echo.channel('admin-notifications')

        channel.listen('OrderCreated', (e) => {
            console.log('Realtime Event Received:', e)
            toast.success(e.message || 'Có đơn hàng mới!', {
                position: 'top-right',
                duration: 4000,
            })
            // Tự động load lại stat nếu có đơn chưa xử lý
            setStats(prev => {
                // Đây chỉ là dummy update để làm mồi re-render hoặc có thể gọi lại API:
                // Nếu muốn chính xác thì `fetchStats()` lại. Để nhẹ tải, ta không gọi vội nếu app lớn.
                // Đối với demo, ta +1 đơn vào local cache:
                return {
                    ...prev,
                    orders: [
                        { id: e.id, status: 'pending', created_at: e.created_at, total_amount: e.total_amount },
                        ...prev.orders
                    ]
                }
            })
        })

        return () => {
            echo.leaveChannel('admin-notifications')
        }
    }, [])

    const recentOrders = stats.orders.slice(0, 5)
    const pendingOrders = stats.orders.filter(o => o.status === 'pending').length
    const todayOrders = stats.orders.filter(o => {
        const d = new Date(o.created_at)
        const today = new Date()
        return d.toDateString() === today.toDateString()
    }).length

    const statCards = [
        { label: 'Tổng sản phẩm', value: stats.products.length, icon: '👕', color: 'bg-blue-50 text-blue-600' },
        { label: 'Tổng đơn hàng', value: stats.orders.length, icon: '📦', color: 'bg-purple-50 text-purple-600' },
        { label: 'Đơn chờ xử lý', value: pendingOrders, icon: '⏳', color: 'bg-amber-50 text-amber-600' },
        { label: 'Doanh thu (đã giao)', value: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(stats.totalRevenue), icon: '💰', color: 'bg-emerald-50 text-emerald-600', isText: true },
    ]

    // === XỬ LÝ DỮ LIỆU BIỂU ĐỒ ===
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - (6 - i))
        return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
    })

    const chartData = last7Days.map(dateStr => {
        const dailyRevenue = stats.orders
            .filter(o => o.status === 'delivered')
            .filter(o => {
                const date = new Date(o.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
                return date === dateStr
            })
            .reduce((sum, o) => sum + parseFloat(o.total_amount || o.total || 0), 0)
        return { name: dateStr, revenue: dailyRevenue }
    })

    const pieColors = { pending: '#F59E0B', confirmed: '#3B82F6', shipped: '#8B5CF6', delivered: '#10B981', cancelled: '#EF4444' }
    const pieData = Object.keys(statusColors).map(status => {
        return {
            name: status,
            value: stats.orders.filter(o => o.status === status).length
        }
    }).filter(item => item.value > 0)
    // =============================

    if (loading) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-semibold text-text-primary">Tổng quan</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
                            <div className="h-8 bg-gray-200 rounded w-16"></div>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <Toaster />
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-text-primary">Tổng quan</h1>
                <span className="text-sm text-text-muted">Hôm nay có {todayOrders} đơn mới</span>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card, i) => (
                    <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium text-text-secondary">{card.label}</span>
                            <span className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg ${card.color}`}>
                                {card.icon}
                            </span>
                        </div>
                        <p className={`font-bold text-text-primary ${card.isText ? 'text-lg' : 'text-2xl'}`}>
                            {card.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Revenue Line Chart */}
                <div className="bg-white rounded-xl border border-gray-100 p-5 lg:col-span-2">
                    <h2 className="font-semibold text-text-primary mb-6">Doanh thu 7 ngày qua</h2>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#6B7280' }}
                                    tickFormatter={(value) => `${value / 1000000}M`}
                                />
                                <Tooltip
                                    formatter={(value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Line type="monotone" dataKey="revenue" name="Doanh thu" stroke="#0D9488" strokeWidth={3} dot={{ r: 4, fill: '#0D9488', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Pie Chart */}
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <h2 className="font-semibold text-text-primary mb-6">Cơ cấu đơn hàng</h2>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="45%"
                                    innerRadius={60}
                                    outerRadius={85}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={pieColors[entry.name]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value, name) => [value, name.toUpperCase()]}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-text-primary">Đơn hàng gần đây</h2>
                        <Link to="/admin/don-hang" className="text-xs text-teal-brand font-medium hover:underline">
                            Xem tất cả →
                        </Link>
                    </div>
                    {recentOrders.length === 0 ? (
                        <p className="text-sm text-text-muted py-6 text-center">Chưa có đơn hàng</p>
                    ) : (
                        <div className="space-y-3">
                            {recentOrders.map(order => (
                                <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                    <div>
                                        <p className="text-sm font-medium text-text-primary">Đơn #{order.id}</p>
                                        <p className="text-xs text-text-muted">{new Date(order.created_at).toLocaleDateString('vi-VN')}</p>
                                    </div>
                                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                                        {order.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Links */}
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <h2 className="font-semibold text-text-primary mb-4">Thao tác nhanh</h2>
                    <div className="grid grid-cols-2 gap-3">
                        <Link to="/admin/san-pham" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-teal-brand-light hover:text-teal-brand transition-colors group">
                            <span className="text-2xl">👕</span>
                            <span className="text-xs font-medium text-text-secondary group-hover:text-teal-brand">Quản lý SP</span>
                        </Link>
                        <Link to="/admin/danh-muc" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-teal-brand-light hover:text-teal-brand transition-colors group">
                            <span className="text-2xl">📂</span>
                            <span className="text-xs font-medium text-text-secondary group-hover:text-teal-brand">Danh mục</span>
                        </Link>
                        <Link to="/admin/don-hang" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-teal-brand-light hover:text-teal-brand transition-colors group">
                            <span className="text-2xl">📦</span>
                            <span className="text-xs font-medium text-text-secondary group-hover:text-teal-brand">Đơn hàng</span>
                        </Link>
                        <Link to="/" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-teal-brand-light hover:text-teal-brand transition-colors group">
                            <span className="text-2xl">🌐</span>
                            <span className="text-xs font-medium text-text-secondary group-hover:text-teal-brand">Xem Shop</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
