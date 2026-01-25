'use client';

interface Player {
  _id: string;
  name: string;
  role: string;
  team: string;
  totalRuns?: number;
  strikeRate?: number;
  totalWickets?: number;
  economy?: number;
}

interface PlayerTableProps {
  players: Player[];
  title: string;
  columns: ('name' | 'role' | 'team' | 'runs' | 'sr' | 'wickets' | 'economy')[];
}

export function PlayerTable({ players, title, columns }: PlayerTableProps) {
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border">
            <tr>
              {columns.includes('name') && (
                <th className="text-left py-3 px-4 text-muted-foreground font-medium">Name</th>
              )}
              {columns.includes('role') && (
                <th className="text-left py-3 px-4 text-muted-foreground font-medium">Role</th>
              )}
              {columns.includes('team') && (
                <th className="text-left py-3 px-4 text-muted-foreground font-medium">Team</th>
              )}
              {columns.includes('runs') && (
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">Runs</th>
              )}
              {columns.includes('sr') && (
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">SR</th>
              )}
              {columns.includes('wickets') && (
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">Wickets</th>
              )}
              {columns.includes('economy') && (
                <th className="text-right py-3 px-4 text-muted-foreground font-medium">Economy</th>
              )}
            </tr>
          </thead>
          <tbody>
            {players.map((player, idx) => (
              <tr key={player._id} className="border-b border-border/50 hover:bg-secondary/30">
                {columns.includes('name') && (
                  <td className="py-3 px-4 text-foreground">{player.name}</td>
                )}
                {columns.includes('role') && (
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 rounded bg-accent/20 text-accent-foreground text-xs font-medium">
                      {player.role}
                    </span>
                  </td>
                )}
                {columns.includes('team') && (
                  <td className="py-3 px-4 text-muted-foreground">{player.team}</td>
                )}
                {columns.includes('runs') && (
                  <td className="py-3 px-4 text-right font-semibold text-foreground">
                    {player.totalRuns || 0}
                  </td>
                )}
                {columns.includes('sr') && (
                  <td className="py-3 px-4 text-right text-foreground">
                    {player.strikeRate?.toFixed(2) || '0.00'}
                  </td>
                )}
                {columns.includes('wickets') && (
                  <td className="py-3 px-4 text-right font-semibold text-foreground">
                    {player.totalWickets || 0}
                  </td>
                )}
                {columns.includes('economy') && (
                  <td className="py-3 px-4 text-right text-foreground">
                    {player.economy?.toFixed(2) || '0.00'}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
