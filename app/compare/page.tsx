'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface Player {
  _id: string;
  name: string;
  role: string;
  team: string;
}

interface PlayerStats {
  _id: string;
  name: string;
  role: string;
  team: string;
  totalRuns?: number;
  totalWickets?: number;
  totalMatches?: number;
  strikeRate?: number;
  economy?: number;
  performanceScore?: number;
  averageRuns?: number;
  averageWickets?: number;
}

export default function ComparePage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayer1, setSelectedPlayer1] = useState('');
  const [selectedPlayer2, setSelectedPlayer2] = useState('');
  const [stats1, setStats1] = useState<PlayerStats | null>(null);
  const [stats2, setStats2] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const response = await fetch('/api/players');
        const data = await response.json();
        setPlayers(data);
      } catch (error) {
        console.error('Error fetching players:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlayers();
  }, []);

  const fetchPlayerStats = async (playerId: string) => {
    try {
      const response = await fetch(`/api/analytics?type=playerStats&playerId=${playerId}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching player stats:', error);
      return null;
    }
  };

  const handleCompare = async () => {
    if (!selectedPlayer1 || !selectedPlayer2) {
      alert('Please select two players to compare');
      return;
    }

    if (selectedPlayer1 === selectedPlayer2) {
      alert('Please select different players');
      return;
    }

    setComparing(true);
    const [s1, s2] = await Promise.all([
      fetchPlayerStats(selectedPlayer1),
      fetchPlayerStats(selectedPlayer2),
    ]);
    setStats1(s1);
    setStats2(s2);
    setComparing(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-foreground">Loading players...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Player Comparison</h1>
              <p className="text-muted-foreground mt-1">Compare performance metrics between two players</p>
            </div>
            <Button variant="outline" asChild>
              <a href="/">Back to Dashboard</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Comparison Selector */}
        <div className="bg-card border border-border rounded-lg p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Player 1 */}
            <div>
              <label className="block text-lg font-semibold text-foreground mb-4">
                Player 1
              </label>
              <select
                value={selectedPlayer1}
                onChange={(e) => setSelectedPlayer1(e.target.value)}
                className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary mb-2"
              >
                <option value="">Select a player</option>
                {players.map(p => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.role}) - {p.team}
                  </option>
                ))}
              </select>
            </div>

            {/* Player 2 */}
            <div>
              <label className="block text-lg font-semibold text-foreground mb-4">
                Player 2
              </label>
              <select
                value={selectedPlayer2}
                onChange={(e) => setSelectedPlayer2(e.target.value)}
                className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary mb-2"
              >
                <option value="">Select a player</option>
                {players.map(p => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.role}) - {p.team}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button
            onClick={handleCompare}
            disabled={comparing}
            className="w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {comparing ? 'Comparing...' : 'Compare Players'}
          </Button>
        </div>

        {/* Comparison Results */}
        {stats1 && stats2 && (
          <div className="space-y-8">
            {/* Player Names */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-2xl font-bold text-foreground">{stats1.name}</h2>
                <p className="text-muted-foreground">{stats1.role} • {stats1.team}</p>
              </div>
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-2xl font-bold text-foreground">{stats2.name}</h2>
                <p className="text-muted-foreground">{stats2.role} • {stats2.team}</p>
              </div>
            </div>

            {/* Comparison Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Batting Stats */}
              <div className="md:col-span-2">
                <h3 className="text-xl font-bold text-foreground mb-4">Batting Statistics</h3>
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-secondary/50">
                      <tr>
                        <th className="py-3 px-4 text-left text-foreground font-semibold">Metric</th>
                        <th className="py-3 px-4 text-right text-foreground font-semibold">{stats1.name}</th>
                        <th className="py-3 px-4 text-right text-foreground font-semibold">{stats2.name}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-border">
                        <td className="py-3 px-4 text-foreground">Total Runs</td>
                        <td className="py-3 px-4 text-right font-semibold text-accent">
                          {stats1.totalRuns || 0}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-accent">
                          {stats2.totalRuns || 0}
                        </td>
                      </tr>
                      <tr className="border-t border-border">
                        <td className="py-3 px-4 text-foreground">Average Runs</td>
                        <td className="py-3 px-4 text-right text-foreground">
                          {stats1.averageRuns?.toFixed(2) || 0}
                        </td>
                        <td className="py-3 px-4 text-right text-foreground">
                          {stats2.averageRuns?.toFixed(2) || 0}
                        </td>
                      </tr>
                      <tr className="border-t border-border">
                        <td className="py-3 px-4 text-foreground">Strike Rate</td>
                        <td className="py-3 px-4 text-right text-foreground">
                          {stats1.strikeRate?.toFixed(2) || '0.00'}%
                        </td>
                        <td className="py-3 px-4 text-right text-foreground">
                          {stats2.strikeRate?.toFixed(2) || '0.00'}%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bowling Stats */}
              <div className="md:col-span-2">
                <h3 className="text-xl font-bold text-foreground mb-4">Bowling Statistics</h3>
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-secondary/50">
                      <tr>
                        <th className="py-3 px-4 text-left text-foreground font-semibold">Metric</th>
                        <th className="py-3 px-4 text-right text-foreground font-semibold">{stats1.name}</th>
                        <th className="py-3 px-4 text-right text-foreground font-semibold">{stats2.name}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-border">
                        <td className="py-3 px-4 text-foreground">Total Wickets</td>
                        <td className="py-3 px-4 text-right font-semibold text-accent">
                          {stats1.totalWickets || 0}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-accent">
                          {stats2.totalWickets || 0}
                        </td>
                      </tr>
                      <tr className="border-t border-border">
                        <td className="py-3 px-4 text-foreground">Average Wickets</td>
                        <td className="py-3 px-4 text-right text-foreground">
                          {stats1.averageWickets?.toFixed(2) || 0}
                        </td>
                        <td className="py-3 px-4 text-right text-foreground">
                          {stats2.averageWickets?.toFixed(2) || 0}
                        </td>
                      </tr>
                      <tr className="border-t border-border">
                        <td className="py-3 px-4 text-foreground">Economy Rate</td>
                        <td className="py-3 px-4 text-right text-foreground">
                          {stats1.economy?.toFixed(2) || '0.00'}
                        </td>
                        <td className="py-3 px-4 text-right text-foreground">
                          {stats2.economy?.toFixed(2) || '0.00'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Overall Performance */}
              <div className="md:col-span-2">
                <h3 className="text-xl font-bold text-foreground mb-4">Overall Performance</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-card border border-border rounded-lg p-6">
                    <p className="text-muted-foreground mb-2">Total Matches</p>
                    <p className="text-3xl font-bold text-foreground">{stats1.totalMatches || 0}</p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-6">
                    <p className="text-muted-foreground mb-2">Total Matches</p>
                    <p className="text-3xl font-bold text-foreground">{stats2.totalMatches || 0}</p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-6">
                    <p className="text-muted-foreground mb-2">Performance Score</p>
                    <p className="text-3xl font-bold text-accent">{stats1.performanceScore?.toFixed(2) || 0}</p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-6">
                    <p className="text-muted-foreground mb-2">Performance Score</p>
                    <p className="text-3xl font-bold text-accent">{stats2.performanceScore?.toFixed(2) || 0}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {!stats1 && !stats2 && !comparing && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              Select two players and click {'Compare Players'} to see detailed comparison
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
