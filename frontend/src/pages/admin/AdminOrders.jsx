import { useState, useEffect } from 'react'
import { orderService } from '../../services/orderService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { formatPrice } from '../../utils/format'

const statusColors = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    processing: 'bg-indigo-100 text-indigo-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
}

const statusLabels = {
    pending: 'Chờ xử lý',
    confirmed: 'Đã xác nhận',
    processing: 'Đang xử lý',
    shipped: 'Đang giao',
    delivered: 'Đã giao',
    cancelled: 'Đã hủy',
}

const statusFlow = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']

export default function AdminOrders() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [filterStatus, setFilterStatus] = useState('')
    const [detailOrder, setDetailOrder] = useState(null)
    const [statusModal, setStatusModal] = useState(null)
    const [newStatus, setNewStatus] = useState('')
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 })
    const toast = useToast()

    const fetchOrders = async (page = 1) => {
        setLoading(true)
        try {
            const params = { page }
            if (filterStatus) params.status = filterStatus
            const res = await orderService.getAllOrders(params)
            const items = Array.isArray(res) ? res : (res.data || [])
            setOrders(items)
            if (res.meta) {
                setPagination({ currentPage: res.meta.current_page, totalPages: res.meta.last_page })
            }
        } catch {
            toast.error('Không thể tải danh sách đơn hàng')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchOrders() }, [filterStatus])

    const handleUpdateStatus = async () => {
        if (!statusModal || !newStatus) return
        try {
            await orderService.updateOrderStatus(statusModal.id, newStatus)
            toast.success(`Đơn #${statusModal.id} đã chuyển sang "${statusLabels[newStatus] || newStatus}"`)
            setStatusModal(null)
            fetchOrders(pagination.currentPage)
        } catch (err) {
            toast.error(err.message || 'Không thể cập nhật trạng thái')
        }
    }

    const columns = [
        { header: 'Mã đơn', accessor: 'id', render: (row) => <span className="font-mono text-xs font-medium">#{row.id}</span> },
        { header: 'Khách hàng', accessor: 'customer', render: (row) => <span className="text-text-primary">{row.customer_name || row.user?.name || `User #${row.user_id}`}</span> },
        { header: 'Tổng tiền', accessor: 'total', render: (row) => <span className="font-medium text-teal-brand">{formatPrice(row.total_amount || row.total)}</span> },
        {
            header: 'Trạng thái', accessor: 'status',
            render: (row) => (
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[row.status] || 'bg-gray-100 text-gray-600'}`}>
                    {statusLabels[row.status] || row.status}
                </span>
            )
        },
        { header: 'Ngày tạo', accessor: 'created_at', render: (row) => <span className="text-xs text-text-muted">{new Date(row.created_at).toLocaleDateString('vi-VN')}</span> },
        {
            header: 'Thao tác', accessor: 'actions',
            render: (row) => (
                <div className="flex items-center gap-2">
                    <button onClick={() => setDetailOrder(row)} className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors">
                        Chi tiết
                    </button>
                    {row.status !== 'delivered' && row.status !== 'cancelled' && (
                        <button onClick={() => { setStatusModal(row); setNewStatus('') }} className="text-xs font-medium text-teal-brand hover:text-teal-brand-dark px-2 py-1 rounded hover:bg-teal-brand-light transition-colors">
                            Cập nhật
                        </button>
                    )}
                </div>
            )
        },
    ]

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold text-text-primary">Quản lý đơn hàng</h1>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted">Lọc:</span>
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                        className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white outline-none focus:border-teal-brand">
                        <option value="">Tất cả</option>
                        {Object.entries(statusLabels).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </div>
            </div>

            <DataTable
                columns={columns}
                data={orders}
                loading={loading}
                pagination={pagination}
                onPageChange={(page) => fetchOrders(page)}
                emptyMessage="Không có đơn hàng nào"
            />

            {/* Order Detail Modal */}
            <Modal isOpen={!!detailOrder} onClose={() => setDetailOrder(null)} title={`Chi tiết đơn #${detailOrder?.id}`} size="lg">
                {detailOrder && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-text-muted uppercase">Khách hàng</p>
                                <p className="text-sm font-medium">{detailOrder.customer_name || detailOrder.user?.name || '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-muted uppercase">Trạng thái</p>
                                <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[detailOrder.status] || 'bg-gray-100'}`}>
                                    {statusLabels[detailOrder.status] || detailOrder.status}
                                </span>
                            </div>
                            <div>
                                <p className="text-xs text-text-muted uppercase">Tổng tiền</p>
                                <p className="text-sm font-medium text-teal-brand">{formatPrice(detailOrder.total_amount || detailOrder.total)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-muted uppercase">Ngày tạo</p>
                                <p className="text-sm">{new Date(detailOrder.created_at).toLocaleString('vi-VN')}</p>
                            </div>
                        </div>
                        {detailOrder.shipping_address && (
                            <div>
                                <p className="text-xs text-text-muted uppercase mb-1">Địa chỉ giao hàng</p>
                                <p className="text-sm text-text-secondary">{detailOrder.shipping_address}</p>
                            </div>
                        )}
                        {detailOrder.items && detailOrder.items.length > 0 && (
                            <div>
                                <p className="text-xs text-text-muted uppercase mb-2">Sản phẩm</p>
                                <div className="space-y-2">
                                    {detailOrder.items.map((item, i) => (
                                        <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-gray-50">
                                            <span>{item.product_name || `SP #${item.product_id}`} × {item.quantity}</span>
                                            <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* Update Status Modal */}
            <Modal isOpen={!!statusModal} onClose={() => setStatusModal(null)} title={`Cập nhật đơn #${statusModal?.id}`} size="sm">
                <div className="space-y-4">
                    <div>
                        <p className="text-xs text-text-muted uppercase mb-1">Trạng thái hiện tại</p>
                        <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[statusModal?.status] || 'bg-gray-100'}`}>
                            {statusLabels[statusModal?.status] || statusModal?.status}
                        </span>
                    </div>
                    <div>
                        <p className="text-xs text-text-muted uppercase mb-2">Chuyển sang</p>
                        <div className="flex flex-wrap gap-2">
                            {statusFlow.filter(s => s !== statusModal?.status).map(s => (
                                <button key={s} onClick={() => setNewStatus(s)}
                                    className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${newStatus === s ? 'border-teal-brand bg-teal-brand-light text-teal-brand' : 'border-gray-200 text-text-secondary hover:border-gray-300'}`}>
                                    {statusLabels[s]}
                                </button>
                            ))}
                            <button onClick={() => setNewStatus('cancelled')}
                                className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${newStatus === 'cancelled' ? 'border-red-400 bg-red-50 text-red-600' : 'border-gray-200 text-text-secondary hover:border-gray-300'}`}>
                                Hủy đơn
                            </button>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button onClick={() => setStatusModal(null)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">Đóng</button>
                        <button onClick={handleUpdateStatus} disabled={!newStatus} className="px-5 py-2 bg-teal-brand text-white text-sm font-medium rounded-lg hover:bg-teal-brand-dark disabled:opacity-50 transition-colors">
                            Xác nhận
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}
