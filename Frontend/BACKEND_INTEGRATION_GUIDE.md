# Backend Integration Guide

This guide explains how to connect the frontend to your backend API when it's ready.

## 📋 Table of Contents
1. [API Configuration](#api-configuration)
2. [Required Backend Endpoints](#required-backend-endpoints)
3. [Integration Steps](#integration-steps)
4. [Data Structure](#data-structure)
5. [Testing](#testing)

---

## 🔧 API Configuration

### Step 1: Create API Config File

Create `src/config/api.js`:

```javascript
// API Base URL - Update this with your backend URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

// Helper function to build API URLs
export const apiUrl = (endpoint) => {
  // Remove leading slash from endpoint if present
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint
  return `${API_BASE_URL}/${cleanEndpoint}`
}

// Helper function for authenticated requests
export const apiRequest = async (endpoint, options = {}) => {
  const url = apiUrl(endpoint)
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  }
  
  // Add auth token if available (when you implement authentication)
  const token = localStorage.getItem('authToken') // or however you store tokens
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`
  }
  
  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  }
  
  const response = await fetch(url, config)
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || errorData.error || `HTTP ${response.status}: ${response.statusText}`)
  }
  
  return response.json()
}

export default {
  apiUrl,
  apiRequest,
}
```

### Step 2: Create Environment File

Create `.env` file in the `Frontend` directory:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

For production, create `.env.production`:

```env
VITE_API_BASE_URL=https://your-production-api.com/api
```

---

## 🔌 Required Backend Endpoints

Your backend needs to implement these endpoints:

### 1. Upload PDF File
```
POST /api/teacher/upload-pdf
Content-Type: multipart/form-data

Request Body:
- pdf: File (the PDF file)

Response (200 OK):
{
  "success": true,
  "fileId": "unique-file-id",
  "fileName": "example.pdf",
  "fileSize": 1024000,
  "message": "File uploaded successfully"
}
```

### 2. Get All Uploaded Files
```
GET /api/teacher/files

Response (200 OK):
{
  "success": true,
  "files": [
    {
      "id": "file-id-1",
      "name": "example1.pdf",
      "size": 1024000,
      "uploadedAt": "2024-01-15T10:30:00Z",
      "status": "uploaded" // or "processing", "ready", "error"
    },
    {
      "id": "file-id-2",
      "name": "example2.pdf",
      "size": 2048000,
      "uploadedAt": "2024-01-15T11:00:00Z",
      "status": "uploaded"
    }
  ]
}
```

### 3. Delete File
```
DELETE /api/teacher/files/:fileId

Response (200 OK):
{
  "success": true,
  "message": "File deleted successfully"
}
```

### 4. Get Upload Progress (Optional - for real-time progress)
```
GET /api/teacher/files/:fileId/progress

Response (200 OK):
{
  "fileId": "file-id-1",
  "progress": 75, // 0-100
  "uploadSpeed": 1.5, // MB/s
  "timeRemaining": 10 // seconds
}
```

---

## 🔄 Integration Steps

### Step 1: Update TeacherUploadPDF.jsx

**Location:** `src/pages/TeacherUploadPDF.jsx`

#### A. Import API config at the top:
```javascript
import { apiRequest } from '@/config/api'
import { useQuery } from '@tanstack/react-query'
```

#### B. Replace the upload mutation (around line 27-52):

**FIND THIS:**
```javascript
const uploadMutation = useMutation({
  mutationFn: async (file) => {
    const formData = new FormData()
    formData.append('pdf', file)

    // TODO: Replace with actual backend API endpoint
    const response = await fetch('/api/teacher/upload-pdf', {
      method: 'POST',
      body: formData,
    })
    // ... rest of code
  },
  // ...
})
```

**REPLACE WITH:**
```javascript
const uploadMutation = useMutation({
  mutationFn: async (file) => {
    const formData = new FormData()
    formData.append('pdf', file)

    // Use your API config
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
    const response = await fetch(`${API_BASE_URL}/teacher/upload-pdf`, {
      method: 'POST',
      body: formData,
      // Add auth header if needed
      headers: {
        // Don't set Content-Type for FormData, browser will set it with boundary
        ...(localStorage.getItem('authToken') && {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        })
      },
    })

    if (!response.ok) {
      let errorMessage = 'Upload failed'
      try {
        const errorData = await response.json()
        errorMessage = errorData.message || errorData.error || errorMessage
      } catch {
        errorMessage = response.statusText || errorMessage
      }
      throw new Error(errorMessage)
    }

    const data = await response.json()
    return { ...data, file } // Include original file for reference
  },
  // ... rest stays the same
})
```

#### C. Add query to load files on page load (add after uploadMutation):

```javascript
// Query to fetch uploaded files on component mount
const { data: savedFiles, isLoading: isLoadingFiles, refetch: refetchFiles } = useQuery({
  queryKey: ['teacher-files'],
  queryFn: async () => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
    const response = await fetch(`${API_BASE_URL}/teacher/files`, {
      headers: {
        ...(localStorage.getItem('authToken') && {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        })
      },
    })
    
    if (!response.ok) {
      throw new Error('Failed to load files')
    }
    
    const data = await response.json()
    return data.files || []
  },
  refetchOnWindowFocus: false,
})

