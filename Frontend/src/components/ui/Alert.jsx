const Alert = ({ variant = 'success', title, children, className = '', icon }) => {
  const variants = {
    success: {
      container: 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200',
      iconBg: 'bg-green-500',
      titleColor: 'text-green-900',
      textColor: 'text-green-700',
      defaultIcon: (
        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ),
    },
    error: {
      container: 'bg-gradient-to-r from-red-50 to-rose-50 border-red-200',
      iconBg: 'bg-red-500',
      titleColor: 'text-red-900',
      textColor: 'text-red-700',
      defaultIcon: (
        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
    },
    warning: {
      container: 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200',
      iconBg: 'bg-yellow-500',
      titleColor: 'text-yellow-900',
      textColor: 'text-yellow-700',
      defaultIcon: (
        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
    info: {
      container: 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200',
      iconBg: 'bg-blue-500',
      titleColor: 'text-blue-900',
      textColor: 'text-blue-700',
      defaultIcon: (
        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  }

  const style = variants[variant] || variants.success
  const displayIcon = icon || style.defaultIcon

  return (
    <div
      className={`p-5 border rounded-xl flex items-start gap-3 animate-in fade-in duration-300 ${style.container} ${className}`}
    >
      <div className={`flex-shrink-0 w-6 h-6 rounded-full ${style.iconBg} flex items-center justify-center mt-0.5`}>
        {displayIcon}
      </div>
      <div className="flex-1 min-w-0">
        {title && (
          <p className={`text-sm font-semibold mb-1 ${style.titleColor}`}>
            {title}
          </p>
        )}
        <p className={`text-sm ${style.textColor}`}>{children}</p>
      </div>
    </div>
  )
}

export default Alert

