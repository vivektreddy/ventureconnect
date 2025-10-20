import React from 'react';
import { ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';


interface PromoCardProps {
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  percentage?: number;
  onClose?: () => void;
}

const PromoCard: React.FC<PromoCardProps> = ({ title, description, buttonText, buttonLink, percentage, onClose }) => {
  return (
    <div className="relative bg-gradient-to-r from-orange-100 to-orange-200 rounded-lg shadow-md p-4 w-full max-w-full overflow-hidden">
      <button 
        onClick={onClose} 
        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
      >
        <X className="w-4 h-4" />
      </button>
      <h2 className="text-lg font-bold mb-2 overflow-hidden text-ellipsis whitespace-normal">{title}</h2>
      <p className="text-sm text-gray-700 mb-3 line-clamp-2">{description}</p>
      <div className="w-full h-2 bg-orange-200 rounded-full mb-3">
        <div 
          className="h-full bg-orange-500 rounded-full" 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <Link to={buttonLink} className="bg-orange-100 px-3 py-1.5 rounded-md hover:bg-orange-300 transition-colors flex items-center gap-1 text-sm">
        <span className="truncate">{buttonText}</span>
        <ChevronRight className="w-3 h-3 flex-shrink-0" />
      </Link>
    </div>
  );
};

export default PromoCard;