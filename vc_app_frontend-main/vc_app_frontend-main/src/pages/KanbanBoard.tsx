import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  DndContext, 
  DragEndEvent, 
  DragOverlay, 
  DragStartEvent,
  DragCancelEvent,
  closestCenter, 
  PointerSensor,
  TouchSensor, 
  useSensor, 
  useSensors,
  defaultDropAnimationSideEffects,
  useDroppable,
  useDraggable,
} from '@dnd-kit/core';
import { KanbanColumn } from '../components/KanbanColumn';
import { KanbanCard } from '../components/cards/KanbanCard';
import { KanbanModal } from '../components/modals/KanbanModal';
import { Column, Deal } from '../types';
import { initialData } from '../data';
import { useTag } from '../contexts/TagContext';
import { createPortal } from 'react-dom';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';
import { useAutoScroll } from '../hooks/useAutoScroll';
import { LayoutGrid, Table, Archive, ShieldCheck, Filter } from 'lucide-react';
import { DealTable } from '../components/DealTable';
import { AddDealModal } from '../components/modals/AddDealModal';
import { PageBase } from '../components/page/PageBase';
import { PageHeader } from '../components/page/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import { useKanbanData } from '../contexts/KanbanDataContext';
import { KanbanBoardLoading } from '../components/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL;


const dropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.5',
      },
    },
  }),
};

