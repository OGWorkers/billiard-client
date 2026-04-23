import "@/styles/feedback/LoadingSkeleton.css";

type LoadingSkeletonProps = {
  lines?: number;
  className?: string;
};

export default function LoadingSkeleton({ lines = 3, className }: LoadingSkeletonProps) {
  return (
    <div className={["loading-skeleton", className].filter(Boolean).join(" ")} aria-hidden>
      {Array.from({ length: lines }).map((_, index) => {
        const sizeClass =
          index % 3 === 0
            ? "loading-skeleton__line--lg"
            : index % 3 === 1
              ? "loading-skeleton__line--md"
              : "loading-skeleton__line--sm";

        return <span key={index} className={`loading-skeleton__line ${sizeClass}`} />;
      })}
    </div>
  );
}
