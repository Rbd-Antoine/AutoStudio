import fs from 'node:fs'
import path from 'node:path'
import Image from 'next/image'
import { cn } from '@/lib/utils'

function imageExists(relativePath: string): boolean {
  try {
    return fs.existsSync(path.join(process.cwd(), 'public', relativePath))
  } catch {
    return false
  }
}

/**
 * Renders the blog's static hero/card image, or a plain placeholder with the title
 * when the asset is not in /public.
 * Must be used inside a `relative` positioned parent — behaves like `fill`.
 */
export function BlogImage({
  src, alt, title, priority, className,
}: { src: string; alt: string; title: string; priority?: boolean; className?: string }) {
  if (!imageExists(src)) {
    return (
      <div className={cn('absolute inset-0 flex items-center justify-center bg-as-surface px-6', className)}>
        <p className="line-clamp-3 text-center font-semibold leading-snug text-as-muted">{title}</p>
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      loading={priority ? undefined : 'lazy'}
      className={cn('object-cover', className)}
      sizes="(min-width: 1024px) 800px, 100vw"
    />
  )
}
