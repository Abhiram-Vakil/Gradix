import { forwardRef } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      disabled = false,
      loading = false,
      leftIcon,
      rightIcon,
      className = '',
      ...props
    },
    ref
  ) => {
    const { theme } = useTheme()
    
    const baseStyles =
      'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed'

    const getVariants = () => {
      const isDark = theme === 'dark'
      
      return {
        primary:
          'bg-gradient-to-r from-purple-600 to-purple-700 dark:from-purple-500 dark:to-purple-600 text-white hover:from-purple-700 hover:to-purple-800 dark:hover:from-purple-600 dark:hover:to-purple-700 shadow-lg shadow-purple-200 dark:shadow-purple-900/50 hover:shadow-xl hover:shadow-purple-300 dark:hover:shadow-purple-900/70 hover:scale-105 focus:ring-purple-500 dark:focus:ring-purple-400',
        secondary:
          isDark
            ? 'bg-gray-800 text-gray-300 border border-gray-700 hover:bg-gray-700 hover:border-gray-600 focus:ring-gray-400'
            : 'bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 focus:ring-gray-500',
        ghost:
          isDark
            ? 'bg-transparent text-gray-300 hover:bg-gray-800 focus:ring-gray-400'
            : 'bg-transparent text-gray-900 hover:bg-gray-100 focus:ring-gray-500',
        danger:
          'bg-gradient-to-r from-red-600 to-red-700 dark:from-red-500 dark:to-red-600 text-white hover:from-red-700 hover:to-red-800 dark:hover:from-red-600 dark:hover:to-red-700 shadow-lg shadow-red-200 dark:shadow-red-900/50 hover:shadow-xl hover:shadow-red-300 dark:hover:shadow-red-900/70 focus:ring-red-500 dark:focus:ring-red-400',
        success:
          'bg-gradient-to-r from-green-600 to-green-700 dark:from-green-500 dark:to-green-600 text-white hover:from-green-700 hover:to-green-800 dark:hover:from-green-600 dark:hover:to-green-700 shadow-lg shadow-green-200 dark:shadow-green-900/50 hover:shadow-xl hover:shadow-green-300 dark:hover:shadow-green-900/70 focus:ring-green-500 dark:focus:ring-green-400',
      }
    }
    
    const variants = getVariants()

    const sizes = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-sm',
      lg: 'px-8 py-3.5 text-base',
      xl: 'px-10 py-4 text-base',
    }

    const variantClass = variants[variant] || variants.primary
    const sizeClass = sizes[size] || sizes.md

    return (
      <button
        ref={ref}
        className={`ripple ${baseStyles} ${variantClass} ${sizeClass} ${className}`}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="w-5 h-5 mr-2 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        )}
        {!loading && leftIcon && <span className="mr-2">{leftIcon}</span>}
        {children}
        {!loading && rightIcon && <span className="ml-2">{rightIcon}</span>}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button

