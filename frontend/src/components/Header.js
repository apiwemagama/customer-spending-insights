import React from 'react';
import { User, CreditCard, Calendar, Award } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';

function Header({ profile, loading }) {
  if (loading) {
    return (
      <header className="bg-gradient-to-r from-primary-800 to-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full skeleton bg-primary-700" />
              <div>
                <div className="h-6 w-40 skeleton bg-primary-700 rounded mb-2" />
                <div className="h-4 w-56 skeleton bg-primary-700 rounded" />
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  if (!profile) return null;

  return (
    <header className="bg-gradient-to-r from-primary-800 to-primary-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          {/* User info */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary-600 flex items-center justify-center ring-2 ring-primary-400">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{profile.name}</h1>
              <p className="text-primary-200 text-sm">{profile.email}</p>
            </div>
          </div>

          {/* Stats pills */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-primary-700/50 rounded-lg px-3 py-2 text-sm">
              <CreditCard className="w-4 h-4 text-primary-300" />
              <span className="text-primary-200">Total Spent:</span>
              <span className="font-semibold">
                {formatCurrency(profile.totalSpent)}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-primary-700/50 rounded-lg px-3 py-2 text-sm">
              <Calendar className="w-4 h-4 text-primary-300" />
              <span className="text-primary-200">Member since:</span>
              <span className="font-semibold">
                {formatDate(profile.joinDate)}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-primary-700/50 rounded-lg px-3 py-2 text-sm">
              <Award className="w-4 h-4 text-primary-300" />
              <span className="capitalize font-semibold">
                {profile.accountType}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
