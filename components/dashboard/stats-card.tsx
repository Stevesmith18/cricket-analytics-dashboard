interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;
}

export function StatsCard({ title, value, subtitle, trend }: StatsCardProps) {
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm font-medium">{title}</p>
          <h3 className="text-3xl font-bold mt-2 text-foreground">{value}</h3>
          {subtitle && (
            <p className="text-muted-foreground text-xs mt-2">{subtitle}</p>
          )}
        </div>
        {trend !== undefined && (
          <div
            className={`text-sm font-semibold px-2 py-1 rounded ${
              trend >= 0 ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
            }`}
          >
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>
    </div>
  );
}
