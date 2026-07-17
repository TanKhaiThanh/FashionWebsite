import { useState, useEffect } from 'react'
import { catalogService } from '../../services/catalogService'
import { adminService } from '../../services/adminService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'

export default function AdminInventory() {
    const [activeTab, setActiveTab] = useState('inventory') // inventory, low-stock, transactions
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState([])
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 })
    const [adjustModal, setAdjustModal] = useState(null)
    const [adjustForm, setAdjustForm] = useState({ type: 'in', quantity: '', reference_id: '' })
    const toast = useToast()

    // Helper to enrich inventory/transactions with product details
    const enrichWithProductDetails = async (items) => {
        const uniqueProductIds = [...new Set(items.map(i => i.product_id))]
        const productMap = {}

        await Promise.all(uniqueProductIds.map(async (id) => {
            try {
                const res = await catalogService.getProductById(id)
                productMap[id] = res.data || res
            } catch (e) {
                console.error("Lỗi lấy thông tin sp", e)
            }
        }))

        return items.map(item => {
            const product = productMap[item.product_id]
            let variantName = 'Mặc định'
            let image = product?.image || product?.images?.[0] || ''

            if (product && item.product_variant_id) {
                const variant = product.variants?.find(v => v.id === item.product_variant_id)
                if (variant) {
                    variantName = `${variant.color || ''} ${variant.size || ''}`.trim() || `Biến thể #${variant.id}`
                    if (variant.image) image = variant.image
                }
            }

            return {
                ...item,
                productName: product ? product.name : `Sản phẩm #${item.product_id}`,
                variantName,
                image
            }
        })
    }

    const fetchInventory = async (page = 1) => {
        setLoading(true)
        try {
            // Bước 1: Lấy danh sách sản phẩm
            const prodRes = await catalogService.getProducts({ page, limit: 10 })
            const products = Array.isArray(prodRes) ? prodRes : (prodRes.data || [])
            setPagination({
                currentPage: prodRes.meta?.current_page || 1,
                totalPages: prodRes.meta?.last_page || 1
            })

            if (products.length === 0) {
                setData([])
                return
            }

            // Bước 2: Gom tất cả product_id và gọi API batch 1 lần duy nhất
            const productIds = products.map(p => p.id)
            let stockMap = {} // key: "productId-variantId" => { available_qty, reserved_qty }

            try {
                const batchRes = await adminService.checkStockBatch(productIds)
                const stockItems = Array.isArray(batchRes) ? batchRes : (batchRes.data || [])
                stockItems.forEach(s => {
                    const key = `${s.product_id}-${s.product_variant_id || 'null'}`
                    stockMap[key] = s
                })
            } catch (e) {
                console.error('Batch stock check failed, falling back', e)
            }

            // Bước 3: Map data — không cần await thêm gì nữa
            const inventoryData = []
            for (const prod of products) {
                if (prod.variants && prod.variants.length > 0) {
                    for (const v of prod.variants) {
                        const stock = stockMap[`${prod.id}-${v.id}`] || {}
                        inventoryData.push({
                            id: `v-${v.id}`,
                            product_id: prod.id,
                            product_variant_id: v.id,
                            productName: prod.name,
                            variantName: `${v.color || ''} ${v.size || ''}`.trim() || `Biến thể #${v.id}`,
                            image: v.image || prod.image || prod.images?.[0],
                            available_qty: stock.available_qty || 0,
                            reserved_qty: stock.reserved_qty || 0
                        })
                    }
                } else {
                    const stock = stockMap[`${prod.id}-null`] || {}
                    inventoryData.push({
                        id: `p-${prod.id}`,
                        product_id: prod.id,
                        product_variant_id: null,
                        productName: prod.name,
                        variantName: 'Mặc định',
                        image: prod.image || prod.images?.[0],
                        available_qty: stock.available_qty || 0,
                        reserved_qty: stock.reserved_qty || 0
                    })
                }
            }
            setData(inventoryData)
        } catch (err) {
            toast.error('Lỗi tải danh mục tồn kho')
        } finally {
            setLoading(false)
        }
    }

    const fetchLowStock = async () => {
        setLoading(true)
        try {
            const res = await adminService.getLowStockAlerts(10) // ngưỡng dưới 10
            const items = Array.isArray(res) ? res : (res.data || [])
            const enriched = await enrichWithProductDetails(items)
            setData(enriched)
            setPagination({ currentPage: 1, totalPages: 1 })
        } catch (err) {
            toast.error('Lỗi tải cảnh báo tồn kho')
        } finally {
            setLoading(false)
        }
    }

    const fetchTransactions = async (page = 1) => {
        setLoading(true)
        try {
            const res = await adminService.getInventoryTransactions({ page, limit: 15 })
            const items = Array.isArray(res) ? res : (res.data || res.items || [])
            const enriched = await enrichWithProductDetails(items)
            setData(enriched)
            setPagination({
                currentPage: res.meta?.current_page || 1,
                totalPages: res.meta?.last_page || 1
            })
        } catch (err) {
            toast.error('Lỗi tải lịch sử giao dịch')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (activeTab === 'inventory') fetchInventory()
        else if (activeTab === 'low-stock') fetchLowStock()
        else if (activeTab === 'transactions') fetchTransactions()
    }, [activeTab])

    const formatDateTime = (str) => {
        if (!str) return '';
        return new Date(str).toLocaleString('vi-VN');
    }

    const handleAdjustSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await adminService.manualInventoryTransaction({
                product_id: adjustModal.product_id,
                product_variant_id: adjustModal.product_variant_id,
                type: adjustForm.type,
                quantity: Number(adjustForm.quantity),
                reference_id: adjustForm.reference_id || `UserManual_${Date.now()}`
            });
            toast.success('Điều chỉnh tồn kho thành công!');
            setAdjustModal(null);
            setAdjustForm({ type: 'in', quantity: '', reference_id: '' });
            fetchInventory(pagination.currentPage);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi điều chỉnh');
        } finally {
            setLoading(false);
        }
    }

    // Các cột dùng chung cho hiển thị Sản phẩm
    const productCol = {
        header: 'Sản phẩm', accessor: 'productName',
        render: (row) => (
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    {row.image ? <img src={row.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xs">📷</div>}
                </div>
                <div>
                    <div className="font-medium text-text-primary text-sm truncate max-w-[200px]">{row.productName}</div>
                    <div className="text-xs text-text-muted mt-0.5">{row.variantName}</div>
                </div>
            </div>
        )
    }

    // Tùy chỉnh cột theo Tab
    let columns = []
    if (activeTab === 'inventory' || activeTab === 'low-stock') {
        columns = [
            productCol,
            { header: 'Có sẵn', accessor: 'available_qty', render: (row) => <span className={`font-semibold ${row.available_qty <= 10 ? 'text-red-500' : 'text-teal-brand'}`}>{row.available_qty}</span> },
            { header: 'Đang giữ chỗ', accessor: 'reserved_qty', render: (row) => <span className="text-orange-500">{row.reserved_qty || 0}</span> }
        ]
        // Nếu là low-stock có thể thêm cột Cảnh báo
        if (activeTab === 'low-stock') {
            columns.push({
                header: 'Trạng thái', accessor: 'status',
                render: (row) => (
                    <span className="bg-red-50 text-red-600 px-2 py-1 rounded text-xs font-medium border border-red-100">
                        Sắp hết hàng
                    </span>
                )
            })
        }

        columns.push({
            header: 'Thao tác', accessor: 'actions',
            render: (row) => (
                <button onClick={() => setAdjustModal(row)} className="text-xs font-medium text-teal-brand hover:text-teal-brand-dark px-3 py-1.5 rounded-lg border border-teal-brand/30 hover:bg-teal-50 transition-colors">
                    Điều chỉnh
                </button>
            )
        })
    } else if (activeTab === 'transactions') {
        columns = [
            { header: 'Mã GD', accessor: 'id', render: (row) => <span className="text-xs text-gray-500 font-mono">#{row.id}</span> },
            productCol,
            {
                header: 'Loại GD', accessor: 'type', render: (row) => (
                    <span className={`px-2 py-1 rounded text-xs font-medium ${row.type === 'in' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                        {row.type === 'in' ? 'Nhập kho (+)' : 'Xuất kho (-)'}
                    </span>
                )
            },
            { header: 'Số lượng', accessor: 'quantity', render: (row) => <span className="font-semibold">{row.quantity}</span> },
            { header: 'Tham chiếu', accessor: 'reference_id', render: (row) => <span className="text-xs text-gray-500 truncate max-w-[120px] block" title={row.reference_id}>{row.reference_id || '—'}</span> },
            { header: 'Thời gian', accessor: 'created_at', render: (row) => <span className="text-xs text-text-secondary">{formatDateTime(row.created_at)}</span> },
        ]
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-text-primary">Quản lý kho hàng</h1>
                {(activeTab === 'inventory' || activeTab === 'low-stock') && (
                    <button onClick={() => setAdjustModal({ isGlobal: true })} className="bg-teal-brand text-white text-xs font-semibold tracking-wider px-5 py-2.5 rounded-lg hover:bg-teal-brand-dark transition-colors uppercase">
                        + Tạo phiếu Nhập/Xuất
                    </button>
                )}
            </div>

            <div className="flex bg-gray-50/50 p-2 rounded-xl mb-4 gap-2 border border-gray-100">
                <button onClick={() => setActiveTab('inventory')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'inventory' ? 'bg-white shadow-sm text-teal-brand ring-1 ring-gray-200' : 'text-gray-500 hover:bg-gray-100'}`}>
                    📦 Tồn kho thực tế
                </button>
                <button onClick={() => setActiveTab('low-stock')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'low-stock' ? 'bg-red-50 shadow-sm text-red-600 ring-1 ring-red-100' : 'text-gray-500 hover:bg-gray-100'}`}>
                    ⚠️ Báo động đỏ
                </button>
                <button onClick={() => setActiveTab('transactions')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'transactions' ? 'bg-white shadow-sm text-teal-brand ring-1 ring-gray-200' : 'text-gray-500 hover:bg-gray-100'}`}>
                    📜 Lịch sử xuất/nhập
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <DataTable
                    columns={columns}
                    data={data}
                    loading={loading}
                    pagination={pagination}
                    onPageChange={(page) => {
                        if (activeTab === 'inventory') fetchInventory(page)
                        else if (activeTab === 'transactions') fetchTransactions(page)
                    }}
                    emptyMessage="Không có dữ liệu trong mục này"
                />
            </div>

            {/* Modal điều chỉnh tồn kho */}
            <Modal isOpen={!!adjustModal} onClose={() => setAdjustModal(null)} title="Điều chỉnh tồn kho" size="sm">
                {adjustModal && (
                    <form onSubmit={handleAdjustSubmit} className="space-y-4">
                        {adjustModal.isGlobal ? (
                            <div>
                                <label className="text-xs font-semibold text-text-secondary uppercase mb-2 block">Chọn sản phẩm cần điều chỉnh</label>
                                <select required value={adjustModal.selectedId || ''} onChange={e => {
                                    const selected = data.find(item => item.id === e.target.value);
                                    if (selected) {
                                        setAdjustModal({ ...adjustModal, selectedId: e.target.value, product_id: selected.product_id, product_variant_id: selected.product_variant_id });
                                    }
                                }} className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2.5 text-sm outline-none">
                                    <option value="" disabled>-- Chọn trong danh sách hiển thị --</option>
                                    {data.map(item => (
                                        <option key={item.id} value={item.id}>
                                            {item.productName} ({item.variantName}) - SL: {item.available_qty}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 mb-4">
                                <p className="text-sm font-medium text-text-primary">{adjustModal.productName}</p>
                                <p className="text-xs text-text-secondary">{adjustModal.variantName}</p>
                                <p className="text-xs mt-2">Đang có sẵn: <span className="font-bold text-teal-brand">{adjustModal.available_qty}</span></p>
                            </div>
                        )}

                        <div>
                            <label className="text-xs font-semibold text-text-secondary uppercase mb-2 block">Loại phiếu</label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" value="in" checked={adjustForm.type === 'in'} onChange={e => setAdjustForm({ ...adjustForm, type: e.target.value })} className="text-teal-brand focus:ring-teal-brand" />
                                    <span className="text-sm font-medium text-green-600">Nhập thêm (+)</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" value="out" checked={adjustForm.type === 'out'} onChange={e => setAdjustForm({ ...adjustForm, type: e.target.value })} className="text-red-500 focus:ring-red-500" />
                                    <span className="text-sm font-medium text-red-500">Xuất/Trừ kho (-)</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-text-secondary uppercase mb-2 block">Số lượng</label>
                            <input type="number" min="1" required placeholder="VD: 5" value={adjustForm.quantity} onChange={e => setAdjustForm({ ...adjustForm, quantity: e.target.value })} className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2.5 text-sm outline-none" />
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-text-secondary uppercase mb-2 block">Mã ghi chú / Lý do (Tuỳ chọn)</label>
                            <input type="text" placeholder="VD: HH_Hong, B_MatMat" value={adjustForm.reference_id} onChange={e => setAdjustForm({ ...adjustForm, reference_id: e.target.value })} className="w-full border border-gray-300 focus:border-teal-brand rounded-lg p-2.5 text-sm outline-none" />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                            <button type="button" onClick={() => setAdjustModal(null)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">Hủy bỏ</button>
                            <button type="submit" disabled={loading} className={`px-5 py-2 text-white text-sm font-medium rounded-lg transition-colors ${adjustForm.type === 'in' ? 'bg-teal-brand hover:bg-teal-brand-dark' : 'bg-red-500 hover:bg-red-600'} disabled:opacity-50`}>
                                {loading ? 'Đang xử lý...' : 'Xác nhận'}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </div>
    )
}
