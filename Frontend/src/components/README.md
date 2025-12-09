# GradiX Design System & Components

This directory contains the reusable component library for the GradiX application. All components follow a consistent design system with a white and purple color scheme.

## Component Structure

```
components/
├── ui/              # Reusable UI components
│   ├── Button.jsx   # Button component with variants
│   ├── Card.jsx     # Card container component
│   ├── FileCard.jsx # File display component
│   ├── UploadZone.jsx # File upload dropzone
│   ├── Alert.jsx    # Alert/notification component
│   └── index.js     # Barrel export
└── layout/          # Layout components
    ├── PageLayout.jsx # Standard page layout wrapper
    └── index.js     # Barrel export
```

## Usage

### Import Components

```javascript
import { Button, Card, Alert } from '@/components/ui'
import { PageLayout } from '@/components/layout'
```

## Components

### Button

A versatile button component with multiple variants and sizes.

**Props:**
- `variant`: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' (default: 'primary')
- `size`: 'sm' | 'md' | 'lg' | 'xl' (default: 'md')
- `loading`: boolean - Shows loading spinner
- `disabled`: boolean
- `leftIcon`: ReactNode - Icon before text
- `rightIcon`: ReactNode - Icon after text

**Example:**
```jsx
<Button variant="primary" size="lg" loading={isLoading}>
  Upload Files
</Button>
```

### Card

A container component for consistent card styling.

**Props:**
- `hover`: boolean - Adds hover effects
- `children`: ReactNode

**Sub-components:**
- `Card.Header` - Card header section
- `Card.Body` - Card body content
- `Card.Footer` - Card footer section

**Example:**
```jsx
<Card>
  <Card.Header>Title</Card.Header>
  <Card.Body>Content</Card.Body>
  <Card.Footer>Actions</Card.Footer>
</Card>
```

### FileCard

Displays file information with status indicators.

**Props:**
- `name`: string - File name
- `size`: number - File size in bytes
- `status`: object - Upload status { status: 'uploading'|'success'|'error', message: string }
- `progress`: number - Upload progress (0-100)
- `onRemove`: function - Remove handler
- `formatFileSize`: function - Size formatter

**Example:**
```jsx
<FileCard
  name="document.pdf"
  size={1024000}
  status={{ status: 'uploading', message: 'Uploading...' }}
  progress={45}
  onRemove={() => handleRemove(id)}
  formatFileSize={formatFileSize}
/>
```

### UploadZone

Drag-and-drop file upload area.

**Props:**
- `isDragging`: boolean
- `onDragEnter`: function
- `onDragOver`: function
- `onDragLeave`: function
- `onDrop`: function
- `onFileSelect`: function - Called when files are selected
- `accept`: string - File types (default: 'application/pdf')
- `multiple`: boolean (default: true)
- `maxFileSize`: number - Max size in bytes (default: 50MB)

**Example:**
```jsx
<UploadZone
  isDragging={isDragging}
  onDragEnter={handleDragEnter}
  onDragOver={handleDragOver}
  onDragLeave={handleDragLeave}
  onDrop={handleDrop}
  onFileSelect={handleFileSelect}
/>
```

### Alert

Notification/alert component with variants.

**Props:**
- `variant`: 'success' | 'error' | 'warning' | 'info' (default: 'success')
- `title`: string - Optional title
- `children`: ReactNode - Alert message
- `icon`: ReactNode - Custom icon (optional)

**Example:**
```jsx
<Alert variant="success" title="Success!">
  Files uploaded successfully.
</Alert>
```

### PageLayout

Standard page layout wrapper with header section.

**Props:**
- `title`: string - Page title
- `subtitle`: string - Page subtitle/description
- `icon`: ReactNode - Header icon
- `headerActions`: ReactNode - Actions in header
- `children`: ReactNode - Page content

**Example:**
```jsx
<PageLayout
  title="Upload PDFs"
  subtitle="Upload files for processing"
  icon={<YourIcon />}
  headerActions={<Button>Action</Button>}
>
  {/* Page content */}
</PageLayout>
```

## Design Tokens

### Colors
- **Primary**: Purple (600-700 gradient)
- **Success**: Green
- **Error**: Red
- **Warning**: Yellow
- **Info**: Blue
- **Background**: White to gray-50 gradient
- **Text**: Gray-900 (headings), Gray-700 (body)

### Spacing
- Consistent use of Tailwind spacing scale
- Standard padding: 6 (24px) for cards
- Standard gap: 3-4 (12-16px) for flex layouts

### Typography
- Headings: Bold, tracking-tight
- Body: Regular weight, relaxed leading
- Font: System font stack with antialiasing

## Best Practices

1. **Always use components** from this library instead of creating custom styled elements
2. **Follow the color scheme** - Use purple for primary actions, maintain white/purple theme
3. **Consistent spacing** - Use the same spacing scale throughout
4. **Accessibility** - All interactive elements have proper ARIA labels
5. **Responsive** - Components are mobile-friendly by default

## Extending the System

When creating new components:
1. Follow existing component patterns
2. Use the same design tokens (colors, spacing)
3. Add to appropriate directory (ui/ or layout/)
4. Export through index.js barrel exports
5. Document props and usage in this README

