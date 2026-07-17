export default function ProductSkeleton() {
    return (
        <div className="animate-pulse flex flex-col">
            <div className="relative aspect-[3/4] mb-4 bg-gray-200 w-full rounded"></div>
            <div className="flex justify-between items-start gap-4 mb-2">
                <div className="h-4 bg-gray-200 rounded flex-1"></div>
                <div className="h-4 bg-gray-200 rounded w-16 flex-shrink-0"></div>
            </div>
            <div className="h-3 bg-gray-200 rounded w-1/3"></div>
        </div>
    )
}
