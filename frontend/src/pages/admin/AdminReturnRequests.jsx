import { useState, useEffect } from 'react'
import { adminService } from '../../services/adminService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { formatPrice } from '../../utils/format'

export default function AdminReturnRequests() {
    const [requests, setRequests] = useState([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState('all')
    const [selectedRequest, setSelectedRequest] = useState(null)
    const [actionType, setActionType] = useState(null) // 'approve', 'reject', 'complete'
    const [adminNote, setAdminNote] = useState('')
    const toast = useToast()

    const fetchRequests = async (status = statusFilter) => {
        setLoading(true)
        try {
            const params = {}
            if (status !== 'all') params.status = status
            const res = await adminService.getReturnRequests(params)
            const items = Array.isArray(res) ? res : (res.data || res.items || [])
            // Sort by latest
            items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            setRequests(items)
        } catch (err) {
            toast.error('Lỗi tải danh sách yêu cầu hoàn trả')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchRequests(statusFilter)
    }, [statusFilter])

    const handleAction = async (e) => {
        e.preventDefault()
        try {
            let nextStatus = 'pending'
            if (actionType === 'approve') nextStatus = 'approved'
            else if (actionType === 'reject') nextStatus = 'rejected'
            else if (actionType === 'complete') nextStatus = 'completed'

            await adminService.updateReturnRequestStatus(selectedRequest.id, {
                status: nextStatus,
                admin_note: adminNote
            })
            toast.success('Đã cập nhật trạng thái yêu cầu hoàn trả')
            setSelectedRequest(null)
            setActionType(null)
            setAdminNote('')
            fetchRequests(statusFilter)
        } catch (err) {
            toast.error('Có lỗi xảy ra khi cập nhật!')
        }
    }

    const startAction = (req, type) => {
        setSelectedRequest(req)
        setActionType(type)
        setAdminNote(req.admin_note || '')
    }

    const columns = [
        { header: 'Mã YC', accessor: 'id', render: (row) => <span className="font-mono text-xs text-gray-500">#{row.id}</span> },
        {
            header: 'Đơn hàng', accessor: 'order_id',
            render: (row) => (
                <div>
                    <div className="font-medium text-text-primary text-sm">Đơn #{row.order_id}</div>
                    <div className="text-xs text-teal-brand font-semibold">{formatPrice(row.refund_amount)}</div>
                </div>
            )
        },
        { header: 'Lý do', accessor: 'reason', render: (row) => <span className="text-sm font-medium">{row.reason}</span> },
        {
            header: 'Mô tả thêm', accessor: 'description',
            render: (row) => <span className="text-xs text-text-secondary truncate max-w-[200px] block" title={row.description}>{row.description || '—'}</span>
        },
        {
            header: 'Trạng thái', accessor: 'status',
            render: (row) => {
                const colors = {
                    pending: 'bg-yellow-50 text-yellow-600 border-yellow-200',
                    approved: 'bg-blue-50 text-blue-600 border-blue-200',
                    rejected: 'bg-red-50 text-red-600 border-red-200',
                    completed: 'bg-green-50 text-green-600 border-green-200'
                }
                const labels = {
                    pending: 'Chờ duyệt',
                    approved: 'Đã duyệt',
                    rejected: 'Từ chối',
                    completed: 'Đã hoàn tiền'
                }
                return (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${colors[row.status] || colors.pending}`}>
                        {labels[row.status] || row.status}
                    </span>
                )
            }
        },
        {
            header: 'Ngày yêu cầu', accessor: 'created_at',
            render: (row) => <span className="text-xs text-text-muted">{new Date(row.created_at).toLocaleDateString('vi-VN')}</span>
        },
        {
            header: 'Thao tác', accessor: 'actions',
            render: (row) => (
                <div className="flex gap-2">
                    {row.status === 'pending' && (
                        <>
                            <button onClick={() => startAction(row, 'approve')} className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors">Duyệt</button>
                            <button onClick={() => startAction(row, 'reject')} className="px-2 py-1 text-xs font-medium bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors">Từ chối</button>
                        </>
                    )}
                    {row.status === 'approved' && (
                        <button onClick={() => startAction(row, 'complete')} className="px-2 py-1 text-xs font-medium bg-green-50 text-green-600 rounded hover:bg-green-100 transition-colors">Hoàn tiền</button>
                    )}
                    {(row.status === 'completed' || row.status === 'rejected') && (
                        <button onClick={() => startAction(row, 'view')} className="px-2 py-1 text-xs font-medium bg-gray-50 text-gray-600 rounded hover:bg-gray-100 transition-colors">Xem chi tiết</button>
                    )}
                </div>
            )
        }
    ]

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-text-primary">Yêu cầu hoàn trả</h1>
                    <p className="text-sm text-text-secondary mt-1">Xử lý khiếu nại và hoàn tiền cho khách</p>
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-gray-200 focus:border-teal-brand rounded-lg px-4 py-2 text-sm bg-white outline-none cursor-pointer"
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="pending">Chờ duyệt</option>
                    <option value="approved">Đã duyệt (Chờ hoàn tiến)</option>
                    <option value="completed">Đã hoàn tiền</option>
                    <option value="rejected">Bị từ chối</option>
                </select>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <DataTable
                    columns={columns}
                    data={requests}
                    loading={loading}
                    emptyMessage="Chưa có yêu cầu hoàn trả nào"
                />
            </div>

            {/* Modal Xử lý / Chi tiết */}
            <Modal isOpen={!!selectedRequest} onClose={() => { setSelectedRequest(null); setActionType(null) }} title="Thông tin Hoàn trả">
                {selectedRequest && (
                    <div className="space-y-4">
                        <div className="bg-gray-50 p-4 rounded-lg text-sm space-y-2 border border-gray-100">
                            <p><span className="text-text-secondary font-semibold">Mã yêu cầu:</span> #{selectedRequest.id}</p>
                            <p><span className="text-text-secondary font-semibold">Đơn hàng:</span> #{selectedRequest.order_id}</p>
                            <p><span className="text-text-secondary font-semibold">Lý do:</span> {selectedRequest.reason}</p>
                            <p><span className="text-text-secondary font-semibold">Mô tả:</span> {selectedRequest.description || '(Không có)'}</p>
                            <p><span className="text-text-secondary font-semibold">Ghi chú của Admin (cũ):</span> {selectedRequest.admin_note || '(Trống)'}</p>
                        </div>

                        {actionType !== 'view' ? (
                            <form onSubmit={handleAction} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-text-secondary mb-1">Ghi chú xử lý (Admin Note)</label>
                                    <textarea
                                        rows={3}
                                        value={adminNote}
                                        onChange={e => setAdminNote(e.target.value)}
                                        placeholder="Giải thích lý do từ chối hoặc ghi chú giao dịch..."
                                        className="w-full border border-gray-200 focus:border-teal-brand rounded-lg p-3 text-sm bg-white outline-none resize-none transition-colors"
                                        required={actionType === 'reject'}
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-2">
                                    <button type="button" onClick={() => setSelectedRequest(null)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
                                        Hủy
                                    </button>
                                    <button type="submit" className={`px-5 py-2 text-white text-sm font-medium rounded-lg transition-colors ${actionType === 'approve' ? 'bg-blue-600 hover:bg-blue-700' :
                                            actionType === 'reject' ? 'bg-red-600 hover:bg-red-700' :
                                                'bg-green-600 hover:bg-green-700'
                                        }`}>
                                        {actionType === 'approve' ? 'Xác nhận Duyệt' : actionType === 'reject' ? 'Xác nhận Từ chối' : 'Xác nhận Đã Hoàn tiền'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="flex justify-end pt-2">
                                <button type="button" onClick={() => setSelectedRequest(null)} className="px-5 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors">
                                    Đóng
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    )
}
