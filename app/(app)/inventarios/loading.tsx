import { Skeleton, SkeletonList } from '@/components/ui/Skeleton';

export default function InventoryLoading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-36 w-full" />
      <SkeletonList rows={5} />
    </div>
  );
}
