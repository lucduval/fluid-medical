interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1a1a1a]">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-[#6b7280]">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
