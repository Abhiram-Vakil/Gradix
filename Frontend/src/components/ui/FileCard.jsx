import { useTheme } from '@/contexts/ThemeContext'
import Tooltip from './Tooltip'

const FileCard = ({
  name,
  size,
  status,
  progress,
  uploadSpeed,
  timeRemaining,
  validationErrors,
  onRemove,
  formatFileSize,
  isSelected = false,
  onPreview,
  onDownload,
  uploadedAt, // Timestamp when file was uploaded
}) => {
  const { theme } = useTheme()
  const isUploading = status?.status === 'uploading'
  const isSuccess = status?.status === 'success'
  const isError = status?.status === 'error'

  const getStatusStyles = () => {
    if (isSuccess) {
      return {
        container: theme === 'dark' 
          ? 'bg-green-900/20 border-green-800'
          : 'bg-green-50/50 border-green-200',
        iconBg: theme === 'dark' ? 'bg-green-900' : 'bg-green-100',
        iconColor: theme === 'dark' ? 'text-green-400' : 'text-green-600',
      }
    }
    if (isError) {
      return {
        container: theme === 'dark'
          ? 'bg-red-900/20 border-red-800'
          : 'bg-red-50/50 border-red-200',
        iconBg: theme === 'dark' ? 'bg-red-900' : 'bg-red-100',
        iconColor: theme === 'dark' ? 'text-red-400' : 'text-red-600',
      }
    }
    if (isUploading) {
      return {
        container: theme === 'dark'
          ? 'bg-blue-900/20 border-blue-800'
          : 'bg-blue-50/50 border-blue-200',
        iconBg: theme === 'dark' ? 'bg-blue-900' : 'bg-blue-100',
        iconColor: theme === 'dark' ? 'text-blue-400' : 'text-blue-600',
      }
    }
    return {
      container: theme === 'dark'
        ? 'bg-gray-800 border-gray-700 hover:border-purple-700 hover:shadow-gray-900/50'
        : 'bg-white border-gray-200 hover:border-purple-200 hover:shadow-md',
      iconBg: theme === 'dark' ? 'bg-purple-900' : 'bg-purple-100',
      iconColor: theme === 'dark' ? 'text-purple-400' : 'text-purple-600',
    }
  }

  const styles = getStatusStyles()

  const StatusIcon = () => {
    if (isSuccess) {
      return (
        <svg className="w-6 h-6 text-green-600 animate-checkmark-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      )
    }
    if (isError) {
      return (
        <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )
    }
    if (isUploading) {
      return (
        <svg className="w-6 h-6 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )
    }
    return (
      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    )
  }

  return (
    <div
      className={`group flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 rounded-lg sm:rounded-xl border-2 transition-all duration-200 ${styles.container} hover:shadow-md ${isSelected ? 'ring-2 ring-purple-500 ring-offset-2' : ''}`}
      role="article"
      aria-label={`File: ${name}, ${formatFileSize(size)}`}
    >
      <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0 w-full sm:w-auto">
        <div className={`flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl flex items-center justify-center ${styles.iconBg} shadow-sm relative overflow-hidden`}>
          <StatusIcon />
          {/* PDF Preview Thumbnail */}
          {!isUploading && !isSuccess && !isError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 opacity-90">
              <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold truncate mb-1 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-950'}`}>
            {name}
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <p className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'}`}>
              {formatFileSize(size)}
            </p>
            {uploadedAt && (
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                • {new Date(uploadedAt).toLocaleDateString()} {new Date(uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
            {validationErrors && validationErrors.length > 0 && (
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                  theme === 'dark'
                    ? 'bg-yellow-900/30 text-yellow-400 border-yellow-800'
                    : 'bg-yellow-100 text-yellow-700 border-yellow-200'
                }`}
                role="alert"
                aria-live="polite"
              >
                {validationErrors.length === 1 ? validationErrors[0] : `${validationErrors.length} errors`}
              </span>
            )}
            {status && (
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                  status.status === 'success'
                    ? theme === 'dark'
                      ? 'bg-green-900/30 text-green-400 border-green-800'
                      : 'bg-green-100 text-green-700 border-green-200'
                    : status.status === 'error'
                    ? theme === 'dark'
                      ? 'bg-red-900/30 text-red-400 border-red-800'
                      : 'bg-red-100 text-red-700 border-red-200'
                    : theme === 'dark'
                      ? 'bg-blue-900/30 text-blue-400 border-blue-800'
                      : 'bg-blue-100 text-blue-700 border-blue-200'
                }`}
                role="status"
                aria-live="polite"
              >
                {status.message}
              </span>
            )}
          </div>
          {validationErrors && validationErrors.length > 0 && (
            <div className={`mt-2 text-xs space-y-1 ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-700'}`}>
              {validationErrors.map((error, index) => (
                <p key={index} className="flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {error}
                </p>
              ))}
            </div>
          )}
          {isUploading && progress !== undefined && (
            <div className="mt-3 space-y-2">
              <div className={`w-full rounded-full h-2 overflow-hidden shadow-inner ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <div
                  className={`bg-gradient-to-r h-2 rounded-full transition-all duration-300 shadow-sm ${
                    theme === 'dark'
                      ? 'from-blue-400 via-purple-400 to-purple-500'
                      : 'from-blue-500 via-purple-500 to-purple-600'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              {(uploadSpeed !== undefined || timeRemaining !== undefined) && (
                <div className={`flex items-center justify-between text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {uploadSpeed !== undefined && uploadSpeed > 0 && (
                    <span className="font-medium">
                      {uploadSpeed.toFixed(2)} MB/s
                    </span>
                  )}
                  {timeRemaining !== undefined && timeRemaining > 0 && (
                    <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}>
                      {timeRemaining < 60 
                        ? `${Math.ceil(timeRemaining)}s remaining`
                        : `${Math.ceil(timeRemaining / 60)}m ${Math.ceil(timeRemaining % 60)}s remaining`
                      }
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {!isUploading && (
        <div className="mt-2 sm:mt-0 ml-0 sm:ml-4 self-end sm:self-auto flex-shrink-0 flex items-center gap-1">
          {onPreview && (
            <Tooltip content="Preview PDF" position="top">
              <button
                onClick={onPreview}
                className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 touch-manipulation ${
                  theme === 'dark'
                    ? 'text-gray-400 hover:text-purple-400 hover:bg-purple-900/30'
                    : 'text-gray-500 hover:text-purple-600 hover:bg-purple-50'
                }`}
                aria-label={`Preview file ${name}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </Tooltip>
          )}
          {onDownload && (
            <Tooltip content="Download file" position="top">
              <button
                onClick={onDownload}
                className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 touch-manipulation ${
                  theme === 'dark'
                    ? 'text-gray-400 hover:text-blue-400 hover:bg-blue-900/30'
                    : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'
                }`}
                aria-label={`Download file ${name}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
            </Tooltip>
          )}
          {onRemove && (
            <Tooltip content="Remove file" position="top">
              <button
                onClick={onRemove}
                className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 touch-manipulation ${
                  theme === 'dark'
                    ? 'text-gray-400 hover:text-red-400 hover:bg-red-900/30'
                    : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                }`}
                aria-label={`Remove file ${name}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </Tooltip>
          )}
        </div>
      )}
    </div>
  )
}

export default FileCard

