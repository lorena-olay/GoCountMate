import { Skeleton, SkeletonList } from '@/components/ui/Skeleton';

export default function ProductsLoading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-12 w-full" />
      <SkeletonList rows={4} />
    </div>
  );
}
