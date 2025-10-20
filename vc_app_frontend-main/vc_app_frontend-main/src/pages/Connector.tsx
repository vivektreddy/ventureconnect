import { ventureCapitalFirms, mockConnectorReceived, mockConnectorSent, VentureCapitalFirm } from '../data';
import { Search, ChevronDown } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { PageBase } from '../components/page/PageBase';
import { PageHeader } from '../components/page/PageHeader';
import { PageMenu } from '../components/page/PageMenu';
import { ConnectorDealCard } from '../components/cards/ConnectorDealCard';
import { Deal } from '../types';

export function Connector({ isDarkMode }: { isDarkMode: boolean }) {
  const location = useLocation();
  const [selectedFirmId, setSelectedFirmId] = useState<string | null>(ventureCapitalFirms[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('connector');

  // Base deals data - using actual deal IDs and names from the system
  const baseDeals = [
    { id: '1', name: 'Bytecraft Solutions' },
    { id: '2', name: 'Quantum Leap Tech' },
    { id: '9', name: 'CyberNova Systems' },
    { id: '3', name: 'Nexus Innovations' },
    { id: '4', name: 'Stellar Dynamics' },
    { id: '5', name: 'Fusion Labs' },
    { id: '6', name: 'Apex Ventures' },
    { id: '7', name: 'Catalyst Systems' },
    { id: '8', name: 'Nova Technologies' },
    { id: 'recent1', name: 'RouteIQ' },
    { id: 'recent2', name: 'Glider' },
    { id: 'recent3', name: 'Mezo' },
    { id: 'recent4', name: 'QuantumFlow' },
    { id: 'm1', name: 'Acme Robotics' },
    { id: 'm2', name: 'BioGenix' },
    { id: 'm3', name: 'FinSight' },
  ];

  // Combine base deals with pre-selected deal if it exists and isn't already in the list
  const deals = useMemo(() => {
    const preSelectedDeal = location.state?.preSelectedDeal as Deal | undefined;
    if (preSelectedDeal) {
      // Check if deal already exists by ID
      const dealExists = baseDeals.some(deal => deal.id === preSelectedDeal.id);
      if (!dealExists) {
        // Add the new deal
        return [...baseDeals, { id: preSelectedDeal.id, name: preSelectedDeal.title }];
      }
    }
    return baseDeals;
  }, [location.state?.preSelectedDeal?.id, location.state?.preSelectedDeal?.title]);

  const [selectedDeals, setSelectedDeals] = useState<string[]>([]);
  const [selectedFirms, setSelectedFirms] = useState<string[]>([]);
  const [hasUserInteractedWithPreSelected, setHasUserInteractedWithPreSelected] = useState(false);

  // Handle pre-selected deal from navigation state
  useEffect(() => {
    const preSelectedDeal = location.state?.preSelectedDeal as Deal | undefined;
    if (preSelectedDeal) {
      // Pre-select the deal
      setSelectedDeals([preSelectedDeal.id]);
      // Reset interaction state for new pre-selected deal
      setHasUserInteractedWithPreSelected(false);
    }
  }, [location.state?.preSelectedDeal?.id]); // Only depend on the deal ID to avoid unnecessary re-runs

  const filteredDeals = deals.filter(deal =>
    deal.name.toLowerCase().includes(searchQuery.toLowerCase())
  );



  const handleDealToggle = (dealId: string) => {
    // Check if this is the pre-selected deal being toggled
    const preSelectedDeal = location.state?.preSelectedDeal as Deal | undefined;
    if (preSelectedDeal && dealId === preSelectedDeal.id) {
      setHasUserInteractedWithPreSelected(true);
    }
    
    if (selectedDeals.includes(dealId)) {
      setSelectedDeals(selectedDeals.filter(id => id !== dealId));
    } else {
      setSelectedDeals([...selectedDeals, dealId]);
    }
  };

  const handleFirmToggle = (firmId: string) => {
    if (selectedFirms.includes(firmId)) {
      setSelectedFirms(selectedFirms.filter(id => id !== firmId));
    } else {
      setSelectedFirms([...selectedFirms, firmId]);
    }
  };

  // Get the selected firm data
  const selectedFirm = ventureCapitalFirms.find(firm => firm.id === selectedFirmId) || ventureCapitalFirms[0];

  return (
    <PageBase isDarkMode={isDarkMode}>
      <PageHeader isDarkMode={isDarkMode} title="Connector">
      </PageHeader>
      <PageMenu isDarkMode={isDarkMode} searchPlaceholder="Search for a VC">
        <button 
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'connector'
                ? isDarkMode 
                    ? 'bg-gray-700 text-white' 
                    : 'bg-gray-100 text-gray-900'
                : isDarkMode 
                    ? 'hover:bg-gray-700 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('connector')}
        >
            Connector
        </button>
        <button 
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'received'
              ? isDarkMode 
                  ? 'bg-gray-700 text-white' 
                  : 'bg-gray-100 text-gray-900'
              : isDarkMode 
                ? 'hover:bg-gray-700 text-gray-300 hover:text-white' 
                : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('received')}
        >
          Inbound Deals
        </button>
        <button 
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'sent'
              ? isDarkMode 
                  ? 'bg-gray-700 text-white' 
                  : 'bg-gray-100 text-gray-900'
              : isDarkMode 
                ? 'hover:bg-gray-700 text-gray-300 hover:text-white' 
                : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('sent')}
        >
          My Shared Deals
        </button>
      </PageMenu>
        <div className="flex flex-row h-full overflow-hidden">
            {activeTab === 'connector' && (
                <div className="flex flex-row w-full">
                    <div className={`w-80 overflow-y-auto border-r ${
                        isDarkMode ? 'border-gray-700' : 'border-gray-200'
                    }`}>
                        <div className="flex flex-col h-full p-4">
                            <div className="mb-4">
                                <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                                    Select VC Firms
                                </h3>
                                {selectedFirms.length > 0 && (
                                    <div className={`text-sm px-3 py-1 rounded-full inline-block ${
                                        isDarkMode 
                                            ? 'bg-green-900/30 text-green-400' 
                                            : 'bg-green-100 text-green-700'
                                    }`}>
                                        {selectedFirms.length} firm{selectedFirms.length !== 1 ? 's' : ''} selected
                                    </div>
                                )}
                            </div>
                            <div className="flex-grow space-y-1">
                                {ventureCapitalFirms.map((firm) => (
                                    <div 
                                        key={firm.id} 
                                        className={`p-4 rounded-lg cursor-pointer transition-colors border ${
                                            selectedFirms.includes(firm.id)
                                                ? isDarkMode 
                                                    ? 'bg-green-900/20 border-green-600/50 hover:bg-green-900/30' 
                                                    : 'bg-green-50 border-green-200 hover:bg-green-100'
                                                : isDarkMode 
                                                    ? 'bg-gray-800/50 border-gray-700 hover:bg-gray-700' 
                                                    : 'bg-white border-gray-200 hover:bg-gray-50'
                                        }`}
                                        onClick={() => {
                                            handleFirmToggle(firm.id);
                                            setSelectedFirmId(firm.id);
                                        }}
                                    >
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedFirms.includes(firm.id)}
                                                    onChange={() => handleFirmToggle(firm.id)}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className={`w-4 h-4 rounded border-2 ${
                                                        isDarkMode
                                                            ? 'border-gray-500 bg-gray-700 text-green-400 focus:ring-green-400 focus:ring-offset-gray-800'
                                                            : 'border-gray-300 bg-white text-green-600 focus:ring-green-500'
                                                    }`}
                                                />
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                    isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
                                                }`}>
                                                    {firm.name.charAt(0)}
                                                </div>
                                                <div className="flex-1">
                                                    <div className={`font-medium ${
                                                        isDarkMode ? 'text-gray-100' : 'text-gray-900'
                                                    }`}>
                                                        {firm.name}
                                                    </div>
                                                    <div className={`text-sm ${
                                                        isDarkMode ? 'text-gray-400' : 'text-gray-500'
                                                    }`}>
                                                        Last activity: 2d ago
                                                    </div>
                                                </div>
                                            </div>
                                    </div>
                                ))}
                            </div>
                            <button 
                                className={`mt-4 p-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                                    isDarkMode 
                                        ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                }`}
                                onClick={() => {}}
                            >
                                <span className="text-xl">+</span>
                                <span className="font-medium">Add VC Firm</span>
                            </button>
                        </div>
                    </div>

                    <div className="w-2/4 lg:w-2/4 md:w-3/4 overflow-y-auto p-4">
                        <div className="flex flex-col gap-6">
                            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                Select a Deal to Share
                            </h2>
                            
                            {/* Pre-selected Deal Notification */}
                            {location.state?.preSelectedDeal && 
                             selectedDeals.includes(location.state.preSelectedDeal.id) && 
                             !hasUserInteractedWithPreSelected && (
                                <div className={`p-3 rounded-lg border ${
                                    isDarkMode 
                                        ? 'bg-blue-900/20 border-blue-600/50 text-blue-300' 
                                        : 'bg-blue-50 border-blue-200 text-blue-800'
                                }`}>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${
                                            isDarkMode ? 'bg-blue-400' : 'bg-blue-500'
                                        }`}></div>
                                        <span className="text-sm font-medium">
                                            Deal "{location.state.preSelectedDeal.title}" has been pre-selected for sharing
                                        </span>
                                    </div>
                                </div>
                            )}
                            
                            <div className={`p-4 rounded-lg border shadow-lg ${
                                isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                            }`}>
                                <label className={`block mb-4 font-medium ${
                                    isDarkMode ? 'text-gray-200' : 'text-gray-700'
                                }`}>
                                    Select Deals to Share
                                </label>
                                
                                {/* Search Filter */}
                                <div className="mb-4">
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className={`w-full p-3 rounded-lg border ${
                                            isDarkMode 
                                                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                                                : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500'
                                        }`}
                                        placeholder="Search deals..."
                                    />
                                </div>

                                {/* Deals List with Checkboxes */}
                                <div className="space-y-2 max-h-60 overflow-y-auto">
                                    {filteredDeals.map((deal) => (
                                        <label
                                            key={deal.id}
                                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                                selectedDeals.includes(deal.id)
                                                    ? isDarkMode 
                                                        ? 'bg-green-900/20 border-green-600/50 hover:bg-green-900/30' 
                                                        : 'bg-green-50 border-green-200 hover:bg-green-100'
                                                    : isDarkMode 
                                                        ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700' 
                                                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedDeals.includes(deal.id)}
                                                onChange={() => handleDealToggle(deal.id)}
                                                className={`w-4 h-4 rounded border-2 ${
                                                    isDarkMode
                                                        ? 'border-gray-500 bg-gray-700 text-green-400 focus:ring-green-400 focus:ring-offset-gray-800'
                                                        : 'border-gray-300 bg-white text-green-600 focus:ring-green-500'
                                                }`}
                                            />
                                            <div className="flex-1">
                                                <div className={`font-medium ${
                                                    isDarkMode ? 'text-gray-100' : 'text-gray-900'
                                                }`}>
                                                    {deal.name}
                                                </div>
                                                <div className={`text-sm ${
                                                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                                                }`}>
                                                    Available to share
                                                </div>
                                            </div>
                                        </label>
                                    ))}
                                </div>

                                {/* Selected Deals Summary */}
                                {selectedDeals.length > 0 && (
                                    <div className={`mt-4 p-3 rounded-lg ${
                                        isDarkMode ? 'bg-gray-700/50' : 'bg-blue-50'
                                    }`}>
                                        <div className={`text-sm font-medium ${
                                            isDarkMode ? 'text-gray-200' : 'text-blue-900'
                                        }`}>
                                            {selectedDeals.length} deal{selectedDeals.length !== 1 ? 's' : ''} selected
                                        </div>
                                        <div className="flex flex-wrap gap-1 mt-2">
                                            {selectedDeals.map(dealId => {
                                                const deal = deals.find(d => d.id === dealId);
                                                if (!deal) return null;
                                                return (
                                                    <span
                                                        key={deal.id}
                                                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                                                            isDarkMode 
                                                                ? 'bg-green-900/30 text-green-400' 
                                                                : 'bg-green-100 text-green-800'
                                                        }`}
                                                    >
                                                        {deal.name}
                                                        <button
                                                            onClick={() => handleDealToggle(deal.id)}
                                                            className={`ml-1 hover:bg-opacity-80 rounded-full ${
                                                                isDarkMode ? 'hover:bg-green-800' : 'hover:bg-green-200'
                                                            }`}
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className={`p-4 rounded-lg border ${
                                isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                            }`}>
                                <label className={`block mb-2 font-medium ${
                                    isDarkMode ? 'text-gray-200' : 'text-gray-700'
                                }`}>
                                    Message
                                </label>
                                <textarea 
                                    className={`w-full p-3 rounded-lg border mb-4 min-h-[120px] ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                                            : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500'
                                    }`}
                                    placeholder="Add a message about the deal(s)..."
                                />

                                <div className="space-y-3">
                                    <label className={`block font-medium ${
                                        isDarkMode ? 'text-gray-200' : 'text-gray-700'
                                    }`}>
                                        Sharing Options
                                    </label>
                                    <div className="space-y-2">
                                        <label className={`flex items-center gap-2 cursor-pointer ${
                                            isDarkMode ? 'text-gray-300' : 'text-gray-600'
                                        }`}>
                                            <input 
                                                type="radio" 
                                                name="shareOption" 
                                                defaultChecked 
                                                className={`appearance-none w-4 h-4 rounded-sm border cursor-pointer ${
                                                    isDarkMode 
                                                        ? 'border-gray-600 bg-gray-700 checked:bg-green-900 checked:border-green-700' 
                                                        : 'border-gray-300 bg-gray-50 checked:bg-green-600 checked:border-green-500'
                                                }`}
                                            />
                                            Share entire deal
                                        </label>
                                        <label className={`flex items-center gap-2 cursor-pointer ${
                                            isDarkMode ? 'text-gray-300' : 'text-gray-600'
                                        }`}>
                                            <input 
                                                type="radio" 
                                                name="shareOption" 
                                                className={`appearance-none w-4 h-4 rounded-sm border cursor-pointer ${
                                                    isDarkMode 
                                                        ? 'border-gray-600 bg-gray-700 checked:bg-green-900 checked:border-green-700' 
                                                        : 'border-gray-300 bg-gray-50 checked:bg-green-600 checked:border-green-500'
                                                }`}
                                            />
                                            Share deal files only
                                        </label>
                                        <label className={`flex items-center gap-2 cursor-pointer ${
                                            isDarkMode ? 'text-gray-300' : 'text-gray-600'
                                        }`}>
                                            <input 
                                                type="radio" 
                                                name="shareOption" 
                                                className={`appearance-none w-4 h-4 rounded-sm border cursor-pointer ${
                                                    isDarkMode 
                                                        ? 'border-gray-600 bg-gray-700 checked:bg-green-900 checked:border-green-700' 
                                                        : 'border-gray-300 bg-gray-50 checked:bg-green-600 checked:border-green-500'
                                                }`}
                                            />
                                            Share deal details only
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <button 
                                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                                    selectedFirms.length === 0 || selectedDeals.length === 0
                                        ? isDarkMode
                                            ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : isDarkMode 
                                            ? 'bg-green-900 hover:bg-green-800 text-white' 
                                            : 'bg-green-600 hover:bg-green-700 text-white'
                                }`}
                                disabled={selectedFirms.length === 0 || selectedDeals.length === 0}
                            >
                                Send {selectedDeals.length} Deal{selectedDeals.length !== 1 ? 's' : ''} to {selectedFirms.length} Firm{selectedFirms.length !== 1 ? 's' : ''}
                            </button>
                        </div>
                    </div>

                    <div className={`w-1/4 overflow-y-auto border-l hidden lg:block ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} p-4`}>
                        <div className="flex flex-col gap-6">
                            <div className="flex flex-col gap-1">
                                <h2 className={`text-lg font-bold ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                                    {selectedFirm.name}
                                </h2>
                                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    {selectedFirm.description}
                                </span>
                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <div className={`px-3 py-1 rounded-full text-xs ${
                                        isDarkMode 
                                            ? 'bg-gray-700 text-gray-300' 
                                            : 'bg-gray-200 text-gray-700'
                                    }`}>
                                        <span className="font-medium">Stage:</span> {selectedFirm.stage}
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-xs ${
                                        isDarkMode 
                                            ? 'bg-gray-700 text-gray-300' 
                                            : 'bg-gray-200 text-gray-700'
                                    }`}>
                                        <span className="font-medium">Location:</span> {selectedFirm.location}
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-xs ${
                                        isDarkMode 
                                            ? 'bg-gray-700 text-gray-300' 
                                            : 'bg-gray-200 text-gray-700'
                                    }`}>
                                        <span className="font-medium">Industry:</span> {selectedFirm.industry}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className={`p-4 rounded-lg ${
                                    isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'
                                } flex flex-col`}>
                                    <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Inbound</div>
                                    <div className={`text-2xl font-bold ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>{selectedFirm.inboundDeals}</div>
                                </div>
                                <div className={`p-4 rounded-lg ${
                                    isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'
                                } flex flex-col`}>
                                    <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Outbound</div>
                                    <div className={`text-2xl font-bold ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>{selectedFirm.outboundDeals}</div>
                                </div>
                            </div>

                            <div className={`rounded-lg p-4 ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                                <h3 className={`text-sm font-medium mb-4 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                                    Deal Stage Distribution
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`text-xs w-24 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Initial</div>
                                        <div className="relative flex-grow h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div className={`absolute h-full ${
                                                isDarkMode ? 'bg-green-300/70' : 'bg-green-300'
                                            } rounded-full`} style={{ 
                                                width: `${(selectedFirm.dealStageDistribution.initial / Math.max(...Object.values(selectedFirm.dealStageDistribution))) * 100}%` 
                                            }}></div>
                                        </div>
                                        <div className={`text-xs w-8 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{selectedFirm.dealStageDistribution.initial}</div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className={`text-xs w-24 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Pitch Sent</div>
                                        <div className="relative flex-grow h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div className={`absolute h-full ${
                                                isDarkMode ? 'bg-green-400/70' : 'bg-green-400'
                                            } rounded-full`} style={{ 
                                                width: `${(selectedFirm.dealStageDistribution.pitchSent / Math.max(...Object.values(selectedFirm.dealStageDistribution))) * 100}%` 
                                            }}></div>
                                        </div>
                                        <div className={`text-xs w-8 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{selectedFirm.dealStageDistribution.pitchSent}</div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className={`text-xs w-24 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>In Discussion</div>
                                        <div className="relative flex-grow h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div className={`absolute h-full ${
                                                isDarkMode ? 'bg-green-500/70' : 'bg-green-500'
                                            } rounded-full`} style={{ 
                                                width: `${(selectedFirm.dealStageDistribution.inDiscussion / Math.max(...Object.values(selectedFirm.dealStageDistribution))) * 100}%` 
                                            }}></div>
                                        </div>
                                        <div className={`text-xs w-8 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{selectedFirm.dealStageDistribution.inDiscussion}</div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className={`text-xs w-24 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Due Diligence</div>
                                        <div className="relative flex-grow h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div className={`absolute h-full ${
                                                isDarkMode ? 'bg-green-600/70' : 'bg-green-600'
                                            } rounded-full`} style={{ 
                                                width: `${(selectedFirm.dealStageDistribution.dueDiligence / Math.max(...Object.values(selectedFirm.dealStageDistribution))) * 100}%` 
                                            }}></div>
                                        </div>
                                        <div className={`text-xs w-8 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{selectedFirm.dealStageDistribution.dueDiligence}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <h3 className={`text-md font-bold ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>Contacts</h3>
                                <div className="flex flex-col gap-2">
                                    {selectedFirm.contacts.map((contact, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <img 
                                                src={contact.avatar}
                                                alt={contact.name}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                            <div className="flex-1">
                                                <div className={`font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>{contact.name}</div>
                                                <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{contact.email}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {activeTab === 'received' && (
                <div className="flex flex-col w-full h-full overflow-hidden">
                    <div className="flex items-center justify-between p-6 pb-4">
                        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            Received Deals
                        </h2>
                        <div className="flex gap-2">
                            <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isDarkMode 
                                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}>
                                Filter
                            </button>
                            <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isDarkMode 
                                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}>
                                Sort
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto px-6 pb-6">
                        <div className="grid grid-cols-1 gap-6">
                            {mockConnectorReceived.map((deal) => (
                                <ConnectorDealCard key={deal.id} deal={deal} type="received" isDarkMode={isDarkMode} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
            {activeTab === 'sent' && (
                <div className="flex flex-col w-full h-full overflow-hidden">
                    <div className="flex items-center justify-between p-6 pb-4">
                        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            Sent Deals
                        </h2>
                        <div className="flex gap-2">
                            <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isDarkMode 
                                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}>
                                Filter
                            </button>
                            <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isDarkMode 
                                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}>
                                Sort
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto px-6 pb-6">
                        <div className="grid grid-cols-1 gap-6">
                            {mockConnectorSent.map((deal) => (
                                <ConnectorDealCard key={deal.id} deal={deal} type="sent" isDarkMode={isDarkMode} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    </PageBase>
  );
}