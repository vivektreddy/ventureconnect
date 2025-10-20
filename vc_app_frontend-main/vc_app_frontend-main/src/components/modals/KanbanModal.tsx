import React from 'react';
import { X, Paperclip, FileText, Settings, Globe, MoreHorizontal, Calendar, Minimize, Maximize, ArrowLeft, Pin, Send, MapPin, Brain, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Deal } from '../../types';
import Messages from '../tabs/Messages';
import { messages } from '../../data';
import { Appointments } from '../tabs/Appointments';
import { MessagesTab } from '../tabs/MessagesTab';
import { OverviewTab } from '../tabs/Overview';
import { FilesTab } from '../tabs/Files';
import { FinancialsTab } from '../tabs/Financials';
import RoboCheck from '../cards/RoboCheck';
import { useTag } from '../../contexts/TagContext';
import { useKanbanData } from '../../contexts/KanbanDataContext';

export interface KanbanModalProps {
  deal: Deal;
  onClose: () => void;
  onDealUpdate?: (dealId: string, updates: Partial<Deal>) => void;
  isDarkMode: boolean;
  isLoadingDealDetails?: boolean;
}

// Loading Input Component
interface LoadingInputProps {
  type?: 'text' | 'select' | 'contact' | 'location';
  className?: string;
}

function LoadingInput({ type = 'text', className = '' }: LoadingInputProps) {
  if (type === 'contact') {
    return (
      <div className={`flex items-center gap-3 p-2 border rounded-lg ${className}`}>
        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700/30 animate-pulse" />
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-gray-100 dark:bg-gray-700/30 rounded w-24 animate-pulse" />
          <div className="h-3 bg-gray-100 dark:bg-gray-700/30 rounded w-16 animate-pulse" />
        </div>
      </div>
    );
  }

  if (type === 'select') {
    return (
      <div className={`w-full p-2 border rounded-lg bg-transparent flex items-center ${className}`}>
        <div className="h-4 bg-gray-100 dark:bg-gray-700/30 rounded w-24 animate-pulse" />
      </div>
    );
  }

  if (type === 'location') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <MapPin className="w-4 h-4 text-gray-300 dark:text-gray-600" />
        <div className="h-4 bg-gray-100 dark:bg-gray-700/30 rounded w-32 animate-pulse" />
      </div>
    );
  }

  return (
    <div className={`h-4 bg-gray-100 dark:bg-gray-700/30 rounded w-32 animate-pulse ${className}`} />
  );
}

