import React, { useState } from 'react';
import { Layout, Grid, Plus, Save, Eye, Edit3, Zap, Building, Users, Tag, Target, MapPin, DollarSign, BarChart, TrendingUp, Clock, Flame, Shield, Code, Award, Brain, ChevronDown, ChevronUp, X, Settings } from 'lucide-react';
import { DealCardTemplate, AvailableTile, DealCardTile } from '../types';
import { dealCardTemplates, availableTiles } from '../data';

interface DealCardEditorProps {
  isDarkMode: boolean;
}

const iconMap = {
  Building, Users, Tag, Target, MapPin, DollarSign, BarChart, TrendingUp, Clock, Flame, Shield, Code, Award, Brain, Zap
};

export function DealCardEditor({ isDarkMode }: DealCardEditorProps) {
  const [activeTab, setActiveTab] = useState<'templates' | 'editor' | 'preview'>('templates');
  const [templates, setTemplates] = useState<DealCardTemplate[]>(dealCardTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<DealCardTemplate | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<DealCardTemplate | null>(null);
  const [showTileConfig, setShowTileConfig] = useState<DealCardTile | null>(null);
  const [draggedTile, setDraggedTile] = useState<AvailableTile | null>(null);
  const [dropZones, setDropZones] = useState<{ [key: string]: boolean }>({});
  const [invalidDropZones, setInvalidDropZones] = useState<{ [key: string]: boolean }>({});

  const tabs = [
    { id: 'templates', label: 'Templates', icon: Layout },
    { id: 'editor', label: 'Editor', icon: Grid },
    { id: 'preview', label: 'Preview', icon: Eye },
  ] as const;

  const tileCategories = [
    { id: 'basic', label: 'Basic Info', tiles: availableTiles.filter(t => t.category === 'basic') },
    { id: 'financial', label: 'Financial', tiles: availableTiles.filter(t => t.category === 'financial') },
    { id: 'metrics', label: 'Metrics', tiles: availableTiles.filter(t => t.category === 'metrics') },
    { id: 'team', label: 'Team', tiles: availableTiles.filter(t => t.category === 'team') },
    { id: 'technical', label: 'Technical', tiles: availableTiles.filter(t => t.category === 'technical') },
    { id: 'custom', label: 'Custom', tiles: availableTiles.filter(t => t.category === 'custom') },
  ];

  const handleTemplateSelect = (template: DealCardTemplate) => {
    setSelectedTemplate(template);
    setEditingTemplate({ ...template });
    setActiveTab('editor');
  };

  const handleCreateTemplate = () => {
    const newTemplate: DealCardTemplate = {
      id: `template-${Date.now()}`,
      name: 'New Template',
      description: 'Custom deal card template',
      category: 'General',
      tiles: [],
      layout: { columns: 4, rows: 4, gap: 12 },
      isDefault: false,
      isSystem: false,
      createdBy: 'current-user',
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0,
    };
    setEditingTemplate(newTemplate);
    setSelectedTemplate(newTemplate);
    setActiveTab('editor');
  };

  const handleSaveTemplate = () => {
    if (!editingTemplate) return;
    
    const isNew = !templates.find(t => t.id === editingTemplate.id);
    if (isNew) {
      setTemplates([...templates, editingTemplate]);
    } else {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? editingTemplate : t));
    }
    setSelectedTemplate(editingTemplate);
  };

  const handleDragStart = (tile: AvailableTile) => {
    setDraggedTile(tile);
  };

  const handleDragOver = (e: React.DragEvent, position: { x: number; y: number }) => {
    e.preventDefault();
    if (!draggedTile || !editingTemplate) return;

    const tileWidth = draggedTile.defaultSize === 'small' ? 1 : draggedTile.defaultSize === 'medium' ? 2 : draggedTile.defaultSize === 'large' ? 3 : 4;
    const tileHeight = 1;

    // Check if the tile would fit within grid bounds
    const outOfBounds = position.x + tileWidth > editingTemplate.layout.columns || 
                       position.y + tileHeight > editingTemplate.layout.rows;

    // Check for collisions with existing tiles
    const wouldCollide = !outOfBounds && editingTemplate.tiles.some(existingTile => {
      const existingEndX = existingTile.position.x + existingTile.width;
      const existingEndY = existingTile.position.y + existingTile.height;
      const newEndX = position.x + tileWidth;
      const newEndY = position.y + tileHeight;

      return !(
        newEndX <= existingTile.position.x ||
        position.x >= existingEndX ||
        newEndY <= existingTile.position.y ||
        position.y >= existingEndY
      );
    });

    if (!outOfBounds && !wouldCollide) {
      // Valid placement - highlight all cells that would be occupied by this tile
      const newDropZones: { [key: string]: boolean } = {};
      for (let r = position.y; r < position.y + tileHeight; r++) {
        for (let c = position.x; c < position.x + tileWidth; c++) {
          newDropZones[`${c}-${r}`] = true;
        }
      }
      setDropZones(newDropZones);
      setInvalidDropZones({});
    } else {
      // Invalid placement - show red highlight on affected cells
      const newInvalidZones: { [key: string]: boolean } = {};
      const maxWidth = Math.min(tileWidth, editingTemplate.layout.columns - position.x);
      const maxHeight = Math.min(tileHeight, editingTemplate.layout.rows - position.y);
      
      for (let r = position.y; r < position.y + maxHeight; r++) {
        for (let c = position.x; c < position.x + maxWidth; c++) {
          if (r >= 0 && c >= 0) {
            newInvalidZones[`${c}-${r}`] = true;
          }
        }
      }
      setInvalidDropZones(newInvalidZones);
      setDropZones({});
    }
  };

  const handleDragLeave = () => {
    setDropZones({});
    setInvalidDropZones({});
  };

  const handleDrop = (e: React.DragEvent, position: { x: number; y: number }) => {
    e.preventDefault();
    if (!draggedTile || !editingTemplate) return;

    const tileWidth = draggedTile.defaultSize === 'small' ? 1 : draggedTile.defaultSize === 'medium' ? 2 : draggedTile.defaultSize === 'large' ? 3 : 4;
    const tileHeight = 1;

    // Check if the tile would fit within grid bounds
    if (position.x + tileWidth > editingTemplate.layout.columns || 
        position.y + tileHeight > editingTemplate.layout.rows) {
      setDraggedTile(null);
      setDropZones({});
      return;
    }

    // Check for collisions with existing tiles
    const wouldCollide = editingTemplate.tiles.some(existingTile => {
      const existingEndX = existingTile.position.x + existingTile.width;
      const existingEndY = existingTile.position.y + existingTile.height;
      const newEndX = position.x + tileWidth;
      const newEndY = position.y + tileHeight;

      return !(
        newEndX <= existingTile.position.x ||
        position.x >= existingEndX ||
        newEndY <= existingTile.position.y ||
        position.y >= existingEndY
      );
    });

    if (wouldCollide) {
      setDraggedTile(null);
      setDropZones({});
      return;
    }

    const newTile: DealCardTile = {
      id: `tile-${Date.now()}`,
      type: draggedTile.type,
      name: draggedTile.name,
      displayName: draggedTile.displayName,
      description: draggedTile.description,
      category: draggedTile.category,
      icon: draggedTile.icon,
      size: draggedTile.defaultSize,
      position,
      width: tileWidth,
      height: tileHeight,
    };

    setEditingTemplate({
      ...editingTemplate,
      tiles: [...editingTemplate.tiles, newTile],
    });

    setDraggedTile(null);
    setDropZones({});
    setInvalidDropZones({});
  };

  const handleRemoveTile = (tileId: string) => {
    if (!editingTemplate) return;
    setEditingTemplate({
      ...editingTemplate,
      tiles: editingTemplate.tiles.filter(t => t.id !== tileId),
    });
  };

  const handleTileConfig = (tile: DealCardTile) => {
    setShowTileConfig(tile);
  };

  const [tileConflicts, setTileConflicts] = useState<DealCardTile[]>([]);

  const handleUpdateTile = (updatedTile: DealCardTile) => {
    if (!editingTemplate) return;
    
    const conflicts = detectTileConflicts(updatedTile, editingTemplate.tiles, editingTemplate.layout);
    
    if (conflicts.length > 0) {
      setTileConflicts(conflicts);
      setShowTileConfig(updatedTile);
      return;
    }
    
    setEditingTemplate({
      ...editingTemplate,
      tiles: editingTemplate.tiles.map(t => t.id === updatedTile.id ? updatedTile : t),
    });
    setShowTileConfig(null);
    setTileConflicts([]);
  };

  const handleUpdateTileWithResolution = (updatedTile: DealCardTile, resolution: 'force' | 'reposition') => {
    if (!editingTemplate) return;
    
    if (resolution === 'force') {
      // Force update and remove conflicting tiles
      const conflictIds = tileConflicts.map(c => c.id);
      
      setEditingTemplate({
        ...editingTemplate,
        tiles: editingTemplate.tiles
          .filter(tile => !conflictIds.includes(tile.id))
          .map(tile => tile.id === updatedTile.id ? updatedTile : tile),
      });
    } else if (resolution === 'reposition') {
      // Reposition conflicting tiles
      const resolvedTiles = resolveConflictsByRepositioning(updatedTile, editingTemplate.tiles, editingTemplate.layout);
      
      setEditingTemplate({
        ...editingTemplate,
        tiles: resolvedTiles,
      });
    }
    
    setShowTileConfig(null);
    setTileConflicts([]);
  };

  // Conflict detection and resolution functions
  const detectTileConflicts = (
    updatedTile: DealCardTile, 
    allTiles: DealCardTile[], 
    layout: { columns: number; rows: number }
  ): DealCardTile[] => {
    const conflicts: DealCardTile[] = [];
    
    // Check if tile exceeds grid boundaries
    if (updatedTile.position.x + updatedTile.width > layout.columns ||
        updatedTile.position.y + updatedTile.height > layout.rows) {
      return conflicts; // Return empty array if tile doesn't fit in grid
    }
    
    // Check for overlaps with other tiles
    allTiles.forEach(tile => {
      if (tile.id === updatedTile.id) return; // Skip the tile being updated
      
      // Check if tiles overlap
      const updatedLeft = updatedTile.position.x;
      const updatedRight = updatedTile.position.x + updatedTile.width;
      const updatedTop = updatedTile.position.y;
      const updatedBottom = updatedTile.position.y + updatedTile.height;
      
      const tileLeft = tile.position.x;
      const tileRight = tile.position.x + tile.width;
      const tileTop = tile.position.y;
      const tileBottom = tile.position.y + tile.height;
      
      // Check if rectangles overlap
      if (updatedLeft < tileRight && updatedRight > tileLeft &&
          updatedTop < tileBottom && updatedBottom > tileTop) {
        conflicts.push(tile);
      }
    });
    
    return conflicts;
  };

  const resolveConflictsByRepositioning = (
    updatedTile: DealCardTile, 
    allTiles: DealCardTile[], 
    layout: { columns: number; rows: number }
  ): DealCardTile[] => {
    const tiles = [...allTiles];
    const conflicts = detectTileConflicts(updatedTile, tiles, layout);
    
    // Update the main tile
    const updatedTiles = tiles.map(tile => 
      tile.id === updatedTile.id ? updatedTile : tile
    );
    
    // Find new positions for conflicting tiles
    conflicts.forEach(conflictTile => {
      const newPosition = findAvailablePosition(conflictTile, updatedTiles, layout);
      if (newPosition) {
        const tileIndex = updatedTiles.findIndex(t => t.id === conflictTile.id);
        if (tileIndex !== -1) {
          updatedTiles[tileIndex] = {
            ...updatedTiles[tileIndex],
            position: newPosition
          };
        }
      }
    });
    
    return updatedTiles;
  };

  const findAvailablePosition = (
    tile: DealCardTile, 
    allTiles: DealCardTile[], 
    layout: { columns: number; rows: number }
  ): { x: number; y: number } | null => {
    // Try to find a position starting from the current row
    for (let row = tile.position.y; row <= layout.rows - tile.height; row++) {
      for (let col = 0; col <= layout.columns - tile.width; col++) {
        const testPosition = { x: col, y: row };
        const testTile = { ...tile, position: testPosition };
        
        // Check if this position conflicts with any existing tiles
        const hasConflict = allTiles.some(existingTile => {
          if (existingTile.id === tile.id) return false;
          
          const existingLeft = existingTile.position.x;
          const existingRight = existingTile.position.x + existingTile.width;
          const existingTop = existingTile.position.y;
          const existingBottom = existingTile.position.y + existingTile.height;
          
          const testLeft = testPosition.x;
          const testRight = testPosition.x + tile.width;
          const testTop = testPosition.y;
          const testBottom = testPosition.y + tile.height;
          
          return testLeft < existingRight && testRight > existingLeft &&
                 testTop < existingBottom && testBottom > existingTop;
        });
        
        if (!hasConflict) {
          return testPosition;
        }
      }
    }
    
    return null; // No available position found
  };

  const renderIcon = (iconName: string, size = 20) => {
    const IconComponent = iconMap[iconName as keyof typeof iconMap];
    return IconComponent ? <IconComponent size={size} /> : <Building size={size} />;
  };

  return (
    <div className={`p-6 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Deal Card Editor</h2>
          <p className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Customize the structure and layout of deal cards across your organization
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === tab.id
                    ? isDarkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : isDarkMode
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Templates Tab */}
        {activeTab === 'templates' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Deal Card Templates</h3>
              <button
                onClick={handleCreateTemplate}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                  isDarkMode
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                <Plus size={18} />
                Create Template
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className={`p-6 rounded-lg border cursor-pointer transition-all ${
                    isDarkMode ? 'bg-gray-800 border-gray-700 hover:border-blue-500' : 'bg-white border-gray-200 hover:border-blue-500'
                  } ${template.isDefault ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}`}
                  onClick={() => handleTemplateSelect(template)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg">{template.name}</h4>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {template.category}
                      </p>
                    </div>
                    {template.isDefault && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                        Default
                      </span>
                    )}
                  </div>
                  
                  <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {template.description}
                  </p>

                  <div className="grid grid-cols-4 gap-1 mb-4 opacity-60">
                    {Array.from({ length: 12 }).map((_, i) => {
                      const tile = template.tiles.find(t => 
                        t.position.x === i % 4 && t.position.y === Math.floor(i / 4)
                      );
                      return (
                        <div
                          key={i}
                          className={`h-4 rounded ${
                            tile 
                              ? isDarkMode ? 'bg-blue-400' : 'bg-blue-300'
                              : isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className={isDarkMode ? 'text-gray-500' : 'text-gray-500'}>
                      {template.tiles.length} tiles
                    </span>
                    <span className={isDarkMode ? 'text-gray-500' : 'text-gray-500'}>
                      Used {template.usageCount} times
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Editor Tab */}
        {activeTab === 'editor' && editingTemplate && (
          <div className="space-y-6">
            {/* Top Section: Tile Library and Template Properties */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Tile Library */}
              <div className={`lg:col-span-2 p-4 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <h3 className="font-semibold mb-4">Tile Library</h3>
                <div className="overflow-x-auto">
                  <div className="flex gap-6 pb-2">
                    {tileCategories.map((category) => (
                      <HorizontalTileCategorySection
                        key={category.id}
                        category={category}
                        isDarkMode={isDarkMode}
                        onDragStart={handleDragStart}
                        renderIcon={renderIcon}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Template Properties */}
              <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <h3 className="font-semibold mb-4">Template Properties</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Template Name</label>
                    <input
                      type="text"
                      value={editingTemplate.name}
                      onChange={(e) => setEditingTemplate({
                        ...editingTemplate,
                        name: e.target.value,
                      })}
                      className={`w-full px-3 py-2 rounded border ${
                        isDarkMode
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea
                      value={editingTemplate.description}
                      onChange={(e) => setEditingTemplate({
                        ...editingTemplate,
                        description: e.target.value,
                      })}
                      className={`w-full px-3 py-2 rounded border ${
                        isDarkMode
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Category</label>
                    <select
                      value={editingTemplate.category}
                      onChange={(e) => setEditingTemplate({
                        ...editingTemplate,
                        category: e.target.value,
                      })}
                      className={`w-full px-3 py-2 rounded border ${
                        isDarkMode
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="General">General</option>
                      <option value="SaaS">SaaS</option>
                      <option value="Deep Tech">Deep Tech</option>
                      <option value="Biotech">Biotech</option>
                      <option value="Fintech">Fintech</option>
                      <option value="Hardware">Hardware</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium mb-1">Columns</label>
                      <input
                        type="number"
                        min="2"
                        max="6"
                        value={editingTemplate.layout.columns}
                        onChange={(e) => setEditingTemplate({
                          ...editingTemplate,
                          layout: {
                            ...editingTemplate.layout,
                            columns: parseInt(e.target.value),
                          },
                        })}
                        className={`w-full px-3 py-2 rounded border ${
                          isDarkMode
                            ? 'bg-gray-700 border-gray-600 text-white'
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Rows</label>
                      <input
                        type="number"
                        min="2"
                        max="8"
                        value={editingTemplate.layout.rows}
                        onChange={(e) => setEditingTemplate({
                          ...editingTemplate,
                          layout: {
                            ...editingTemplate.layout,
                            rows: parseInt(e.target.value),
                          },
                        })}
                        className={`w-full px-3 py-2 rounded border ${
                          isDarkMode
                            ? 'bg-gray-700 border-gray-600 text-white'
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Layout Canvas - Full Width */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Layout Canvas</h3>
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveTemplate}
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      isDarkMode
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-green-500 hover:bg-green-600 text-white'
                    }`}
                  >
                    <Save size={16} />
                    Save
                  </button>
                  <button
                    onClick={() => setActiveTab('preview')}
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      isDarkMode
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    }`}
                  >
                    <Eye size={16} />
                    Preview
                  </button>
                </div>
              </div>

              <DealCardCanvas
                template={editingTemplate}
                isDarkMode={isDarkMode}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onRemoveTile={handleRemoveTile}
                onConfigureTile={handleTileConfig}
                dropZones={dropZones}
                invalidDropZones={invalidDropZones}
                renderIcon={renderIcon}
              />
            </div>
          </div>
        )}

        {/* Preview Tab */}
        {activeTab === 'preview' && editingTemplate && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Template Preview</h3>
              <button
                onClick={() => setActiveTab('editor')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                  isDarkMode
                    ? 'bg-gray-600 hover:bg-gray-700 text-white'
                    : 'bg-gray-500 hover:bg-gray-600 text-white'
                }`}
              >
                <Edit3 size={18} />
                Back to Editor
              </button>
            </div>

            <DealCardPreview
              template={editingTemplate}
              isDarkMode={isDarkMode}
              renderIcon={renderIcon}
            />
          </div>
        )}

        {/* Tile Configuration Modal */}
        {showTileConfig && (
          <TileConfigModal
            tile={showTileConfig}
            isDarkMode={isDarkMode}
            conflicts={tileConflicts}
            onSave={handleUpdateTile}
            onSaveWithResolution={handleUpdateTileWithResolution}
            onClose={() => {
              setShowTileConfig(null);
              setTileConflicts([]);
            }}
          />
        )}
      </div>
    </div>
  );
}

// Helper Components
function TileCategorySection({ category, isDarkMode, onDragStart, renderIcon }: {
  category: { id: string; label: string; tiles: AvailableTile[] };
  isDarkMode: boolean;
  onDragStart: (tile: AvailableTile) => void;
  renderIcon: (iconName: string, size?: number) => React.ReactNode;
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`flex items-center justify-between w-full text-left font-medium mb-2 ${
          isDarkMode ? 'text-gray-300' : 'text-gray-700'
        }`}
      >
        {category.label}
        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {isExpanded && (
        <div className="space-y-2">
          {category.tiles.map((tile) => (
            <div
              key={tile.id}
              draggable
              onDragStart={() => onDragStart(tile)}
              className={`p-3 rounded cursor-move border transition-colors ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {renderIcon(tile.icon, 16)}
                <span className="text-sm font-medium">{tile.displayName}</span>
              </div>
              <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {tile.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function HorizontalTileCategorySection({ category, isDarkMode, onDragStart, renderIcon }: {
  category: { id: string; label: string; tiles: AvailableTile[] };
  isDarkMode: boolean;
  onDragStart: (tile: AvailableTile) => void;
  renderIcon: (iconName: string, size?: number) => React.ReactNode;
}) {
  return (
    <div className="flex-shrink-0 min-w-[200px]">
      <h4 className={`font-medium mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
        {category.label}
      </h4>
      <div className="space-y-2">
        {category.tiles.map((tile) => (
          <div
            key={tile.id}
            draggable
            onDragStart={() => onDragStart(tile)}
            className={`p-2 rounded cursor-move border transition-colors ${
              isDarkMode 
                ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              {renderIcon(tile.icon, 14)}
              <span className="text-xs font-medium">{tile.displayName}</span>
            </div>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {tile.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function DealCardCanvas(props: {
  template: DealCardTemplate;
  isDarkMode: boolean;
  onDragOver: (e: React.DragEvent, position: { x: number; y: number }) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, position: { x: number; y: number }) => void;
  onRemoveTile: (tileId: string) => void;
  onConfigureTile: (tile: DealCardTile) => void;
  dropZones: { [key: string]: boolean };
  invalidDropZones: { [key: string]: boolean };
  renderIcon: (iconName: string, size?: number) => React.ReactNode;
}) {
  // Create empty grid cells for drop zones
  const gridCells = [];
  const occupiedCells = new Set<string>();
  
  // Mark cells occupied by existing tiles
  props.template.tiles.forEach(tile => {
    for (let r = tile.position.y; r < tile.position.y + tile.height; r++) {
      for (let c = tile.position.x; c < tile.position.x + tile.width; c++) {
        occupiedCells.add(`${c}-${r}`);
      }
    }
  });
  
  // Create drop zones for empty cells
  for (let row = 0; row < props.template.layout.rows; row++) {
    for (let col = 0; col < props.template.layout.columns; col++) {
            const position = { x: col, y: row };
      const key = `${col}-${row}`;
      const isDropZone = props.dropZones[key];
      const isInvalidZone = props.invalidDropZones[key];
      const isOccupied = occupiedCells.has(key);

      if (!isOccupied) {
        gridCells.push(
          <div
            key={key}
            className={`min-h-[120px] border-2 border-dashed rounded-lg flex items-center justify-center relative transition-all ${
              isDropZone
                ? 'border-blue-500 bg-blue-100 dark:bg-blue-900/20 border-solid'
                : isInvalidZone
                ? 'border-red-500 bg-red-100 dark:bg-red-900/20 border-solid'
                : props.isDarkMode
                ? 'border-gray-600 hover:border-gray-500'
                : 'border-gray-300 hover:border-gray-400'
            }`}
            style={{
              gridColumn: col + 1,
              gridRow: row + 1,
            }}
            onDragOver={(e) => props.onDragOver(e, position)}
            onDragLeave={props.onDragLeave}
            onDrop={(e) => props.onDrop(e, position)}
          >
            {!isDropZone && !isInvalidZone && (
              <Plus size={24} className={props.isDarkMode ? 'text-gray-600' : 'text-gray-400'} />
            )}
          </div>
        );
      }
    }
  }

  return (
    <div 
      className={`relative grid gap-3 p-4 rounded-lg border ${
        props.isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}
      style={{ 
        gridTemplateColumns: `repeat(${props.template.layout.columns}, 1fr)`,
        gridTemplateRows: `repeat(${props.template.layout.rows}, minmax(120px, auto))`,
        minHeight: '500px',
      }}
    >
      {/* Empty grid cells for drop zones */}
      {gridCells}
      
      {/* Placed tiles */}
      {props.template.tiles.map((tile) => (
        <div
          key={tile.id}
          className={`p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow border min-h-[100px] group ${
            props.isDarkMode ? 'bg-gray-800 border-gray-600 hover:bg-gray-700' : 'bg-white border-gray-100 hover:bg-gray-50'
          }`}
          style={{
            gridColumn: `${tile.position.x + 1} / span ${tile.width}`,
            gridRow: `${tile.position.y + 1} / span ${tile.height}`,
          }}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {props.renderIcon(tile.icon, 16)}
                <span className="text-sm font-bold truncate">{tile.displayName}</span>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => props.onConfigureTile(tile)}
                  className={`p-1 rounded ${
                    props.isDarkMode 
                      ? 'hover:bg-gray-600 text-gray-400 hover:text-gray-200' 
                      : 'hover:bg-gray-200 text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Settings size={14} />
                </button>
                <button
                  onClick={() => props.onRemoveTile(tile.id)}
                  className={`p-1 rounded hover:bg-red-200 dark:hover:bg-red-900/20 text-red-500`}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className={`text-xs ${props.isDarkMode ? 'text-gray-400' : 'text-gray-600'} truncate`}>
              {tile.type}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function DealCardPreview({ template, isDarkMode, renderIcon }: {
  template: DealCardTemplate;
  isDarkMode: boolean;
  renderIcon: (iconName: string, size?: number) => React.ReactNode;
}) {
  const sampleData = {
    company_name: 'TechFlow AI',
    founder_names: 'Sarah Chen, Mike Rodriguez',
    industry: 'SaaS',
    stage: 'Series A',
    location: 'San Francisco, CA',
    funding_amount: '$5.2M',
    valuation: '$25M',
    revenue: '$120K MRR',
    user_count: '15.2K',
    growth_rate: '85%',
    technology_stack: 'React, Node.js, PostgreSQL',
    ai_insights: '92/100 Investment Score',
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div 
        className={`grid gap-4 p-6 rounded-lg shadow-sm border ${
          isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}
        style={{ 
          gridTemplateColumns: `repeat(${template.layout.columns}, 1fr)`,
          gridTemplateRows: `repeat(${template.layout.rows}, auto)`,
        }}
      >
        {template.tiles.map((tile) => (
          <div
            key={tile.id}
            className={`p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow border ${
              isDarkMode ? 'bg-gray-800 border-gray-600 hover:bg-gray-700' : 'bg-white border-gray-100 hover:bg-gray-50'
            }`}
            style={{
              gridColumn: `${tile.position.x + 1} / span ${tile.width}`,
              gridRow: `${tile.position.y + 1} / span ${tile.height}`,
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                {renderIcon(tile.icon, 18)}
                <span className="font-bold">{tile.displayName}</span>
              </div>
              
              {/* Display sample data based on tile type */}
              {tile.type === 'status' && (
                <span className="inline-flex px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                  {sampleData[tile.name as keyof typeof sampleData] || 'Active'}
                </span>
              )}
              
              {tile.type === 'progress' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="text-green-500 font-medium">85%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
              )}
              
              {tile.type === 'number' && (
                <div className={`text-lg font-bold ${
                  isDarkMode ? 'text-blue-400' : 'text-blue-600'
                }`}>
                  {sampleData[tile.name as keyof typeof sampleData] || '$2.5M'}
                </div>
              )}
              
              {tile.type === 'text' && (
                <div className={`${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {sampleData[tile.name as keyof typeof sampleData] || 'Sample Text'}
                </div>
              )}
              
              {tile.type === 'tags' && (
                <div className="flex flex-wrap gap-1">
                  <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                    AI/ML
                  </span>
                  <span className="px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                    B2B
                  </span>
                </div>
              )}
              
              {!['status', 'progress', 'number', 'text', 'tags'].includes(tile.type) && (
                <div className={`${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {sampleData[tile.name as keyof typeof sampleData] || 'Sample Data'}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TileConfigModal({ tile, isDarkMode, conflicts = [], onSave, onSaveWithResolution, onClose }: {
  tile: DealCardTile;
  isDarkMode: boolean;
  conflicts?: DealCardTile[];
  onSave: (tile: DealCardTile) => void;
  onSaveWithResolution?: (tile: DealCardTile, resolution: 'force' | 'reposition') => void;
  onClose: () => void;
}) {
  const [editingTile, setEditingTile] = useState<DealCardTile>({ ...tile });

  const handleSave = () => {
    onSave(editingTile);
  };

  const handleSaveWithResolution = (resolution: 'force' | 'reposition') => {
    if (onSaveWithResolution) {
      onSaveWithResolution(editingTile, resolution);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className={`w-full max-w-lg p-6 rounded-lg ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h3 className="text-lg font-semibold mb-4">Configure Tile: {tile.displayName}</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Display Name</label>
            <input
              type="text"
              value={editingTile.displayName}
              onChange={(e) => setEditingTile({
                ...editingTile,
                displayName: e.target.value,
              })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Size</label>
            <select
              value={editingTile.size}
              onChange={(e) => setEditingTile({
                ...editingTile,
                size: e.target.value as 'small' | 'medium' | 'large' | 'full',
                width: e.target.value === 'small' ? 1 : e.target.value === 'medium' ? 2 : e.target.value === 'large' ? 3 : 4,
              })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="full">Full Width</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Default Value</label>
            <input
              type="text"
              value={editingTile.defaultValue || ''}
              onChange={(e) => setEditingTile({
                ...editingTile,
                defaultValue: e.target.value,
              })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="Enter default value..."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="required"
              checked={editingTile.isRequired || false}
              onChange={(e) => setEditingTile({
                ...editingTile,
                isRequired: e.target.checked,
              })}
              className="rounded"
            />
            <label htmlFor="required" className="text-sm">Required field</label>
          </div>
        </div>

        {/* Conflict Warning */}
        {conflicts.length > 0 && (
          <div className={`mt-4 p-4 rounded-lg border-2 ${
            isDarkMode 
              ? 'bg-red-900/20 border-red-500/50 text-red-300' 
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Tile Conflict Detected</span>
            </div>
            <p className="text-sm mb-3">
              This tile will overlap with {conflicts.length} other tile{conflicts.length > 1 ? 's' : ''}: {conflicts.map(c => c.displayName).join(', ')}
            </p>
            <p className="text-sm mb-3">Choose how to resolve this conflict:</p>
            <div className="flex gap-2">
              <button 
                onClick={() => handleSaveWithResolution('reposition')}
                className={`px-3 py-2 rounded text-sm ${
                  isDarkMode 
                    ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
                    : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                }`}
              >
                Auto-Reposition Conflicts
              </button>
              <button 
                onClick={() => handleSaveWithResolution('force')}
                className={`px-3 py-2 rounded text-sm ${
                  isDarkMode 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-red-500 hover:bg-red-600 text-white'
                }`}
              >
                Remove Conflicting Tiles
              </button>
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-end mt-6">
          <button 
            onClick={onClose} 
            className={`px-4 py-2 rounded ${
              isDarkMode 
                ? 'bg-gray-600 text-white hover:bg-gray-700' 
                : 'bg-gray-500 text-white hover:bg-gray-600'
            }`}
          >
            Cancel
          </button>
          {conflicts.length === 0 && (
            <button 
              onClick={handleSave} 
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Save Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
