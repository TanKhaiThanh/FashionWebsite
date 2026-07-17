import { useState, useEffect } from 'react'
import { orderService } from '../../services/orderService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'

const returnStatusColors = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
}
const returnStatusLabels = {
    pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối',
}

export default function StaffReturns() {
    const [returns, setReturns] = useState([])
    const [loading, setLoading] = useState(true)
    const [actionModal, setActionModal] = useState(null)
    const toast = useToast()

    const fetchReturns = async () => {
        setLoading(true)
        try {
            const res = await orderService.getReturnRequests()
            setReturns(Array.isArray(res) ? res : (res.data || []))
        } catch {
            toast.error('Không thể tải yêu cầu hoàn trả')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchReturns() }, [])

    const handleAction = async (status) => {
        if (!actionModal) return
        try {
            await orderService.updateReturnStatus(actionModal.id, status)
            toast.success(`${status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'} yêu cầu #${actionModal.id}`)
            setActionModal(null)
            fetchReturns()
        } catch (err) {
            toast.error(err.message || 'Lỗi cập nhật')
        }
    }

    const columns = [
        { header: 'ID', render: (row) => <span className="font-mono text-xs">#{row.id}</span> },
        { header: 'Đơn hàng', render: (row) => <span className="text-sm">Đơn #{row.order_id}</span> },
        { header: 'Lý do', render: (row) => <span className="text-sm text-text-secondary truncate max-w-[200px] inline-block">{row.reason || '—'}</span> },
        { header: 'Trạng thái', render: (row) => <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${returnStatusColors[row.status] || 'bg-gray-100'}`}>{returnStatusLabels[row.status] || row.status}</span> },
        { header: 'Ngày', render: (row) => <span className="text-xs text-text-muted">{new Date(row.created_at).toLocaleDateString('vi-VN')}</span> },
        {
            header: '', render: (row) => row.status === 'pending' ? (
                <button onClick={() => setActionModal(row)} className="text-xs font-medium text-teal-brand hover:underline">Xử lý</button>
            ) : null
        },
    ]

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-text-primary">Yêu cầu hoàn trả</h1>
            <DataTable columns={columns} data={returns} loading={loading} emptyMessage="Không có yêu cầu hoàn trả" />

            <Modal isOpen={!!actionModal} onClose={() => setActionModal(null)} title={`Xử lý yêu cầu #${actionModal?.id}`} size="sm">
                {actionModal && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs text-text-muted uppercase mb-1">Đơn hàng</p>
                            <p className="text-sm font-medium">#{actionModal.order_id}</p>
                        </div>
                        <div>
                            <p className="text-xs text-text-muted uppercase mb-1">Lý do</p>
                            <p className="text-sm text-text-secondary">{actionModal.reason || 'Không có lý do'}</p>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button onClick={() => handleAction('rejected')} className="px-4 py-2 bg-red-50 text-red-600 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors">
                                Từ chối
                            </button>
                            <button onClick={() => handleAction('approved')} className="px-5 py-2 bg-teal-brand text-white text-sm font-medium rounded-lg hover:bg-teal-brand-dark transition-colors">
                                Duyệt
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    )
}
