import { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout'
import { Button, FileCard, UploadZone, useToast, FileCardSkeleton, EmptyState, Tooltip, Table } from '@/components/ui'
import { useTheme } from '@/contexts/ThemeContext'

const TeacherUploadPDF = () => {
  const { theme } = useTheme()
  const [files, setFiles] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState({})
  const [uploadProgress, setUploadProgress] = useState({})
  const [uploadSpeed, setUploadSpeed] = useState({}) // MB/s per file
  const [uploadTimeRemaining, setUploadTimeRemaining] = useState({}) // seconds remaining
  const [validationErrors, setValidationErrors] = useState({})
  const [selectedFileId, setSelectedFileId] = useState(null)
  const [selectedFileIds, setSelectedFileIds] = useState(new Set()) // For bulk selection
  const [viewMode, setViewMode] = useState('table') // 'table', 'list', or 'grid'
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('') // For file search
  const [sortBy, setSortBy] = useState('name') // 'name', 'size', 'date'
  const [sortOrder, setSortOrder] = useState('asc') // 'asc' or 'desc'
  const [deletedFiles, setDeletedFiles] = useState([]) // For undo functionality
  const [previewFile, setPreviewFile] = useState(null) // File to preview
  const [filterStatus, setFilterStatus] = useState('all') // 'all', 'uploaded', 'uploading', 'error'
  const [showShortcuts, setShowShortcuts] = useState(false) // Keyboard shortcuts menu
  const fileInputRef = useRef(null)
  const progressIntervalsRef = useRef({})
  const uploadStartTimeRef = useRef({})
  const uploadStartProgressRef = useRef({})
  const { showToast } = useToast()

  // Upload mutation using TanStack Query
  const uploadMutation = useMutation({
    mutationFn: async (file) => {
      const formData = new FormData()
      formData.append('pdf', file)

      // TODO: Replace with actual backend API endpoint
      const response = await fetch('/api/teacher/upload-pdf', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = 'Upload failed'
        try {
          const errorData = await response.json()
          errorMessage = errorData.message || errorData.error || errorMessage
        } catch {
          // If response is not JSON, use status text
          errorMessage = response.statusText || errorMessage
        }
        throw new Error(errorMessage)
      }

      return response.json()
    },
    onSuccess: (data, file) => {
      setUploadStatus(prev => ({
        ...prev,
        [file.name]: { status: 'success', message: 'Uploaded successfully' }
      }))
      setUploadProgress(prev => {
        const newProgress = { ...prev }
        delete newProgress[file.name]
        return newProgress
      })
      // Clear progress interval
      if (progressIntervalsRef.current[file.name]) {
        clearInterval(progressIntervalsRef.current[file.name])
        delete progressIntervalsRef.current[file.name]
      }
      showToast({
        variant: 'success',
        title: 'Upload Successful',
        message: `${file.name} has been uploaded successfully.`,
      })
    },
    onError: (error, file) => {
      const errorMsg = error?.message || 'Upload failed. Please try again.'
      setUploadStatus(prev => ({
        ...prev,
        [file.name]: { status: 'error', message: errorMsg }
      }))
      setUploadProgress(prev => {
        const newProgress = { ...prev }
        delete newProgress[file.name]
        return newProgress
      })
      // Clear progress interval
      if (progressIntervalsRef.current[file.name]) {
        clearInterval(progressIntervalsRef.current[file.name])
        delete progressIntervalsRef.current[file.name]
      }
      showToast({
        variant: 'error',
        title: 'Upload Failed',
        message: `${file.name}: ${errorMsg}`,
      })
    },
  })

  // File validation function
  const validateFile = useCallback((file) => {
    const errors = []
    
    // Check file type
    if (file.type !== 'application/pdf') {
      errors.push('Only PDF files are supported')
    }
    
    // Check file size (50MB max)
    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      errors.push(`File size exceeds maximum of 50MB (current: ${(file.size / 1024 / 1024).toFixed(2)}MB)`)
    }
    
    // Check if file is empty
    if (file.size === 0) {
      errors.push('File is empty')
    }
    
    return errors
  }, [])


  // Cleanup intervals on unmount
  useEffect(() => {
    return () => {
      Object.values(progressIntervalsRef.current).forEach(interval => {
        if (interval) clearInterval(interval)
      })
    }
  }, [])

  const handleDragEnter = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    // Only set dragging to false if we're leaving the drop zone itself
    // (not just moving to a child element)
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false)
    }
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    const validationResults = {}
    const validFiles = []
    const invalidFiles = []

    droppedFiles.forEach(file => {
      const errors = validateFile(file)
      if (errors.length > 0) {
        validationResults[file.name] = errors
        invalidFiles.push(file)
      } else {
        validFiles.push(file)
      }
    })

    // Show validation errors for invalid files
    invalidFiles.forEach(file => {
      showToast({
        variant: 'error',
        title: 'Invalid File',
        message: `${file.name}: ${validationResults[file.name].join(', ')}`,
      })
    })

    if (validFiles.length > 0) {
      // Filter out duplicate files (by name and size)
      const existingFileNames = new Set(files.map(f => `${f.name}-${f.size}`))
      const uniqueFiles = validFiles.filter(
        file => !existingFileNames.has(`${file.name}-${file.size}`)
      )

      if (uniqueFiles.length < validFiles.length) {
        const skippedCount = validFiles.length - uniqueFiles.length
        showToast({
          variant: 'warning',
          title: 'Duplicate Files',
          message: `${skippedCount} duplicate file(s) were skipped`,
        })
      }

      if (uniqueFiles.length > 0) {
        const timestamp = Date.now()
        const newFiles = uniqueFiles.map(file => ({
          id: `${timestamp}-${Math.random()}-${file.name}`,
          file,
          name: file.name,
          size: file.size,
          uploadedAt: timestamp, // Track upload timestamp for metadata
        }))
        setFiles(prev => [...prev, ...newFiles])
        setValidationErrors(prev => ({ ...prev, ...validationResults }))
        showToast({
          variant: 'success',
          title: 'Files Added',
          message: `${uniqueFiles.length} file(s) added successfully`,
        })
      }
    }
  }, [files, validateFile, showToast])

  const handleFileSelect = useCallback((selectedFiles) => {
    const validationResults = {}
    const validFiles = []
    const invalidFiles = []

    selectedFiles.forEach(file => {
      const errors = validateFile(file)
      if (errors.length > 0) {
        validationResults[file.name] = errors
        invalidFiles.push(file)
      } else {
        validFiles.push(file)
      }
    })

    // Show validation errors for invalid files
    invalidFiles.forEach(file => {
      showToast({
        variant: 'error',
        title: 'Invalid File',
        message: `${file.name}: ${validationResults[file.name].join(', ')}`,
      })
    })

    if (validFiles.length > 0) {
      // Filter out duplicate files (by name and size)
      const existingFileNames = new Set(files.map(f => `${f.name}-${f.size}`))
      const uniqueFiles = validFiles.filter(
        file => !existingFileNames.has(`${file.name}-${file.size}`)
      )

      if (uniqueFiles.length < validFiles.length) {
        const skippedCount = validFiles.length - uniqueFiles.length
        showToast({
          variant: 'warning',
          title: 'Duplicate Files',
          message: `${skippedCount} duplicate file(s) were skipped`,
        })
      }

      if (uniqueFiles.length > 0) {
        const timestamp = Date.now()
        const newFiles = uniqueFiles.map(file => ({
          id: `${timestamp}-${Math.random()}-${file.name}`,
          file,
          name: file.name,
          size: file.size,
          uploadedAt: timestamp, // Track upload timestamp for metadata
        }))
        setFiles(prev => [...prev, ...newFiles])
        setValidationErrors(prev => ({ ...prev, ...validationResults }))
        showToast({
          variant: 'success',
          title: 'Files Added',
          message: `${uniqueFiles.length} file(s) added successfully`,
        })
      }
    }
  }, [files, validateFile, showToast])

  const handleRemoveFile = useCallback((id, showUndo = true) => {
    const fileToRemove = files.find(f => f.id === id)
    
    if (fileToRemove) {
      // Store for undo if enabled
      if (showUndo) {
        setDeletedFiles(prevDeleted => [...prevDeleted, {
          ...fileToRemove,
          deletedAt: Date.now(),
          uploadStatus: uploadStatus[fileToRemove.name],
          uploadProgress: uploadProgress[fileToRemove.name],
        }])
      }
      
      // Remove file from list
      setFiles(prev => prev.filter(f => f.id !== id))
      
      // Clear upload status
      setUploadStatus(prevStatus => {
        const newStatus = { ...prevStatus }
        delete newStatus[fileToRemove.name]
        return newStatus
      })
      // Clear progress and interval
      setUploadProgress(prevProgress => {
        const newProgress = { ...prevProgress }
        delete newProgress[fileToRemove.name]
        return newProgress
      })
      // Clear speed and time tracking
      setUploadSpeed(prev => {
        const newSpeed = { ...prev }
        delete newSpeed[fileToRemove.name]
        return newSpeed
      })
      setUploadTimeRemaining(prev => {
        const newTime = { ...prev }
        delete newTime[fileToRemove.name]
        return newTime
      })
      delete uploadStartTimeRef.current[fileToRemove.name]
      delete uploadStartProgressRef.current[fileToRemove.name]
      // Clear validation errors
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[fileToRemove.name]
        return newErrors
      })
      if (progressIntervalsRef.current[fileToRemove.name]) {
        clearInterval(progressIntervalsRef.current[fileToRemove.name])
        delete progressIntervalsRef.current[fileToRemove.name]
      }
      
      // Show undo toast if enabled
      if (showUndo) {
        // Store file data for undo (capture current state)
        const fileDataForUndo = {
          ...fileToRemove,
          uploadStatus: uploadStatus[fileToRemove.name],
          uploadProgress: uploadProgress[fileToRemove.name],
        }
        
        showToast({
          variant: 'info',
          title: 'File Removed',
          message: `${fileToRemove.name} has been removed`,
          duration: 5000,
          onUndo: () => handleUndoDelete(fileDataForUndo),
        })
      }
    }
    
    if (selectedFileId === id) {
      setSelectedFileId(null)
    }
  }, [files, selectedFileId, uploadStatus, uploadProgress, showToast])

  // Undo delete functionality
  const handleUndoDelete = useCallback((fileData) => {
    // fileData can be either fileId or the full file object
    const fileToRestore = typeof fileData === 'string' 
      ? deletedFiles.find(f => f.id === fileData)
      : fileData
    
    if (fileToRestore) {
      // Restore file
      setFiles(prev => {
        // Check if file already exists (prevent duplicates)
        if (prev.find(f => f.id === fileToRestore.id)) {
          return prev
        }
        return [...prev, {
          id: fileToRestore.id,
          name: fileToRestore.name,
          size: fileToRestore.size,
          file: fileToRestore.file,
          uploadedAt: fileToRestore.uploadedAt,
        }]
      })
      
      // Restore status if it existed
      if (fileToRestore.uploadStatus) {
        setUploadStatus(prev => ({
          ...prev,
          [fileToRestore.name]: fileToRestore.uploadStatus,
        }))
      }
      
      // Restore progress if it existed
      if (fileToRestore.uploadProgress !== undefined) {
        setUploadProgress(prev => ({
          ...prev,
          [fileToRestore.name]: fileToRestore.uploadProgress,
        }))
      }
      
      // Remove from deleted files
      setDeletedFiles(prev => prev.filter(f => f.id !== fileToRestore.id))
      
      showToast({
        variant: 'success',
        title: 'File Restored',
        message: `${fileToRestore.name} has been restored`,
      })
    }
  }, [deletedFiles, showToast])

  // Keyboard shortcuts - moved here so handleRemoveFile is available
  useEffect(() => {
    const handleKeyDown = (e) => {
      // ? to show shortcuts menu
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        e.preventDefault()
        setShowShortcuts(prev => !prev)
      }
      // Ctrl/Cmd + K to open file picker
      else if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        if (fileInputRef.current) {
          fileInputRef.current.click()
        }
      }
      // Delete key to remove selected file
      else if (e.key === 'Delete' && selectedFileId) {
        e.preventDefault()
        const fileToRemove = files.find(f => f.id === selectedFileId)
        if (fileToRemove) {
          handleRemoveFile(selectedFileId)
        }
        setSelectedFileId(null)
      }
      // Escape to deselect or close shortcuts
      else if (e.key === 'Escape') {
        if (showShortcuts) {
          setShowShortcuts(false)
        } else {
          setSelectedFileId(null)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedFileId, showShortcuts, files, handleRemoveFile])

  // Download file functionality
  const handleDownloadFile = useCallback((fileItem) => {
    if (fileItem.file) {
      // If we have the original file object, create download link
      const url = URL.createObjectURL(fileItem.file)
      const a = document.createElement('a')
      a.href = url
      a.download = fileItem.name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } else {
      // If file is from backend, you'll need to fetch it
      showToast({
        variant: 'info',
        title: 'Download',
        message: 'File download will be available after backend integration',
      })
    }
  }, [showToast])

  const handleUpload = useCallback(async () => {
    if (files.length === 0) return

    // Validate all files before upload
    const filesWithErrors = files.filter(fileItem => {
      const errors = validateFile(fileItem.file)
      if (errors.length > 0) {
        setValidationErrors(prev => ({
          ...prev,
          [fileItem.name]: errors
        }))
        return true
      }
      return false
    })

    if (filesWithErrors.length > 0) {
      showToast({
        variant: 'error',
        title: 'Validation Failed',
        message: `${filesWithErrors.length} file(s) have validation errors. Please remove them before uploading.`,
      })
      return
    }

    // Get files that need to be uploaded (not already successful)
    const filesToUpload = files.filter(
      fileItem => uploadStatus[fileItem.name]?.status !== 'success'
    )

    if (filesToUpload.length === 0) {
      showToast({
        variant: 'info',
        title: 'All Files Uploaded',
        message: 'All files have already been uploaded successfully.',
      })
      return
    }

    showToast({
      variant: 'info',
      title: 'Upload Started',
      message: `Uploading ${filesToUpload.length} file(s)...`,
    })

    // Upload all files - they will be handled by the mutation callbacks
    // Files are uploaded in parallel for better performance
    // Each file's status is tracked individually
    filesToUpload.forEach((fileItem) => {
      setUploadStatus(prev => ({
        ...prev,
        [fileItem.name]: { status: 'uploading', message: 'Uploading...' }
      }))

      // Initialize upload tracking
      const fileSizeMB = fileItem.size / (1024 * 1024)
      uploadStartTimeRef.current[fileItem.name] = Date.now()
      uploadStartProgressRef.current[fileItem.name] = 0

      // Simulate progress for better UX (replace with actual progress tracking when backend supports it)
      let progress = 0
      const progressInterval = setInterval(() => {
        const now = Date.now()
        const elapsed = (now - uploadStartTimeRef.current[fileItem.name]) / 1000 // seconds
        const previousProgress = uploadStartProgressRef.current[fileItem.name]
        
        progress += Math.random() * 30
        if (progress >= 90) {
          clearInterval(progressInterval)
        } else {
          const currentProgress = Math.min(progress, 90)
          const progressDelta = currentProgress - previousProgress
          const progressDeltaMB = (progressDelta / 100) * fileSizeMB
          
          // Calculate speed (MB/s)
          if (elapsed > 0 && progressDelta > 0) {
            const speed = progressDeltaMB / (elapsed / 1000) // MB per second
            setUploadSpeed(prev => ({
              ...prev,
              [fileItem.name]: speed
            }))
            
            // Calculate time remaining
            const remainingProgress = 100 - currentProgress
            const remainingMB = (remainingProgress / 100) * fileSizeMB
            if (speed > 0) {
              const timeRemaining = remainingMB / speed
              setUploadTimeRemaining(prev => ({
                ...prev,
                [fileItem.name]: Math.max(0, timeRemaining)
              }))
            }
          }
          
          uploadStartProgressRef.current[fileItem.name] = currentProgress
          setUploadProgress(prev => ({
            ...prev,
            [fileItem.name]: currentProgress
          }))
        }
      }, 200)

      // Store interval reference for cleanup
      progressIntervalsRef.current[fileItem.name] = progressInterval

      uploadMutation.mutate(fileItem.file, {
        onSettled: () => {
          if (progressIntervalsRef.current[fileItem.name]) {
            clearInterval(progressIntervalsRef.current[fileItem.name])
            delete progressIntervalsRef.current[fileItem.name]
          }
          // Clear speed and time tracking
          setUploadSpeed(prev => {
            const newSpeed = { ...prev }
            delete newSpeed[fileItem.name]
            return newSpeed
          })
          setUploadTimeRemaining(prev => {
            const newTime = { ...prev }
            delete newTime[fileItem.name]
            return newTime
          })
          delete uploadStartTimeRef.current[fileItem.name]
          delete uploadStartProgressRef.current[fileItem.name]
        }
      })
    })
  }, [files, uploadMutation, uploadStatus, validateFile, showToast])

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  // Filter and sort files
  const filteredAndSortedFiles = useMemo(() => {
    let filtered = files

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(file => 
        file.name.toLowerCase().includes(query)
      )
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(file => {
        const status = uploadStatus[file.name]?.status
        switch (filterStatus) {
          case 'uploaded':
            return status === 'success'
          case 'uploading':
            return status === 'uploading'
          case 'error':
            return status === 'error'
          default:
            return true
        }
      })
    }

    // Apply sorting
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name)
          break
        case 'size':
          comparison = (a.size || 0) - (b.size || 0)
          break
        case 'date':
          comparison = (a.uploadedAt || 0) - (b.uploadedAt || 0)
          break
        default:
          comparison = 0
      }
      
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return sorted
  }, [files, searchQuery, sortBy, sortOrder, filterStatus, uploadStatus])

  const allUploaded = files.length > 0 && files.every(
    fileItem => uploadStatus[fileItem.name]?.status === 'success'
  )

  const hasFiles = files.length > 0
  const totalSize = files.reduce((sum, file) => sum + (file?.size || 0), 0)
  const uploadedCount = files.filter(
    fileItem => uploadStatus[fileItem.name]?.status === 'success'
  ).length
  const uploadingCount = files.filter(
    fileItem => uploadStatus[fileItem.name]?.status === 'uploading'
  ).length
  const errorCount = files.filter(
    fileItem => uploadStatus[fileItem.name]?.status === 'error'
  ).length

  const pageIcon = (
    <svg
      className="w-6 h-6 text-white"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  )

  return (
    <PageLayout
      title="Upload Notes"
      subtitle="Upload your course materials and reference documents. You can select multiple PDF files at once."
      icon={pageIcon}
    >
      {/* Upload Zone */}
      <div
        role="region"
        aria-label="File upload area"
        aria-describedby="upload-instructions"
      >
        <div id="upload-instructions" className="sr-only">
          Drag and drop PDF files here or use the browse button. Maximum file size is 50MB per file.
          Press Ctrl+K or Cmd+K to open file picker. Press Delete to remove selected files.
        </div>
        <UploadZone
          isDragging={isDragging}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onFileSelect={handleFileSelect}
          accept="application/pdf"
          multiple={true}
          fileInputRef={fileInputRef}
        />
      </div>

      {/* Empty State */}
      {!hasFiles && !isLoading && (
        <div className="mt-12">
          <EmptyState />
        </div>
      )}

      {/* Loading Skeleton - Show when files are being processed */}
      {isLoading && (
        <div className="mt-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <div className="h-7 sm:h-8 w-48 bg-gray-200 rounded animate-skeleton-pulse mb-2"></div>
              <div className="h-4 w-64 bg-gray-200 rounded animate-skeleton-pulse"></div>
            </div>
            <div className="h-6 w-20 bg-gray-200 rounded-full animate-skeleton-pulse self-start sm:self-auto"></div>
          </div>
          <div className="space-y-4">
            <FileCardSkeleton />
            <FileCardSkeleton />
          </div>
        </div>
      )}

      {/* File List - Full Width */}
      {hasFiles && !isLoading && (
        <div className="mt-12 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className={`text-xl sm:text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-950'}`}>
                  Selected Files
                </h2>
                {selectedFileIds.size > 0 && (
                  <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full text-sm font-medium">
                    {selectedFileIds.size} selected
                  </span>
                )}
              </div>
              <p className={`text-xs sm:text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-800'}`}>
                {files.length} {files.length === 1 ? 'file' : 'files'} • Total size: {formatFileSize(totalSize)}
                {uploadingCount > 0 && (
                  <span className="ml-2 text-blue-600 dark:text-blue-400 font-medium">
                    • {uploadingCount} uploading
                  </span>
                )}
                {uploadedCount > 0 && uploadedCount < files.length && (
                  <span className="ml-2 text-green-600 dark:text-green-400 font-medium">
                    • {uploadedCount} uploaded
                  </span>
                )}
                {errorCount > 0 && (
                  <span className="ml-2 text-red-600 dark:text-red-400 font-medium">
                    • {errorCount} failed
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {/* Search and Sort Controls */}
              <div className="flex items-center gap-2">
                {/* Search Input */}
                <Tooltip content="Search files by name" position="bottom">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search files..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`pl-10 pr-4 py-2 text-sm rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                        theme === 'dark'
                          ? 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500'
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                      }`}
                    />
                  <svg
                    className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  </div>
                </Tooltip>
                
                {/* Sort Dropdown */}
                <Tooltip content="Sort files by name, size, or date" position="bottom">
                  <div className="relative">
                    <select
                      value={`${sortBy}-${sortOrder}`}
                      onChange={(e) => {
                        const [newSortBy, newSortOrder] = e.target.value.split('-')
                        setSortBy(newSortBy)
                        setSortOrder(newSortOrder)
                      }}
                      className={`pl-8 pr-4 py-2 text-sm rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer ${
                        theme === 'dark'
                          ? 'bg-gray-800 border-gray-700 text-gray-100'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                    <option value="name-asc">Name (A-Z)</option>
                    <option value="name-desc">Name (Z-A)</option>
                    <option value="size-asc">Size (Smallest)</option>
                    <option value="size-desc">Size (Largest)</option>
                    <option value="date-asc">Date (Oldest)</option>
                    <option value="date-desc">Date (Newest)</option>
                  </select>
                  <svg
                    className={`absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 pointer-events-none ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                  </div>
                </Tooltip>
                
                {/* Advanced Filters */}
                <Tooltip content="Filter by upload status" position="bottom">
                  <div className="relative">
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className={`pl-8 pr-4 py-2 text-sm rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer ${
                        theme === 'dark'
                          ? 'bg-gray-800 border-gray-700 text-gray-100'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="all">All Files</option>
                      <option value="uploaded">Uploaded</option>
                      <option value="uploading">Uploading</option>
                      <option value="error">Errors</option>
                    </select>
                    <svg
                      className={`absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 pointer-events-none ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </Tooltip>
              </div>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="px-3 sm:px-4 py-1 sm:py-1.5 bg-gradient-to-r from-purple-100 to-purple-200 dark:from-purple-900 dark:to-purple-800 text-purple-700 dark:text-purple-300 rounded-full text-xs sm:text-sm font-semibold border border-purple-200 dark:border-purple-700 shadow-sm">
                {files.length} {files.length === 1 ? 'file' : 'files'}
              </span>
              {/* Keyboard Shortcuts Button */}
              <Tooltip content="Keyboard shortcuts (Press ?)" position="bottom">
                <button
                  onClick={() => setShowShortcuts(true)}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'text-gray-400 hover:text-purple-400 hover:bg-gray-700'
                      : 'text-gray-500 hover:text-purple-600 hover:bg-gray-100'
                  }`}
                  aria-label="Show keyboard shortcuts"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
              </Tooltip>
              {/* Table/List/Grid View Toggle */}
              <div className={`flex items-center gap-1 rounded-lg p-1 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                <Tooltip content="Table view" position="bottom">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`p-1.5 rounded transition-colors ${
                      viewMode === 'table'
                        ? theme === 'dark'
                          ? 'bg-gray-700 text-purple-400 shadow-sm'
                          : 'bg-white text-purple-600 shadow-sm'
                        : theme === 'dark'
                          ? 'text-gray-400 hover:text-gray-300'
                          : 'text-gray-500 hover:text-gray-700'
                    }`}
                    aria-label="Table view"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </Tooltip>
                <Tooltip content="Card view" position="bottom">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded transition-colors ${
                      viewMode === 'list'
                        ? theme === 'dark'
                          ? 'bg-gray-700 text-purple-400 shadow-sm'
                          : 'bg-white text-purple-600 shadow-sm'
                        : theme === 'dark'
                          ? 'text-gray-400 hover:text-gray-300'
                          : 'text-gray-500 hover:text-gray-700'
                    }`}
                    aria-label="Card view"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                </Tooltip>
                <Tooltip content="Grid view" position="bottom">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded transition-colors ${
                      viewMode === 'grid'
                        ? theme === 'dark'
                          ? 'bg-gray-700 text-purple-400 shadow-sm'
                          : 'bg-white text-purple-600 shadow-sm'
                        : theme === 'dark'
                          ? 'text-gray-400 hover:text-gray-300'
                          : 'text-gray-500 hover:text-gray-700'
                    }`}
                    aria-label="Grid view"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                </Tooltip>
              </div>
            </div>
          </div>
          {/* Bulk Actions Bar */}
          {selectedFileIds.size > 0 && (
            <div className={`mb-4 p-4 border rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
              theme === 'dark'
                ? 'bg-purple-900/20 border-purple-800'
                : 'bg-purple-50 border-purple-200'
            }`}>
              <span className={`text-sm font-medium ${
                theme === 'dark' ? 'text-purple-300' : 'text-purple-900'
              }`}>
                {selectedFileIds.size} file{selectedFileIds.size > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <Tooltip content="Remove all selected files" position="top">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      selectedFileIds.forEach(id => {
                        handleRemoveFile(id)
                      })
                      setSelectedFileIds(new Set())
                    }}
                  >
                    Remove Selected
                  </Button>
                </Tooltip>
                <Tooltip content="Deselect all files" position="top">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedFileIds(new Set())}
                  >
                    Clear Selection
                  </Button>
                </Tooltip>
              </div>
            </div>
          )}
          
          {/* Table View - Full Width */}
          {viewMode === 'table' && (
            <div className="relative overflow-x-auto -mx-4 sm:-mx-6 lg:-mx-8">
              <div className="px-4 sm:px-6 lg:px-8">
                <Table className={`mb-4 relative overflow-visible rounded-md ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}>
                <Table.Head>
                  <Table.HeadCell className="w-12">
                    <input
                      type="checkbox"
                      checked={selectedFileIds.size === filteredAndSortedFiles.length && filteredAndSortedFiles.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFileIds(new Set(filteredAndSortedFiles.map(f => f.id)))
                        } else {
                          setSelectedFileIds(new Set())
                        }
                      }}
                      className="w-4 h-4 rounded cursor-pointer"
                      aria-label="Select all files"
                    />
                  </Table.HeadCell>
                  <Table.HeadCell>File Name</Table.HeadCell>
                  <Table.HeadCell>Size</Table.HeadCell>
                  <Table.HeadCell>Status</Table.HeadCell>
                  <Table.HeadCell>Upload Date</Table.HeadCell>
                  <Table.HeadCell className="min-w-[150px] sticky right-0 bg-white dark:bg-gray-800 z-10">
                    Actions
                  </Table.HeadCell>
                </Table.Head>
                <Table.Body className="divide-y">
                  {filteredAndSortedFiles.length === 0 ? (
                    <Table.Row>
                      <Table.Cell colSpan={6} className="text-center py-8">
                        <EmptyState />
                      </Table.Cell>
                    </Table.Row>
                  ) : (
                    filteredAndSortedFiles.map((fileItem) => {
                      const isBulkSelected = selectedFileIds.has(fileItem.id)
                      const status = uploadStatus[fileItem.name]?.status
                      const progress = uploadProgress[fileItem.name]
                      const isUploading = status === 'uploading'
                      const isSuccess = status === 'success'
                      const isError = status === 'error'
                      
                      const getStatusColor = () => {
                        if (isSuccess) return 'text-green-600 dark:text-green-400'
                        if (isError) return 'text-red-600 dark:text-red-400'
                        if (isUploading) return 'text-blue-600 dark:text-blue-400'
                        return 'text-gray-500 dark:text-gray-400'
                      }
                      
                      const getStatusText = () => {
                        if (isSuccess) return 'Uploaded'
                        if (isError) return 'Error'
                        if (isUploading) return 'Uploading'
                        return 'Pending'
                      }
                      
                      return (
                        <Table.Row 
                          key={fileItem.id}
                          className={`${isBulkSelected ? 'bg-purple-50 dark:bg-purple-900/20' : ''}`}
                        >
                          <Table.Cell>
                            <input
                              type="checkbox"
                              checked={isBulkSelected}
                              onChange={(e) => {
                                e.stopPropagation()
                                const newSet = new Set(selectedFileIds)
                                if (e.target.checked) {
                                  newSet.add(fileItem.id)
                                } else {
                                  newSet.delete(fileItem.id)
                                }
                                setSelectedFileIds(newSet)
                              }}
                              className="w-4 h-4 rounded cursor-pointer"
                              aria-label={`Select ${fileItem.name}`}
                            />
                          </Table.Cell>
                          <Table.Cell>
                            <div className="flex items-center gap-2">
                              <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                              </svg>
                              <span className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>
                                {fileItem.name}
                              </span>
                            </div>
                            {isUploading && progress !== undefined && (
                              <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                                <div 
                                  className="bg-blue-600 h-1.5 rounded-full transition-all"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            )}
                          </Table.Cell>
                          <Table.Cell className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                            {formatFileSize(fileItem.size)}
                          </Table.Cell>
                          <Table.Cell>
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${
                                isSuccess ? 'bg-green-500' : 
                                isError ? 'bg-red-500' : 
                                isUploading ? 'bg-blue-500' : 
                                'bg-gray-400'
                              }`} />
                              <span className={getStatusColor()}>
                                {getStatusText()}
                              </span>
                            </div>
                          </Table.Cell>
                          <Table.Cell className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                            {fileItem.uploadedAt ? (
                              <>
                                {new Date(fileItem.uploadedAt).toLocaleDateString()}
                                <br />
                                <span className="text-xs">
                                  {new Date(fileItem.uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </>
                            ) : '-'}
                          </Table.Cell>
                          <Table.Cell className="sticky right-0 bg-white dark:bg-gray-800 z-10">
                            <div className="relative z-50 flex items-center gap-2">
                              <Tooltip content="Preview PDF" position="top">
                                <button
                                  onClick={() => setPreviewFile(fileItem)}
                                  className={`p-1.5 rounded transition-colors ${
                                    theme === 'dark'
                                      ? 'text-gray-400 hover:text-purple-400 hover:bg-purple-900/30'
                                      : 'text-gray-500 hover:text-purple-600 hover:bg-purple-50'
                                  }`}
                                  aria-label={`Preview ${fileItem.name}`}
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                </button>
                              </Tooltip>
                              <Tooltip content="Download file" position="top">
                                <button
                                  onClick={() => handleDownloadFile(fileItem)}
                                  className={`p-1.5 rounded transition-colors ${
                                    theme === 'dark'
                                      ? 'text-gray-400 hover:text-blue-400 hover:bg-blue-900/30'
                                      : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'
                                  }`}
                                  aria-label={`Download ${fileItem.name}`}
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                  </svg>
                                </button>
                              </Tooltip>
                              <Tooltip content="Remove file" position="top">
                                <button
                                  onClick={() => handleRemoveFile(fileItem.id)}
                                  className={`p-1.5 rounded transition-colors ${
                                    theme === 'dark'
                                      ? 'text-gray-400 hover:text-red-400 hover:bg-red-900/30'
                                      : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
                                  }`}
                                  aria-label={`Remove ${fileItem.name}`}
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </Tooltip>
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      )
                    })
                  )}
                </Table.Body>
              </Table>
              </div>
            </div>
          )}
          
          {/* Card/List/Grid View */}
          {(viewMode === 'list' || viewMode === 'grid') && (
            <div
              className={`max-h-[600px] overflow-y-auto pr-2 ${
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                  : 'space-y-4'
              }`}
              role="list"
              aria-label="Selected files list"
            >
            {filteredAndSortedFiles.map((fileItem) => {
              const isBulkSelected = selectedFileIds.has(fileItem.id)
              return (
                <div
                  key={fileItem.id}
                  role="listitem"
                  tabIndex={0}
                  onFocus={() => setSelectedFileId(fileItem.id)}
                  onBlur={() => {
                    // Only deselect if clicking outside
                    setTimeout(() => {
                      if (document.activeElement !== document.body) {
                        const focusedElement = document.activeElement
                        if (!focusedElement?.closest(`[data-file-id="${fileItem.id}"]`)) {
                          setSelectedFileId(null)
                        }
                      }
                    }, 100)
                  }}
                  data-file-id={fileItem.id}
                  className={`relative transition-all ${
                    selectedFileId === fileItem.id ? 'ring-2 ring-purple-500 rounded-xl' : ''
                  } ${isBulkSelected ? 'ring-2 ring-purple-500 rounded-xl' : ''}`}
                >
                  {/* Bulk Selection Checkbox */}
                  <div className="absolute top-2 left-2 z-10">
                    <input
                      type="checkbox"
                      checked={isBulkSelected}
                      onChange={(e) => {
                        e.stopPropagation()
                        const newSet = new Set(selectedFileIds)
                        if (e.target.checked) {
                          newSet.add(fileItem.id)
                        } else {
                          newSet.delete(fileItem.id)
                        }
                        setSelectedFileIds(newSet)
                      }}
                      className="w-5 h-5 rounded cursor-pointer focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                      aria-label={`Select ${fileItem.name}`}
                    />
                  </div>
                  <FileCard
                    name={fileItem.name}
                    size={fileItem.size}
                    status={uploadStatus[fileItem.name]}
                    progress={uploadProgress[fileItem.name]}
                    uploadSpeed={uploadSpeed[fileItem.name]}
                    timeRemaining={uploadTimeRemaining[fileItem.name]}
                    validationErrors={Array.isArray(validationErrors[fileItem.name]) ? validationErrors[fileItem.name] : undefined}
                    onRemove={() => handleRemoveFile(fileItem.id)}
                    formatFileSize={formatFileSize}
                    isSelected={selectedFileId === fileItem.id || isBulkSelected}
                    onPreview={() => setPreviewFile(fileItem)}
                    onDownload={() => handleDownloadFile(fileItem)}
                    uploadedAt={fileItem.uploadedAt}
                  />
                </div>
              )
            })}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      {hasFiles && (
        <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <Tooltip content="Remove all files from the list" position="top">
            <Button
              variant="secondary"
              size="md"
              className="w-full sm:w-auto"
              onClick={() => {
                // Clear all intervals
                Object.values(progressIntervalsRef.current).forEach(interval => {
                  if (interval) clearInterval(interval)
                })
                progressIntervalsRef.current = {}
                setFiles([])
                setUploadStatus({})
                setUploadProgress({})
                setUploadSpeed({})
                setUploadTimeRemaining({})
                setValidationErrors({})
                setSelectedFileId(null)
                uploadStartTimeRef.current = {}
                uploadStartProgressRef.current = {}
                showToast({
                  variant: 'info',
                  title: 'Cleared',
                  message: 'All files have been removed',
                })
              }}
              aria-label="Clear all files"
            >
              Clear all
            </Button>
          </Tooltip>
          <Tooltip 
            content={
              uploadMutation.isPending 
                ? 'Uploading files...' 
                : allUploaded 
                ? 'All files uploaded' 
                : `Upload ${files.length} file${files.length > 1 ? 's' : ''}`
            } 
            position="top"
          >
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              onClick={handleUpload}
              disabled={uploadMutation.isPending || allUploaded}
              loading={uploadMutation.isPending}
            aria-label={
              uploadMutation.isPending
                ? 'Uploading files'
                : allUploaded
                ? 'All files uploaded'
                : `Upload ${files.length} file${files.length > 1 ? 's' : ''}`
            }
            rightIcon={
              !uploadMutation.isPending && !allUploaded ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              ) : allUploaded ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : null
            }
          >
            {uploadMutation.isPending
              ? 'Uploading...'
              : allUploaded
              ? 'All Files Uploaded'
              : errorCount > 0
              ? `Retry Upload (${files.length - uploadedCount} remaining)`
              : `Upload ${files.length} File${files.length > 1 ? 's' : ''}`}
          </Button>
          </Tooltip>
        </div>
      )}

      {/* Preview Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className={`relative max-w-4xl w-full max-h-[90vh] rounded-xl shadow-2xl overflow-hidden ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className={`flex items-center justify-between p-4 border-b ${
              theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <div className="flex items-center gap-3">
                <svg className={`w-6 h-6 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
                <div>
                  <h3 className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                    {previewFile.name}
                  </h3>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {formatFileSize(previewFile.size)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDownloadFile(previewFile)}
                >
                  Download
                </Button>
                <button
                  onClick={() => setPreviewFile(null)}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  aria-label="Close preview"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            {/* PDF Preview */}
            <div className="relative w-full h-[calc(90vh-80px)] bg-gray-100 dark:bg-gray-900">
              {previewFile.file ? (
                <iframe
                  src={URL.createObjectURL(previewFile.file)}
                  className="w-full h-full border-0"
                  title={`Preview of ${previewFile.name}`}
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <svg className={`w-16 h-16 mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                    </svg>
                    <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Preview will be available after backend integration
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowShortcuts(false)}
        >
          <div 
            className={`max-w-2xl w-full rounded-xl shadow-2xl p-6 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                Keyboard Shortcuts
              </h3>
              <button
                onClick={() => setShowShortcuts(false)}
                className={`p-2 rounded-lg transition-colors ${
                  theme === 'dark'
                    ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                aria-label="Close shortcuts"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Open File Picker
                    </span>
                    <kbd className={`px-2 py-1 rounded text-xs font-mono ${
                      theme === 'dark' ? 'bg-gray-600 text-gray-200' : 'bg-gray-200 text-gray-700'
                    }`}>
                      Ctrl+K
                    </kbd>
                  </div>
                </div>
                <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Delete Selected File
                    </span>
                    <kbd className={`px-2 py-1 rounded text-xs font-mono ${
                      theme === 'dark' ? 'bg-gray-600 text-gray-200' : 'bg-gray-200 text-gray-700'
                    }`}>
                      Delete
                    </kbd>
                  </div>
                </div>
                <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Deselect / Close
                    </span>
                    <kbd className={`px-2 py-1 rounded text-xs font-mono ${
                      theme === 'dark' ? 'bg-gray-600 text-gray-200' : 'bg-gray-200 text-gray-700'
                    }`}>
                      Esc
                    </kbd>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  )
}

export default TeacherUploadPDF
