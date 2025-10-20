import React, { useState, useMemo } from 'react';
import { Column, Deal } from '../types';
import { ChevronUp, ChevronDown, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTag } from '../contexts/TagContext';

interface DealTableProps {
  columns: Column[];
  onDealClick: (deal: Deal, onUpdate?: (dealId: string, updates: Partial<Deal>) => void) => void;
  onDealUpdate?: (dealId: string, updates: Partial<Deal>) => void;
  initialSortConfig?: { key: string; direction: 'asc' | 'desc' } | null;
  isDarkMode?: boolean;
  updatingDeals?: Set<string>;
}

export function DealTable({ columns, onDealClick, onDealUpdate, initialSortConfig = null, isDarkMode = false, updatingDeals }: DealTableProps) {
  const navigate = useNavigate();
  const { getIndustryOptions, getFundingStageOptions } = useTag();
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [dealIndustries, setDealIndustries] = useState<Record<string, string>>({});
  const [dealNewColumnValues, setDealNewColumnValues] = useState<Record<string, string>>({});
  const [dealAmountValues, setDealAmountValues] = useState<Record<string, string>>({});
  const [editingIndustryId, setEditingIndustryId] = useState<string | null>(null);
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [dealStages, setDealStages] = useState<Record<string, string>>({});
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(initialSortConfig);
  const industryOptions = getIndustryOptions();
  const stageOptions = getFundingStageOptions();
  
  // Function to get initials from a name
  const getInitials = (name: string) => {
    if (!name) return '';
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('');
  };
  
  const allDeals = useMemo(() => {
    return columns.flatMap(column => 
      column.deals.map(deal => ({
        ...deal,
        status: deal.id.startsWith('archive-cleanup-') ? 'Closed' : 
                deal.id.startsWith('archive-monitor-') ? 'Monitor' : 
                column.title
      }))
    );
  }, [columns]);

  const filteredAndSortedDeals = useMemo(() => {
    let filtered = allDeals.filter(deal => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        let dealValue;
        if (key === 'newColumn') {
          dealValue = dealNewColumnValues[deal.id] ?? deal.newColumn ?? '';
        } else if (key === 'amount') {
          // Remove commas from both filter and value for comparison
          const filterValue = value.replace(/,/g, '');
          dealValue = (dealAmountValues[deal.id] ?? (deal.amount !== undefined ? String(deal.amount) : '')).replace(/,/g, '');
          return dealValue.toLowerCase().includes(filterValue.toLowerCase());
        } else if (key === 'contact.name') {
          // Search both full name and initials for lead column
          const fullName = deal.contact?.name || '';
          const initials = getInitials(fullName);
          return fullName.toLowerCase().includes(value.toLowerCase()) || 
                 initials.toLowerCase().includes(value.toLowerCase());
        } else {
          dealValue = String(deal[key as keyof typeof deal] || '');
        }
        return dealValue.toLowerCase().includes(value.toLowerCase());
      });
    });

    // Apply sorting
    if (sortConfig) {
      filtered.sort((a, b) => {
        if (sortConfig.key === 'lastUpdated') {
          const aDate = new Date(a.lastUpdated);
          const bDate = new Date(b.lastUpdated);
          return sortConfig.direction === 'asc' 
            ? aDate.getTime() - bDate.getTime()
            : bDate.getTime() - aDate.getTime();
        }
        if (sortConfig.key === 'createdDate') {
          const aDate = a.createdDate ? new Date(a.createdDate) : new Date(0);
          const bDate = b.createdDate ? new Date(b.createdDate) : new Date(0);
          return sortConfig.direction === 'asc' 
            ? aDate.getTime() - bDate.getTime()
            : bDate.getTime() - aDate.getTime();
        }
        return 0;
      });
    }

    return filtered;
  }, [allDeals, filters, dealNewColumnValues, dealAmountValues, sortConfig]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleShareToDeal = (deal: Deal, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click when share button is clicked
    // Navigate to connector page with deal pre-selected
    navigate('/connector', { state: { preSelectedDeal: deal } });
  };

  const handleSort = (key: string) => {
    setSortConfig(prevConfig => {
      if (prevConfig?.key === key) {
        // Toggle direction if same key
        return {
          key,
          direction: prevConfig.direction === 'asc' ? 'desc' : 'asc'
        };
      } else {
        // New key, start with desc (newest first)
        return { key, direction: 'desc' };
      }
    });
  };

  const handleIndustryChange = (dealId: string, newIndustry: string) => {
    setDealIndustries(prev => ({ ...prev, [dealId]: newIndustry }));
    setEditingIndustryId(null);
  };

  const handleStageChange = (dealId: string, newStage: string) => {
    setDealStages(prev => ({ ...prev, [dealId]: newStage }));
    setEditingStageId(null);
    onDealUpdate?.(dealId, { stage: newStage });
  };

  // Handle updates from the modal
  const handleDealUpdateFromModal = (dealId: string, updates: Partial<Deal>) => {
    if (updates.stage !== undefined) {
      setDealStages(prev => ({ ...prev, [dealId]: updates.stage! }));
    }
    if (updates.industry !== undefined) {
      setDealIndustries(prev => ({ ...prev, [dealId]: updates.industry! }));
    }
    if (updates.amount !== undefined) {
      setDealAmountValues(prev => ({ ...prev, [dealId]: updates.amount!.toLocaleString() }));
    }
    if (updates.newColumn !== undefined) {
      setDealNewColumnValues(prev => ({ ...prev, [dealId]: updates.newColumn! }));
    }
    onDealUpdate?.(dealId, updates);
  };

  const handleNewColumnChange = (dealId: string, value: string) => {
    setDealNewColumnValues(prev => ({ ...prev, [dealId]: value }));
  };

  const handleAmountChange = (dealId: string, value: string) => {
    // Only allow numbers and commas
    const cleaned = value.replace(/[^\d.,]/g, '');
    setDealAmountValues(prev => ({ ...prev, [dealId]: cleaned }));
  };

  // Helper for colored badges
  const badgeColor = (type: string, value: string) => {
    if (type === 'status') {
      if (value.toLowerCase().includes('pass')) {
        return isDarkMode ? 'bg-red-900/20 text-red-400' : 'bg-red-100 text-red-700';
      }
      if (value.toLowerCase().includes('monitor')) {
        return isDarkMode ? 'bg-yellow-900/20 text-yellow-400' : 'bg-yellow-100 text-yellow-700';
      }
      if (value.toLowerCase().includes('screen')) {
        return isDarkMode ? 'bg-blue-900/20 text-blue-400' : 'bg-blue-100 text-blue-700';
      }
      return isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700';
    }

    return 'bg-gray-100 text-gray-700';
  };

  // Helper for avatar fallback colors
  const getAvatarFallbackColor = () => {
    return isDarkMode ? 'bg-gray-600' : 'bg-gray-300';
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };


  return (
    <div className={`rounded-lg shadow-lg border ${
      isDarkMode ? 'border-gray-700' : 'border-gray-200'
    }`}>
      <div className="overflow-auto max-h-[800px]">
        <table className={`w-full border-collapse ${
          isDarkMode ? 'bg-gray-800' : 'bg-white min-w-[2000px]'
        }`}>
        <thead>
          <tr>
            <th className={`sticky top-0 z-10 border-b w-20 ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <div className={`p-3 m-1 text-sm font-medium text-center ${
                isDarkMode ? 'text-gray-200' : 'text-gray-800'
              }`}>
                Share
              </div>
            </th>
            <th className={`sticky top-0 z-10 border-b w-48 ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <div className={`p-3 m-1 flex items-center justify-between cursor-pointer rounded transition-colors text-sm font-medium ${
                isDarkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-200 text-gray-800'
              }`} onClick={() => handleSort('createdDate')}>
                <span className="font-semibold">Created Date</span>
                <div className="flex items-center">
                  {sortConfig?.key === 'createdDate' ? (
                    sortConfig.direction === 'desc' ? 
                      <ChevronDown className="w-4 h-4 text-green-600" /> : 
                      <ChevronUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="flex flex-col">
                      <ChevronUp className="w-3 h-3 text-gray-400 -mb-1" />
                      <ChevronDown className="w-3 h-3 text-gray-400" />
                    </div>
                  )}
                </div>
              </div>
            </th>
            <th className={`sticky top-0 z-10 border-b w-48 ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <div className={`p-3 m-1 flex items-center justify-between cursor-pointer rounded transition-colors text-sm font-medium ${
                isDarkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-200 text-gray-800'
              }`} onClick={() => handleSort('lastUpdated')}>
                <span className="font-semibold">Last Updated</span>
                <div className="flex items-center">
                  {sortConfig?.key === 'lastUpdated' ? (
                    sortConfig.direction === 'desc' ? 
                      <ChevronDown className="w-4 h-4 text-green-600" /> : 
                      <ChevronUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="flex flex-col">
                      <ChevronUp className="w-3 h-3 text-gray-400 -mb-1" />
                      <ChevronDown className="w-3 h-3 text-gray-400" />
                    </div>
                  )}
                </div>
              </div>
            </th>
            <th className={`sticky top-0 z-10 border-b w-64 ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <input
                placeholder="Company"
                className={`w-full px-2 py-1.5 mx-2 my-1.5 text-sm rounded border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                  isDarkMode 
                    ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                    : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                }`}
                onChange={e => handleFilterChange('title', e.target.value)}
                value={filters['title'] || ''}
              />
            </th>
            <th className={`sticky top-0 z-10 border-b w-24 ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <input
                placeholder="Lead"
                className={`w-full px-2 py-1.5 mx-2 my-1.5 text-sm rounded border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                  isDarkMode 
                    ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                    : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                }`}
                onChange={e => handleFilterChange('contact.name', e.target.value)}
                value={filters['contact.name'] || ''}
              />
            </th>
            <th className={`sticky top-0 z-10 border-b ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <input
                placeholder="Status"
                className={`w-full px-2 py-1.5 mx-2 my-1.5 text-sm rounded border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                  isDarkMode 
                    ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                    : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                }`}
                onChange={e => handleFilterChange('status', e.target.value)}
                value={filters['status'] || ''}
              />
            </th>
            <th className={`sticky top-0 z-10 border-b w-48 ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <input
                placeholder="Stage"
                className={`w-full px-2 py-1.5 mx-2 my-1.5 text-sm rounded border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                  isDarkMode 
                    ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                    : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                }`}
                onChange={e => handleFilterChange('stage', e.target.value)}
                value={filters['stage'] || ''}
              />
            </th>
            <th className={`sticky top-0 z-10 border-b w-60 ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <input
                placeholder="Amount"
                className={`w-full px-2 py-1.5 mx-2 my-1.5 text-sm rounded border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                  isDarkMode 
                    ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                    : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                }`}
                onChange={e => handleFilterChange('amount', e.target.value)}
                value={filters['amount'] || ''}
              />
            </th>
            <th className={`sticky top-0 z-10 border-b ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <input
                placeholder="Industry"
                className={`w-full px-2 py-1.5 mx-2 my-1.5 text-sm rounded border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                  isDarkMode 
                    ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                    : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                }`}
                onChange={e => handleFilterChange('industry', e.target.value)}
                value={filters['industry'] || ''}
              />
            </th>
            <th className={`sticky top-0 z-10 border-b ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <input
                placeholder="Location"
                className={`w-full px-2 py-1.5 mx-2 my-1.5 text-sm rounded border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                  isDarkMode 
                    ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                    : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                }`}
                onChange={e => handleFilterChange('location', e.target.value)}
                value={filters['location'] || ''}
              />
            </th>
            <th className={`sticky top-0 z-10 border-b ${
              isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-200'
            }`}>
              <input
                placeholder="New Column"
                className={`w-full px-2 py-1.5 mx-2 my-1.5 text-sm rounded border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                  isDarkMode 
                    ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                    : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                }`}
                onChange={e => handleFilterChange('newColumn', e.target.value)}
                value={filters['newColumn'] || ''}
              />
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredAndSortedDeals.map(deal => (
            <tr 
              key={deal.id}
              className={`transition-colors cursor-pointer border-b ${
                isDarkMode 
                  ? 'hover:bg-gray-700/50 border-gray-700' 
                  : 'hover:bg-gray-50 border-gray-200'
              }`}
              onClick={() => onDealClick({
                ...deal,
                stage: dealStages[deal.id] || deal.stage,
                industry: dealIndustries[deal.id] || deal.industry,
                amount: dealAmountValues[deal.id] ? 
                  parseInt(dealAmountValues[deal.id].replace(/,/g, '')) || deal.amount : 
                  deal.amount,
                newColumn: dealNewColumnValues[deal.id] || deal.newColumn
              }, handleDealUpdateFromModal)}
            >
              <td className="px-4 py-3 text-center">
                <button
                  onClick={(e) => handleShareToDeal({
                    ...deal,
                    stage: dealStages[deal.id] || deal.stage,
                    industry: dealIndustries[deal.id] || deal.industry,
                    amount: dealAmountValues[deal.id] ? 
                      parseInt(dealAmountValues[deal.id].replace(/,/g, '')) || deal.amount : 
                      deal.amount,
                    newColumn: dealNewColumnValues[deal.id] || deal.newColumn
                  }, e)}
                  className={`p-2 rounded-md transition-colors ${
                    isDarkMode
                      ? 'hover:bg-gray-700 text-gray-400 hover:text-green-400'
                      : 'hover:bg-gray-100 text-gray-500 hover:text-green-600'
                  }`}
                  title="Share to VC"
                >
                  <Share2 size={16} />
                </button>
              </td>
              <td className={`px-4 py-3 whitespace-nowrap text-center ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                <span className="text-sm font-medium">
                  {deal.createdDate ? formatDate(deal.createdDate) : '—'}
                </span>
              </td>
              <td className={`px-4 py-3 whitespace-nowrap text-center ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                <span className={`text-sm font-medium transition-all duration-300 ${
                  updatingDeals?.has(deal.id) 
                    ? 'animate-pulse bg-gray-300 text-transparent rounded px-1' 
                    : ''
                }`}>
                  {formatDate(deal.lastUpdated)}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-center">
                <span className={`text-base font-semibold ${
                  isDarkMode ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  {deal.title || 'Unnamed Deal'}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-center">
                <div className="flex justify-center">
                  <span className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-semibold text-sm ${deal.contact?.avatarColor || 'bg-blue-100 text-blue-800'}`}>
                    {getInitials(deal.contact?.name || '')}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 align-middle text-center">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${badgeColor('status', deal.status)}`}>
                  {deal.status}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-center">
                {editingStageId === deal.id ? (
                  <select
                    className={`w-full px-3 py-1.5 border rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-gray-200' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    value={dealStages[deal.id] || deal.stage || ''}
                    autoFocus
                    onBlur={() => setEditingStageId(null)}
                    onChange={e => handleStageChange(deal.id, e.target.value)}
                    onMouseDown={e => e.stopPropagation()}
                    onClick={e => e.stopPropagation()}
                  >
                    <option value="">—</option>
                    {stageOptions.map((opt: string) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <span 
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      isDarkMode 
                        ? 'bg-blue-900/30 text-blue-300 hover:bg-blue-900/50' 
                        : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                    }`}
                    onClick={e => {
                      e.stopPropagation();
                      setEditingStageId(deal.id);
                    }}
                    onMouseDown={e => e.stopPropagation()}
                  >
                    {dealStages[deal.id] || deal.stage || '—'}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-center">
                <div className="relative">
                  <span className={`absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-sm ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>$</span>
                  <input
                    type="text"
                    className={`w-full pl-7 pr-3 py-1.5 rounded text-base text-center border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                      isDarkMode 
                        ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                        : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                    }`}
                    value={dealAmountValues[deal.id] ?? (deal.amount !== undefined ? deal.amount.toLocaleString() : '')}
                    onChange={e => handleAmountChange(deal.id, e.target.value)}
                    onClick={e => e.stopPropagation()}
                    onMouseDown={e => e.stopPropagation()}
                    placeholder="Amount"
                    inputMode="decimal"
                  />
                </div>
              </td>
              <td className="px-4 py-3 align-middle text-center">
                {editingIndustryId === deal.id ? (
                  <select
                    className={`w-full px-2 py-1.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-gray-200' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    value={dealIndustries[deal.id] || deal.industry || ''}
                    autoFocus
                    onBlur={() => setEditingIndustryId(null)}
                    onChange={e => handleIndustryChange(deal.id, e.target.value)}
                    onMouseDown={e => e.stopPropagation()}
                    onClick={e => e.stopPropagation()}
                  >
                    <option value="">—</option>
                    {industryOptions.map((opt: string) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                      isDarkMode 
                        ? 'bg-green-900/30 text-green-300 hover:bg-green-900/50' 
                        : 'bg-green-100 text-green-800 hover:bg-green-200'
                    }`}
                    onClick={e => {
                      e.stopPropagation();
                      setEditingIndustryId(deal.id);
                    }}
                  >
                    {dealIndustries[deal.id] || deal.industry || '—'}
                  </span>
                )}
              </td>
              <td className={`px-4 py-3 align-middle text-center text-base ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {deal.location || '—'}
              </td>
              <td className="px-4 py-3 align-middle text-center">
                <input
                  type="text"
                  className={`w-full px-3 py-1.5 rounded text-base border-0 shadow-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all ${
                    isDarkMode 
                      ? 'bg-gray-700/60 text-gray-200 placeholder-gray-500 focus:bg-gray-700' 
                      : 'bg-gray-50/80 text-gray-900 placeholder-gray-500 focus:bg-white'
                  }`}
                  value={dealNewColumnValues[deal.id] || ''}
                  onChange={e => handleNewColumnChange(deal.id, e.target.value)}
                  onClick={e => e.stopPropagation()}
                  onMouseDown={e => e.stopPropagation()}
                  placeholder="Value"
                />
              </td>
            </tr>
          ))}
          {filteredAndSortedDeals.length === 0 && (
            <tr>
              <td colSpan={9} className={`p-4 text-center ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                No deals found matching the filters
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
}
