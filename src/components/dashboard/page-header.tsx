import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/70 pb-5">
      <div className="max-w-2xl">
        <h1 className="font-heading text-4xl leading-[1.1] tracking-tight text-foreground sm:text-[2.6rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-[0.9375rem] leading-7 text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
