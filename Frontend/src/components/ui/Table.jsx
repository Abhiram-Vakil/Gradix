import { useTheme } from '@/contexts/ThemeContext'

const Table = ({ children, className = '' }) => {
  const { theme } = useTheme()
  return (
    <div className={`relative overflow-x-auto ${className}`}>
      <table className={`w-full text-sm text-left ${
        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
      }`}>
        {children}
      </table>
    </div>
  )
}

Table.Head = ({ children, className = '' }) => {
  const { theme } = useTheme()
  return (
    <thead className={`text-xs uppercase ${
      theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-50 text-gray-700'
    } ${className}`}>
      {children}
    </thead>
  )
}

Table.HeadCell = ({ children, className = '' }) => {
  return (
    <th className={`px-6 py-3 font-semibold ${className}`}>
      {children}
    </th>
  )
}

Table.Body = ({ children, className = '' }) => {
  return (
    <tbody className={`divide-y ${className}`}>
      {children}
    </tbody>
  )
}

Table.Row = ({ children, className = '', onClick, ...props }) => {
  const { theme } = useTheme()
  return (
    <tr 
      className={`border-b ${
        theme === 'dark' 
          ? 'border-gray-700 hover:bg-gray-800/50' 
          : 'border-gray-200 hover:bg-gray-50'
      } transition-colors ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </tr>
  )
}

Table.Cell = ({ children, className = '' }) => {
  return (
    <td className={`px-6 py-4 whitespace-nowrap ${className}`}>
      {children}
    </td>
  )
}

export default Table

