import { useState, useEffect, useRef } from 'react'
import { catalogService } from '../../services/catalogService'
import { adminService } from '../../services/adminService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { formatPrice, getImageUrl } from '../../utils/format'

export default function AdminProducts() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [editProduct, setEditProduct] = useState(null)
    const [deleteConfirm, setDeleteConfirm] = useState(null)
    const [formData, setFormData] = useState({ name: '', price: '', description: '', category_id: '' })
    const [variants, setVariants] = useState([])
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [categories, setCategories] = useState([])
    const [saving, setSaving] = useState(false)
    const [activeTab, setActiveTab] = useState('default')
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 })
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const searchTimeoutRef = useRef(null)
    const toast = useToast()

    const fetchProducts = async (page = 1, search = searchTerm, status = statusFilter) => {
        setLoading(true)
        try {
            const params = { page }
            if (search) params.search = search;
            if (status && status !== 'all') params.status = status;

            const res = await catalogService.getProducts(params)
            const items = Array.isArray(res) ? res : (res.data || [])
            setProducts(items)
            if (res.meta) {
                setPagination({ currentPage: res.meta.current_page, totalPages: res.meta.last_page })
            }
        } catch (err) {
            console.error('Fetch products error:', err)
            toast.error('Không thể tải danh sách sản phẩm: ' + (err.message || 'Lỗi không xác định'))
        } finally {
            setLoading(false)
        }
    }

    const fetchCategories = async () => {
        try {
            const res = await catalogService.getCategories()
            setCategories(Array.isArray(res) ? res : (res.data || []))
        } catch { }
    }

    // Helper: Build category hierarchy
    const buildHierarchy = (flatData) => {
        const rootNodes = flatData.filter(c => !c.parent_id)
        const hierarchy = []
        const addChildren = (parentId, depth) => {
            const children = flatData.filter(c => c.parent_id === parentId)
            children.forEach(child => {
                hierarchy.push({ ...child, depth })
                addChildren(child.id, depth + 1)
            })
        }
        rootNodes.forEach(root => {
            hierarchy.push({ ...root, depth: 0 })
            addChildren(root.id, 1)
        })
        flatData.forEach(cat => {
            if (!hierarchy.find(c => c.id === cat.id)) hierarchy.push({ ...cat, depth: 0 })
        })
        return hierarchy
    }

    const displayCategories = buildHierarchy(categories)

    useEffect(() => {
        fetchProducts(1, '', 'all')
        fetchCategories()
    }, [])

    const toggleStatus = async (product) => {
        // Optimistic UI Update: Cập nhật giao diện ngay lập tức để tạo cảm giác mượt mà
        const newStatus = product.status === 'active' ? 'inactive' : 'active';

        // Cập nhật state nội bộ tức thời
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, status: newStatus } : p));

        try {
            // Gọi API chạy ngầm thầm lặng, không cần hiện chữ Thành công nữa
            await adminService.updateProduct(product.id, { ...product, status: newStatus });
        } catch (err) {
            // Nếu call API xịt, hoàn tác (revert) UI lại như cũ
            setProducts(prev => prev.map(p => p.id === product.id ? { ...p, status: product.status } : p));
            toast.error('Lỗi cập nhật trạng thái');
        }
    }

    const openCreateModal = () => {
        setEditProduct(null)
        setFormData({ name: '', price: '', description: '', category_id: '' })
        setImageFile(null)
        setImagePreview(null)
        setVariants([])
        setActiveTab('default')
        setModalOpen(true)
    }

    const openEditModal = async (product) => {
        setEditProduct(product)
        setFormData({
            name: product.name || '',
            price: product.price || '',
            description: product.description || '',
            category_id: product.category_id || ''
        })
        setImageFile(null)
        setImagePreview(product.image || null)

        // Modal sẽ mở ngay để UI không bị đơ chờ API
        setVariants([])
        setActiveTab('default')
        setModalOpen(true)

        // Tính toán và nạp biến thể (có quét thêm Tồn kho thực tế dưới background)
        const basePrice = Number(product.price) || 0
        const mappedVariants = await Promise.all((product.variants || []).map(async v => {
            let currentStock = 0;
            try {
                const stockRes = await adminService.checkStock(product.id, v.id);
                currentStock = (stockRes.data ? stockRes.data.available_qty : stockRes.available_qty) || 0;
            } catch (e) { console.error('fetch stock error', e) }

            return {
                ...v,
                _existingId: v.id, // đánh dấu biến thể đã tồn tại
                price_modifier: v.price_modifier ? String(basePrice + Number(v.price_modifier)) : '',
                quantity: '', // Dùng để nạp bổ sung(+)
                currentStock: currentStock,
                imageFile: null,
                imagePreview: v.image || null
            }
        }))
        setVariants(mappedVariants)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!formData.name?.trim() || !formData.price || !formData.category_id) {
            toast.error('Vui lòng nhập đủ Tên, Giá và Danh mục ở tab Thông tin chung!');
            setActiveTab('default');
            return;
        }

        setSaving(true)
        try {
            let imageUrl = editProduct?.image || null

            // Upload ảnh mới nếu có
            if (imageFile) {
                const uploadRes = await adminService.uploadImage(imageFile)
                imageUrl = uploadRes.url
            }

            // Tự động sinh slug từ tên sản phẩm
            const generateSlug = (name) => {
                return name
                    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Bỏ dấu tiếng Việt
                    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
                    .toLowerCase()
                    .replace(/[^a-z0-9\s-]/g, '')  // Xóa ký tự đặc biệt
                    .replace(/\s+/g, '-')           // Thay khoảng trắng bằng dấu gạch
                    .replace(/-+/g, '-')            // Xóa gạch thừa
                    .replace(/^-|-$/g, '')          // Xóa gạch đầu/cuối
                    || `product-${Date.now()}`;
            }

            const payload = { ...formData, image: imageUrl, slug: generateSlug(formData.name) }

            if (editProduct) {
                await adminService.updateProduct(editProduct.id, payload)

                // Xử lý CRUD biến thể khi sửa sản phẩm
                const basePrice = Number(formData.price) || 0
                const existingVariantIds = (editProduct.variants || []).map(v => v.id)
                const currentVariantIds = variants.filter(v => v._existingId).map(v => v._existingId)

                // 1. Xóa các biến thể đã bị gỡ bỏ
                for (const oldId of existingVariantIds) {
                    if (!currentVariantIds.includes(oldId)) {
                        try {
                            await adminService.deleteProductVariant(oldId)
                        } catch (err) {
                            console.error("Lỗi xóa biến thể:", err)
                        }
                    }
                }

                // 2. Cập nhật biến thể cũ & Tạo biến thể mới
                for (const variant of variants) {
                    try {
                        let variantImageUrl = variant.imagePreview || null;
                        if (variant.imageFile) {
                            const upRes = await adminService.uploadImage(variant.imageFile);
                            variantImageUrl = upRes?.url || upRes?.data?.url || null;
                        }

                        let diffPrice = 0;
                        if (variant.price_modifier !== '' && variant.price_modifier !== null && variant.price_modifier !== undefined) {
                            diffPrice = Number(variant.price_modifier) - basePrice;
                        }

                        if (variant._existingId) {
                            // Cập nhật biến thể cũ
                            await adminService.updateProductVariant(variant._existingId, {
                                color: variant.color || null,
                                size: variant.size || null,
                                price_modifier: diffPrice,
                                image: variantImageUrl
                            })
                            // Nhập thêm kho cho biến thể cũ nếu admin cố tình nhập số
                            if (Number(variant.quantity) > 0) {
                                await adminService.restockInventory({
                                    product_id: editProduct.id,
                                    product_variant_id: variant._existingId,
                                    quantity: Number(variant.quantity)
                                })
                            }
                        } else {
                            // Tạo biến thể mới
                            const vRes = await adminService.createProductVariant({
                                product_id: editProduct.id,
                                color: variant.color || null,
                                size: variant.size || null,
                                price_modifier: diffPrice,
                                sku: `SKU-${editProduct.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                                image: variantImageUrl
                            })
                            const variantId = vRes?.id || vRes?.data?.id || null;
                            if (variantId && Number(variant.quantity) > 0) {
                                await adminService.restockInventory({
                                    product_id: editProduct.id,
                                    product_variant_id: variantId,
                                    quantity: Number(variant.quantity)
                                })
                            }
                        }
                    } catch (varErr) {
                        console.error("Lỗi xử lý biến thể:", varErr)
                    }
                }

                toast.success('Cập nhật sản phẩm thành công!')
            } else {
                const res = await adminService.createProduct(payload)
                const createdProductId = res?.id || res?.data?.id || (res && res.id !== undefined ? res.id : null);

                // Nếu khởi tạo sản phẩm thành công và có thêm biến thể
                if (createdProductId && variants.length > 0) {
                    for (const variant of variants) {
                        try {
                            let variantImageUrl = null;
                            if (variant.imageFile) {
                                const upRes = await adminService.uploadImage(variant.imageFile);
                                variantImageUrl = upRes?.url || upRes?.data?.url || (upRes && upRes.url !== undefined ? upRes.url : null);
                            }

                            const basePrice = Number(formData.price) || 0;
                            let diffPrice = 0;
                            if (variant.price_modifier !== '' && variant.price_modifier !== null && variant.price_modifier !== undefined) {
                                diffPrice = Number(variant.price_modifier) - basePrice;
                            }

                            const variantPayload = {
                                product_id: createdProductId,
                                color: variant.color || null,
                                size: variant.size || null,
                                price_modifier: diffPrice,
                                sku: variant.sku || `SKU-${createdProductId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                                image: variantImageUrl
                            };
                            const vRes = await adminService.createProductVariant(variantPayload);
                            const variantId = vRes?.id || vRes?.data?.id || (vRes && vRes.id !== undefined ? vRes.id : null);

                            // Nếu có số lượng, tiến hành nhập vào tồn kho
                            if (variantId && Number(variant.quantity) > 0) {
                                await adminService.restockInventory({
                                    product_id: createdProductId,
                                    product_variant_id: variantId,
                                    quantity: Number(variant.quantity)
                                });
                            }
                        } catch (varErr) {
                            console.error("Lỗi thêm biến thể:", varErr);
                        }
                    }
                }
                toast.success('Thêm sản phẩm thành công!')
            }
            setModalOpen(false)
            fetchProducts(pagination.currentPage)
        } catch (err) {
            toast.error(err.message || 'Có lỗi xảy ra')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        if (!deleteConfirm) return
        try {
            await adminService.deleteProduct(deleteConfirm.id)
            toast.success('Đã xóa sản phẩm')
            setDeleteConfirm(null)
            fetchProducts(pagination.currentPage)
        } catch (err) {
            toast.error(err.message || 'Không thể xóa sản phẩm')
        }
    }

    const columns = [
        { header: 'ID', accessor: 'id', render: (row) => <span className="font-mono text-xs">#{row.id}</span> },
        {
            header: 'Sản phẩm', accessor: 'name',
            render: (row) => (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                        {(row.image || row.images?.[0]) ? (
                            <img src={getImageUrl(row.image || row.images[0])} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-text-muted">📷</div>
                        )}
                    </div>
                    <span className="font-medium text-text-primary truncate max-w-[200px]">{row.name}</span>
                </div>
            )
        },
        { header: 'Giá', accessor: 'price', render: (row) => <span className="text-teal-brand font-medium">{formatPrice(row.price)}</span> },
        { header: 'Danh mục', accessor: 'category', render: (row) => <span className="text-text-secondary">{row.category?.name || '—'}</span> },
        {
            header: 'Biến thể',
            accessor: 'variants',
            render: (row) => (
                <span className="text-xs text-text-secondary bg-gray-100 px-2.5 py-1 rounded-md font-medium">
                    {row.variants?.length > 0 ? `${row.variants.length} cấu hình` : 'Mặc định'}
                </span>
            )
        },
        {
            header: 'Trạng thái', accessor: 'status', render: (row) => (
                <label className="flex items-center cursor-pointer shrink-0">
                    <div className="relative">
                        <input type="checkbox" className="sr-only" checked={row.status === 'active'} onChange={() => toggleStatus(row)} />
                        <div className={`block w-10 h-6 rounded-full transition-colors ${row.status === 'active' ? 'bg-teal-brand' : 'bg-gray-300'}`}></div>
                        <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${row.status === 'active' ? 'transform translate-x-4' : ''}`}></div>
                    </div>
                </label>
            )
        },
        {
            header: 'Thao tác', accessor: 'actions',
            render: (row) => (
                <div className="flex items-center gap-2">
                    <button onClick={() => openEditModal(row)} className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors">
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
                <h1 className="text-2xl font-semibold text-text-primary">Quản lý sản phẩm</h1>
                <button onClick={openCreateModal} className="bg-teal-brand text-white text-xs font-semibold tracking-wider px-5 py-2.5 rounded-lg hover:bg-teal-brand-dark transition-colors uppercase">
                    + Thêm mới
                </button>
            </div>

            {/* Thanh công cụ Tìm kiếm & Lọc */}
            <div className="flex flex-wrap items-center gap-4 bg-gray-50/50 p-3 rounded-xl border border-gray-100 mb-4">
                <input
                    type="text"
                    placeholder="Tìm theo tên sản phẩm... (Gõ để lọc)"
                    value={searchTerm}
                    onChange={(e) => {
                        const val = e.target.value;
                        setSearchTerm(val);
                        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
                        searchTimeoutRef.current = setTimeout(() => {
                            fetchProducts(1, val, statusFilter);
                        }, 400);
                    }}
                    className="flex-1 min-w-[250px] border border-gray-200 focus:border-teal-brand rounded-lg px-4 py-2 text-sm bg-white outline-none"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        const val = e.target.value;
                        setStatusFilter(val)
                        fetchProducts(1, searchTerm, val)
                    }}
                    className="w-[200px] border border-gray-200 focus:border-teal-brand rounded-lg px-4 py-2 text-sm bg-white outline-none cursor-pointer"
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="active">Đang bán (Active)</option>
                    <option value="inactive">Đã tạm ẩn (Inactive)</option>
                </select>
            </div>

            <DataTable
                columns={columns}
                data={products}
                loading={loading}
                pagination={pagination}
                onPageChange={(page) => fetchProducts(page)}
                emptyMessage="Chưa có sản phẩm nào"
                expandableRender={(row) => {
                    if (!row.variants || row.variants.length === 0) return null;
                    return (
                        <div className="py-3 px-4 sm:px-10 bg-gray-50/50 border-l-[3px] border-teal-brand shadow-inner w-full">
                            <table className="w-full text-left bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr className="text-xs text-text-muted uppercase tracking-wider">
                                        <th className="px-4 py-3 font-semibold">Hình ảnh & Tên biến thể</th>
                                        <th className="px-4 py-3 font-semibold">Giá bán lẻ</th>
                                        <th className="px-4 py-3 font-semibold">Danh mục</th>
                                        <th className="px-4 py-3 font-semibold">Biến thể</th>
                                        <th className="px-4 py-3 font-semibold">Trạng thái</th>
                                        <th className="px-4 py-3 font-semibold">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {row.variants.map(v => (
                                        <tr key={v.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                                                        {(v.image || row.image || row.images?.[0]) ? (
                                                            <img src={getImageUrl(v.image || row.image || row.images?.[0])} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-xs text-text-muted">📷</div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <span className="font-medium text-text-primary text-sm flex items-center gap-2">
                                                            <span className="text-gray-400 font-mono text-xs font-bold">↳</span>
                                                            <span className="truncate max-w-[150px]">{row.name}</span>
                                                        </span>
                                                        <div className="text-xs text-text-secondary mt-0.5">SKU: <span className="font-mono">{v.sku}</span></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-teal-brand font-medium">
                                                {formatPrice(Number(row.price) + (Number(v.price_modifier) || 0))}
                                                {v.price_modifier && Number(v.price_modifier) > 0 && <span className="text-[10px] text-gray-400 font-normal ml-1 block">(+{formatPrice(v.price_modifier)})</span>}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-text-secondary">
                                                {row.category?.name || '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="text-[10px] text-teal-brand bg-teal-50 border border-teal-100 px-2 py-0.5 rounded whitespace-nowrap">
                                                    {[v.color, v.size].filter(Boolean).join(' - ') || 'Mặc định'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="flex items-center gap-1.5 text-xs font-medium text-teal-600 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full w-max">
                                                    <span className="w-1.5 h-1.5 bg-teal-500 rounded-full"></span> Gốc
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <button onClick={() => openEditModal(row)} className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors">
                                                    Sửa
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    );
                }}
            />

            {/* Create/Edit Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Thanh điều hướng Tab */}
                    <div className="flex bg-gray-100 rounded-lg p-1 w-full mx-auto mb-2 border border-gray-200 shadow-inner">
                        <button type="button" onClick={() => setActiveTab('default')} className={`flex-1 px-6 py-2 text-xs font-semibold rounded-md transition-all ${activeTab === 'default' ? 'bg-white shadow-sm text-teal-brand' : 'text-gray-500 hover:text-gray-700'}`}>1. Thông tin chung</button>
                        <button type="button" onClick={() => setActiveTab('variants')} className={`flex-1 px-6 py-2 text-xs font-semibold rounded-md transition-all ${activeTab === 'variants' ? 'bg-white shadow-sm text-teal-brand' : 'text-gray-500 hover:text-gray-700'}`}>2. Biến thể {variants.length > 0 && `(${variants.length})`}</button>
                    </div>

                    {/* KHỐI 1: MẶC ĐỊNH */}
                    <div className={`space-y-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100 ${activeTab === 'default' ? 'block' : 'hidden'}`}>
                        <div className="flex items-center gap-4">
                            <label className="w-1/4 text-sm font-semibold text-text-secondary whitespace-nowrap">Tên sản phẩm *</label>
                            <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="flex-1 border-b border-gray-300 focus:border-teal-brand py-1.5 text-sm bg-transparent outline-none transition-colors" />
                        </div>
                        <div className="flex items-center gap-4">
                            <label className="w-1/4 text-sm font-semibold text-text-secondary whitespace-nowrap">Giá gốc (VNĐ) *</label>
                            <input type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })}
                                className="flex-1 border-b border-gray-300 focus:border-teal-brand py-1.5 text-sm bg-transparent outline-none transition-colors" />
                        </div>
                        <div className="flex items-center gap-4">
                            <label className="w-1/4 text-sm font-semibold text-text-secondary whitespace-nowrap">Danh mục *</label>
                            <select value={formData.category_id} onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                                className="flex-1 border-b border-gray-300 focus:border-teal-brand py-1.5 text-sm bg-transparent outline-none transition-colors">
                                <option value="">— Chọn danh mục đa cấp —</option>
                                {displayCategories.map(cat => (
                                    <option key={cat.id} value={cat.id}>
                                        {Array(cat.depth).fill('\u00A0\u00A0\u00A0\u00A0').join('')}
                                        {cat.depth > 0 ? '↳ ' : ''}{cat.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-start gap-4">
                            <label className="w-1/4 text-sm font-semibold text-text-secondary whitespace-nowrap mt-2">Mô tả ngắn</label>
                            <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={2}
                                className="flex-1 border border-gray-300 focus:border-teal-brand rounded-lg p-2 text-sm bg-white outline-none resize-none transition-colors" />
                        </div>
                    </div>
                    {/* KHỐI 2: BIẾN THỂ */}
                    <div className={`${activeTab === 'variants' ? 'block' : 'hidden'} animate-fade-in`}>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider">Cấu hình biến thể & Tồn kho</label>
                            <button type="button" onClick={() => setVariants([...variants, { size: '', color: '', sku: '', price_modifier: '', quantity: '', imageFile: null, imagePreview: null }])} className="text-xs text-teal-brand font-medium hover:underline">+ Bổ sung</button>
                        </div>
                        {variants.length === 0 ? (
                            <p className="text-xs text-gray-400 italic font-light">Không có biến thể phụ, tạo sản phẩm tiêu chuẩn.</p>
                        ) : (
                            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                                {variants.map((v, idx) => (
                                    <div key={idx} className="border border-gray-200 bg-white rounded-xl overflow-hidden hover:border-teal-brand/30 hover:shadow-sm transition-all">
                                        <div className="flex items-stretch">
                                            {/* Ảnh biến thể */}
                                            <div className="w-24 bg-gray-50 flex-shrink-0 relative group">
                                                {v.imagePreview ? (
                                                    <img src={getImageUrl(v.imagePreview)} className="w-full h-full object-cover" alt="Variant preview" />
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 min-h-[96px]">
                                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
                                                        <span className="text-[10px] mt-1 text-gray-400">Thêm ảnh</span>
                                                    </div>
                                                )}
                                                <label className="absolute inset-0 cursor-pointer bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                    <span className="text-white text-xs font-medium bg-black/50 px-2 py-1 rounded-full">📷</span>
                                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                                        if (e.target.files && e.target.files[0]) {
                                                            const file = e.target.files[0];
                                                            const arr = [...variants];
                                                            arr[idx].imageFile = file;
                                                            arr[idx].imagePreview = URL.createObjectURL(file);
                                                            setVariants(arr);
                                                        }
                                                    }} />
                                                </label>
                                            </div>
                                            {/* Nội dung nhập liệu */}
                                            <div className="flex-1 p-3 space-y-2.5">
                                                <div className="flex gap-3">
                                                    <input type="text" placeholder="Size (VD: S, M, XL)" value={v.size} onChange={e => { const arr = [...variants]; arr[idx].size = e.target.value.toUpperCase(); setVariants(arr) }} className="w-1/2 border-b border-gray-300 bg-transparent text-sm focus:border-teal-brand outline-none pb-1" />
                                                    <input type="text" placeholder="Màu (VD: Đen, Kem)" value={v.color} onChange={e => { const arr = [...variants]; arr[idx].color = e.target.value ? e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1) : ''; setVariants(arr) }} className="w-1/2 border-b border-gray-300 bg-transparent text-sm focus:border-teal-brand outline-none pb-1" />
                                                </div>
                                                <div className="flex gap-3 pt-1">
                                                    <input type="number" placeholder="Giá bán lẻ (Để trống = bằng giá gốc)" value={v.price_modifier} onChange={e => { const arr = [...variants]; arr[idx].price_modifier = e.target.value; setVariants(arr) }} className="w-1/2 border-b border-gray-300 bg-transparent text-sm focus:border-teal-brand outline-none pb-1" />
                                                    <div className="w-1/2 flex flex-col justify-end border-b border-gray-300 pb-1 relative group">
                                                        <input type="number" placeholder={v._existingId ? "Nhập thêm bổ sung (VD: 50)" : "Số lượng ban đầu"} value={v.quantity} onChange={e => { const arr = [...variants]; arr[idx].quantity = e.target.value; setVariants(arr) }} min="0" className="w-full bg-transparent text-sm text-teal-brand font-semibold focus:border-teal-brand outline-none" />
                                                        {v._existingId && <span className="absolute -bottom-4 right-0 text-[9px] text-gray-500 font-medium">Đang có sẵn ở kho: <span className="text-teal-brand font-bold">{v.currentStock}</span></span>}
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Nút xoá */}
                                            <div className="flex items-center px-3 border-l border-gray-100">
                                                <button type="button" onClick={() => { const arr = [...variants]; arr.splice(idx, 1); setVariants(arr); }} title="Xóa biến thể này"
                                                    className="text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {/* Upload Ảnh & Nút Lưu */}
                    <div className={`${activeTab === 'default' ? 'block' : 'hidden'}`}>
                        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Ảnh sản phẩm chính</label>
                        {imagePreview ? (
                            <div className="relative w-full max-w-[200px] mx-auto group">
                                <div className="aspect-[3/4] rounded-xl overflow-hidden border-2 border-teal-brand/30 shadow-md bg-white">
                                    <img src={getImageUrl(imagePreview)} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                                <button type="button" onClick={() => { setImageFile(null); setImagePreview(null) }}
                                    className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center text-sm hover:bg-red-600 shadow-lg transition-transform hover:scale-110 z-10">
                                    ×
                                </button>
                                <label className="absolute inset-0 flex items-end justify-center pb-3 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-xl cursor-pointer">
                                    <span className="text-white text-xs font-medium bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">📷 Đổi ảnh</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                                        const file = e.target.files[0]
                                        if (file) {
                                            setImageFile(file)
                                            setImagePreview(URL.createObjectURL(file))
                                        }
                                    }} />
                                </label>
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-teal-brand hover:bg-teal-50/30 transition-all group">
                                <div className="w-14 h-14 bg-gray-100 group-hover:bg-teal-100 rounded-full flex items-center justify-center mb-3 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-gray-400 group-hover:text-teal-brand transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                                    </svg>
                                </div>
                                <span className="text-sm font-medium text-gray-500 group-hover:text-teal-brand transition-colors">Nhấn để tải ảnh lên</span>
                                <span className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP (tối đa 10MB)</span>
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                                    const file = e.target.files[0]
                                    if (file) {
                                        setImageFile(file)
                                        setImagePreview(URL.createObjectURL(file))
                                    }
                                }} />
                            </label>
                        )}
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
                            Hủy
                        </button>
                        <button type="submit" disabled={saving} className="px-5 py-2 bg-teal-brand text-white text-sm font-medium rounded-lg hover:bg-teal-brand-dark disabled:opacity-50 transition-colors">
                            {saving ? 'Đang lưu...' : (editProduct ? 'Cập nhật' : 'Thêm')}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirm Modal */}
            <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Xác nhận xóa" size="sm">
                <div className="text-center py-2">
                    <p className="text-sm text-text-secondary mb-6">
                        Bạn có chắc muốn xóa sản phẩm <strong>"{deleteConfirm?.name}"</strong>? Hành động này không thể hoàn tác.
                    </p>
                    <div className="flex justify-center gap-3">
                        <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
                            Hủy
                        </button>
                        <button onClick={handleDelete} className="px-5 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors">
                            Xóa
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}
