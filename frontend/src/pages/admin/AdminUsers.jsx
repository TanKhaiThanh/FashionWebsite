import { useState, useEffect } from 'react'
import { adminService } from '../../services/adminService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'

export default function AdminUsers() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 })
    const [confirmAction, setConfirmAction] = useState(null)
    const toast = useToast()

    const fetchUsers = async (page = 1) => {
        setLoading(true)
        try {
            const res = await adminService.getUsers({ page, limit: 15 })
            const items = Array.isArray(res) ? res : (res.data || res.items || [])
            setUsers(items)
            if (res.meta) {
                setPagination({ currentPage: res.meta.current_page, totalPages: res.meta.last_page })
            } else if (res.last_page) {
                setPagination({ currentPage: res.current_page, totalPages: res.last_page })
            }
        } catch (err) {
            console.error(err)
            toast.error('Không thể tải danh sách người dùng: ' + (err.response?.data?.message || err.message))
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const handleRoleChange = async (user, newRole) => {
        try {
            await adminService.updateUserRole(user.id, { role: newRole })
            toast.success(`Đã cấp quyền ${newRole} cho ${user.name}`)
            fetchUsers(pagination.currentPage)
        } catch (err) {
            toast.error('Lỗi khi đổi quyền người dùng!')
        }
    }

    const toggleStatus = async (user) => {
        const newStatus = user.status === 'banned' ? 'active' : 'banned'

        try {
            await adminService.updateUserStatus(user.id, { status: newStatus })
            toast.success(newStatus === 'banned' ? `Đã khóa tài khoản ${user.name}` : `Đã bỏ khóa ${user.name}`)
            fetchUsers(pagination.currentPage)
        } catch (err) {
            toast.error('Lỗi khi thay đổi trạng thái!')
        }
        setConfirmAction(null)
    }

    const roleColors = {
        admin: 'bg-purple-100 text-purple-700',
        staff: 'bg-blue-100 text-blue-700',
        shipper: 'bg-orange-100 text-orange-700',
        customer: 'bg-gray-100 text-gray-700'
    }

    const columns = [
        { header: 'ID', accessor: 'id', render: (row) => <span className="font-mono text-xs">#{row.id}</span> },
        {
            header: 'Người dùng', accessor: 'name',
            render: (row) => (
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-teal-brand text-white flex items-center justify-center text-sm font-semibold shrink-0">
                        {row.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                        <div className="font-medium text-text-primary text-sm">{row.name}</div>
                        <div className="text-xs text-text-muted">{row.email}</div>
                    </div>
                </div>
            )
        },
        {
            header: 'Ngày đăng ký', accessor: 'created_at',
            render: (row) => <span className="text-xs text-text-secondary">{new Date(row.created_at).toLocaleDateString('vi-VN')}</span>
        },
        {
            header: 'Vai trò', accessor: 'role',
            render: (row) => (
                <select
                    value={row.role || 'customer'}
                    onChange={(e) => handleRoleChange(row, e.target.value)}
                    className={`text-xs font-semibold px-2 py-1 rounded-md outline-none cursor-pointer border-transparent hover:border-gray-300 transition-all ${roleColors[row.role] || roleColors.customer}`}
                >
                    <option value="customer">Customer</option>
                    <option value="shipper">Shipper</option>
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                </select>
            )
        },
        {
            header: 'Trạng thái', accessor: 'status',
            render: (row) => {
                const isBanned = row.status === 'banned';
                return (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${isBanned ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-600 border-green-200'}`}>
                        {isBanned ? 'Đã khóa' : 'Hoạt động'}
                    </span>
                )
            }
        },
        {
            header: 'Thao tác', accessor: 'actions',
            render: (row) => {
                const isBanned = row.status === 'banned';
                return (
                    <button
                        onClick={() => setConfirmAction({ type: isBanned ? 'unban' : 'ban', user: row })}
                        className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${isBanned
                                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                : 'bg-red-50 text-red-600 hover:bg-red-100'
                            }`}
                    >
                        {isBanned ? 'Bỏ khóa' : 'Khóa tài khoản'}
                    </button>
                )
            }
        }
    ]

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-text-primary">Quản lý người dùng</h1>
                    <p className="text-sm text-text-secondary mt-1">Phân quyền tài khoản & Quản lý truy cập</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <DataTable
                    columns={columns}
                    data={users}
                    loading={loading}
                    pagination={pagination}
                    onPageChange={(page) => fetchUsers(page)}
                    emptyMessage="Chưa có người dùng nào"
                />
            </div>

            {/* Confirm Modal */}
            <Modal isOpen={!!confirmAction} onClose={() => setConfirmAction(null)} title="Xác nhận" size="sm">
                <div className="text-center py-2">
                    <p className="text-sm text-text-secondary mb-6">
                        {confirmAction?.type === 'ban'
                            ? `Bạn có chắc muốn khóa tài khoản "${confirmAction?.user?.name}"? Họ sẽ bị đăng xuất và không thể đăng nhập lại.`
                            : `Cho phép tài khoản "${confirmAction?.user?.name}" hoạt động trở lại?`
                        }
                    </p>
                    <div className="flex justify-center gap-3">
                        <button onClick={() => setConfirmAction(null)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
                            Hủy
                        </button>
                        <button
                            onClick={() => toggleStatus(confirmAction.user)}
                            className={`px-5 py-2 text-white text-sm font-medium rounded-lg transition-colors ${confirmAction?.type === 'ban' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                                }`}
                        >
                            {confirmAction?.type === 'ban' ? 'Khóa ngay' : 'Mở khóa'}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}
