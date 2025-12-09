import { useState, useCallback, useEffect, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout'
import { Button, FileCard, UploadZone, Alert } from '@/components/ui'

const TeacherUploadPDF = () => {
  const [files, setFiles] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState({})
  const [uploadProgress, setUploadProgress] = useState({})
  const [errorMessage, setErrorMessage] = useState(null)
  const progressIntervalsRef = useRef({})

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
    },
  })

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

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      file => {
        // Validate file type
        if (file.type !== 'application/pdf') {
          return false
        }
        // Validate file size (50MB max)
        const maxSize = 50 * 1024 * 1024
        if (file.size > maxSize) {
          setErrorMessage(`File "${file.name}" exceeds maximum size of 50MB`)
          setTimeout(() => setErrorMessage(null), 5000)
          return false
        }
        return true
      }
    )

    if (droppedFiles.length > 0) {
      // Filter out duplicate files (by name and size)
      const existingFileNames = new Set(files.map(f => `${f.name}-${f.size}`))
      const uniqueFiles = droppedFiles.filter(
        file => !existingFileNames.has(`${file.name}-${file.size}`)
      )

      if (uniqueFiles.length < droppedFiles.length) {
        const skippedCount = droppedFiles.length - uniqueFiles.length
        setErrorMessage(`${skippedCount} duplicate file(s) were skipped`)
        setTimeout(() => setErrorMessage(null), 5000)
      }

      if (uniqueFiles.length > 0) {
        const newFiles = uniqueFiles.map(file => ({
          id: `${Date.now()}-${Math.random()}-${file.name}`,
          file,
          name: file.name,
          size: file.size,
        }))
        setFiles(prev => [...prev, ...newFiles])
      }
    }
  }, [files])

  const handleFileSelect = useCallback((selectedFiles) => {
    // Filter out duplicate files (by name and size)
    const existingFileNames = new Set(files.map(f => `${f.name}-${f.size}`))
    const uniqueFiles = selectedFiles.filter(
      file => !existingFileNames.has(`${file.name}-${file.size}`)
    )

    if (uniqueFiles.length < selectedFiles.length) {
      const skippedCount = selectedFiles.length - uniqueFiles.length
      setErrorMessage(`${skippedCount} duplicate file(s) were skipped`)
      setTimeout(() => setErrorMessage(null), 5000)
    }

    if (uniqueFiles.length > 0) {
      const newFiles = uniqueFiles.map(file => ({
        id: `${Date.now()}-${Math.random()}-${file.name}`,
        file,
        name: file.name,
        size: file.size,
      }))
      setFiles(prev => [...prev, ...newFiles])
    }
  }, [files])

  const handleRemoveFile = useCallback((id) => {
    setFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id)
      if (fileToRemove) {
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
        if (progressIntervalsRef.current[fileToRemove.name]) {
          clearInterval(progressIntervalsRef.current[fileToRemove.name])
          delete progressIntervalsRef.current[fileToRemove.name]
        }
      }
      return prev.filter(f => f.id !== id)
    })
  }, [])

  const handleUpload = useCallback(async () => {
    if (files.length === 0) return

    // Clear any previous error messages
    setErrorMessage(null)

    // Get files that need to be uploaded (not already successful)
    const filesToUpload = files.filter(
      fileItem => uploadStatus[fileItem.name]?.status !== 'success'
    )

    if (filesToUpload.length === 0) return

    // Upload all files - they will be handled by the mutation callbacks
    // Files are uploaded in parallel for better performance
    // Each file's status is tracked individually
    filesToUpload.forEach((fileItem) => {
      setUploadStatus(prev => ({
        ...prev,
        [fileItem.name]: { status: 'uploading', message: 'Uploading...' }
      }))

      // Simulate progress for better UX (replace with actual progress tracking when backend supports it)
      let progress = 0
      const progressInterval = setInterval(() => {
        progress += Math.random() * 30
        if (progress >= 90) {
          clearInterval(progressInterval)
        } else {
          setUploadProgress(prev => ({
            ...prev,
            [fileItem.name]: Math.min(progress, 90)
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
        }
      })
    })
  }, [files, uploadMutation, uploadStatus])

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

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
      {/* Error Alert */}
      {errorMessage && (
        <div className="mb-6">
          <Alert variant="error" title="Error">
            {errorMessage}
          </Alert>
        </div>
      )}

      {/* Upload Zone */}
      <UploadZone
        isDragging={isDragging}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onFileSelect={handleFileSelect}
        accept="application/pdf"
        multiple={true}
      />

      {/* File List */}
      {hasFiles && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Selected Files
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {files.length} {files.length === 1 ? 'file' : 'files'} • Total size: {formatFileSize(totalSize)}
                {uploadingCount > 0 && (
                  <span className="ml-2 text-blue-600 font-medium">
                    • {uploadingCount} uploading
                  </span>
                )}
                {uploadedCount > 0 && uploadedCount < files.length && (
                  <span className="ml-2 text-green-600 font-medium">
                    • {uploadedCount} uploaded
                  </span>
                )}
                {errorCount > 0 && (
                  <span className="ml-2 text-red-600 font-medium">
                    • {errorCount} failed
                  </span>
                )}
              </p>
            </div>
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
              {files.length} {files.length === 1 ? 'file' : 'files'}
            </span>
          </div>
          <div className="max-h-[600px] overflow-y-auto space-y-3 pr-2">
            {files.map((fileItem) => (
              <FileCard
                key={fileItem.id}
                name={fileItem.name}
                size={fileItem.size}
                status={uploadStatus[fileItem.name]}
                progress={uploadProgress[fileItem.name]}
                onRemove={() => handleRemoveFile(fileItem.id)}
                formatFileSize={formatFileSize}
              />
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {hasFiles && (
        <div className="mt-8 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            size="md"
            onClick={() => {
              // Clear all intervals
              Object.values(progressIntervalsRef.current).forEach(interval => {
                if (interval) clearInterval(interval)
              })
              progressIntervalsRef.current = {}
              setFiles([])
              setUploadStatus({})
              setUploadProgress({})
              setErrorMessage(null)
            }}
          >
            Clear all
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={handleUpload}
            disabled={uploadMutation.isPending || allUploaded}
            loading={uploadMutation.isPending}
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
        </div>
      )}

      {/* Success Message */}
      {allUploaded && (
        <div className="mt-6">
          <Alert variant="success" title="Upload Complete">
            All files have been successfully uploaded.
          </Alert>
        </div>
      )}

      {/* Error Files Warning */}
      {errorCount > 0 && !uploadMutation.isPending && (
        <div className="mt-6">
          <Alert variant="warning" title="Some files failed to upload">
            {errorCount} file{errorCount > 1 ? 's' : ''} could not be uploaded. Please check the file list and try uploading again.
          </Alert>
        </div>
      )}
    </PageLayout>
  )
}

export default TeacherUploadPDF
