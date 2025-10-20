import { Card, CardContent } from "../components/cards/card";
import { Button } from "../components/ui/button";
import { Calendar } from "../components/ui/calendar";
import { MekkoChart } from "../components/dash/MekkoChart";
import { Funnel } from "../components/dash/Funnel";
import { Contributions } from "../components/dash/Contributions";
import { DealTable } from "../components/DealTable";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Label,
  LabelList,
} from "recharts";
import {
  Bell,
  CalendarDays,
  Archive,
  FileText,
  Clock,
  UserCheck,
  TimerReset,
  BarChart2,
  TrendingDown,
  Plus,
  Filter,
  Search,
  MoreHorizontal,
  TrendingUp,
  Activity,
  Target,
  Users,
  DollarSign,
  ChevronDown,
  Share2,
} from "lucide-react";
import { IndustryCompositionChart } from "../components/dash/IndustryCompositionChart";
import CalendarCard from '../components/cards/CalendarCard';
import { calendarEvents, myDealsData, pipelineStageData, summaryMetrics, recentlyUpdatedDeals } from '../data';
import { KanbanModal } from "../components/modals/KanbanModal";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Deal } from "../types";

export function Dashboard({ isDarkMode }: { isDarkMode: boolean }) {
  const [chartView, setChartView] = useState<'pipeline' | 'funnel' | 'industry'>('funnel');
  const [selectedDeal, setSelectedDeal] = useState<any>(null);
  const [dealUpdateHandler, setDealUpdateHandler] = useState<((dealId: string, updates: Partial<Deal>) => void) | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleMyDealClick = (deal: any, onUpdate?: (dealId: string, updates: Partial<Deal>) => void) => {
    setSelectedDeal(deal);
    setDealUpdateHandler(() => onUpdate);
  };

  const handleCalendarEventClick = () => {
    navigate('/calendar');
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const handleRecentDealClick = (dealIndex: number) => {
    setSelectedDeal(recentlyUpdatedDeals[dealIndex]);
  };

  const handleShareRecentDeal = (dealIndex: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the card click
    const deal = recentlyUpdatedDeals[dealIndex];
    navigate('/connector', { state: { preSelectedDeal: deal } });
  };

  // Sample notifications data
  const notifications = [
    { type: 'AI Insights', message: 'Glider added a new board member', time: '2h ago' },
    { type: 'Funding Update', message: 'Mezo raised $6M Series A', time: '4h ago' },
    { type: 'Reminder', message: 'Team sync on Friday 3 PM', time: '1d ago' }
  ];

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      <div className="p-6 space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Dashboard
            </h1>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Welcome back, {user?.user_metadata?.display_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}! Here's what's happening with your deals today.
            </p>
          </div>
          <div className="flex items-center gap-3 relative" ref={notificationsRef}>
            <Button 
              variant="outline" 
              size="sm" 
              isDarkMode={isDarkMode}
              onClick={toggleNotifications}
              className={`relative flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200 hover:scale-105 ${
                isDarkMode 
                  ? 'bg-gray-800/80 hover:bg-gray-700/90 border-gray-600/50 hover:border-green-400/50 shadow-lg hover:shadow-green-500/20' 
                  : 'bg-white/90 hover:bg-gray-50/95 border-gray-200/60 hover:border-green-300/60 shadow-md hover:shadow-green-200/40'
              }`}
            >
              <Bell size={16} className="text-green-500" />
              <span className="font-medium text-sm">Notifications</span>
              <div className="flex items-center gap-1">
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                  isDarkMode ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' : 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                }`}>
                  {notifications.length}
                </span>
                <ChevronDown 
                  size={14} 
                  className={`transition-transform duration-200 text-green-500 ${
                    showNotifications ? 'rotate-180' : ''
                  }`} 
                />
              </div>
            </Button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className={`absolute top-full right-0 mt-2 w-80 z-50 rounded-xl shadow-2xl border transition-all duration-200 ${
                isDarkMode 
                  ? 'border-gray-700/50 bg-gray-800/95 backdrop-blur-sm' 
                  : 'border-gray-200/60 bg-white/95 backdrop-blur-sm'
              }`}>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={`text-lg font-semibold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      <Bell size={18} className="text-green-500"/> 
                      Notifications
                    </h3>
                    <Button variant="link" size="sm" isDarkMode={isDarkMode}>
                      View All
                    </Button>
                  </div>
                  
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {notifications.map((notification, index) => (
                      <div 
                        key={index}
                        className={`p-3 rounded-lg border transition-all duration-200 hover:shadow-md cursor-pointer ${
                          isDarkMode 
                            ? 'border-gray-700/50 bg-gray-700/30 hover:bg-gray-700/50 hover:border-green-400/30' 
                            : 'border-gray-200/50 bg-gray-50/50 hover:bg-white hover:border-green-200/50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                              {notification.type}
                            </p>
                            <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                              {notification.message}
                            </p>
                          </div>
                          <span className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                            {notification.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Summary Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {summaryMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index} isDarkMode={isDarkMode} className="hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex flex-col">
                    {/* Icon and label on same row */}
                    <div className="flex items-center justify-between mb-3">
                      <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {metric.label}
                      </p>
                      <div className={`p-2 rounded-lg ${
                        isDarkMode ? 'bg-green-900/20 text-green-400' : 'bg-green-100 text-green-600'
                      }`}>
                        <Icon size={20} />
                      </div>
                    </div>
                    
                    {/* Large number below */}
                    <p className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {metric.value}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Charts and Recently Updated */}
          <div className="xl:col-span-2 space-y-6">
            {/* Chart Toggle and Display */}
            <Card isDarkMode={isDarkMode}>
              <CardContent className="p-6">
                {/* Chart Header */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Analytics Overview
                  </h3>
                  <div className="flex items-center gap-2 p-1 rounded-lg bg-gray-100 dark:bg-gray-600/60">
                    {[
                      { value: 'funnel', label: 'Funnel', icon: TrendingDown },
                      { value: 'pipeline', label: 'Pipeline', icon: BarChart2 },
                      { value: 'industry', label: 'Industry', icon: Activity }
                    ].map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        onClick={() => setChartView(value as 'pipeline' | 'funnel' | 'industry')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                          chartView === value
                            ? isDarkMode 
                              ? 'bg-green-600 text-white shadow-lg' 
                              : 'bg-green-600 text-white shadow-lg'
                            : isDarkMode 
                              ? 'text-white hover:text-white hover:bg-gray-600' 
                              : 'text-white hover:text-white hover:bg-gray-200'
                        }`}
                      >
                        <Icon size={16} />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chart Content */}
                <div className="min-h-[350px]">
                  {chartView === 'funnel' && (
                    <div>

                        <Funnel isDarkMode={isDarkMode} />
                    </div>
                  )}
                  
                  {chartView === 'pipeline' && (
                    <div>
                      <ResponsiveContainer width="100%" height={350}>
                        <BarChart 
                          data={pipelineStageData} 
                          layout="vertical"
                          margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                        >
                          <XAxis 
                            type="number" 
                            tick={{ fill: isDarkMode ? '#9ca3af' : '#6b7280' }}
                          />
                          <YAxis 
                            dataKey="stage" 
                            type="category" 
                            width={70}
                            tick={{ fontSize: 12, fill: isDarkMode ? '#9ca3af' : '#6b7280' }}
                          />
                          <Tooltip 
                            contentStyle={{
                              backgroundColor: isDarkMode ? '#374151' : '#ffffff',
                              border: isDarkMode ? '1px solid #4b5563' : '1px solid #e5e7eb',
                              borderRadius: '8px',
                              color: isDarkMode ? '#ffffff' : '#000000'
                            }}
                            formatter={(value, name, props) => {
                              if (name === 'value') {
                                return [`${value} deals`, 'Number of Deals'];
                              }
                              if (name === 'dropoff' && props.payload.dropoff !== null) {
                                return [`${value}% drop-off`, 'Drop-off Rate'];
                              }
                              return [value, name];
                            }}
                            labelFormatter={(label) => `${label} Stage`}
                          />
                          <Bar 
                            dataKey="value" 
                            fill={isDarkMode ? '#10b981' : '#22c55e'}
                            radius={[0, 4, 4, 0]}
                          >
                            <LabelList 
                              dataKey="dropoff" 
                              position="right" 
                              formatter={(value: number) => value ? `${value}% ↓` : ''}
                              fill={isDarkMode ? '#9ca3af' : '#6b7280'}
                            />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  
                  {chartView === 'industry' && (
                    <div>
                      <IndustryCompositionChart isDarkMode={isDarkMode} />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recently Updated Section */}
            <Card isDarkMode={isDarkMode}>
              <CardContent className="p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Recently Updated</h3>
                  <Button 
                    variant="link" 
                    size="sm" 
                    isDarkMode={isDarkMode}
                    onClick={() => navigate('/kanban?view=table&sort=lastUpdated&direction=desc')}
                    className="text-sm"
                  >
                    View All
                  </Button>
                </div>
                <div className="space-y-4">
                  <button 
                    className={`group w-full text-left p-4 rounded-lg border transition-all duration-200 ${
                      isDarkMode 
                        ? 'bg-gray-800 border-gray-700 hover:bg-gray-700 hover:border-green-500 text-gray-200 hover:text-white' 
                        : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-green-500 text-gray-900 hover:text-gray-900'
                    } hover:shadow-md`}
                    onClick={() => handleRecentDealClick(0)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">RouteIQ</div>
                        <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>$2.5M Raised</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleShareRecentDeal(0, e)}
                          className={`p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                            isDarkMode
                              ? 'hover:bg-gray-600 text-gray-400 hover:text-green-400'
                              : 'hover:bg-gray-100 text-gray-500 hover:text-green-600'
                          }`}
                          title="Share to VC"
                        >
                          <Share2 size={14} />
                        </button>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                          isDarkMode ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-700'
                        }`}>
                          Closed
                        </div>
                      </div>
                    </div>
                  </button>
                  <button 
                    className={`group w-full text-left p-4 rounded-lg border transition-all duration-200 ${
                      isDarkMode 
                        ? 'bg-gray-800 border-gray-700 hover:bg-gray-700 hover:border-green-500 text-gray-200 hover:text-white' 
                        : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-green-500 text-gray-900 hover:text-gray-900'
                    } hover:shadow-md`}
                    onClick={() => handleRecentDealClick(1)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">Glider</div>
                        <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>$1.2M Seed Round</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleShareRecentDeal(1, e)}
                          className={`p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                            isDarkMode
                              ? 'hover:bg-gray-600 text-gray-400 hover:text-green-400'
                              : 'hover:bg-gray-100 text-gray-500 hover:text-green-600'
                          }`}
                          title="Share to VC"
                        >
                          <Share2 size={14} />
                        </button>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                          isDarkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'
                        }`}>
                          Seed
                        </div>
                      </div>
                    </div>
                  </button>
                  <button 
                    className={`group w-full text-left p-4 rounded-lg border transition-all duration-200 ${
                      isDarkMode 
                        ? 'bg-gray-800 border-gray-700 hover:bg-gray-700 hover:border-green-500 text-gray-200 hover:text-white' 
                        : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-green-500 text-gray-900 hover:text-gray-900'
                    } hover:shadow-md`}
                    onClick={() => handleRecentDealClick(2)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">Mezo</div>
                        <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Series A in Diligence</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleShareRecentDeal(2, e)}
                          className={`p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                            isDarkMode
                              ? 'hover:bg-gray-600 text-gray-400 hover:text-green-400'
                              : 'hover:bg-gray-100 text-gray-500 hover:text-green-600'
                          }`}
                          title="Share to VC"
                        >
                          <Share2 size={14} />
                        </button>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                          isDarkMode ? 'bg-purple-900 text-purple-300' : 'bg-purple-100 text-purple-700'
                        }`}>
                          Series A
                        </div>
                      </div>
                    </div>
                  </button>
                  <button 
                    className={`group w-full text-left p-4 rounded-lg border transition-all duration-200 ${
                      isDarkMode 
                        ? 'bg-gray-800 border-gray-700 hover:bg-gray-700 hover:border-green-500 text-gray-200 hover:text-white' 
                        : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-green-500 text-gray-900 hover:text-gray-900'
                    } hover:shadow-md`}
                    onClick={() => handleRecentDealClick(3)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">QuantumFlow</div>
                        <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>$5.2M Series A</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleShareRecentDeal(3, e)}
                          className={`p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                            isDarkMode
                              ? 'hover:bg-gray-600 text-gray-400 hover:text-green-400'
                              : 'hover:bg-gray-100 text-gray-500 hover:text-green-600'
                          }`}
                          title="Share to VC"
                        >
                          <Share2 size={14} />
                        </button>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                          isDarkMode ? 'bg-orange-900 text-orange-300' : 'bg-orange-100 text-orange-700'
                        }`}>
                          Fund. Screening
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Calendar Section */}
            <Card isDarkMode={isDarkMode}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-semibold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    <CalendarDays size={18}/> 
                    Team Calendar
                  </h3>
                  <Button 
                    variant="link" 
                    size="sm" 
                    isDarkMode={isDarkMode}
                    onClick={handleCalendarEventClick}
                  >
                    View All
                  </Button>
                </div>
                
                <div className="space-y-4">
                  <Calendar 
                    mode="single" 
                    selected={new Date()} 
                    className={`rounded-lg ${
                      isDarkMode ? 'bg-gray-900/50' : 'bg-gray-50'
                    }`} 
                  />
                  
                  <div>
                    <h4 className={`text-sm font-semibold mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Upcoming Meetings
                    </h4>
                    <div className="space-y-2">
                      {calendarEvents
                        .filter(e => e.date >= new Date())
                        .sort((a, b) => a.date.getTime() - b.date.getTime())
                        .slice(0, 3)
                        .map(event => (
                          <CalendarCard 
                            key={event.id} 
                            event={event} 
                            isDarkMode={isDarkMode} 
                            onClick={handleCalendarEventClick} 
                            hideAttendees={true} 
                          />
                      ))}
                    </div>
                  </div>

                </div>
              </CardContent>
            </Card>

            {/* Contributions Section */}
            <Card isDarkMode={isDarkMode}>
              <CardContent className="p-6">
                <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Activity Overview
                </h3>
                <Contributions isDarkMode={isDarkMode} />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* My Deals Section - Full Width */}
        <Card isDarkMode={isDarkMode}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                My Deals
              </h3>
              <Button variant="link" size="sm" isDarkMode={isDarkMode} onClick={() => navigate('/kanban')}>
                View All
              </Button>
            </div>
            <DealTable columns={myDealsData} onDealClick={handleMyDealClick} isDarkMode={isDarkMode} />
          </CardContent>
        </Card>
      </div>

      {/* Kanban Modal */}
      {selectedDeal && createPortal(
        <KanbanModal
          deal={selectedDeal}
          onClose={() => setSelectedDeal(null)}
          onDealUpdate={dealUpdateHandler || undefined}
          isDarkMode={isDarkMode}
        />,
        document.body
      )}
    </div>
  );
}