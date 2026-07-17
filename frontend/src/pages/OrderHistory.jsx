import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderService } from '../services/orderService'
import { formatPrice } from '../utils/format'
import { useAuth } from '../context/AuthContext'

export default function OrderHistory() {
    const { user } = useAuth()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await orderService.getOrderHistory()
                const data = Array.isArray(res) ? res : (res.data || [])
                setOrders(data)
            } catch (err) {
                console.error("Failed to load order history", err)
            } finally {
                setLoading(false)
            }
        }
        fetchOrders()
    }, [])

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
            case 'processing': return 'text-blue-600 bg-blue-50 border-blue-200'
            case 'shipped': return 'text-purple-600 bg-purple-50 border-purple-200'
            case 'delivered': return 'text-green-600 bg-green-50 border-green-200'
            case 'cancelled': return 'text-red-600 bg-red-50 border-red-200'
            default: return 'text-gray-600 bg-gray-50 border-gray-200'
        }
    }

    const getStatusText = (status) => {
        switch (status) {
            case 'pending': return 'Chờ xác nhận'
            case 'processing': return 'Đang xử lý'
            case 'shipped': return 'Đang giao hàng'
            case 'delivered': return 'Đã giao'
            case 'cancelled': return 'Đã hủy'
            default: return status || 'Không xác định'
        }
    }

    return (
        <main className="max-w-5xl mx-auto px-6 py-16 min-h-[70vh]">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 border-b border-border-light pb-4 gap-4">
                <div>
                    <h1 className="text-3xl font-light text-text-primary">
                        Đơn Hàng Của Bạn
                    </h1>
                    <p className="text-sm text-text-muted mt-2">
                        Quản lý và theo dõi trạng thái các đơn hàng đã đặt
                    </p>
                </div>
                <Link to="/san-pham" className="text-xs tracking-[0.1em] text-teal-brand font-medium hover:text-teal-brand-dark transition-colors">
                    TIẾP TỤC MUA SẮM →
                </Link>
            </div>

            {loading ? (
                <div className="text-center py-20 text-sm text-text-muted">Đang tải lịch sử đơn hàng...</div>
            ) : orders.length === 0 ? (
                <div className="text-center py-20 bg-warm-gray">
                    <p className="text-sm text-text-secondary mb-6">Bạn chưa có đơn hàng nào.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => (
                        <div key={order.id} className="border border-border-light p-6 hover:border-text-muted transition-colors">
                            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6 border-b border-border-light pb-4">
                                <div>
                                    <p className="text-xs tracking-wider text-text-muted uppercase mb-1">Đơn hàng #{order.id}</p>
                                    <p className="text-sm font-medium text-text-primary">
                                        Ngày đặt: {new Date(order.created_at).toLocaleDateString('vi-VN')}
                                    </p>
                                </div>
                                <div className="text-left md:text-right">
                                    <span className={`inline-block px-3 py-1 text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(order.status)}`}>
                                        {getStatusText(order.status)}
                                    </span>
                                </div>
                            </div>

                            {/* Summary Items (Show first item as representation) */}
                            {order.items && order.items.length > 0 ? (
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-16 h-16 bg-warm-gray flex-shrink-0">
                                        <img src={order.items[0].product?.image || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=200&q=80'} alt="" className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-text-primary">{order.items[0].product?.name || 'Sản phẩm'}</p>
                                        <p className="text-xs text-text-secondary mt-1">
                                            Và {order.items.length - 1} sản phẩm khác...
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="mb-4"></div>
                            )}

                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pt-4 border-t border-border-light bg-gray-50/50 -mx-6 -mb-6 px-6 pb-6">
                                <div>
                                    <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Tổng Tiền</p>
                                    <p className="text-lg font-semibold text-teal-brand">{formatPrice(order.total_amount)}</p>
                                </div>
                                <div>
                                    <Link to={`/don-hang/${order.id}`}
                                        className="text-xs tracking-[0.1em] font-medium text-text-primary border border-border-light px-6 py-2.5 hover:border-text-primary transition-colors bg-white inline-block"
                                    >
                                        XEM CHI TIẾT
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    )
}
