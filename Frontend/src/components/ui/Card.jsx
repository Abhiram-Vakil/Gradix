const Card = ({ children, className = '', hover = false, ...props }) => {
  const baseStyles =
    'bg-white rounded-xl border border-gray-200 transition-all duration-200'
  const hoverStyles = hover
    ? 'hover:border-purple-200 hover:shadow-md cursor-pointer'
    : ''

  return (
    <div className={`${baseStyles} ${hoverStyles} ${className}`} {...props}>
      {children}
    </div>
  )
}

Card.Header = ({ children, className = '', ...props }) => (
  <div className={`px-6 py-4 border-b border-gray-200 ${className}`} {...props}>
    {children}
  </div>
)

Card.Body = ({ children, className = '', ...props }) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
)

Card.Footer = ({ children, className = '', ...props }) => (
  <div
    className={`px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl ${className}`}
    {...props}
  >
    {children}
  </div>
)

export default Card