// Sync saved files with local state when they load
useEffect(() => {
  if (savedFiles && savedFiles.length > 0) {
    // Convert backend file format to frontend format
    const formattedFiles = savedFiles.map((file) => ({
      id: file.id,
      name: file.name,
      size: file.size,
      file: null, // File object not available from backend
      uploadedAt: file.uploadedAt,
      status: file.status,
    }))
    
    setFiles(formattedFiles)
    
    // Set status for each file
    const statusMap = {}
    formattedFiles.forEach((file) => {
      statusMap[file.name] = {
        status: file.status === 'uploaded' ? 'success' : file.status,
        message: file.status === 'uploaded' ? 'Uploaded successfully' : file.status,
      }
    })
    setUploadStatus(statusMap)
  }
}, [savedFiles])
```

#### D. Update delete handler (find handleRemoveFile function):

**FIND THIS:**
```javascript
const handleRemoveFile = useCallback((fileId) => {
  // ... current implementation
}, [])
```

**ADD BACKEND CALL:**
```javascript
const handleRemoveFile = useCallback(async (fileId) => {
  try {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
    const response = await fetch(`${API_BASE_URL}/teacher/files/${fileId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(localStorage.getItem('authToken') && {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        })
      },
    })
    
    if (!response.ok) {
      throw new Error('Failed to delete file')
    }
    
    // Remove from local state
    setFiles(prev => prev.filter(f => f.id !== fileId))
    // ... rest of cleanup code
  } catch (error) {
    showToast({
      variant: 'error',
      title: 'Delete Failed',
      message: error.message || 'Failed to delete file',
    })
  }
}, [showToast])
```

---

## 📊 Data Structure

### Frontend File Object Format:
```javascript
{
  id: string,           // Unique identifier
  name: string,         // File name (e.g., "example.pdf")
  size: number,         // File size in bytes
  file: File | null,   // Original File object (null if loaded from backend)
  uploadedAt?: string,  // ISO timestamp
  status?: string       // "uploaded", "processing", "ready", "error"
}
```

### Backend Response Format:
```javascript
// Upload Response
{
  "success": true,
  "fileId": "uuid-here",
  "fileName": "example.pdf",
  "fileSize": 1024000,
  "message": "File uploaded successfully"
}

// Files List Response
{
  "success": true,
  "files": [
    {
      "id": "uuid-here",
      "name": "example.pdf",
      "size": 1024000,
      "uploadedAt": "2024-01-15T10:30:00Z",
      "status": "uploaded"
    }
  ]
}
```

---

## ✅ Testing Checklist

When your backend is ready, test these scenarios:

- [ ] **Upload a single file** - Should show success toast
- [ ] **Upload multiple files** - All should upload successfully
- [ ] **Refresh page** - Files should persist and reload from backend
- [ ] **Delete a file** - Should remove from both backend and UI
- [ ] **Network error handling** - Should show error toast
- [ ] **Large file upload** - Should handle progress correctly
- [ ] **Invalid file type** - Should show validation error
- [ ] **File size limit** - Should reject files over 50MB

---

## 🔐 Authentication (When You Add It)

When you implement authentication, update the API calls to include tokens:

```javascript
// In apiRequest helper or directly in fetch calls
headers: {
  'Authorization': `Bearer ${localStorage.getItem('authToken')}`
}
```

---

## 🐛 Common Issues & Solutions

### Issue: CORS Errors
**Solution:** Configure your backend to allow requests from your frontend origin:
```javascript
// Backend (Express example)
app.use(cors({
  origin: 'http://localhost:5173', // Your Vite dev server
  credentials: true
}))
```

### Issue: Files Not Persisting
**Solution:** 
- Check backend is saving files to database
- Verify GET endpoint returns correct format
- Check browser console for API errors

### Issue: Upload Progress Not Working
**Solution:** 
- Backend needs to support progress tracking
- Or use XMLHttpRequest instead of fetch for progress events

---

## 📝 Notes

- The current code uses simulated progress. Replace with real progress when backend supports it.
- File objects from backend won't have the original `File` object, only metadata.
- Consider adding pagination if you expect many files.
- Add error boundaries for better error handling.

---

## 🚀 Quick Start Summary

1. Create `src/config/api.js` with API configuration
2. Create `.env` file with `VITE_API_BASE_URL`
3. Update `TeacherUploadPDF.jsx`:
   - Replace upload endpoint
   - Add query to load files on mount
   - Update delete handler
4. Test with your backend running
5. Handle authentication when ready

---

**Need Help?** Check the code comments marked with `// TODO:` for integration points.

