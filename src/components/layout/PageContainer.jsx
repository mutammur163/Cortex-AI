/**
 * PageContainer — scrollable content area inside AppShell's <main>.
 *
 * Provides:
 *  - flex-1 overflow-y-auto
 *  - consistent p-8 padding
 *  - optional max-width centering (default max-w-5xl)
 *
 * Usage:
 *  <PageContainer maxWidth="max-w-4xl">
 *    ...page content...
 *  </PageContainer>
 */
export default function PageContainer({
  children,
  maxWidth = 'max-w-7xl',
  className = '',
}) {
  return (
    <div className="flex-1 overflow-y-auto h-full">
      <div className={`${maxWidth} mx-auto px-6 py-8 ${className}`}>
        {children}
      </div>
    </div>
  )
}
