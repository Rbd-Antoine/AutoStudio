import { Link } from '@/i18n/routing'
import { cn } from '@/lib/utils'

export function GuideSignupButton({ className, full }: { className?: string; full?: boolean }) {
  return (
    <Link href="/signup" className={cn('btn btn-primary', full && 'w-full', className)}>
      Essayer gratuitement
    </Link>
  )
}
