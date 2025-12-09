import { useEffect } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

const Toast = ({ id, variant = 'success', title, message, duration = 5000, onClose, onUndo }) => {
  const { theme } = useTheme()
  
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id)
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [id, duration, onClose])

  const getVariantStyles = (variantType) => {
    const isDark = theme === 'dark'
    
    switch (variantType) {
      case 'success':
        return {
          container: isDark
            ? 'bg-gray-800 border-green-800 shadow-lg shadow-gray-900/50'
            : 'bg-white border-green-200 shadow-lg',
          iconBg: isDark ? 'bg-green-600' : 'bg-green-500',
          titleColor: isDark ? 'text-green-300' : 'text-green-900',
          textColor: isDark ? 'text-green-400' : 'text-green-700',
        }
      case 'error':
        return {
          container: isDark
            ? 'bg-gray-800 border-red-800 shadow-lg shadow-gray-900/50'
            : 'bg-white border-red-200 shadow-lg',
          iconBg: isDark ? 'bg-red-600' : 'bg-red-500',
          titleColor: isDark ? 'text-red-300' : 'text-red-900',
          textColor: isDark ? 'text-red-400' : 'text-red-700',
        }
      case 'warning':
        return {
          container: isDark
            ? 'bg-gray-800 border-yellow-800 shadow-lg shadow-gray-900/50'
            : 'bg-white border-yellow-200 shadow-lg',
          iconBg: isDark ? 'bg-yellow-600' : 'bg-yellow-500',
          titleColor: isDark ? 'text-yellow-300' : 'text-yellow-900',
          textColor: isDark ? 'text-yellow-400' : 'text-yellow-700',
        }
      case 'info':
        return {
          container: isDark
            ? 'bg-gray-800 border-blue-800 shadow-lg shadow-gray-900/50'
            : 'bg-white border-blue-200 shadow-lg',
          iconBg: isDark ? 'bg-blue-600' : 'bg-blue-500',
          titleColor: isDark ? 'text-blue-300' : 'text-blue-900',
          textColor: isDark ? 'text-blue-400' : 'text-blue-700',
        }
      default:
        return {
          container: isDark
            ? 'bg-gray-800 border-green-800 shadow-lg shadow-gray-900/50'
            : 'bg-white border-green-200 shadow-lg',
          iconBg: isDark ? 'bg-green-600' : 'bg-green-500',
          titleColor: isDark ? 'text-green-300' : 'text-green-900',
          textColor: isDark ? 'text-green-400' : 'text-green-700',
        }
    }
  }

  const icons = {
    success: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    error: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    warning: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    info: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  }

  const style = getVariantStyles(variant)
  const icon = icons[variant] || icons.success

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-xl border-2 min-w-[320px] max-w-md animate-in slide-in-from-right-5 duration-300 ${style.container}`}
      role="alert"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className={`flex-shrink-0 w-6 h-6 rounded-full ${style.iconBg} flex items-center justify-center`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        {title && (
          <p className={`text-sm font-semibold mb-1 ${style.titleColor}`}>
            {title}
          </p>
        )}
        <p className={`text-sm ${style.textColor}`}>{message}</p>
        {onUndo && (
          <button
            onClick={() => {
              onUndo()
              onClose(id)
            }}
            className={`mt-2 text-xs font-semibold underline hover:no-underline transition-all ${
              theme === 'dark' ? 'text-blue-300 hover:text-blue-200' : 'text-blue-600 hover:text-blue-700'
            }`}
          >
            Undo
          </button>
        )}
      </div>
      <button
        onClick={() => onClose(id)}
        className={`flex-shrink-0 transition-colors ${
          theme === 'dark'
            ? 'text-gray-500 hover:text-gray-300'
            : 'text-gray-400 hover:text-gray-600'
        }`}
        aria-label="Close notification"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

export default Toast

