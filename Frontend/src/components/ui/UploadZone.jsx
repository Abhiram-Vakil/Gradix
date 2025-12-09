import { useCallback } from 'react'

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
}) => {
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

  return (
    <div
      className={`relative border-2 border-dashed rounded-xl p-12 lg:p-16 text-center transition-all duration-300 ${
        isDragging
          ? 'border-purple-600 bg-purple-50/50 shadow-lg shadow-purple-100 scale-[1.02]'
          : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50/30 bg-white shadow-sm'
      }`}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="space-y-6">
        <div
          className={`mx-auto w-16 h-16 text-purple-600 transition-transform duration-300 ${
            isDragging ? 'scale-110' : ''
          }`}
        >
          <UploadIcon />
        </div>
        <div>
          <p className="text-xl font-semibold text-gray-900 mb-1">
            {isDragging ? 'Drop files here' : 'Drag and drop multiple files here'}
          </p>
          <p className="text-sm text-gray-500 mt-2 mb-3">or</p>
          <label
            htmlFor="file-input"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg cursor-pointer text-white bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 font-medium text-sm shadow-md shadow-purple-200 hover:shadow-lg hover:shadow-purple-300 transition-all duration-200"
          >
            <PlusIcon />
            {multiple ? 'Browse files (multiple)' : 'Browse files'}
          </label>
          <input
            id="file-input"
            type="file"
            accept={accept}
            multiple={multiple}
            className="hidden"
            onChange={handleFileInput}
          />
        </div>
        <p className="text-xs text-gray-400 font-medium">
          {accept === 'application/pdf' ? 'Only PDF files are supported' : 'Select files'} • {multiple && 'Select or drag multiple files • '}Maximum file size: {maxFileSize / 1024 / 1024}MB per file
        </p>
      </div>
    </div>
  )
}

export default UploadZone

