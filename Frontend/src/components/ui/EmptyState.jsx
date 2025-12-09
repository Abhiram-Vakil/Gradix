import { useTheme } from '@/contexts/ThemeContext'

const EmptyState = ({ title = "No files selected", description = "Drag and drop files here or click browse to get started" }) => {
  const { theme } = useTheme()
  
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className={`w-24 h-24 mb-6 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`}>
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>
      <h3 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-950'}`}>
        {title}
      </h3>
      <p className={`text-sm max-w-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'}`}>
        {description}
      </p>
    </div>
  )
}

export default EmptyState

