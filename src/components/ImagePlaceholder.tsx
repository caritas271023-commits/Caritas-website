import { ImagePlus } from 'lucide-react';

interface ImagePlaceholderProps {
  label: string;
  aspectClass?: string;
  compact?: boolean;
  className?: string;
  /** show the whole photo put in here instead of filling the box and cutting the sides */
  contain?: boolean;
}

export function ImagePlaceholder({
  label,
  aspectClass = 'aspect-[4/3]',
  compact = false,
  className = '',
  contain = false,
}: ImagePlaceholderProps) {
  return (
    <div
      data-photo-slot={contain ? 'contain' : ''}
      className={`bg-missing relative flex flex-col items-center justify-center rounded-xl border border-dashed border-red-300 text-center ${aspectClass} ${
        compact ? 'p-3' : 'p-6'
      } ${className}`}
    >
      <div
        className={`flex items-center justify-center rounded-full border border-red-200 bg-white text-red-600 ${
          compact ? 'mb-1.5 h-8 w-8' : 'mb-3 h-11 w-11'
        }`}
      >
        <ImagePlus className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
      </div>
      <p
        className={`max-w-xs font-semibold text-red-600 ${
          compact ? 'text-[0.6875rem] leading-tight' : 'text-sm leading-snug'
        }`}
      >
        {label}
      </p>
      {!compact && (
        <span className="mt-2 inline-block rounded-full bg-white px-2.5 py-0.5 text-[0.6875rem] font-semibold text-red-600 ring-1 ring-red-200">
          Missing Image (Website Plan)
        </span>
      )}
    </div>
  );
}
