import { FileText, MoreHorizontal, Download, Trash2, PencilLine } from 'lucide-react';

interface FileCardProps {
  fileName: string;
  dateAdded: string;
  fileSize: string;
  isSelected: boolean;
  onSelect: (fileName: string) => void;
  iconColor?: string;
  iconBgColor?: string;
  menuOpen?: boolean;
  onToggleMenu: (fileName: string) => void;
  onDownload?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
}

export const FileCard = ({
  fileName,
  dateAdded,
  fileSize,
  isSelected,
  onSelect,
  iconColor = 'text-blue-500',
  iconBgColor = 'bg-blue-50',
  menuOpen = false,
  onToggleMenu,
  onDownload,
  onRename,
  onDelete,
}: FileCardProps) => {
  return (
    <div className="bg-white border rounded-lg p-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            className="w-4 h-4 text-blue-600"
            checked={isSelected}
            onChange={() => onSelect(fileName)}
          />
          <div className={`w-10 h-10 ${iconBgColor} rounded-lg flex items-center justify-center`}>
            <FileText className={`w-5 h-5 ${iconColor}`} />
          </div>
          <div>
            <div className="font-medium">{fileName}</div>
            <div className="text-sm text-gray-500">Added {dateAdded} • {fileSize}</div>
          </div>
        </div>
        <div className="relative">
          <button 
            className="hover:bg-gray-100 p-1 rounded-full"
            onClick={() => onToggleMenu(fileName)}
          >
            <MoreHorizontal className="w-5 h-5 text-gray-500" />
          </button>
          
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border z-10">
              <div className="py-1">
                <button 
                  className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  onClick={onDownload}
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button 
                  className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  onClick={onRename}
                >
                  <PencilLine className="w-4 h-4" />
                  Rename
                </button>
                <button 
                  className="w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
                  onClick={onDelete}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
