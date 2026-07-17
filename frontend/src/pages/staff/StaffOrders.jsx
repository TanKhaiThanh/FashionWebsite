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
    pending: 'Chờ xử lý', confirmed: 'Đã xác nhận', processing: 'Đang xử lý',
    shipped: 'Đang giao', delivered: 'Đã giao', cancelled: 'Đã hủy',
}

export default function StaffOrders() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [filterStatus, setFilterStatus] = useState('')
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
            toast.error('Không thể tải đơn hàng')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchOrders() }, [filterStatus])

    const handleUpdate = async () => {
        if (!statusModal || !newStatus) return
        try {
            await orderService.updateOrderStatus(statusModal.id, newStatus)
            toast.success(`Cập nhật đơn #${statusModal.id} thành công!`)
            setStatusModal(null)
            fetchOrders(pagination.currentPage)
        } catch (err) {
            toast.error(err.message || 'Lỗi cập nhật')
        }
    }

    const columns = [
        { header: 'Mã đơn', render: (row) => <span className="font-mono text-xs">#{row.id}</span> },
        { header: 'Khách hàng', render: (row) => row.customer_name || `User #${row.user_id}` },
        { header: 'Tổng tiền', render: (row) => <span className="font-medium text-teal-brand">{formatPrice(row.total_amount || row.total)}</span> },
        { header: 'Trạng thái', render: (row) => <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[row.status] || 'bg-gray-100'}`}>{statusLabels[row.status] || row.status}</span> },
        { header: 'Ngày', render: (row) => <span className="text-xs text-text-muted">{new Date(row.created_at).toLocaleDateString('vi-VN')}</span> },
        {
            header: '', render: (row) => row.status !== 'delivered' && row.status !== 'cancelled' ? (
                <button onClick={() => { setStatusModal(row); setNewStatus('') }} className="text-xs font-medium text-teal-brand hover:underline">
                    Cập nhật
                </button>
            ) : null
        },
    ]

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold text-text-primary">Xử lý đơn hàng</h1>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                    className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white outline-none focus:border-teal-brand">
                    <option value="">Tất cả</option>
                    {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
            </div>

            <DataTable columns={columns} data={orders} loading={loading} pagination={pagination} onPageChange={fetchOrders} emptyMessage="Không có đơn hàng" />

            <Modal isOpen={!!statusModal} onClose={() => setStatusModal(null)} title={`Cập nhật đơn #${statusModal?.id}`} size="sm">
                <div className="space-y-4">
                    <p className="text-sm text-text-secondary">Hiện tại: <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[statusModal?.status] || ''}`}>{statusLabels[statusModal?.status]}</span></p>
                    <div className="flex flex-wrap gap-2">
                        {['pending', 'confirmed', 'processing', 'shipped'].filter(s => s !== statusModal?.status).map(s => (
                            <button key={s} onClick={() => setNewStatus(s)}
                                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${newStatus === s ? 'border-teal-brand bg-teal-brand-light text-teal-brand' : 'border-gray-200 text-text-secondary hover:border-gray-300'}`}>
                                {statusLabels[s]}
                            </button>
                        ))}
                    </div>
                    <div className="flex justify-end gap-3">
                        <button onClick={() => setStatusModal(null)} className="px-4 py-2 text-sm text-text-secondary">Hủy</button>
                        <button onClick={handleUpdate} disabled={!newStatus} className="px-5 py-2 bg-teal-brand text-white text-sm font-medium rounded-lg hover:bg-teal-brand-dark disabled:opacity-50 transition-colors">Xác nhận</button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}
