export default function EmptyState({ icon, title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            {icon && (
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4 text-2xl text-text-muted">
                    {icon}
                </div>
            )}
            <h3 className="text-lg font-medium text-text-primary mb-2">{title}</h3>
            {description && (
                <p className="text-sm text-text-secondary max-w-sm mb-6">{description}</p>
            )}
            {action && action}
        </div>
    )
}
