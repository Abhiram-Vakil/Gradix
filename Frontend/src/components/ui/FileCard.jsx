const FileCard = ({
  name,
  size,
  status,
  progress,
  onRemove,
  formatFileSize,
}) => {
  const isUploading = status?.status === 'uploading'
  const isSuccess = status?.status === 'success'
  const isError = status?.status === 'error'

  const getStatusStyles = () => {
    if (isSuccess) {
      return {
        container: 'bg-green-50/50 border-green-200',
        iconBg: 'bg-green-100',
        iconColor: 'text-green-600',
      }
    }
    if (isError) {
      return {
        container: 'bg-red-50/50 border-red-200',
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
      }
    }
    if (isUploading) {
      return {
        container: 'bg-blue-50/50 border-blue-200',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
      }
    }
    return {
      container: 'bg-white border-gray-200 hover:border-purple-200 hover:shadow-md',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
    }
  }

  const styles = getStatusStyles()

  const StatusIcon = () => {
    if (isSuccess) {
      return (
        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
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
      className={`group flex items-center justify-between p-5 rounded-xl border transition-all duration-200 ${styles.container}`}
    >
      <div className="flex items-center space-x-4 flex-1 min-w-0">
        <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${styles.iconBg}`}>
          <StatusIcon />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate mb-1">
            {name}
          </p>
          <div className="flex items-center gap-3">
            <p className="text-xs text-gray-500 font-medium">
              {formatFileSize(size)}
            </p>
            {status && (
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  status.status === 'success'
                    ? 'bg-green-100 text-green-700'
                    : status.status === 'error'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-blue-100 text-blue-700'
                }`}
              >
                {status.message}
              </span>
            )}
          </div>
          {isUploading && progress !== undefined && (
            <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      </div>
      {!isUploading && onRemove && (
        <button
          onClick={onRemove}
          className="ml-4 flex-shrink-0 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
          aria-label="Remove file"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}

export default FileCard

