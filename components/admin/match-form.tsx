'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function MatchForm() {
  const [formData, setFormData] = useState({
    opponentTeam: '',
    date: '',
    venue: '',
    result: 'No Result',
    runsScored: '',
    runsAgainst: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.opponentTeam || !formData.date || !formData.venue) {
      setMessage('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opponentTeam: formData.opponentTeam,
          date: formData.date,
          venue: formData.venue,
          result: formData.result,
          runsScored: formData.runsScored ? parseInt(formData.runsScored) : 0,
          runsAgainst: formData.runsAgainst ? parseInt(formData.runsAgainst) : 0,
        }),
      });

      if (response.ok) {
        setMessage('Match added successfully!');
        setFormData({
          opponentTeam: '',
          date: '',
          venue: '',
          result: 'No Result',
          runsScored: '',
          runsAgainst: '',
        });
      } else {
        setMessage('Error adding match');
      }
    } catch (error) {
      console.error('Error:', error);
      setMessage('An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Opponent Team */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-foreground mb-2">
            Opponent Team *
          </label>
          <input
            type="text"
            name="opponentTeam"
            value={formData.opponentTeam}
            onChange={handleInputChange}
            placeholder="Enter opponent team name"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Match Date *
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
        </div>

        {/* Venue */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Venue *
          </label>
          <input
            type="text"
            name="venue"
            value={formData.venue}
            onChange={handleInputChange}
            placeholder="Enter venue name"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
        </div>

        {/* Result */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Result
          </label>
          <select
            name="result"
            value={formData.result}
            onChange={handleInputChange}
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="No Result">No Result</option>
            <option value="Won">Won</option>
            <option value="Lost">Lost</option>
            <option value="Tied">Tied</option>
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

        {/* Runs Against */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Runs Against
          </label>
          <input
            type="number"
            name="runsAgainst"
            value={formData.runsAgainst}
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
        {submitting ? 'Adding...' : 'Add Match'}
      </Button>
    </form>
  );
}
