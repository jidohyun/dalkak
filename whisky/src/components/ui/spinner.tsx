export function Spinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClasses = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-2",
    lg: "h-10 w-10 border-[3px]",
  }

  return (
    <div
      className={`${sizeClasses[size]} animate-spin rounded-full border-[#334155] border-t-[#22C55E]`}
      role="status"
      aria-label="Loading"
    />
  )
}
