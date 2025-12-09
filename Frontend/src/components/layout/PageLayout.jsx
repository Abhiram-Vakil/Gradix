import ThemeToggle from '@/components/ui/ThemeToggle'
import { useTheme } from '@/contexts/ThemeContext'

const PageLayout = ({
  children,
  title,
  subtitle,
  icon,
  headerActions,
  className = '',
}) => {
  const { theme } = useTheme()
  
  const backgroundClasses = theme === 'dark' 
    ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
    : 'bg-white'
  
  return (
    <div className={`min-h-screen ${backgroundClasses} transition-all duration-200 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="max-w-5xl">
          {/* Page Header */}
          {(title || icon || headerActions) && (
            <div className="mb-10 lg:mb-12">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  {icon && (
                    <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-purple-700 dark:from-purple-500 dark:to-purple-600 flex items-center justify-center shadow-lg shadow-purple-200/60 dark:shadow-purple-900/30 ring-2 ring-purple-100 dark:ring-purple-800">
                      {icon}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    {title && (
                      <h1 className={`text-3xl lg:text-4xl font-bold tracking-tight mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-950'}`}>
                        {title}
                      </h1>
                    )}
                    {subtitle && (
                      <p className={`text-base leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'}`}>
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <ThemeToggle />
                  {headerActions && (
                    <div className="flex items-center gap-3">
                      {headerActions}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Page Content */}
          {children}
        </div>
      </div>
    </div>
  )
}

export default PageLayout

