import { Skeleton, SkeletonList } from '@/components/ui/Skeleton';

export default function NewCountLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-8 w-full" />
      <SkeletonList rows={3} />
    </div>
  );
}
