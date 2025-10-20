import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Tag, Settings, GitBranch, GripVertical, Eye, EyeOff } from 'lucide-react';
import { TagConfig, TagCategory, Tag as TagType, CustomFieldDefinition, PipelineStage } from '../types';
import { defaultTagConfig } from '../data';
import { AddCategoryModal, colorOptions, TagEditForm } from './TagModals';
import { useTag } from '../contexts/TagContext';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TagManagerProps {
  isDarkMode: boolean;
}

export function TagManager({ isDarkMode }: TagManagerProps) {
  const [activeTab, setActiveTab] = useState<'tags' | 'fields' | 'pipeline'>('tags');
  const { tagConfig, updateTagConfig } = useTag();

  const updateConfig = (newConfig: TagConfig) => {
    updateTagConfig(newConfig);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Tag Management</h2>
        <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Manage your custom tags, fields, and pipeline stages to organize your deals effectively.
        </p>
      </div>

      <div className="mb-6">
        <div className={`flex space-x-1 p-1 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
          {[
            { id: 'tags', label: 'Tag Categories', icon: Tag },
            { id: 'fields', label: 'Custom Fields', icon: Settings },
            { id: 'pipeline', label: 'Pipeline Stages', icon: GitBranch },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as 'tags' | 'fields' | 'pipeline')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
                activeTab === id
                  ? isDarkMode
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-500 text-white'
                  : isDarkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {activeTab === 'tags' && (
          <TagCategoryManager
            categories={tagConfig?.tagCategories || []}
            isDarkMode={isDarkMode}
            onUpdate={(categories) =>
              updateConfig({ ...tagConfig, tagCategories: categories })
            }
          />
        )}

        {activeTab === 'fields' && (
          <CustomFieldManager
            fields={tagConfig.customFields}
            isDarkMode={isDarkMode}
            onUpdate={(fields) =>
              updateConfig({ ...tagConfig, customFields: fields })
            }
          />
        )}

        {activeTab === 'pipeline' && (
          <PipelineStageManager
            stages={tagConfig.pipelineStages}
            isDarkMode={isDarkMode}
            onUpdate={(stages) =>
              updateConfig({ ...tagConfig, pipelineStages: stages })
            }
          />
        )}
      </div>
    </div>
  );
}

// Enhanced Tag Category Manager with full functionality
function TagCategoryManager({ categories, isDarkMode, onUpdate }: {
  categories: TagCategory[];
  isDarkMode: boolean;
  onUpdate: (categories: TagCategory[]) => void;
}) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [showAddTag, setShowAddTag] = useState<string | null>(null);

  const addCategory = (name: string, description: string, color: string) => {
    const newCategory: TagCategory = {
      id: `category-${Date.now()}`,
      name,
      description,
      color,
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    onUpdate([...categories, newCategory]);
    setShowAddCategory(false);
  };

  const updateCategory = (categoryId: string, updates: Partial<TagCategory>) => {
    const updated = categories.map(cat =>
      cat.id === categoryId ? { ...cat, ...updates, updatedAt: new Date() } : cat
    );
    onUpdate(updated);
    setEditingCategory(null);
  };

  const deleteCategory = (categoryId: string) => {
    onUpdate(categories.filter(cat => cat.id !== categoryId));
  };

  const addTag = (categoryId: string, name: string, color: string) => {
    const newTag: TagType = {
      id: `tag-${Date.now()}`,
      name,
      categoryId,
      color,
      createdAt: new Date(),
    };
    
    const updated = categories.map(cat =>
      cat.id === categoryId
        ? { ...cat, tags: [...cat.tags, newTag], updatedAt: new Date() }
        : cat
    );
    onUpdate(updated);
    setShowAddTag(null);
  };

  const updateTag = (categoryId: string, tagId: string, updates: Partial<TagType>) => {
    const updated = categories.map(cat =>
      cat.id === categoryId
        ? {
            ...cat,
            tags: cat.tags.map(tag => tag.id === tagId ? { ...tag, ...updates } : tag),
            updatedAt: new Date(),
          }
        : cat
    );
    onUpdate(updated);
    setEditingTag(null);
  };

  const deleteTag = (categoryId: string, tagId: string) => {
    const updated = categories.map(cat =>
      cat.id === categoryId
        ? {
            ...cat,
            tags: cat.tags.filter(tag => tag.id !== tagId),
            updatedAt: new Date(),
          }
        : cat
    );
    onUpdate(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Custom Tag Categories</h3>
        <div className="flex gap-2">
          {categories.length === 0 && (
            <button
              onClick={() => onUpdate(defaultTagConfig.tagCategories)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                isDarkMode
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              Load Default Categories
            </button>
          )}
          <button
            onClick={() => setShowAddCategory(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
              isDarkMode
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </div>
      
      {categories.length === 0 ? (
        <div className={`p-8 text-center rounded-lg border ${
          isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <h4 className="text-lg font-semibold mb-2">No Tag Categories Found</h4>
          <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            It looks like your tag categories are missing. This might be due to corrupted localStorage data.
          </p>
          <button
            onClick={() => onUpdate(defaultTagConfig.tagCategories)}
            className={`px-4 py-2 rounded-lg font-medium ${
              isDarkMode
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            Load Default Categories
          </button>
        </div>
      ) : null}
      
      {categories.map((category) => (
        <div
          key={category.id}
          className={`p-6 rounded-lg border ${
            isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-4 h-4 rounded ${category.color}`}></div>
              <div>
                <h4 className="text-lg font-semibold">{category.name}</h4>
                {category.description && (
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {category.description}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setEditingCategory(category.id)}
                className={`p-2 rounded-md ${
                  isDarkMode
                    ? 'hover:bg-gray-700 text-gray-400'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => deleteCategory(category.id)}
                className={`p-2 rounded-md ${
                  isDarkMode
                    ? 'hover:bg-gray-700 text-red-400'
                    : 'hover:bg-gray-100 text-red-600'
                }`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Tags ({category.tags.length})
              </span>
              <button
                onClick={() => setShowAddTag(category.id)}
                className={`text-sm px-3 py-1 rounded-md ${
                  isDarkMode
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                Add Tag
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {category.tags.map((tag) => (
                <div
                  key={tag.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  {editingTag === tag.id ? (
                    <TagEditForm
                      tag={{ ...tag, color: tag.color || 'bg-blue-500' }}
                      isDarkMode={isDarkMode}
                      onSave={(updates) => updateTag(category.id, tag.id, updates)}
                      onCancel={() => setEditingTag(null)}
                    />
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded ${tag.color}`}></div>
                        <span className="text-sm font-medium">{tag.name}</span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setEditingTag(tag.id)}
                          className={`p-1 rounded ${
                            isDarkMode
                              ? 'hover:bg-gray-600 text-gray-400'
                              : 'hover:bg-gray-200 text-gray-600'
                          }`}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => deleteTag(category.id, tag.id)}
                          className={`p-1 rounded ${
                            isDarkMode
                              ? 'hover:bg-gray-600 text-red-400'
                              : 'hover:bg-gray-200 text-red-600'
                          }`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>

            {showAddTag === category.id && (
              <QuickAddTagForm
                isDarkMode={isDarkMode}
                onAdd={(name, color) => addTag(category.id, name, color)}
                onCancel={() => setShowAddTag(null)}
              />
            )}
          </div>
        </div>
      ))}

      {showAddCategory && (
        <AddCategoryModal
          isDarkMode={isDarkMode}
          onAdd={addCategory}
          onCancel={() => setShowAddCategory(false)}
        />
      )}
    </div>
  );
}

function QuickAddTagForm({ isDarkMode, onAdd, onCancel }: {
  isDarkMode: boolean;
  onAdd: (name: string, color: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('bg-blue-500');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim(), color);
      setName('');
      setColor('bg-blue-500');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`p-4 rounded-lg border ${
      isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
    }`}>
      <div className="flex gap-3 items-end">
        <div className="flex-1">
          <label className={`block text-sm font-medium mb-1 ${
            isDarkMode ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Tag Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`w-full px-3 py-2 rounded-md border ${
              isDarkMode
                ? 'bg-gray-800 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
            placeholder="Enter tag name"
            autoFocus
          />
        </div>
        
        <div>
          <label className={`block text-sm font-medium mb-1 ${
            isDarkMode ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Color
          </label>
          <div className="flex gap-1">
            {colorOptions.slice(0, 6).map((colorOption) => (
              <button
                key={colorOption}
                type="button"
                onClick={() => setColor(colorOption)}
                className={`w-8 h-8 rounded ${colorOption} ${
                  color === colorOption ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                }`}
              />
            ))}
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm font-medium"
          >
            Add
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              isDarkMode
                ? 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}

// Custom Field Manager Component
function CustomFieldManager({ fields, isDarkMode, onUpdate }: {
  fields: CustomFieldDefinition[];
  isDarkMode: boolean;
  onUpdate: (fields: CustomFieldDefinition[]) => void;
}) {
  const [showAddField, setShowAddField] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);

  const addField = (fieldData: Omit<CustomFieldDefinition, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newField: CustomFieldDefinition = {
      ...fieldData,
      id: `field-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    onUpdate([...fields, newField]);
    setShowAddField(false);
  };

  const deleteField = (fieldId: string) => {
    onUpdate(fields.filter(field => field.id !== fieldId));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Custom Fields</h3>
        <button
          onClick={() => setShowAddField(true)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
            isDarkMode
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          <Plus size={18} />
          Add Field
        </button>
      </div>

      <div className="grid gap-4">
        {fields.map((field) => (
          <div
            key={field.id}
            className={`p-4 rounded-lg border ${
              isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold">{field.name}</h4>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Type: {field.type} {field.required && '• Required'}
                </p>
                {field.description && (
                  <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {field.description}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingField(field.id)}
                  className={`p-2 rounded-md ${
                    isDarkMode
                      ? 'hover:bg-gray-700 text-gray-400'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => deleteField(field.id)}
                  className={`p-2 rounded-md ${
                    isDarkMode
                      ? 'hover:bg-gray-700 text-red-400'
                      : 'hover:bg-gray-100 text-red-600'
                  }`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddField && (
        <AddFieldModal
          isDarkMode={isDarkMode}
          onAdd={addField}
          onCancel={() => setShowAddField(false)}
        />
      )}
    </div>
  );
}

// Pipeline Stage Manager Component
function PipelineStageManager({ stages, isDarkMode, onUpdate }: {
  stages: PipelineStage[];
  isDarkMode: boolean;
  onUpdate: (stages: PipelineStage[]) => void;
}) {
  const [showAddStage, setShowAddStage] = useState(false);
  const [editingStage, setEditingStage] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addStage = (name: string, description: string, color: string) => {
    const newStage: PipelineStage = {
      id: `stage-${Date.now()}`,
      name,
      description,
      color,
      order: stages.length,
      isActive: true,

      createdAt: new Date(),
      updatedAt: new Date(),
    };
    onUpdate([...stages, newStage]);
    setShowAddStage(false);
  };

  const deleteStage = (stageId: string) => {
    onUpdate(stages.filter(stage => stage.id !== stageId));
  };

  const updateStage = (stageId: string, updates: Partial<PipelineStage>) => {
    const updated = stages.map(stage =>
      stage.id === stageId ? { ...stage, ...updates, updatedAt: new Date() } : stage
    );
    onUpdate(updated);
    setEditingStage(null);
  };

  const toggleStageActive = (stageId: string) => {
    const updated = stages.map(stage =>
      stage.id === stageId ? { ...stage, isActive: !stage.isActive } : stage
    );
    onUpdate(updated);
  };

  const handleDragStart = (event: any) => {
    // Could add visual feedback here
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = stages.findIndex(stage => stage.id === active.id);
      const newIndex = stages.findIndex(stage => stage.id === over?.id);
      
      const newStages = arrayMove(stages, oldIndex, newIndex).map((stage, index) => ({
        ...stage,
        order: index,
        updatedAt: new Date(),
      }));
      
      onUpdate(newStages);
    }
  };

  const sortedStages = [...stages].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-semibold">Pipeline Stages</h3>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Drag and drop to reorder stages
          </p>
        </div>
        <button
          onClick={() => setShowAddStage(true)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
            isDarkMode
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          <Plus size={18} />
          Add Stage
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sortedStages.map(stage => stage.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {sortedStages.map((stage) => (
              <SortableStageItem
                key={stage.id}
                stage={stage}
                isDarkMode={isDarkMode}
                onEdit={setEditingStage}
                onDelete={deleteStage}
                onToggleActive={toggleStageActive}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {showAddStage && (
        <AddStageModal
          isDarkMode={isDarkMode}
          onAdd={addStage}
          onCancel={() => setShowAddStage(false)}
        />
      )}

      {editingStage && (
        <EditStageModal
          isDarkMode={isDarkMode}
          stage={stages.find(s => s.id === editingStage)!}
          onUpdate={(updates) => updateStage(editingStage, updates)}
          onCancel={() => setEditingStage(null)}
        />
      )}
    </div>
  );
}

function SortableStageItem({ stage, isDarkMode, onEdit, onDelete, onToggleActive }: {
  stage: PipelineStage;
  isDarkMode: boolean;
  onEdit: (stageId: string) => void;
  onDelete: (stageId: string) => void;
  onToggleActive: (stageId: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: stage.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-4 rounded-lg border ${
        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      } ${stage.isActive ? '' : 'opacity-50'}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            {...attributes}
            {...listeners}
            className={`cursor-grab p-1 rounded ${
              isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
            }`}
          >
            <GripVertical size={16} className={isDarkMode ? 'text-gray-400' : 'text-gray-500'} />
          </div>
          
          <div className={`w-4 h-4 rounded ${stage.color}`}></div>
          
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold">{stage.name}</h4>
              {false && (
                <span className={`text-xs px-2 py-1 rounded ${
                  isDarkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-800'
                }`}>
                  Default
                </span>
              )}
            </div>
            {stage.description && (
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {stage.description}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleActive(stage.id)}
            className={`p-2 rounded-md ${
              isDarkMode
                ? 'hover:bg-gray-700'
                : 'hover:bg-gray-100'
            }`}
            title={stage.isActive ? 'Deactivate stage' : 'Activate stage'}
          >
            {stage.isActive ? (
              <Eye size={16} className={isDarkMode ? 'text-green-400' : 'text-green-600'} />
            ) : (
              <EyeOff size={16} className={isDarkMode ? 'text-gray-400' : 'text-gray-400'} />
            )}
          </button>
          
          <button
            onClick={() => onEdit(stage.id)}
            className={`p-2 rounded-md ${
              isDarkMode
                ? 'hover:bg-gray-700 text-gray-400'
                : 'hover:bg-gray-100 text-gray-600'
            }`}
          >
            <Edit2 size={16} />
          </button>
          
          {true && (
            <button
              onClick={() => onDelete(stage.id)}
              className={`p-2 rounded-md ${
                isDarkMode
                  ? 'hover:bg-gray-700 text-red-400'
                  : 'hover:bg-gray-100 text-red-600'
              }`}
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Modal Components
function AddFieldModal({ isDarkMode, onAdd, onCancel }: {
  isDarkMode: boolean;
  onAdd: (fieldData: Omit<CustomFieldDefinition, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'text' | 'number' | 'date'>('text');
  const [required, setRequired] = useState(false);
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd({
        name: name.trim(),
        type,
        required,
        description: description.trim(),
        options: undefined,
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`p-6 rounded-lg max-w-md w-full mx-4 ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h3 className="text-lg font-semibold mb-4">Add Custom Field</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Field Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3 py-2 rounded-md border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              required
            />
          </div>
          
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Field Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className={`w-full px-3 py-2 rounded-md border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="text">Text</option>
              <option value="number">Number</option>
              <option value="date">Date</option>


            </select>
          </div>
          
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={required}
                onChange={(e) => setRequired(e.target.checked)}
                className="rounded"
              />
              <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Required field
              </span>
            </label>
          </div>
          
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-3 py-2 rounded-md border resize-none ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              rows={2}
            />
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className={`px-4 py-2 rounded-md ${
                isDarkMode
                  ? 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md"
            >
              Add Field
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddStageModal({ isDarkMode, onAdd, onCancel }: {
  isDarkMode: boolean;
  onAdd: (name: string, description: string, color: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('bg-blue-500');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim(), description.trim(), color);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`p-6 rounded-lg max-w-md w-full mx-4 ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h3 className="text-lg font-semibold mb-4">Add Pipeline Stage</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Stage Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3 py-2 rounded-md border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              required
            />
          </div>
          
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-3 py-2 rounded-md border resize-none ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              rows={2}
            />
          </div>
          
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Color
            </label>
            <div className="flex gap-2 flex-wrap">
              {colorOptions.map((colorOption) => (
                <button
                  key={colorOption}
                  type="button"
                  onClick={() => setColor(colorOption)}
                  className={`w-8 h-8 rounded ${colorOption} ${
                    color === colorOption ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                  }`}
                />
              ))}
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className={`px-4 py-2 rounded-md ${
                isDarkMode
                  ? 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md"
            >
              Add Stage
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditStageModal({ isDarkMode, stage, onUpdate, onCancel }: {
  isDarkMode: boolean;
  stage: PipelineStage;
  onUpdate: (updates: Partial<PipelineStage>) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(stage.name);
  const [description, setDescription] = useState(stage.description || '');
  const [color, setColor] = useState(stage.color);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      name: name.trim(),
      description: description.trim(),
      color,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`p-6 rounded-lg max-w-md w-full mx-4 ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h3 className="text-lg font-semibold mb-4">Edit Pipeline Stage</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Stage Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3 py-2 rounded-md border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              required
            />
          </div>
          
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-3 py-2 rounded-md border resize-none ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              rows={2}
            />
          </div>
          
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Color
            </label>
            <div className="flex gap-2 flex-wrap">
              {colorOptions.map((colorOption) => (
                <button
                  key={colorOption}
                  type="button"
                  onClick={() => setColor(colorOption)}
                  className={`w-8 h-8 rounded ${colorOption} ${
                    color === colorOption ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                  }`}
                />
              ))}
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className={`px-4 py-2 rounded-md ${
                isDarkMode
                  ? 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
            >
              Update Stage
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 