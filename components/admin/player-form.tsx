'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function PlayerForm() {
  const [formData, setFormData] = useState({
    name: '',
    role: 'Batsman',
    team: '',
    jerseyNumber: '',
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
    
    if (!formData.name || !formData.team) {
      setMessage('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          role: formData.role,
          team: formData.team,
          jerseyNumber: formData.jerseyNumber ? parseInt(formData.jerseyNumber) : null,
        }),
      });

      if (response.ok) {
        setMessage('Player added successfully!');
        setFormData({
          name: '',
          role: 'Batsman',
          team: '',
          jerseyNumber: '',
        });
      } else {
        setMessage('Error adding player');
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
        {/* Player Name */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-foreground mb-2">
            Player Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter player name"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
        </div>

        {/* Role */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Role *
          </label>
          <select
            name="role"
            value={formData.role}
            onChange={handleInputChange}
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="Batsman">Batsman</option>
            <option value="Bowler">Bowler</option>
            <option value="All-Rounder">All-Rounder</option>
          </select>
        </div>

        {/* Team */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Team *
          </label>
          <input
            type="text"
            name="team"
            value={formData.team}
            onChange={handleInputChange}
            placeholder="Enter team name"
            className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
        </div>

        {/* Jersey Number */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Jersey Number
          </label>
          <input
            type="number"
            name="jerseyNumber"
            value={formData.jerseyNumber}
            onChange={handleInputChange}
            placeholder="Optional"
            min="1"
            max="99"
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
        {submitting ? 'Adding...' : 'Add Player'}
      </Button>
    </form>
  );
}
