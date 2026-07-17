export default function Pagination({ currentPage, totalPages, onPageChange }) {
    if (totalPages <= 1) return null

    const getPageNumbers = () => {
        const pages = []
        const maxVisible = 5
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2))
        let end = Math.min(totalPages, start + maxVisible - 1)
        if (end - start < maxVisible - 1) {
            start = Math.max(1, end - maxVisible + 1)
        }
        if (start > 1) {
            pages.push(1)
            if (start > 2) pages.push('...')
        }
        for (let i = start; i <= end; i++) pages.push(i)
        if (end < totalPages) {
            if (end < totalPages - 1) pages.push('...')
            pages.push(totalPages)
        }
        return pages
    }

    return (
        <nav className="flex items-center justify-center gap-1 mt-8">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="px-3 py-2 text-sm rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed text-text-secondary transition-colors"
            >
                ‹ Trước
            </button>
            {getPageNumbers().map((page, idx) =>
                page === '...' ? (
                    <span key={`ellipsis-${idx}`} className="px-2 py-2 text-sm text-text-muted">…</span>
                ) : (
                    <button
                        key={page}
                        onClick={() => onPageChange(page)}
                        className={`w-9 h-9 text-sm rounded-lg font-medium transition-colors ${page === currentPage
                                ? 'bg-teal-brand text-white'
                                : 'text-text-secondary hover:bg-gray-100'
                            }`}
                    >
                        {page}
                    </button>
                )
            )}
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="px-3 py-2 text-sm rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed text-text-secondary transition-colors"
            >
                Sau ›
            </button>
        </nav>
    )
}
