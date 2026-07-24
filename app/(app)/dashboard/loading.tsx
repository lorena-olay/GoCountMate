import { Skeleton, SkeletonList, SkeletonStats } from '@/components/ui/Skeleton';

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-56" />
      <SkeletonStats />
      <SkeletonList rows={3} />
    </div>
  );
}
