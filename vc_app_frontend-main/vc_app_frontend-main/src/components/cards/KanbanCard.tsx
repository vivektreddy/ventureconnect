import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Share2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Deal } from '../../types';
import { useTag } from '../../contexts/TagContext';
import { useAuth } from '../../contexts/AuthContext';

interface KanbanCardProps {
  deal: Deal;
  columnId: string;
  onCardClick: (deal: Deal) => void;
  onDeleteDeal?: (dealId: string) => void;
  isDragging?: boolean;
  isDarkMode: boolean;
}

export function KanbanCard({ deal, columnId, onCardClick, onDeleteDeal, isDragging, isDarkMode }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging: isThisCardDragging } = useDraggable({
    id: deal.id,
    data: {
      columnId
    }
  });

  const { getIndustryOptions } = useTag();
  const { user } = useAuth();
  const [industry, setIndustry] = useState(deal.industry || '');
  const [editing, setEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const industryOptions = getIndustryOptions();
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL;

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isThisCardDragging ? 0 : 1, // Hide the original card while dragging
  } : undefined;

  const handleCardClick = () => {
    // Prevent click during drag
    if (isDragging) return;
    onCardClick(deal);
  };

  const handleShareToDeal = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when share button is clicked
    // Navigate to connector page with deal pre-selected
    navigate('/connector', { state: { preSelectedDeal: deal } });
  };

  const handleDeleteDeal = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when delete button is clicked
    
    if (!user?.user_metadata.userId || !user?.user_metadata.organizationId) {
      console.error('User not authenticated');
      return;
    }

    if (!confirm(`Are you sure you want to delete "${deal.title}"? This action cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/deals/${deal.id}`, {
        method: 'DELETE',
        headers: {
          'x-user-id': user.user_metadata.userId,
          'x-organization-id': user.user_metadata.organizationId,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete deal');
      }

      // Call the callback to remove the deal from the UI
      if (onDeleteDeal) {
        onDeleteDeal(deal.id);
      }
    } catch (error) {
      console.error('Error deleting deal:', error);
      alert('Failed to delete deal. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`group p-4 rounded-lg shadow-sm hover:shadow-md transition-all ${
        isDarkMode
          ? 'bg-gray-800 border-gray-600 hover:bg-gray-600'
          : 'bg-white border-gray-100 hover:bg-gray-50'
      } ${isDragging ? isDarkMode ? 'bg-gray-600' : 'bg-gray-50' : ''}`}
      onClick={handleCardClick}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold cursor-pointer flex-1">{deal.title}</h3>
          <div className="flex items-center gap-1">
            <button
              onClick={handleShareToDeal}
              className={`p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                isDarkMode
                  ? 'hover:bg-gray-700 text-gray-400 hover:text-green-400'
                  : 'hover:bg-gray-100 text-gray-500 hover:text-green-600'
              }`}
              title="Share to VC"
            >
              <Share2 size={14} />
            </button>
            <button
              onClick={handleDeleteDeal}
              disabled={isDeleting}
              className={`p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                isDeleting 
                  ? 'cursor-not-allowed opacity-50' 
                  : isDarkMode
                    ? 'hover:bg-gray-700 text-gray-400 hover:text-red-400'
                    : 'hover:bg-gray-100 text-gray-500 hover:text-red-600'
              }`}
              title={isDeleting ? "Deleting..." : "Delete deal"}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {editing ? (
            <select
              className="border rounded px-1 py-0.5 text-xs"
              value={industry}
              autoFocus
              onBlur={() => setEditing(false)}
              onChange={e => {
                setIndustry(e.target.value);
                setEditing(false);
              }}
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
              className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 cursor-pointer"
              onClick={e => {
                e.stopPropagation();
                setEditing(true);
              }}
            >
              {industry || '—'}
            </span>
          )}
        </div>
        <div className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>{deal.industry}</div>
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-full ${deal.contact.avatarColor} flex items-center justify-center text-white text-sm`}>
            {deal.contact.initials}
          </div>
          <span className={isDarkMode ? 'text-gray-200' : 'text-gray-700'}>{deal.contact.name}</span>
        </div>        
      </div>
    </div>
  );
}