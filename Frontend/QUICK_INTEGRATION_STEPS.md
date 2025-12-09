# Quick Integration Steps - At a Glance

## 🎯 What You Need to Do (In Order)

### 1. Create API Config (5 minutes)
**File:** `src/config/api.js`
- Copy from `BACKEND_INTEGRATION_GUIDE.md` Step 1
- Sets up base URL and helper functions

### 2. Set Environment Variable (1 minute)
**File:** `.env` (in Frontend folder)
```
VITE_API_BASE_URL=http://localhost:8000/api
```

### 3. Update Upload Function (10 minutes)
**File:** `src/pages/TeacherUploadPDF.jsx`
- Line ~33: Replace `/api/teacher/upload-pdf` with your backend URL
- Add auth headers if needed

### 4. Add Load Files on Page Load (15 minutes)
**File:** `src/pages/TeacherUploadPDF.jsx`
- Add `useQuery` to fetch files
- Add `useEffect` to sync with state
- See guide for exact code

### 5. Update Delete Function (5 minutes)
**File:** `src/pages/TeacherUploadPDF.jsx`
- Update `handleRemoveFile` to call DELETE endpoint
- See guide for exact code

---

## 📍 Exact Locations in Code

### File: `src/pages/TeacherUploadPDF.jsx`

**Line ~27-52:** Upload mutation
- Change: Replace fetch URL

**After line ~24:** Add imports
```javascript
import { useQuery } from '@tanstack/react-query'
```

**After uploadMutation:** Add file loading query
- See guide for full code

**Find `handleRemoveFile` function:** Update to call backend
- See guide for full code

---

## ✅ Backend Requirements Checklist

Your backend must have:

- [ ] `POST /api/teacher/upload-pdf` - Upload file
- [ ] `GET /api/teacher/files` - Get all files
- [ ] `DELETE /api/teacher/files/:id` - Delete file
- [ ] CORS enabled for frontend origin
- [ ] Returns JSON in expected format (see guide)

---

## 🧪 Test After Integration

1. Upload a file → Should save to backend
2. Refresh page → Files should reload
3. Delete file → Should remove from backend
4. Check browser console → No errors

---

**Full details:** See `BACKEND_INTEGRATION_GUIDE.md`

