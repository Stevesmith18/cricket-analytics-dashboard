'use client';

import React from "react"

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface Player {
  _id: string;
  name: string;
  role: string;
  team: string;
}

interface Match {
  _id: string;
  opponentTeam: string;
  date: string;
  venue: string;
}

export function PerformanceForm() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    playerId: '',
    matchId: '',
    runsScored: '',
    ballsFaced: '',
    wicketsTaken: '',
    oversBowled: '',
    runsConceded: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [playersRes, matchesRes] = await Promise.all([
          fetch('/api/players'),
          fetch('/api/matches'),
        ]);

        const playersData = await playersRes.json();
        const matchesData = await matchesRes.json();

        setPlayers(playersData);
        setMatches(matchesData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.playerId || !formData.matchId) {
      setMessage('Please select a player and match');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: formData.playerId,
          matchId: formData.matchId,
          runsScored: parseInt(formData.runsScored) || 0,
          ballsFaced: parseInt(formData.ballsFaced) || 0,
          wicketsTaken: parseInt(formData.wicketsTaken) || 0,
          oversBowled: parseFloat(formData.oversBowled) || 0,
          runsConceded: parseInt(formData.runsConceded) || 0,
        }),
      });

      if (response.ok) {
        setMessage('Performance data saved successfully!');
        setFormData({
          playerId: '',
          matchId: '',
          runsScored: '',
          ballsFaced: '',
          wicketsTaken: '',
          oversBowled: '',
          runsConceded: '',
        });
      } else {
        setMessage('Error saving performance data');
      }
    } catch (error) {
      console.error('Error:', error);
      setMessage('An error occurred while saving data');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-foreground">Loading...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Player Selection */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Player
          </label>
          <select
            name="playerId"
            value={formData.playerId}
            onChange={handleInputChange}
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            required
          >
            <option value="">Select a player</option>
            {players.map(player => (
              <option key={player._id} value={player._id}>
                {player.name} ({player.role})
              </option>
            ))}
          </select>
        </div>

        {/* Match Selection */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Match
          </label>
          <select
            name="matchId"
            value={formData.matchId}
            onChange={handleInputChange}
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            required
          >
            <option value="">Select a match</option>
            {matches.map(match => (
              <option key={match._id} value={match._id}>
                vs {match.opponentTeam} - {new Date(match.date).toLocaleDateString()}
              </option>
            ))}
          </select>
        </div>

        {/* Runs Scored */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Runs Scored
          </label>
          <input
            type="number"
            name="runsScored"
            value={formData.runsScored}
            onChange={handleInputChange}
            placeholder="0"
            min="0"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Balls Faced */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Balls Faced
          </label>
          <input
            type="number"
            name="ballsFaced"
            value={formData.ballsFaced}
            onChange={handleInputChange}
            placeholder="0"
            min="0"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Wickets Taken */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Wickets Taken
          </label>
          <input
            type="number"
            name="wicketsTaken"
            value={formData.wicketsTaken}
            onChange={handleInputChange}
            placeholder="0"
            min="0"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Overs Bowled */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Overs Bowled
          </label>
          <input
            type="number"
            name="oversBowled"
            value={formData.oversBowled}
            onChange={handleInputChange}
            placeholder="0"
            min="0"
            step="0.1"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Runs Conceded */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-foreground mb-2">
            Runs Conceded
          </label>
          <input
            type="number"
            name="runsConceded"
            value={formData.runsConceded}
            onChange={handleInputChange}
            placeholder="0"
            min="0"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`p-4 rounded-lg text-sm font-medium ${
            message.includes('successfully')
              ? 'bg-green-500/10 text-green-600'
              : 'bg-red-500/10 text-red-600'
          }`}
        >
          {message}
        </div>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={submitting}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {submitting ? 'Saving...' : 'Save Performance Data'}
      </Button>
    </form>
  );
}