export function KanbanModal({ deal, onClose, onDealUpdate, isDarkMode, isLoadingDealDetails = false }: KanbanModalProps) {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState('Overview');
  const [currentDeal, setCurrentDeal] = React.useState(deal);
  const { columns } = useKanbanData();

  // Update currentDeal when the deal prop changes (e.g., when API data loads)
  React.useEffect(() => {
    setCurrentDeal(deal);
  }, [deal]);
  const [showAnalysis, setShowAnalysis] = React.useState(false);
  const [isAIFilling, setIsAIFilling] = React.useState(false);
  const [editingIndustry, setEditingIndustry] = React.useState(false);
  const [industryValue, setIndustryValue] = React.useState(deal.industry || '');

  // Update industryValue when the deal prop changes
  React.useEffect(() => {
    setIndustryValue(deal.industry || '');
  }, [deal.industry]);
  const [founder, setFounder] = React.useState<null | { name: string; initials: string; avatarColor: string }>(
    null
  );
  
  // RoboCheck recommendations state
  const [roboCheckRecommendations, setRoboCheckRecommendations] = React.useState<{
    nextStep: string;
    lastAction: string;
    allChecksSuccessful: boolean;
    failedChecks: number;
  } | null>(null);
  
  const { getIndustryOptions, getFundingStageOptions } = useTag();
  const industryOptions = getIndustryOptions();
  const stageOptions = getFundingStageOptions();
  
  // Track which fields were initially empty to only show loading for those
  const initiallyEmptyFields = React.useMemo(() => ({
    industry: !deal.industry,
    stage: !deal.stage,
    funding_stage: !deal.funding_stage,
    status: !deal.status,
    amount: !deal.amount,
    location: !deal.location,
    contact: !deal.contact?.name,
    next_steps: !deal.next_steps
  }), [deal]);
  
  // Show loading for API data being fetched
  const shouldShowLoading = isLoadingDealDetails || isAIFilling;
  
  // Check if the deal is empty (any deal with empty operational fields can be AI filled)
  const isAIFillable = !currentDeal.amount && !currentDeal.location;

  // Add effect to trigger animation on mount
  React.useEffect(() => {
    requestAnimationFrame(() => {
      setIsOpen(true);
    });
  }, []);

  // Handle close with animation
  const handleClose = () => {
    setIsOpen(false);
    setRoboCheckRecommendations(null); // Clear recommendations when closing
    setTimeout(onClose, 200); // Wait for animation to complete
  };

  const getStageIndex = (currentStage: string): number => {
    const index = columns.findIndex(col => col.title.toUpperCase() === currentStage.toUpperCase());
    return index >= 0 ? index : 0; // Default to first stage if not found
  };

  // AI Fill function to populate all the fields
  const handleAIFill = () => {
    setIsAIFilling(true);
    setTimeout(() => {
      let filledDeal;
      let founderData = null;
      
      if (currentDeal.title === 'Quantum Leap Tech') {
        filledDeal = {
          ...currentDeal,
          industry: currentDeal.industry || 'Quantum Computing Hardware',
          stage: currentDeal.stage || 'Custom',
          diligenceStage: 'INITIAL SCREEN',
          amount: 17500000, // $17.5M (15-20M range)
          location: 'Toronto, Canada',
          contact: currentDeal.contact, // keep assigned VC member
          metrics: [3, 2, 1, 2, 2, 1]
        };
        founderData = {
          name: 'Evan Quantum',
          initials: 'EQ',
          avatarColor: 'bg-purple-500'
        };
      } else if (currentDeal.title === 'CyberNova Systems') {
        filledDeal = {
          ...currentDeal,
          industry: currentDeal.industry || 'Service Enabled Software',
          stage: currentDeal.stage || 'Series A',
          diligenceStage: 'INITIAL SCREEN',
          amount: 2000000, // $2M (1.5-2.5M range, technically outside the 1.5-2M roboCheck range)
          location: 'California, USA',
          contact: currentDeal.contact, // keep assigned VC member
          metrics: [2, 1, 0, 1, 3, 0]
        };
        founderData = {
          name: 'Cynthia Nova',
          initials: 'CN',
          avatarColor: 'bg-pink-500'
        };
      } else if (currentDeal.title === 'FIXD') {
        filledDeal = {
          ...currentDeal,
          industry: currentDeal.industry || 'Other',
          stage: currentDeal.stage || 'Series A',
          diligenceStage: 'INITIAL SCREEN',
          amount: 1800000, // $1.8M (between 1.5M-2M, passes roboCheck)
          location: 'Atlanta, USA',
          contact: currentDeal.contact, // keep assigned VC member
          metrics: [3, 2, 2, 1, 2, 1]
        };
        founderData = {
          name: 'John Carberry',
          initials: 'JC',
          avatarColor: 'bg-orange-500'
        };
      } else if (currentDeal.title === 'Bytecraft Solutions') {
        filledDeal = {
          ...currentDeal,
          industry: currentDeal.industry || 'Service Enabled Software',
          stage: currentDeal.stage || 'Seed',
          diligenceStage: 'INITIAL SCREEN',
          amount: 1700000, // $1.7M (within 1.5M-2M roboCheck range)
          location: 'California, USA',
          contact: currentDeal.contact, // keep assigned VC member
          metrics: [3, 2, 1, 2, 3, 1]
        };
        founderData = {
          name: 'Maya Byte',
          initials: 'MB',
          avatarColor: 'bg-blue-500'
        };
      } else {
        // Generic AI fill for any other company
        const industries = ['SaaS', 'Fintech', 'Biotech', 'AI/ML', 'Service Enabled Software'];
        const locations = ['California, USA', 'New York, USA', 'Texas, USA', 'Washington, USA', 'Massachusetts, USA'];
        const amounts = [1500000, 1600000, 1700000, 1800000, 1900000, 2000000];
        const stages = ['Pre-seed', 'Seed', 'Series A', 'Series B+'];
        
        // Generate random but realistic data
        const randomIndustry = industries[Math.floor(Math.random() * industries.length)];
        const randomLocation = locations[Math.floor(Math.random() * locations.length)];
        const randomAmount = amounts[Math.floor(Math.random() * amounts.length)];
        const randomStage = stages[Math.floor(Math.random() * stages.length)];
        
        filledDeal = {
          ...currentDeal,
          industry: currentDeal.industry || randomIndustry,
          stage: currentDeal.stage || randomStage,
          diligenceStage: 'INITIAL SCREEN',
          amount: randomAmount,
          location: randomLocation,
          contact: currentDeal.contact, // keep assigned VC member
          metrics: [2, 1, 0, 1, 3, 0]
        };
        
        // Generate a founder name based on company name
        const firstNames = ['Sarah', 'Michael', 'Jessica', 'David', 'Emily', 'Alex', 'Jordan', 'Taylor'];
        const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const companyWord = currentDeal.title.split(' ')[0]; // Take first word of company name
        
        founderData = {
          name: `${randomFirstName} ${companyWord.charAt(0).toUpperCase() + companyWord.slice(1).toLowerCase()}`,
          initials: `${randomFirstName.charAt(0)}${companyWord.charAt(0).toUpperCase()}`,
          avatarColor: ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-yellow-500'][Math.floor(Math.random() * 5)]
        };
      }
      
      setCurrentDeal(filledDeal);
      if (founderData) setFounder(founderData);
      setIsAIFilling(false);
    }, 4000); // 4 second delay
  };

  // Analyze Deal function
  const handleAnalyzeDeal = () => {
    setShowAnalysis(true);
    // Clear previous recommendations when starting new analysis
    setRoboCheckRecommendations(null);
  };

  // Share Deal function
  const handleShareDeal = () => {
    // Close the modal first
    handleClose();
    // Navigate to connector with the current deal pre-selected
    navigate('/connector', { state: { preSelectedDeal: currentDeal } });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Overview':
        return (
          <OverviewTab
            isDarkMode={isDarkMode}
            deal={currentDeal}
            isLoading={shouldShowLoading}
          />
        );
      case 'Appointments':
        return (
          <Appointments isDarkMode={isDarkMode} deal={currentDeal} />
        );

      case 'Messages':
        return (
          <MessagesTab isDarkMode={isDarkMode} deal={currentDeal} />
        );
        
      case 'Files':
        return (
          <FilesTab isDarkMode={isDarkMode} deal={currentDeal} />
        );

      case 'Financials':
        return (
          <FinancialsTab isDarkMode={isDarkMode} deal={currentDeal} />
        );

      default:
        return null;
    }
  };

  return (
    <div 
      className={`fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-200 z-50 ${
        isOpen ? 'opacity-100' : 'opacity-0'
      }`} 
      onClick={handleClose}
    >
      <div 
        className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 transition-all duration-200 z-50 ${
          isOpen ? '-translate-y-1/2 opacity-100 scale-100' : '-translate-y-1/2 opacity-0 scale-95'
        } ${
          isExpanded ? 'w-[100%] h-[100%]' : 'w-[85%] h-[85%]'
        } ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg flex flex-col rounded-lg`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Close and expand buttons */}
        <div className={`p-6 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} border-b flex justify-between items-center`}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsExpanded(!isExpanded)} 
              className={`${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {isExpanded ? (
                <Minimize className="w-5 h-5" />
              ) : (
                <Maximize className="w-5 h-5" />
              )}
            </button>
            <div className="flex gap-2">
              {isAIFillable && (
                <button
                  disabled={isAIFilling}
                  onClick={handleAIFill}
                  className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg ${
                    isAIFilling ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <svg className={`w-4 h-4 ${isAIFilling ? 'animate-spin' : ''}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                  </svg>
                  {isAIFilling ? 'Agents at work...' : 'Enrich with AI'}
                </button>
              )}
              <button
                onClick={handleAnalyzeDeal}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Brain className="w-4 h-4" />
                Analyze Deal
              </button>
              <button
                onClick={handleShareDeal}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Share2 className="w-4 h-4" />
                Share to VC
              </button>
            </div>
          </div>
          <button onClick={handleClose} className={`${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Column */}
          <div className={`w-[30%] max-w-[350px] ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} border-r p-6 space-y-6 overflow-auto`}>
            {/* Startup Basic Info */}
            <div className="space-y-2">
              <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{currentDeal.title}</h1>
              <div className="flex items-center gap-2 text-gray-500">
                <Globe className="w-4 h-4" />
                {currentDeal.website && currentDeal.website.trim() ? (
                  <a 
                    href={currentDeal.website.startsWith('http') ? currentDeal.website : `https://${currentDeal.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-500"
                  >
                    {currentDeal.website.replace(/^https?:\/\//, '')}
                  </a>
                ) : (
                  <span className="text-gray-400">No website added</span>
                )}
              </div>
              {shouldShowLoading && (initiallyEmptyFields.industry || !currentDeal.industry) ? (
                <LoadingInput type="text" />
              ) : editingIndustry ? (
                <select
                  className={`border rounded px-2 py-1 text-xs ${
                    isDarkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-white border-gray-300 text-gray-800'
                  }`}
                  value={industryValue}
                  autoFocus
                  onBlur={() => setEditingIndustry(false)}
                  onChange={e => {
                    setIndustryValue(e.target.value);
                    setCurrentDeal(prev => ({ ...prev, industry: e.target.value }));
                    setEditingIndustry(false);
                  }}
                >
                  <option value="">—</option>
                  {industryOptions.map((opt: string) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (industryValue || currentDeal.industry) ? (
                <span 
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium cursor-pointer ${
                    (industryValue || currentDeal.industry) === 'Fintech' ? 'bg-blue-100 text-blue-800' :
                    (industryValue || currentDeal.industry) === 'Biotech' ? 'bg-green-100 text-green-800' :
                    (industryValue || currentDeal.industry) === 'Robotics' ? 'bg-purple-100 text-purple-800' :
                    (industryValue || currentDeal.industry) === 'SaaS' ? 'bg-orange-100 text-orange-800' :
                    (industryValue || currentDeal.industry) === 'Service Enabled Software' ? 'bg-cyan-100 text-cyan-800' :
                    (industryValue || currentDeal.industry) === 'Quantum Computing Hardware' ? 'bg-indigo-100 text-indigo-800' :
                    'bg-gray-100 text-gray-800'
                  } hover:opacity-80 transition-opacity`}
                  onClick={e => {
                    e.stopPropagation();
                    setEditingIndustry(true);
                  }}
                >
                  {industryValue || currentDeal.industry}
                </span>
              ) : (
                <span 
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium cursor-pointer ${
                    isDarkMode ? 'bg-gray-700 text-gray-400 hover:bg-gray-600' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  } transition-colors`}
                  onClick={e => {
                    e.stopPropagation();
                    setEditingIndustry(true);
                  }}
                >
                  + Add industry
                </span>
              )}
              {shouldShowLoading && (initiallyEmptyFields.location || !currentDeal.location) ? (
                <LoadingInput type="location" />
              ) : currentDeal.location ? (
                <div className={`flex items-center gap-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  <MapPin className="w-4 h-4" />
                  {currentDeal.location}
                </div>
              ) : null}
            </div>

            {/* Status Dropdown */}
            <div className="space-y-2">
              <select 
                disabled={shouldShowLoading}
                value={currentDeal.status === 'active' ? 'Active' : 
                       currentDeal.status === 'monitor' ? 'Monitor' : 
                       currentDeal.status === 'closed' ? 'Closed' : 'Active'}
                onChange={e => {
                  const newStatus = e.target.value.toLowerCase();
                  setCurrentDeal(prev => ({ ...prev, status: newStatus }));
                  onDealUpdate?.(currentDeal.id, { status: newStatus });
                }}
                className={`inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-emerald-50 text-emerald-600 hover:bg-emerald-100 focus:outline-none appearance-none cursor-pointer text-center ${
                  shouldShowLoading ? 'opacity-50' : ''
                }`}
              >
                <option value="Active" className={isDarkMode ? 'bg-gray-800' : 'bg-white'}>Active</option>
                <option value="Monitor" className={isDarkMode ? 'bg-gray-800' : 'bg-white'}>Monitor</option>
                <option value="Closed" className={isDarkMode ? 'bg-gray-800' : 'bg-white'}>Closed</option>
              </select>
            </div>

            {/* Stage Dropdown */}
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Deal Flow Stage</label>
              {shouldShowLoading && (initiallyEmptyFields.stage || !currentDeal.stage) ? (
                <LoadingInput type="select" />
              ) : (
                <select 
                  className={`w-full p-2 border rounded-lg ${
                    isDarkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-white border-gray-200'
                  }`} 
                  value={currentDeal.stage || ''}
                  onChange={e => {
                    const newStage = e.target.value;
                    setCurrentDeal(prev => ({ ...prev, stage: newStage }));
                    onDealUpdate?.(currentDeal.id, { stage: newStage });
                  }}
                >
                  <option value="">Select Stage</option>
                  {stageOptions.map((stage: string) => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Funding Stage */}
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Funding Stage</label>
              {shouldShowLoading && (initiallyEmptyFields.funding_stage || !currentDeal.funding_stage) ? (
                <LoadingInput type="select" />
              ) : (
                <select 
                  className={`w-full p-2 border rounded-lg ${
                    isDarkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-white border-gray-200'
                  }`} 
                  value={currentDeal.funding_stage || ''}
                  onChange={e => {
                    const newFundingStage = e.target.value;
                    setCurrentDeal(prev => ({ ...prev, funding_stage: newFundingStage }));
                    onDealUpdate?.(currentDeal.id, { funding_stage: newFundingStage });
                  }}
                >
                  <option value="">Select Funding Stage</option>
                  <option value="pre-seed">Pre-seed</option>
                  <option value="seed">Seed</option>
                  <option value="series-a">Series A</option>
                  <option value="series-b">Series B</option>
                  <option value="series-c">Series C</option>
                  <option value="series-d+">Series D+</option>
                </select>
              )}
            </div>

            {/* Deal Source */}
            {currentDeal.source && (
              <div className="space-y-2">
                <label className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Deal Source</label>
                <div className={`p-2 border rounded-lg ${
                  isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
                }`}>
                  <span className={`text-sm capitalize ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                    {currentDeal.source}
                  </span>
                </div>
              </div>
            )}

            {/* Assigned VC Member */}
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Assigned VC Member</label>
              {shouldShowLoading && (initiallyEmptyFields.contact || !currentDeal.contact?.name) ? (
                <LoadingInput type="contact" />
              ) : currentDeal.contact?.name ? (
                <>
                  <div className={`flex items-center gap-3 p-2 border rounded-lg ${
                    isDarkMode ? 'border-gray-700' : 'border-gray-200'
                  }`}>
                    <div className={`w-10 h-10 rounded-full ${currentDeal.contact.avatarColor} flex items-center justify-center text-white font-semibold`}>
                      {currentDeal.contact.initials}
                    </div>
                    <div>
                      <div className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{currentDeal.contact.name}</div>
                      <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Contact</div>
                    </div>
                  </div>
                </>
              ) : (
                <div className={`flex items-center justify-center gap-3 p-4 border rounded-lg border-dashed ${
                  isDarkMode ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'
                }`}>
                  <span className="text-sm">No assigned members</span>
                </div>
              )}
              <button 
                disabled={shouldShowLoading}
                className={`w-full text-sm p-1.5 rounded flex items-center justify-center gap-1 ${
                  isDarkMode 
                    ? 'text-gray-400 hover:text-gray-300 bg-gray-700 hover:bg-gray-600' 
                    : 'text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100'
                } ${shouldShowLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <MoreHorizontal className="w-4 h-4" />
                <span>Add member</span>
              </button>
            </div>
            {/* Founders Section */}
            <div className="space-y-2">
              <label className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Founders</label>
              {founder ? (
                <div className={`flex items-center gap-3 p-4 border rounded-lg ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className={`w-10 h-10 rounded-full ${founder.avatarColor} flex items-center justify-center text-white font-semibold`}>
                    {founder.initials}
                  </div>
                  <div>
                    <div className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{founder.name}</div>
                    <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Founder</div>
                  </div>
                </div>
              ) : (
                <div className={`flex items-center justify-center gap-3 p-4 border rounded-lg border-dashed ${
                  isDarkMode ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'
                }`}>
                  <span className="text-sm">No founders added</span>
                </div>
              )}
            </div>
            {/* Analysis Card */}
            {showAnalysis && (
              <RoboCheck 
                location={currentDeal.location} 
                lowerInvestmentRange={1000000} 
                upperInvestmentRange={2000000} 
                amount={currentDeal.amount ?? 0} 
                industry={currentDeal.industry}
                onRecommendationsUpdate={setRoboCheckRecommendations}
              />
            )}
          </div>

          {/* Right Column */}
          <div className="flex-1 overflow-auto">
            <div className="p-6">
              {/* Deal Progress Section */}
              <div className="">
                <div className="flex gap-4">
                  {/* Left Column - Status Updates */}
                  <div className="w-1/3 space-y-2">
                    <div className={`border rounded-lg p-3 space-y-2 ${
                      isDarkMode ? 'border-gray-700' : 'border-gray-200'
                    }`}>
                      <div className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Next Steps</div>
                      {shouldShowLoading && (initiallyEmptyFields.next_steps || !currentDeal.next_steps) ? (
                        <div className={`h-4 bg-gray-100 dark:bg-gray-700/30 rounded w-3/4 animate-pulse`} />
                      ) : currentDeal.next_steps ? (
                        <div className="space-y-1">
                          <div className={`text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                            {currentDeal.next_steps}
                          </div>
                        </div>
                      ) : roboCheckRecommendations && roboCheckRecommendations.nextStep ? (
                        <div className="space-y-1">
                          <div className={`flex items-center gap-2 text-xs ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${
                              roboCheckRecommendations.allChecksSuccessful ? 'bg-emerald-500' :
                              roboCheckRecommendations.failedChecks === 1 ? 'bg-yellow-500' : 'bg-red-500'
                            }`} />
                            <span className="italic">AI Suggestion: {roboCheckRecommendations.nextStep}</span>
                          </div>
                        </div>
                      ) : (
                        <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          No next steps defined
                        </span>
                      )}
                    </div>
                    <div className={`border rounded-lg p-3 space-y-2 ${
                      isDarkMode ? 'border-gray-700' : 'border-gray-200'
                    }`}>
                      <div className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Last Action</div>
                      {roboCheckRecommendations ? (
                        <div className={`flex items-center gap-2 text-xs ${
                          isDarkMode ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${
                            roboCheckRecommendations.allChecksSuccessful ? 'bg-emerald-500' :
                            roboCheckRecommendations.failedChecks === 1 ? 'bg-yellow-500' : 'bg-red-500'
                          }`} />
                          {roboCheckRecommendations.lastAction}
                        </div>
                      ) : (
                        <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          No recent actions
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Column - Progress Tracking */}
                  <div className={`w-2/3 space-y-2 border rounded-lg ${
                    isDarkMode ? 'border-gray-700' : 'border-gray-200'
                  }`}>
                    {/* Progress Bar Container */}
                    <div className="p-4">
                      {/* Diligence Sequence */}
                      <div className="flex justify-end">
                        <button className={`flex items-center gap-2 text-sm font-medium pr-4 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-600'
                        }`}>
                          <Settings className="w-4 h-4" />
                          Diligence Sequence
                        </button>
                      </div>
                      <div className="grid grid-cols-5 gap-0 relative h-20">
                        {/* Background bar */}
                        <div className={`absolute top-4 left-4 right-4 h-4 ${
                          isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
                        } rounded-full`} />
                        
                        {/* Progress bar */}
                        <div 
                          className="absolute top-4 left-4 h-4 bg-emerald-500 rounded-full"
                          style={{ 
                            width: shouldShowLoading 
                              ? '0px' // Start at zero during loading
                              : `calc(${(getStageIndex(currentDeal.diligenceStage || columns[0]?.title || '') + 0.5) * (100 / columns.length)}% - 4px)`,
                            transition: shouldShowLoading ? 'none' : 'all 0.3s ease'
                          }} 
                        />

                        {columns.map((column, index) => (
                          <div key={column.id} className="relative">
                            {/* Current stage marker */}
                            {(index === getStageIndex(currentDeal.diligenceStage || columns[0]?.title || '') && !shouldShowLoading) && (
                              <div 
                                className={`absolute top-4 left-1/2 w-6 h-6 rounded-full ${
                                  isDarkMode ? 'bg-gray-800' : 'bg-white'
                                } border-4 border-emerald-500 transform -translate-x-1/2 -translate-y-1/4 z-10`} 
                              />
                            )}

                            {/* Stage label */}
                            <span className={`text-xs block text-center absolute w-full top-12 ${
                              shouldShowLoading
                                ? index === 0 
                                  ? 'text-emerald-500 font-medium' 
                                  : isDarkMode ? 'text-gray-400' : 'text-gray-500'
                                : index <= getStageIndex(currentDeal.diligenceStage || columns[0]?.title || '') 
                                  ? 'text-emerald-500 font-medium' 
                                  : isDarkMode ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                              {column.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              {/* Tabs and Content */}
              <div className="mt-6">
                <div className={`border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex gap-6 text-sm">
                    {['Overview', 'Messages', 'Financials', 'Appointments', 'Files'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-4 relative ${
                          tab === activeTab 
                            ? 'text-emerald-500 border-b-2 border-emerald-500 font-bold' 
                            : `${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'} font-bold`
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  {renderTabContent()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}