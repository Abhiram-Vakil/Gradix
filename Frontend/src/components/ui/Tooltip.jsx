import { useState, useRef, useEffect } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

const Tooltip = ({ 
  children, 
  content, 
  position = 'top', // 'top', 'bottom', 'left', 'right'
  delay = 200,
  disabled = false 
}) => {
  const { theme } = useTheme()
  const [isVisible, setIsVisible] = useState(false)
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 })
  const tooltipRef = useRef(null)
  const triggerRef = useRef(null)
  const timeoutRef = useRef(null)

  useEffect(() => {
    if (isVisible && tooltipRef.current && triggerRef.current) {
      const tooltip = tooltipRef.current
      const trigger = triggerRef.current.getBoundingClientRect()
      const tooltipRect = tooltip.getBoundingClientRect()
      
      let top = 0
      let left = 0
      const offset = 8

      switch (position) {
        case 'top':
          top = trigger.top - tooltipRect.height - offset
          left = trigger.left + (trigger.width / 2) - (tooltipRect.width / 2)
          break
        case 'bottom':
          top = trigger.bottom + offset
          left = trigger.left + (trigger.width / 2) - (tooltipRect.width / 2)
          break
        case 'left':
          top = trigger.top + (trigger.height / 2) - (tooltipRect.height / 2)
          left = trigger.left - tooltipRect.width - offset
          break
        case 'right':
          top = trigger.top + (trigger.height / 2) - (tooltipRect.height / 2)
          left = trigger.right + offset
          break
        default:
          top = trigger.top - tooltipRect.height - offset
          left = trigger.left + (trigger.width / 2) - (tooltipRect.width / 2)
      }

      // Keep tooltip within viewport
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight

      if (left < 0) left = 8
      if (left + tooltipRect.width > viewportWidth) {
        left = viewportWidth - tooltipRect.width - 8
      }
      if (top < 0) top = 8
      if (top + tooltipRect.height > viewportHeight) {
        top = viewportHeight - tooltipRect.height - 8
      }

      setTooltipPosition({ top, left })
    }
  }, [isVisible, position])

  const handleMouseEnter = () => {
    if (disabled) return
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true)
    }, delay)
  }

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    setIsVisible(false)
  }

  if (disabled || !content) {
    return children
  }

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="inline-block"
      >
        {children}
      </div>
      {isVisible && (
        <div
          ref={tooltipRef}
          className={`fixed z-50 px-3 py-1.5 text-xs font-medium rounded-lg shadow-lg pointer-events-none transition-opacity duration-200 ${
            theme === 'dark'
              ? 'bg-gray-800 text-gray-100 border border-gray-700'
              : 'bg-gray-900 text-white border border-gray-800'
          }`}
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`,
            opacity: isVisible ? 1 : 0,
          }}
          role="tooltip"
        >
          {content}
          {/* Arrow */}
          <div
            className={`absolute w-2 h-2 rotate-45 ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700'
                : 'bg-gray-900 border-gray-800'
            }`}
            style={{
              ...(position === 'top' && {
                bottom: '-4px',
                left: '50%',
                transform: 'translateX(-50%)',
                borderRight: '1px solid',
                borderBottom: '1px solid',
              }),
              ...(position === 'bottom' && {
                top: '-4px',
                left: '50%',
                transform: 'translateX(-50%)',
                borderLeft: '1px solid',
                borderTop: '1px solid',
              }),
              ...(position === 'left' && {
                right: '-4px',
                top: '50%',
                transform: 'translateY(-50%)',
                borderRight: '1px solid',
                borderTop: '1px solid',
              }),
              ...(position === 'right' && {
                left: '-4px',
                top: '50%',
                transform: 'translateY(-50%)',
                borderLeft: '1px solid',
                borderBottom: '1px solid',
              }),
            }}
          />
        </div>
      )}
    </>
  )
}

export default Tooltip

