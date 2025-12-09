const PageLayout = ({
  children,
  title,
  subtitle,
  icon,
  headerActions,
  className = '',
}) => {
  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-50 to-white ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Page Header */}
        {(title || icon || headerActions) && (
          <div className="mb-8 lg:mb-10">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1">
                {icon && (
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-200">
                    {icon}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  {title && (
                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight mb-2">
                      {title}
                    </h1>
                  )}
                  {subtitle && (
                    <p className="text-base text-gray-600 leading-relaxed max-w-3xl">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              {headerActions && (
                <div className="flex items-center gap-3 flex-shrink-0">
                  {headerActions}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Page Content */}
        <div className="max-w-5xl mx-auto">{children}</div>
      </div>
    </div>
  )
}

export default PageLayout

