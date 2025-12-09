const Skeleton = ({ className = '', variant = 'default' }) => {
  const variants = {
    default: 'bg-gray-200',
    card: 'bg-gray-200 rounded-xl',
    text: 'bg-gray-200 rounded',
    circle: 'bg-gray-200 rounded-full',
  }

  return (
    <div
      className={`animate-skeleton-pulse ${variants[variant]} ${className}`}
      aria-hidden="true"
    />
  )
}

export const FileCardSkeleton = () => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 rounded-lg sm:rounded-xl border-2 border-gray-200 bg-white">
      <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0 w-full sm:w-auto">
        <Skeleton variant="circle" className="w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0" />
        <div className="flex-1 min-w-0 space-y-2">
          <Skeleton variant="text" className="h-4 w-3/4" />
          <Skeleton variant="text" className="h-3 w-1/2" />
          <Skeleton variant="text" className="h-2 w-full mt-2" />
        </div>
      </div>
      <Skeleton variant="circle" className="w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0 mt-2 sm:mt-0 self-end sm:self-auto" />
    </div>
  )
}

export default Skeleton

