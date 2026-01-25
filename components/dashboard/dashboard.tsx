'use client';

import { useState, useEffect } from 'react';
import { StatsCard } from './stats-card';
import { PlayerTable } from './player-table';
import { PerformanceChart } from './performance-chart';
import { Button } from '@/components/ui/button';

interface AnalyticsData {
  topBatsmen?: Array<any>;
  topBowlers?: Array<any>;
}

export function Dashboard() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'batting' | 'bowling'>('overview');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/analytics?type=all');
        const data = await response.json();
        setAnalyticsData(data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-accent border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-foreground">Loading analytics...</p>
        </div>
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
              <h1 className="text-3xl font-bold text-foreground">Cricket Analytics</h1>
              <p className="text-muted-foreground mt-1">College Performance Analysis System</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="sm" asChild>
                <a href="/compare">Compare Players</a>
              </Button>
              <Button size="sm" className="bg-primary hover:bg-primary/90" asChild>
                <a href="/admin">Admin Panel</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-card border-b border-border sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8">
            {['overview', 'batting', 'bowling'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`py-4 px-1 border-b-2 font-medium transition-colors ${
                  activeTab === tab
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Total Matches"
                value="12"
                subtitle="This season"
              />
              <StatsCard
                title="Total Players"
                value="28"
                subtitle="Active players"
              />
              <StatsCard
                title="Wins"
                value="8"
                subtitle="Win rate: 67%"
                trend={12}
              />
              <StatsCard
                title="Avg Runs/Match"
                value="165.4"
                subtitle="Team performance"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PerformanceChart
                data={analyticsData.topBatsmen?.slice(0, 5).map(b => ({
                  name: b.name?.substring(0, 10) || 'Player',
                  'Runs': b.totalRuns || 0
                })) || []}
                title="Top 5 Batsmen - Total Runs"
                type="bar"
                dataKey="Runs"
              />
              <PerformanceChart
                data={analyticsData.topBowlers?.slice(0, 5).map(b => ({
                  name: b.name?.substring(0, 10) || 'Player',
                  'Wickets': b.totalWickets || 0
                })) || []}
                title="Top 5 Bowlers - Wickets"
                type="bar"
                dataKey="Wickets"
              />
            </div>

            {/* Player Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {analyticsData.topBatsmen && analyticsData.topBatsmen.length > 0 && (
                <PlayerTable
                  players={analyticsData.topBatsmen.slice(0, 5)}
                  title="Top Batsmen"
                  columns={['name', 'role', 'team', 'runs', 'sr']}
                />
              )}
              {analyticsData.topBowlers && analyticsData.topBowlers.length > 0 && (
                <PlayerTable
                  players={analyticsData.topBowlers.slice(0, 5)}
                  title="Top Bowlers"
                  columns={['name', 'role', 'team', 'wickets', 'economy']}
                />
              )}
            </div>
          </div>
        )}

        {activeTab === 'batting' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatsCard title="Total Runs Scored" value="1,965" subtitle="All matches" />
              <StatsCard title="Average Strike Rate" value="142.5" subtitle="Team batting" />
              <StatsCard title="Best Score" value="68" subtitle="By Rohit Sharma" />
            </div>
            {analyticsData.topBatsmen && analyticsData.topBatsmen.length > 0 && (
              <PlayerTable
                players={analyticsData.topBatsmen}
                title="Batting Statistics"
                columns={['name', 'role', 'team', 'runs', 'sr']}
              />
            )}
          </div>
        )}

        {activeTab === 'bowling' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatsCard title="Total Wickets Taken" value="45" subtitle="All matches" />
              <StatsCard title="Average Economy" value="7.2" subtitle="Team bowling" />
              <StatsCard title="Best Figures" value="3/28" subtitle="By Jasprit Bumrah" />
            </div>
            {analyticsData.topBowlers && analyticsData.topBowlers.length > 0 && (
              <PlayerTable
                players={analyticsData.topBowlers}
                title="Bowling Statistics"
                columns={['name', 'role', 'team', 'wickets', 'economy']}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
