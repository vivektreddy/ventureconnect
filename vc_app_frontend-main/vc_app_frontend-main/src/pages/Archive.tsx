import React, { useState } from 'react';
import { ArchiveAutomator } from '../components/cards/ArchiveAutomator';
import { DealTable } from '../components/DealTable';
import { Deal, Column } from '../types';
import { archivedMonitoringColumns, archivedCleanupColumns } from '../data';
import { PageBase } from '../components/page/PageBase';
import { PageHeader } from '../components/page/PageHeader';
import { KanbanModal } from '../components/modals/KanbanModal';
import { createPortal } from 'react-dom';

export function Archive({ isDarkMode }: { isDarkMode: boolean }) {
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [dealUpdateHandler, setDealUpdateHandler] = useState<((dealId: string, updates: Partial<Deal>) => void) | null>(null);
  const [activeTab, setActiveTab] = useState<'automate' | 'cleanup'>('automate');
  const [cleanupColumns, setCleanupColumns] = useState<Column[]>(archivedCleanupColumns);
  const [monitoringColumns, setMonitoringColumns] = useState<Column[]>(archivedMonitoringColumns);
  const [updatingDeals, setUpdatingDeals] = useState<Set<string>>(new Set());

  // Use different columns based on active tab
  const columns = activeTab === 'automate' ? monitoringColumns : cleanupColumns;

  const handleCardClick = (deal: Deal, onUpdate?: (dealId: string, updates: Partial<Deal>) => void) => {
    setSelectedDeal(deal);
    setDealUpdateHandler(() => onUpdate);
  };

  const handleRemoveOldDeals = () => {
    const threeYearsAgo = new Date();
    threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);
    
    setCleanupColumns(prevColumns => 
      prevColumns.map(column => ({
        ...column,
        deals: column.deals.filter(deal => {
          if (!deal.createdDate) return true; // Keep deals without created date
          return new Date(deal.createdDate) > threeYearsAgo;
        }),
        totalAmount: column.deals
          .filter(deal => {
            if (!deal.createdDate) return true;
            return new Date(deal.createdDate) > threeYearsAgo;
          })
          .reduce((sum, deal) => sum + (deal.amount || 0), 0)
      }))
    );
  };

  const handleUpdateDeals = (dealIds: string[]) => {
    // Start flashing effect for the specified deals
    setUpdatingDeals(new Set(dealIds));
    
    // After a short delay, update the lastUpdated dates and stop flashing
    setTimeout(() => {
      const currentDate = new Date();
      
      setMonitoringColumns(prevColumns => 
        prevColumns.map(column => ({
          ...column,
          deals: column.deals.map(deal => 
            dealIds.includes(deal.id) 
              ? { ...deal, lastUpdated: currentDate }
              : deal
          )
        }))
      );
      
      // Stop flashing effect
      setUpdatingDeals(new Set());
    }, 2000); // Flash for 2 seconds
  };

  return (
    <PageBase isDarkMode={isDarkMode}>
      <PageHeader isDarkMode={isDarkMode} title="Archived Deals">
      </PageHeader>
      <div className={`h-full overflow-auto ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-black'}`}>
        <div className="p-6 space-y-6">
          <ArchiveAutomator 
            isDarkMode={isDarkMode}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onRemoveOldDeals={handleRemoveOldDeals}
            onUpdateDeals={handleUpdateDeals}
          />
          <DealTable 
            columns={columns} 
            onDealClick={handleCardClick}
            isDarkMode={isDarkMode}
            updatingDeals={updatingDeals}
          />
        </div>
      </div>

      {selectedDeal && createPortal(
        <KanbanModal 
          deal={selectedDeal}
          onClose={() => setSelectedDeal(null)} 
          onDealUpdate={dealUpdateHandler || undefined}
          isDarkMode={isDarkMode}
        />,
        document.body
      )}
    </PageBase>
  );
} 