export function KanbanBoard({ isDarkMode }: { isDarkMode: boolean }) {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  
  // Use preloaded kanban data
  const { 
    columns: preloadedColumns, 
    loading: dataLoading, 
    error: dataError, 
    refreshData,
    isPreloaded 
  } = useKanbanData();
  
  // Local state for UI and interactions - initialize with preloaded data if available
  const [columns, setColumns] = useState<Column[]>(() => preloadedColumns || []);
  const [localLoading, setLocalLoading] = useState(false);
  const [error, setError] = useState<string | null>(dataError);
  const [activeCard, setActiveCard] = useState<Deal | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartTimeRef] = useState({ current: 0 });
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);

  // Handle URL parameters for initial state
  useEffect(() => {
    const view = searchParams.get('view');
    if (view === 'table') {
      setViewMode('table');
    }
  }, [searchParams]);

  // Update local columns when preloaded data changes
  useEffect(() => {
    if (preloadedColumns && preloadedColumns.length > 0) {
      setColumns(preloadedColumns);
    }
  }, [preloadedColumns]);

  // Update local error state
  useEffect(() => {
    setError(dataError);
  }, [dataError]);

  // If no preloaded data and not loading, trigger a refresh
  useEffect(() => {
    if (!isPreloaded && !dataLoading && user?.user_metadata.userId && user?.user_metadata.organizationId) {
      refreshData();
    }
  }, [isPreloaded, dataLoading, user?.user_metadata.userId, user?.user_metadata.organizationId, refreshData]);

  // Get initial sort configuration from URL
  const getInitialSortConfig = () => {
    const sort = searchParams.get('sort');
    const direction = searchParams.get('direction');
    
    if (sort && direction) {
      return {
        key: sort,
        direction: direction as 'asc' | 'desc'
      };
    }
    return null;
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 8,
      },
    })
  );

  const { scrollContainer, autoScroll } = useAutoScroll();

  const findColumnByDealId = (dealId: string): Column | undefined => {
    return columns.find(col => col.deals.some(deal => deal.id === dealId));
  };

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    setIsDragging(true);
    dragStartTimeRef.current = Date.now();
    
    const sourceColumn = findColumnByDealId(active.id as string);
    const deal = sourceColumn?.deals.find(d => d.id === active.id);
    
    if (deal && sourceColumn) {
      setActiveCard(deal);
      setActiveColumnId(sourceColumn.id);
    }
  }, [columns]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      resetDragState();
      return;
    }

    const overColumnId = over.id as string;
    const activeId = active.id as string;

    if (activeColumnId !== overColumnId) {
      setColumns(prevColumns => {
        const activeColumn = prevColumns.find(col => col.id === activeColumnId);
        const overColumn = prevColumns.find(col => col.id === overColumnId);

        if (!activeColumn || !overColumn) return prevColumns;

        const dealToMove = activeColumn.deals.find(deal => deal.id === activeId);
        if (!dealToMove) return prevColumns;

        return prevColumns.map(col => {
          if (col.id === activeColumnId) {
            return {
              ...col,
              deals: col.deals.filter(deal => deal.id !== activeId),
            };
          }
          if (col.id === overColumnId) {
            return {
              ...col,
              deals: [...col.deals, dealToMove],
            };
          }
          return col;
        });
      });
    }

    resetDragState();
  }, [activeColumnId]);

  const handleDragCancel = useCallback(() => {
    resetDragState();
  }, []);

  const handleDragMove = useCallback((event: any) => {
    autoScroll(event);
  }, [autoScroll]);

  const resetDragState = () => {
    setActiveCard(null);
    setActiveColumnId(null);
    setIsDragging(false);
  };

  const [dealUpdateHandler, setDealUpdateHandler] = useState<((dealId: string, updates: Partial<Deal>) => void) | null>(null);
  const [isLoadingDeal, setIsLoadingDeal] = useState(false);

  const handleCardClick = (deal: Deal, onUpdate?: (dealId: string, updates: Partial<Deal>) => void) => {
    const dragDuration = Date.now() - dragStartTimeRef.current;
    if (!isDragging || dragDuration < 200) {
      setIsLoadingDeal(true);
      setSelectedDeal(deal); // Set the basic deal first for immediate modal display
      setDealUpdateHandler(() => onUpdate);
      
      // Fetch detailed deal data from API
      if (user?.user_metadata.userId && user?.user_metadata.organizationId) {
        fetch(`${API_URL}/api/v1/deals/${deal.id}`, {
          method: 'GET',
          headers: {
            'x-user-id': user.user_metadata.userId,
            'x-organization-id': user.user_metadata.organizationId,
          },
        })
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch deal details');
          return res.json();
        })
        .then(response => {
          const apiDeal = response.data;
          
          // Map API response to Deal interface
          const enrichedDeal: Deal = {
            id: apiDeal.id,
            title: apiDeal.name,
            description: apiDeal.description || '',
            one_liner: apiDeal.one_liner || '',
            industry: apiDeal.industry || '',
            amount: undefined, // API doesn't seem to have amount field based on sample
            location: apiDeal.location || '',
            website: apiDeal.website || '',
            funding_stage: apiDeal.funding_stage || '',
            business_model: apiDeal.business_model || '',
            traction_highlights: apiDeal.traction_highlights || '',
            next_steps: apiDeal.next_steps || '',
            contact: deal.contact, // Keep existing contact info as API doesn't provide this
            metrics: deal.metrics || [], // Keep existing metrics
            stage: apiDeal.deal_flow_stage?.name || deal.stage,
            diligenceStage: apiDeal.deal_flow_stage?.name || deal.stage, // Set diligence stage to match current pipeline stage
            lastUpdated: new Date(apiDeal.last_updated || apiDeal.created),
            createdDate: new Date(apiDeal.created),
            customFields: apiDeal.custom_fields || {},
            source: apiDeal.deal_source || '',
            status: apiDeal.status || '',
          };
          
          setSelectedDeal(enrichedDeal);
          setIsLoadingDeal(false);
        })
        .catch(error => {
          console.error('Error fetching deal details:', error);
          // Keep the original deal if API call fails
          setIsLoadingDeal(false);
        });
      } else {
        setIsLoadingDeal(false);
      }
    }
  };

  const handleDeleteDeal = (dealId: string) => {
    // Remove deal from local state
    setColumns(prevColumns => {
      return prevColumns.map(column => ({
        ...column,
        deals: column.deals.filter(deal => deal.id !== dealId)
      }));
    });
  };

  const handleCreateDeal = (newDeal: Deal, columnId: string) => {
    if (!user?.user_metadata.userId || !user?.user_metadata.organizationId) return;
    
    // Add deal to the appropriate column based on the selected stage
    setColumns(prevColumns => {
      return prevColumns.map(column => {
        if (column.id === columnId) {
          return {
            ...column,
            deals: [...column.deals, newDeal]
          };
        }
        return column;
      });
    });
    // Backend call to create deal
    fetch(API_URL + '/api/v1/deals', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': user.user_metadata.userId,
        'x-organization-id': user.user_metadata.organizationId,
      },
      body: JSON.stringify({
        title: newDeal.title,
        description: newDeal.description,
        one_liner: newDeal.one_liner,
        industry: newDeal.industry,
        location: newDeal.location,
        website: newDeal.website,
        funding_stage: newDeal.funding_stage,
        business_model: newDeal.business_model,
        traction_highlights: newDeal.traction_highlights,
        next_steps: newDeal.next_steps,
        // Use the actual column ID as the deal_flow_stage_id
        deal_flow_stage_id: columnId,
      }),
    })
  };

  // Show loading state - only if actively loading and no preloaded data
  const isLoading = dataLoading && (!isPreloaded || columns.length === 0) && !error;
  
  if (isLoading) {
    return <KanbanBoardLoading isDarkMode={isDarkMode} />;
  }
  
  if (error) return <div className={`p-6 text-center ${isDarkMode ? 'text-red-400' : 'text-red-600'}`}>{error}</div>;

  return (
    <PageBase isDarkMode={isDarkMode}>
      <PageHeader isDarkMode={isDarkMode} title="Deal Flow">
        {/* Show subtle loading indicator when refreshing data */}
        {dataLoading && isPreloaded && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
            Refreshing...
          </div>
        )}
        
        <button 
          className={`px-4 py-2 rounded-md flex items-center gap-2 ${
            isDarkMode 
              ? 'bg-gray-800 border-gray-600 hover:bg-gray-700' 
              : 'bg-gray-200 border-gray-300 hover:bg-gray-300'
          } border`}
          onClick={() => setViewMode(viewMode === 'kanban' ? 'table' : 'kanban')}
        >
          {viewMode === 'kanban' ? <Table size={20} /> : <LayoutGrid size={20} />}
          {viewMode === 'kanban' ? 'Table View' : 'Kanban View'}
        </button>
        <button className={`px-4 py-2 rounded-md border ${
          isDarkMode 
            ? 'bg-green-900 border-green-700 hover:bg-green-800' 
            : 'bg-green-200 border-green-300 hover:bg-green-300'
        }`}
          onClick={() => setIsAddDealModalOpen(true)}
        >
          Add Deal
        </button>
      </PageHeader>
    <div ref={scrollContainer} className={`h-full overflow-auto ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-black'} animate-in fade-in duration-200`}>
        <div className="flex flex-col h-full">

        {viewMode === 'kanban' ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
            onDragMove={handleDragMove}
            modifiers={[restrictToWindowEdges]}
          >
            <div className={`flex gap-4 p-6 overflow-x-auto flex-1 h-full ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              {columns.map(column => (
                <KanbanColumn
                  key={column.id}
                  id={column.id}
                  title={column.title}
                  deals={column.deals}
                  onCardClick={handleCardClick}
                  onDeleteDeal={handleDeleteDeal}
                  isDragging={isDragging}
                  isDarkMode={isDarkMode}
                />
              ))}
            </div>

            {createPortal(
              <DragOverlay dropAnimation={dropAnimation}>
                {activeCard && (
                  <KanbanCard 
                    deal={activeCard} 
                    columnId={activeColumnId || ''} 
                    onCardClick={() => {}}
                    onDeleteDeal={() => {}}
                    isDragging={true}
                    isDarkMode={isDarkMode}
                  />
                )}
              </DragOverlay>,
              document.body
            )}
          </DndContext>
        ) : (
          <div className="p-6 flex-1 h-full">
            <DealTable 
              columns={columns} 
              onDealClick={handleCardClick}
              initialSortConfig={getInitialSortConfig()}
              isDarkMode={isDarkMode}
            />
          </div>
        )}
      </div>
      {selectedDeal && (
        <KanbanModal 
          deal={selectedDeal}
          onClose={() => {
            setSelectedDeal(null);
            setIsLoadingDeal(false);
          }} 
          onDealUpdate={dealUpdateHandler || undefined}
          isDarkMode={isDarkMode}
          isLoadingDealDetails={isLoadingDeal}
        />
      )}

      {isAddDealModalOpen && (
        <AddDealModal
          onClose={() => setIsAddDealModalOpen(false)}
          isDarkMode={isDarkMode}
          isOpen={isAddDealModalOpen}
          onCreateDeal={handleCreateDeal}
        />
      )}
    </div>
    </PageBase>
  );
}