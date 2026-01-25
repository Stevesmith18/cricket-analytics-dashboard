'use client';

import { useState } from 'react';
import { PlayerForm } from '@/components/admin/player-form';
import { MatchForm } from '@/components/admin/match-form';
import { PerformanceForm } from '@/components/admin/performance-form';
import { Button } from '@/components/ui/button';

type TabType = 'players' | 'matches' | 'performance';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<TabType>('players');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Panel</h1>
            <p className="text-muted-foreground mt-1">Manage players, matches, and performance data</p>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-card border-b border-border sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8">
            {['players', 'matches', 'performance'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as TabType)}
                className={`py-4 px-1 border-b-2 font-medium transition-colors ${
                  activeTab === tab
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab === 'players' && 'Add Player'}
                {tab === 'matches' && 'Add Match'}
                {tab === 'performance' && 'Record Performance'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-card border border-border rounded-lg p-8">
          {activeTab === 'players' && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Add New Player</h2>
              <p className="text-muted-foreground mb-8">Enter player details to add them to the system</p>
              <PlayerForm />
            </div>
          )}

          {activeTab === 'matches' && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Add New Match</h2>
              <p className="text-muted-foreground mb-8">Record a match and its details</p>
              <MatchForm />
            </div>
          )}

          {activeTab === 'performance' && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Record Performance</h2>
              <p className="text-muted-foreground mb-8">Enter player performance data for a match</p>
              <PerformanceForm />
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">Database Setup</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Run the MongoDB setup script to initialize the database with sample data.
            </p>
            <code className="text-xs bg-secondary/50 p-2 rounded text-foreground block">
              node scripts/setup-mongodb.js
            </code>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">Environment Setup</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Make sure to set MONGODB_URI environment variable.
            </p>
            <code className="text-xs bg-secondary/50 p-2 rounded text-foreground block">
              MONGODB_URI=your_mongodb_connection
            </code>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">View Dashboard</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Go back to the main dashboard to view analytics and performance metrics.
            </p>
            <Button variant="outline" className="w-full bg-transparent" asChild>
              <a href="/">View Dashboard</a>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
