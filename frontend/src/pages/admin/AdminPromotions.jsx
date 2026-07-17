import { useState, useEffect } from 'react'
import { adminService } from '../../services/adminService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { formatPrice } from '../../utils/format'

export default function AdminPromotions() {
    const [activeTab, setActiveTab] = useState('vouchers')
    const [coupons, setCoupons] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [editingCoupon, setEditingCoupon] = useState(null)
    const [deleteConfirm, setDeleteConfirm] = useState(null)
    const [saving, setSaving] = useState(false)
    const toast = useToast()

    // Mock state for points
    const [conversionRate, setConversionRate] = useState(1000)
    const [rateSaving, setRateSaving] = useState(false)

    const [formData, setFormData] = useState({
        code: '', type: 'percent', value: '',
        min_order_value: '0', max_discount_amount: '',
        usage_limit: '', coupon_category: 'product',
        starts_at: '', expires_at: '',
        exclude_sale_items: false, is_active: true
    })

    const fetchCoupons = async () => {
        setLoading(true)
        try {
            const res = await adminService.getCoupons()
            const items = Array.isArray(res) ? res : (res.data || [])
            setCoupons(items)
        } catch (err) {
            toast.error('Không thể tải danh sách khuyến mãi')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (activeTab === 'vouchers') {
            fetchCoupons()
        }
    }, [activeTab])

    const openModal = (coupon = null) => {
        if (coupon) {
            setEditingCoupon(coupon)
            setFormData({
                ...coupon,
                starts_at: coupon.starts_at ? coupon.starts_at.split(' ')[0] : '',
                expires_at: coupon.expires_at ? coupon.expires_at.split(' ')[0] : '',
                exclude_sale_items: !!coupon.exclude_sale_items,
                is_active: !!coupon.is_active
            })
        } else {
            setEditingCoupon(null)
            setFormData({
                code: '', type: 'percent', value: '',
                min_order_value: '0', max_discount_amount: '',
                usage_limit: '', coupon_category: 'product',
                starts_at: '', expires_at: '',
                exclude_sale_items: false, is_active: true
            })
        }
        setModalOpen(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            const payload = { ...formData }
            // Remove empty strings for numeric nullable fields
            if (!payload.max_discount_amount) delete payload.max_discount_amount
            if (!payload.usage_limit) delete payload.usage_limit
            if (!payload.starts_at) delete payload.starts_at
            if (!payload.expires_at) delete payload.expires_at

            if (editingCoupon) {
                await adminService.updateCoupon(editingCoupon.id, payload)
                toast.success('Đã cập nhật mã giảm giá')
            } else {
                await adminService.createCoupon(payload)
                toast.success('Đã tạo mã giảm giá mới')
            }
            setModalOpen(false)
            fetchCoupons()
        } catch (err) {
            toast.error(err.response?.data?.message || 'Có lỗi khi lưu khuyến mãi')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        if (!deleteConfirm) return
        try {
            await adminService.deleteCoupon(deleteConfirm.id)
            toast.success('Đã xóa mã giảm giá')
            setDeleteConfirm(null)
            fetchCoupons()
        } catch (err) {
            toast.error('Lỗi khi xóa mã giảm giá')
        }
    }

    const toggleStatus = async (coupon) => {
        try {
            const newStatus = !coupon.is_active
            await adminService.updateCoupon(coupon.id, { is_active: newStatus })
            setCoupons(prev => prev.map(c => c.id === coupon.id ? { ...c, is_active: newStatus } : c))
        } catch (err) {
            toast.error('Lỗi cập nhật trạng thái')
        }
    }

    const handleSaveRate = () => {
        setRateSaving(true)
        setTimeout(() => {
            setRateSaving(false)
            toast.success('Đã cập nhật tỷ giá điểm thưởng')
        }, 800)
    }

    const columns = [
        {
            header: 'Mã Code', accessor: 'code',
            render: (row) => <span className="font-bold text-teal-brand uppercase tracking-wider">{row.code}</span>
        },
        {
            header: 'Mức giảm', accessor: 'value',
            render: (row) => (
                <span className="font-semibold text-gray-800">
                    {row.type === 'percent' ? `${row.value}%` : formatPrice(row.value)}
                </span>
            )
        },
        {
            header: 'ĐK áp dụng', accessor: 'min_order_value',
            render: (row) => <span className="text-xs text-text-secondary">Đơn từ {formatPrice(row.min_order_value)}</span>
        },
        {
            header: 'Thời hạn', accessor: 'expires_at',
            render: (row) => (
                <span className={`text-xs ${row.expires_at && new Date(row.expires_at) < new Date() ? 'text-red-500 font-medium' : 'text-text-secondary'}`}>
                    {row.expires_at ? new Date(row.expires_at).toLocaleDateString('vi-VN') : 'Không thời hạn'}
                </span>
            )
        },
        {
            header: 'Trạng thái', accessor: 'is_active', render: (row) => (
                <label className="flex items-center cursor-pointer shrink-0">
                    <div className="relative">
                        <input type="checkbox" className="sr-only" checked={row.is_active} onChange={() => toggleStatus(row)} />
                        <div className={`block w-10 h-6 rounded-full transition-colors ${row.is_active ? 'bg-teal-brand' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${row.is_active ? 'transform translate-x-4' : ''}`}></div>
                    </div>
                </label>
            )
        },
        {
            header: 'Thao tác', accessor: 'actions',
            render: (row) => (
                <div className="flex items-center gap-2">
                    <button onClick={() => openModal(row)} className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors">
                        Sửa
                    </button>
                    <button onClick={() => setDeleteConfirm(row)} className="text-xs font-medium text-red-500 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors">
                        Xóa
                    </button>
                </div>
            )
        },
    ]

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-text-primary">Khuyến mãi & Tích điểm</h1>
                    <p className="text-sm text-text-secondary mt-1">Quản lý mã giảm giá và hệ thống Loyalty</p>
                </div>
                {activeTab === 'vouchers' && (
                    <button onClick={() => openModal()} className="bg-teal-brand text-white text-xs font-semibold tracking-wider px-5 py-2.5 rounded-lg hover:bg-teal-brand-dark transition-colors uppercase">
                        + Tạo Voucher
                    </button>
                )}
            </div>

            <div className="flex bg-gray-50/50 p-2 rounded-xl mb-4 gap-2 border border-gray-100">
                <button onClick={() => setActiveTab('vouchers')} className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${activeTab === 'vouchers' ? 'bg-white shadow-sm text-teal-brand ring-1 ring-gray-200' : 'text-gray-500 hover:bg-gray-100'}`}>
                    🎟️ Mã giảm giá
                </button>
                <button onClick={() => setActiveTab('points')} className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${activeTab === 'points' ? 'bg-white shadow-sm text-purple-600 ring-1 ring-gray-200' : 'text-gray-500 hover:bg-gray-100'}`}>
                    ⭐ Điểm thưởng
                </button>
            </div>

            {activeTab === 'vouchers' ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <DataTable
                        columns={columns}
                        data={coupons}
                        loading={loading}
                        emptyMessage="Chưa có mã giảm giá nào"
                        pagination={{ currentPage: 1, totalPages: 1 }}
                    />
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-2xl">
                    <h2 className="text-lg font-semibold text-text-primary mb-4">Cấu hình Tỉ giá Điểm thưởng</h2>
                    <div className="space-y-4">
                        <div className="p-4 bg-purple-50 rounded-lg border border-purple-100 text-purple-800 text-sm">
                            <p className="font-medium mb-1">Cách tính điểm:</p>
                            <p>Số điểm nhận được = (Giá trị đơn hàng / Tỉ giá) × Hệ số thành viên.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Tỉ giá quy đổi (VNĐ / 1 Điểm)</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="number"
                                    value={conversionRate}
                                    onChange={(e) => setConversionRate(e.target.value)}
                                    className="border border-gray-300 focus:border-purple-500 rounded-lg p-2.5 text-sm bg-white outline-none w-48 transition-colors"
                                />
                                <span className="text-sm font-medium text-gray-500">VNĐ</span>
                            </div>
                        </div>

                        <button
                            onClick={handleSaveRate}
                            disabled={rateSaving}
                            className="bg-purple-600 text-white text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                        >
                            {rateSaving ? 'Đang lưu...' : 'Lưu cài đặt'}
                        </button>
                    </div>
                </div>
            )}

            {/* Modal CRUD Voucher */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCoupon ? 'Sửa Mã Giảm Giá' : 'Thêm Mã Giảm Giá'}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Mã Code *</label>
                            <input type="text" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} required className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm uppercase bg-white outline-none transition-colors" placeholder="VD: SUMMER24" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Loại giảm *</label>
                            <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm bg-white outline-none transition-colors">
                                <option value="percent">Giảm theo %</option>
                                <option value="fixed">Giảm số tiền cố định</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Mức giảm *</label>
                            <input type="number" min="0" value={formData.value} onChange={e => setFormData({ ...formData, value: e.target.value })} required className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm bg-white outline-none transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Áp dụng cho</label>
                            <select value={formData.coupon_category} onChange={e => setFormData({ ...formData, coupon_category: e.target.value })} className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm bg-white outline-none transition-colors">
                                <option value="product">Sản phẩm/Đơn hàng</option>
                                <option value="shipping">Phí vận chuyển</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Đơn hàng tối thiểu (VNĐ)</label>
                            <input type="number" min="0" value={formData.min_order_value} onChange={e => setFormData({ ...formData, min_order_value: e.target.value })} className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm bg-white outline-none transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Giới hạn số lần dùng</label>
                            <input type="number" min="1" value={formData.usage_limit} onChange={e => setFormData({ ...formData, usage_limit: e.target.value })} placeholder="Để trống nếu không giới hạn" className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm bg-white outline-none transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Ngày bắt đầu</label>
                            <input type="date" value={formData.starts_at} onChange={e => setFormData({ ...formData, starts_at: e.target.value })} className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm bg-white outline-none transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-text-secondary mb-1">Ngày kết thúc</label>
                            <input type="date" value={formData.expires_at} onChange={e => setFormData({ ...formData, expires_at: e.target.value })} className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm bg-white outline-none transition-colors" />
                        </div>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg flex items-center justify-between">
                        <div>
                            <span className="text-sm font-medium text-gray-800 block">Loại trừ sản phẩm Sale</span>
                            <span className="text-xs text-gray-500">Mã này không áp dụng cùng lúc với mặt hàng đang giảm giá</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" checked={formData.exclude_sale_items} onChange={(e) => setFormData({ ...formData, exclude_sale_items: e.target.checked })} />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-brand"></div>
                        </label>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2 text-sm text-text-secondary hover:bg-gray-50 rounded-lg transition-colors">
                            Hủy
                        </button>
                        <button type="submit" disabled={saving} className="px-5 py-2 bg-teal-brand text-white text-sm font-medium rounded-lg hover:bg-teal-brand-dark transition-colors disabled:opacity-50">
                            {saving ? 'Đang lưu...' : 'Lưu Khuyến mãi'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Modal */}
            <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Xác nhận xóa" size="sm">
                <div className="text-center py-2">
                    <p className="text-sm text-gray-600 mb-6">Bạn có chắc muốn xóa mã giảm giá <strong className="text-gray-900">{deleteConfirm?.code}</strong>?</p>
                    <div className="flex justify-center gap-3">
                        <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">Hủy</button>
                        <button onClick={handleDelete} className="px-5 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors">Xóa Mã</button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}
