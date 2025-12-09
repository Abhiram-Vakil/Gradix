import { useCallback } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

const UploadZone = ({
  isDragging,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileSelect,
  accept = 'application/pdf',
  multiple = true,
  maxFileSize = 50 * 1024 * 1024, // 50MB default
  fileInputRef,
}) => {
  const { theme } = useTheme()
  const handleFileInput = useCallback(
    (e) => {
      const selectedFiles = Array.from(e.target.files).filter((file) => {
        if (file.size > maxFileSize) {
          alert(`File ${file.name} exceeds maximum size of ${maxFileSize / 1024 / 1024}MB`)
          return false
        }
        return true
      })
      if (selectedFiles.length > 0) {
        onFileSelect(selectedFiles)
      }
      // Reset input so same file can be selected again
      e.target.value = ''
    },
    [onFileSelect, maxFileSize]
  )

  const UploadIcon = () => (
    <svg
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
      />
    </svg>
  )

  const PlusIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  )

  const containerClasses = isDragging
    ? theme === 'dark'
      ? 'border-purple-500 bg-gradient-to-br from-purple-900/30 to-purple-800/20 shadow-xl shadow-purple-900/30 scale-[1.02] ring-2 ring-purple-800'
      : 'border-purple-600 bg-gradient-to-br from-purple-50/80 to-purple-100/50 shadow-xl shadow-purple-200/50 scale-[1.02] ring-2 ring-purple-200'
    : theme === 'dark'
      ? 'border-gray-700 hover:border-purple-600 hover:bg-gradient-to-br hover:from-purple-900/20 hover:to-gray-800 bg-gray-800 shadow-md shadow-gray-900/50 hover:shadow-lg focus-within:ring-2 focus-within:ring-purple-400 focus-within:ring-offset-2'
      : 'border-gray-300 hover:border-purple-400 hover:bg-gradient-to-br hover:from-purple-50/40 hover:to-white bg-white shadow-md hover:shadow-lg focus-within:ring-2 focus-within:ring-purple-500 focus-within:ring-offset-2'

  return (
    <div
      className={`relative border-2 border-dashed rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-12 lg:p-16 text-center transition-all duration-300 ${containerClasses}`}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="space-y-4 sm:space-y-6">
        <div
          className={`mx-auto w-16 h-16 sm:w-20 sm:h-20 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} transition-all duration-300 ${
            isDragging ? 'scale-110 rotate-3' : 'hover:scale-105'
          }`}
        >
          <UploadIcon />
        </div>
        <div>
          <p className={`text-lg sm:text-xl md:text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
            {isDragging ? 'Drop files here' : 'Drag and drop multiple files here'}
          </p>
          <div className="flex items-center justify-center gap-3 my-4">
            <div className={`flex-1 h-px ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
            <p className={`text-sm font-medium px-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>or</p>
            <div className={`flex-1 h-px ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg sm:rounded-xl cursor-pointer text-white bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 font-semibold text-xs sm:text-sm shadow-lg shadow-purple-200/50 hover:shadow-xl hover:shadow-purple-300/50 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 touch-manipulation"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              e.nativeEvent?.stopImmediatePropagation()
              
              // Get the input element
              const input = fileInputRef?.current || document.getElementById('file-input')
              
              if (input) {
                // Use setTimeout to ensure the click happens after event propagation
                setTimeout(() => {
                  input.click()
                }, 0)
              }
            }}
            onMouseDown={(e) => {
              // Also handle mousedown to ensure it works
              e.stopPropagation()
            }}
            aria-label="Browse and select PDF files"
          >
            <PlusIcon />
            {multiple ? 'Browse files (multiple)' : 'Browse files'}
          </button>
          <input
            id="file-input"
            ref={fileInputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            className="hidden"
            onChange={handleFileInput}
            aria-label="File input for PDF uploads"
          />
        </div>
        <p className={`text-xs font-medium mt-6 flex items-center justify-center gap-2 flex-wrap ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          <span className="inline-flex items-center gap-1">
            <svg className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-500'}`} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {accept === 'application/pdf' ? 'PDF files only' : 'Select files'}
          </span>
          {multiple && (
            <span className="inline-flex items-center gap-1">
              <svg className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-500'}`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M7 9a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2V9z" />
                <path d="M5 3a2 2 0 00-2 2v6a2 2 0 002 2V5h8a2 2 0 00-2-2H5z" />
              </svg>
              Multiple files
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <svg className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-500'}`} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            Max {maxFileSize / 1024 / 1024}MB per file
          </span>
        </p>
      </div>
    </div>
  )
}

export default UploadZone

