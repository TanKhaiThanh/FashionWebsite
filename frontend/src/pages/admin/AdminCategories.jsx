import { useState, useEffect } from 'react'
import { catalogService } from '../../services/catalogService'
import { adminService } from '../../services/adminService'
import { useToast } from '../../context/ToastContext'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'

export default function AdminCategories() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [editCategory, setEditCategory] = useState(null)
    const [deleteConfirm, setDeleteConfirm] = useState(null)
    const [formData, setFormData] = useState({ name: '', description: '', parent_id: '' })
    const [saving, setSaving] = useState(false)
    const [expandedCats, setExpandedCats] = useState([])
    const toast = useToast()

    const fetchCategories = async (forceRefetch = false) => {
        setLoading(true)
        try {
            const res = await catalogService.getCategories(forceRefetch)
            setCategories(Array.isArray(res) ? res : (res.data || []))
        } catch {
            toast.error('Không thể tải danh mục')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchCategories() }, [])

    const openCreateModal = () => {
        setEditCategory(null)
        setFormData({ name: '', description: '', parent_id: '' })
        setModalOpen(true)
    }

    const openEditModal = (cat) => {
        setEditCategory(cat)
        setFormData({ name: cat.name || '', description: cat.description || '', parent_id: cat.parent_id || '' })
        setModalOpen(true)
    }

    const toggleExpand = (id) => {
        setExpandedCats(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id])
    }

    // Helper: Build hierarchy flat list for display
    const buildHierarchy = (flatData) => {
        const rootNodes = flatData.filter(c => !c.parent_id)
        const hierarchy = []
        const addChildren = (parentId, depth, isVisible) => {
            const children = flatData.filter(c => c.parent_id === parentId)
            const parentExpanded = expandedCats.includes(parentId)
            children.forEach(child => {
                const childVisible = isVisible && parentExpanded
                const hasChildren = flatData.some(c => c.parent_id === child.id)
                hierarchy.push({ ...child, depth, isVisible: childVisible, hasChildren })
                addChildren(child.id, depth + 1, childVisible)
            })
        }
        rootNodes.forEach(root => {
            const hasChildren = flatData.some(c => c.parent_id === root.id)
            hierarchy.push({ ...root, depth: 0, isVisible: true, hasChildren })
            addChildren(root.id, 1, true)
        })
        // Fallback for orphans if parent_id is somehow missing
        flatData.forEach(cat => {
            if (!hierarchy.find(c => c.id === cat.id)) hierarchy.push({ ...cat, depth: 0, isVisible: true, hasChildren: false })
        })
        return hierarchy
    }

    const displayCategories = buildHierarchy(categories)
    const tableData = displayCategories.filter(c => c.isVisible)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            const generateSlug = (name) => {
                return name
                    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
                    .toLowerCase()
                    .replace(/[^a-z0-9\s-]/g, '')
                    .replace(/\s+/g, '-')
                    .replace(/-+/g, '-')
                    .replace(/^-|-$/g, '')
                    || `category-${Date.now()}`;
            }

            const payload = {
                ...formData,
                parent_id: formData.parent_id || null,
                slug: generateSlug(formData.name)
            }
            if (editCategory) {
                await adminService.updateCategory(editCategory.id, payload)
                toast.success('Cập nhật danh mục thành công!')
            } else {
                await adminService.createCategory(payload)
                toast.success('Thêm danh mục thành công!')
            }
            setModalOpen(false)
            fetchCategories(true)
        } catch (err) {
            toast.error(err.message || 'Có lỗi xảy ra')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        if (!deleteConfirm) return
        try {
            await adminService.deleteCategory(deleteConfirm.id)
            toast.success('Đã xóa danh mục')
            setDeleteConfirm(null)
            fetchCategories(true)
        } catch (err) {
            toast.error(err.message || 'Không thể xóa (có thể danh mục đang chứa sản phẩm)')
        }
    }

    const columns = [
        { header: 'ID', accessor: 'id', render: (row) => <span className="font-mono text-xs">#{row.id}</span> },
        {
            header: 'Tên danh mục', accessor: 'name', render: (row) => (
                <div style={{ paddingLeft: `${(row.depth || 0) * 1.5}rem` }} className="flex items-center">
                    {row.hasChildren ? (
                        <span className="w-5 h-5 flex items-center justify-center mr-2 text-text-secondary select-none text-lg leading-none pb-0.5 font-bold">
                            {expandedCats.includes(row.id) ? '▾' : '▸'}
                        </span>
                    ) : (
                        <span className="w-5 h-5 mr-2 inline-block"></span>
                    )}
                    <span className="font-medium text-text-primary select-none">{row.name}</span>
                </div>
            )
        },
        { header: 'Mô tả', accessor: 'description', render: (row) => <span className="text-text-secondary text-xs truncate max-w-[300px] inline-block">{row.description || '—'}</span> },
        { header: 'Số SP', accessor: 'products_count', render: (row) => <span className="text-text-secondary">{row.products_count ?? '—'}</span> },
        {
            header: 'Thao tác', accessor: 'actions',
            render: (row) => (
                <div className="flex items-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); openEditModal(row); }} className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors">Sửa</button>
                    <button onClick={(e) => { e.stopPropagation(); setDeleteConfirm(row); }} className="text-xs font-medium text-red-500 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors">Xóa</button>
                </div>
            )
        },
    ]

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-text-primary">Quản lý danh mục</h1>
                <button onClick={openCreateModal} className="bg-teal-brand text-white text-xs font-semibold tracking-wider px-5 py-2.5 rounded-lg hover:bg-teal-brand-dark transition-colors uppercase">
                    + Thêm mới
                </button>
            </div>

            <DataTable
                columns={columns}
                data={tableData}
                loading={loading}
                emptyMessage="Chưa có danh mục nào"
                onRowClick={(row) => {
                    if (row.hasChildren) {
                        toggleExpand(row.id)
                    }
                }}
            />

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editCategory ? 'Sửa danh mục' : 'Thêm danh mục'} size="sm">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">Tên danh mục</label>
                        <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required
                            className="w-full border-b border-gray-200 focus:border-teal-brand py-2 text-sm bg-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">Danh mục cha</label>
                        <select
                            value={formData.parent_id}
                            onChange={e => setFormData({ ...formData, parent_id: e.target.value })}
                            className="w-full border-b border-gray-200 focus:border-teal-brand py-2 text-sm bg-transparent outline-none"
                        >
                            <option value="">(Không có - Danh mục gốc)</option>
                            {displayCategories
                                .filter(cat => cat.id !== editCategory?.id) // không được chọn chính mình làm cha
                                .map(cat => (
                                    <option key={cat.id} value={cat.id}>
                                        {Array(cat.depth).fill('\u00A0\u00A0\u00A0\u00A0').join('')}
                                        {cat.depth > 0 ? '↳ ' : ''}{cat.name}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">Mô tả</label>
                        <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={3}
                            className="w-full border border-gray-200 focus:border-teal-brand rounded-lg p-2 text-sm outline-none resize-none" />
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">Hủy</button>
                        <button type="submit" disabled={saving} className="px-5 py-2 bg-teal-brand text-white text-sm font-medium rounded-lg hover:bg-teal-brand-dark disabled:opacity-50 transition-colors">
                            {saving ? 'Đang lưu...' : (editCategory ? 'Cập nhật' : 'Thêm')}
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Xác nhận xóa" size="sm">
                <div className="text-center py-2">
                    <p className="text-sm text-text-secondary mb-6">Bạn có chắc muốn xóa danh mục <strong>"{deleteConfirm?.name}"</strong>?</p>
                    <div className="flex justify-center gap-3">
                        <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">Hủy</button>
                        <button onClick={handleDelete} className="px-5 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors">Xóa</button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}
