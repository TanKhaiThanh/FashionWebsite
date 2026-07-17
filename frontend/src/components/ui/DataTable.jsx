import React, { useState } from 'react'
import Pagination from './Pagination'

export default function DataTable({ columns, data, loading, pagination, onPageChange, onRowClick, expandableRender, emptyMessage = 'Không có dữ liệu' }) {
    const [expandedRows, setExpandedRows] = useState({})

    const toggleRow = (id) => {
        setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }))
    }

    if (loading) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-100">
                                {columns.map((col, i) => (
                                    <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                                        {col.header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <tr key={i} className="border-b border-gray-50">
                                    {columns.map((_, j) => (
                                        <td key={j} className="px-4 py-3">
                                            <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4"></div>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )
    }

    if (!data || data.length === 0) {
        return (
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
                <p className="text-text-muted text-sm">{emptyMessage}</p>
            </div>
        )
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/50">
                            {columns.map((col, i) => (
                                <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap">
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row, i) => {
                            const rowId = row.id || i;
                            const isExpanded = !!expandedRows[rowId];
                            return (
                                <React.Fragment key={rowId}>
                                    <tr
                                        onClick={() => {
                                            if (expandableRender) toggleRow(rowId);
                                            if (onRowClick) onRowClick(row);
                                        }}
                                        className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${(onRowClick || expandableRender) ? 'cursor-pointer' : ''}`}
                                    >
                                        {columns.map((col, j) => (
                                            <td key={j} className="px-4 py-3 text-sm text-text-primary whitespace-nowrap">
                                                {col.render ? col.render(row) : row[col.accessor]}
                                            </td>
                                        ))}
                                    </tr>
                                    {isExpanded && expandableRender && (
                                        <tr>
                                            <td colSpan={columns.length} className="p-0 border-b border-gray-100 bg-gray-50/30">
                                                {expandableRender(row)}
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {pagination && pagination.totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100">
                    <Pagination
                        currentPage={pagination.currentPage}
                        totalPages={pagination.totalPages}
                        onPageChange={onPageChange}
                    />
                </div>
            )}
        </div>
    )
}
