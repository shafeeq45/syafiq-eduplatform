import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface CourseThumbnailProps {
  src?: string;
  alt: string;
  category: string;
  className?: string;
}

export function CourseThumbnail({
  src,
  alt,
  category,
  className = 'w-full aspect-[4/3]',
}: CourseThumbnailProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 border-b border-slate-200 p-4 text-center`}
        role="img"
        aria-label={alt}
      >
        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-blue-700 mb-2">
          <BookOpen className="w-5 h-5" />
        </div>
        <span className="text-xs font-medium text-slate-600">{category}</span>
      </div>
    );
  }

  return (
    <div className={`${className} overflow-hidden bg-slate-100`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
