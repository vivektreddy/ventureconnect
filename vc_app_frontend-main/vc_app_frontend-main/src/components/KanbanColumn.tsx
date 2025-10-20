import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { DollarSign } from 'lucide-react';
import { KanbanCard } from './cards/KanbanCard';
import { Deal } from '../types';

interface KanbanColumnProps {
  id: string;
  title: string;
  deals: Deal[];
  onCardClick: (deal: Deal) => void;
  onDeleteDeal?: (dealId: string) => void;
  isDragging: boolean;
  isDarkMode: boolean;
}

export function KanbanColumn({ id, title, deals, onCardClick, onDeleteDeal, isDragging, isDarkMode }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: id
  });
  const [activeFilter, setActiveFilter] = React.useState<string | null>(null);

  const filteredDeals = React.useMemo(() => {
    if (!activeFilter || title.toLowerCase() !== 'inbound') return deals;
    return deals.filter(deal => deal.source?.toLowerCase().includes(activeFilter.toLowerCase()));
  }, [deals, activeFilter, title]);

  return (
    <div className="w-[300px] flex-shrink-0">
      <div className="mb-4">
        <div className="flex items-center justify-center gap-3">
          <h2 className="font-bold">{title}</h2>
          <div className="flex items-center gap-2">
            <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {filteredDeals.length} deals
            </span>
          </div>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`space-y-4 min-h-[200px] p-4 rounded-lg border transition-colors ${
          isDarkMode 
            ? `${isDragging ? 'bg-emerald-900 border-emerald-700' : 'bg-gray-700 border-gray-700'}`
            : `${isDragging ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-200'}`
        }`}
      >
        {title.toLowerCase() === 'inbound' && (
          <div className="flex gap-2 mb-4">
            <span 
              onClick={() => setActiveFilter(activeFilter === 'inbound' ? null : 'inbound')}
              className={`px-2 py-1 text-sm rounded-full cursor-pointer ${
                isDarkMode
                  ? activeFilter === 'inbound'
                    ? 'bg-emerald-800 text-emerald-200'
                    : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                  : activeFilter === 'inbound'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Inbound
            </span>
            <span 
              onClick={() => setActiveFilter(activeFilter === 'vc' ? null : 'vc')}
              className={`px-2 py-1 text-sm rounded-full cursor-pointer ${
                isDarkMode
                  ? activeFilter === 'vc'
                    ? 'bg-emerald-800 text-emerald-200'
                    : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                  : activeFilter === 'vc'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              VC
            </span>
            <span 
              onClick={() => setActiveFilter(activeFilter === 'organic' ? null : 'organic')}
              className={`px-2 py-1 text-sm rounded-full cursor-pointer ${
                isDarkMode
                  ? activeFilter === 'organic'
                    ? 'bg-emerald-800 text-emerald-200'
                    : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                  : activeFilter === 'organic'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Organic
            </span>
          </div>
        )}
        {filteredDeals.map(deal => (
          <KanbanCard 
            key={deal.id} 
            deal={deal} 
            columnId={id}
            onCardClick={onCardClick}
            onDeleteDeal={onDeleteDeal}
            isDarkMode={isDarkMode}
          />
        ))}
      </div>
    </div>
  );
}