import { useEffect, useRef, useState } from "react";
import { LinkForm } from "@/features/links/link-form";
import { LinksPanel } from "@/features/links/links-panel";

export function Home() {
  const formContainerRef = useRef<HTMLDivElement | null>(null);
  const [formHeight, setFormHeight] = useState<number>();

  useEffect(() => {
    const target = formContainerRef.current;
    if (!target || typeof ResizeObserver === "undefined") return;

    const updateHeight = () => {
      setFormHeight(target.getBoundingClientRect().height);
    };

    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(target);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="h-full min-h-0 space-y-4">
      <div className="flex h-full min-h-0 flex-col gap-6 lg:flex-row lg:items-stretch">
        <div
          ref={formContainerRef}
          className="w-full lg:w-95 lg:shrink-0 lg:self-start"
        >
          <LinkForm />
        </div>

        <div className="min-h-0 w-full lg:flex-1">
          <LinksPanel minHeight={formHeight} />
        </div>
      </div>
    </div>
  );
}
