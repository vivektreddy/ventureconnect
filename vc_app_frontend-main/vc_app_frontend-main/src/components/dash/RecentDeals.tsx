import React from 'react';
import { Card, CardContent } from '../cards/card';
import { Button } from '../ui/button';
import { TrendingUp, DollarSign } from 'lucide-react';
import { recentDeals } from '../../data';
import type { RecentDeal } from '../../types';

interface RecentDealsProps {
  isDarkMode?: boolean;
}

export const RecentDeals: React.FC<RecentDealsProps> = ({ isDarkMode = false }) => {
  return (
    <Card className={isDarkMode ? 'bg-gray-800 border-gray-700' : ''}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-lg font-semibold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            <TrendingUp size={18} />
            Recent Deal Cards
          </h3>
          <Button variant="link" size="sm">
            View All
          </Button>
        </div>
        <div className="space-y-3">
          {recentDeals.map((deal) => (
            <div 
              key={deal.id}
              className={`flex items-center justify-between p-3 rounded-lg border transition-colors hover:bg-gray-50 ${
                isDarkMode 
                  ? 'border-gray-600 hover:bg-gray-700 text-gray-200' 
                  : 'border-gray-200 hover:bg-gray-50 text-gray-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isDarkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-600'
                }`}>
                  <DollarSign size={14} />
                </div>
                <div>
                  <div className="font-medium">{deal.name}</div>
                  <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {deal.sector}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">{deal.amount}</div>
                <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {deal.stage}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
