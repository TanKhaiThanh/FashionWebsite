import { useToastContext } from '../../context/ToastContext'

const typeStyles = {
    success: {
        bg: 'bg-emerald-50 border-emerald-400',
        icon: '✓',
        iconBg: 'bg-emerald-500',
        text: 'text-emerald-800'
    },
    error: {
        bg: 'bg-red-50 border-red-400',
        icon: '✕',
        iconBg: 'bg-red-500',
        text: 'text-red-800'
    },
    warning: {
        bg: 'bg-amber-50 border-amber-400',
        icon: '!',
        iconBg: 'bg-amber-500',
        text: 'text-amber-800'
    },
    info: {
        bg: 'bg-blue-50 border-blue-400',
        icon: 'i',
        iconBg: 'bg-blue-500',
        text: 'text-blue-800'
    }
}

export default function ToastContainer() {
    const { toasts, removeToast } = useToastContext()

    if (toasts.length === 0) return null

    return (
        <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
            {toasts.map((toast) => {
                const style = typeStyles[toast.type] || typeStyles.info
                return (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-lg border-l-4 shadow-lg ${style.bg} animate-[slideIn_0.3s_ease-out]`}
                    >
                        <span className={`flex-shrink-0 w-5 h-5 rounded-full ${style.iconBg} text-white text-xs font-bold flex items-center justify-center mt-0.5`}>
                            {style.icon}
                        </span>
                        <p className={`text-sm flex-1 ${style.text}`}>{toast.message}</p>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className={`flex-shrink-0 ${style.text} opacity-60 hover:opacity-100 transition-opacity text-lg leading-none`}
                        >
                            ×
                        </button>
                    </div>
                )
            })}
        </div>
    )
}
