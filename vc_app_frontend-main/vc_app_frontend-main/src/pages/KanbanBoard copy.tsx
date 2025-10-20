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
  const { generateColumnsFromStages } = useTag();
  const [columns, setColumns] = useState<Column[]>(() => {
    // Initialize with dynamic columns from tag configuration
    return generateColumnsFromStages();
  });
  const [activeCard, setActiveCard] = useState<Deal | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartTimeRef] = useState({ current: 0 });
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);

  // Handle URL parameters for initial state and regenerate columns when tag configuration changes
  useEffect(() => {
    const view = searchParams.get('view');
    if (view === 'table') {
      setViewMode('table');
    }
  }, [searchParams]);


      // Regenerate columns when tag configuration changes
  useEffect(() => {
    setColumns(generateColumnsFromStages());
  }, [generateColumnsFromStages]);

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

  const handleCardClick = (deal: Deal, onUpdate?: (dealId: string, updates: Partial<Deal>) => void) => {
    const dragDuration = Date.now() - dragStartTimeRef.current;
    if (!isDragging || dragDuration < 200) {
      setSelectedDeal(deal);
      setDealUpdateHandler(() => onUpdate);
    }
  };

  const handleCreateDeal = (newDeal: Deal) => {
    setColumns(prevColumns => {
      return prevColumns.map(column => {
        if (column.id === 'inbound') {
          return {
            ...column,
            deals: [...column.deals, newDeal]
          };
        }
        return column;
      });
    });
  };

  return (
    <PageBase isDarkMode={isDarkMode}>
      <PageHeader isDarkMode={isDarkMode} title="Deal Flow">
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
    <div ref={scrollContainer} className={`h-full overflow-auto ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-black'}`}>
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
          onClose={() => setSelectedDeal(null)} 
          onDealUpdate={dealUpdateHandler || undefined}
          isDarkMode={isDarkMode}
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