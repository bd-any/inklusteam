import { Skeleton } from "@/components/ui/skeleton";

export function LoadingGrid({
  count = 4,
}: {
  count?: number;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton className="h-36 w-full rounded-2xl" key={index} />
      ))}
    </div>
  );
}
