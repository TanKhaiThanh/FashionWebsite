import { useState, useEffect } from 'react'
import { orderService } from '../../services/orderService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { formatPrice } from '../../utils/format'

const statusLabels = {
    shipped: 'Đang giao', delivered: 'Đã giao', failed: 'Giao thất bại',
}
const statusColors = {
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-emerald-100 text-emerald-700',
    failed: 'bg-red-100 text-red-700',
}

export default function ShipperDeliveries() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [updateModal, setUpdateModal] = useState(null)
    const toast = useToast()

    const fetchOrders = async () => {
        setLoading(true)
        try {
            const res = await orderService.getAllOrders()
            const all = Array.isArray(res) ? res : (res.data || [])
            // Chỉ hiển thị đơn có status shipped (đang giao)
            setOrders(all.filter(o => o.status === 'shipped'))
        } catch {
            toast.error('Không thể tải danh sách đơn')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchOrders() }, [])

    const handleUpdate = async (status) => {
        if (!updateModal) return
        try {
            await orderService.updateOrderStatus(updateModal.id, status)
            toast.success(`Đơn #${updateModal.id}: ${statusLabels[status] || status}`)
            setUpdateModal(null)
            fetchOrders()
        } catch (err) {
            toast.error(err.message || 'Lỗi cập nhật')
        }
    }

    const columns = [
        { header: 'Mã đơn', render: (row) => <span className="font-mono text-xs font-medium">#{row.id}</span> },
        { header: 'Khách hàng', render: (row) => row.customer_name || row.shipping_address || `User #${row.user_id}` },
        { header: 'Địa chỉ', render: (row) => <span className="text-xs text-text-secondary truncate max-w-[200px] inline-block">{row.shipping_address || '—'}</span> },
        { header: 'Tổng tiền', render: (row) => <span className="font-medium text-teal-brand">{formatPrice(row.total_amount || row.total)}</span> },
        {
            header: 'Thao tác', render: (row) => (
                <button onClick={() => setUpdateModal(row)} className="text-xs font-medium text-teal-brand hover:underline">
                    Cập nhật
                </button>
            )
        },
    ]

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-text-primary">Đơn cần giao</h1>
            <DataTable columns={columns} data={orders} loading={loading} emptyMessage="Không có đơn nào cần giao 🎉" />

            <Modal isOpen={!!updateModal} onClose={() => setUpdateModal(null)} title={`Cập nhật đơn #${updateModal?.id}`} size="sm">
                {updateModal && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs text-text-muted uppercase mb-1">Địa chỉ giao</p>
                            <p className="text-sm text-text-secondary">{updateModal.shipping_address || '—'}</p>
                        </div>
                        <div className="flex justify-center gap-4 pt-2">
                            <button onClick={() => handleUpdate('delivered')} className="flex-1 px-4 py-3 bg-emerald-500 text-white text-sm font-medium rounded-lg hover:bg-emerald-600 transition-colors text-center">
                                ✅ Đã giao
                            </button>
                            <button onClick={() => handleUpdate('failed')} className="flex-1 px-4 py-3 bg-red-50 text-red-600 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors text-center">
                                ❌ Thất bại
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    )
}
