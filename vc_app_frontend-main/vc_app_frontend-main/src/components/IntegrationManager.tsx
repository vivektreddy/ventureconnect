import React, { useState } from 'react';
import { Plug, Package, Upload, Settings, Power, Eye, EyeOff, ExternalLink, Search, Filter, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';
import { Integration, IntegrationConnection, CustomPlugin } from '../types';
import { availableIntegrations, mockConnections, mockCustomPlugins } from '../data';

interface IntegrationManagerProps {
  isDarkMode: boolean;
}

export function IntegrationManager({ isDarkMode }: IntegrationManagerProps) {
  const [activeTab, setActiveTab] = useState<'directory' | 'connected' | 'plugins'>('directory');
  const [integrations, setIntegrations] = useState<Integration[]>(availableIntegrations);
  const [connections, setConnections] = useState<IntegrationConnection[]>(mockConnections);
  const [customPlugins, setCustomPlugins] = useState<CustomPlugin[]>(mockCustomPlugins);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showConnectionModal, setShowConnectionModal] = useState<Integration | null>(null);
  const [showPluginModal, setShowPluginModal] = useState(false);

  const tabs = [
    { id: 'directory', label: 'Plugin Directory', icon: Package },
    { id: 'connected', label: 'Connected', icon: Plug },
    { id: 'plugins', label: 'Custom Plugins', icon: Upload },
  ] as const;

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'communication', label: 'Communication' },
    { value: 'productivity', label: 'Productivity' },
    { value: 'storage', label: 'Storage' },
    { value: 'data', label: 'Data & Analytics' },
    { value: 'custom', label: 'Custom' },
  ];

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || integration.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const connectedIntegrations = integrations.filter(integration => integration.isConnected);

  const handleConnect = (integration: Integration) => {
    setShowConnectionModal(integration);
  };

  const handleDisconnect = (integrationId: string) => {
    setIntegrations(integrations.map(integration =>
      integration.id === integrationId
        ? { ...integration, isConnected: false, isEnabled: false, connectionStatus: 'disconnected' }
        : integration
    ));
    setConnections(connections.filter(conn => conn.integrationId !== integrationId));
  };

  const handleToggleEnabled = (integrationId: string) => {
    setIntegrations(integrations.map(integration =>
      integration.id === integrationId
        ? { ...integration, isEnabled: !integration.isEnabled }
        : integration
    ));
  };

  const handleUploadPlugin = (pluginData: Partial<CustomPlugin>) => {
    const newPlugin: CustomPlugin = {
      id: `plugin-${Date.now()}`,
      name: pluginData.name || '',
      description: pluginData.description || '',
      version: pluginData.version || '1.0.0',
      author: pluginData.author || '',
      uploadedBy: 'current-user',
      uploadedAt: new Date(),
      fileUrl: pluginData.fileUrl || '',
      permissions: pluginData.permissions || [],
      isActive: false,
      isApproved: false,
    };
    setCustomPlugins([...customPlugins, newPlugin]);
    setShowPluginModal(false);
  };

  const handleTogglePlugin = (pluginId: string) => {
    setCustomPlugins(customPlugins.map(plugin =>
      plugin.id === pluginId ? { ...plugin, isActive: !plugin.isActive } : plugin
    ));
  };

  const handleDeletePlugin = (pluginId: string) => {
    setCustomPlugins(customPlugins.filter(plugin => plugin.id !== pluginId));
  };

  return (
    <div className={`p-6 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Integration & Plugin Management</h2>
          <p className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Connect third-party services and manage custom plugins to extend your workflow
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

        {/* Search and Filters */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder={`Search ${activeTab === 'directory' ? 'integrations' : activeTab === 'connected' ? 'connected services' : 'plugins'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                  isDarkMode
                    ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
              />
            </div>
            {activeTab === 'directory' && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`px-3 py-2 rounded-lg border ${
                  isDarkMode
                    ? 'bg-gray-800 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>{category.label}</option>
                ))}
              </select>
            )}
          </div>
          {activeTab === 'plugins' && (
            <button
              onClick={() => setShowPluginModal(true)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                isDarkMode
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              <Upload size={18} />
              Upload Plugin
            </button>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === 'directory' && (
          <DirectoryTab
            integrations={filteredIntegrations}
            isDarkMode={isDarkMode}
            onConnect={handleConnect}
            onToggleEnabled={handleToggleEnabled}
          />
        )}

        {activeTab === 'connected' && (
          <ConnectedTab
            integrations={connectedIntegrations}
            connections={connections}
            isDarkMode={isDarkMode}
            onDisconnect={handleDisconnect}
            onToggleEnabled={handleToggleEnabled}
          />
        )}

        {activeTab === 'plugins' && (
          <PluginsTab
            plugins={customPlugins}
            isDarkMode={isDarkMode}
            onTogglePlugin={handleTogglePlugin}
            onDeletePlugin={handleDeletePlugin}
          />
        )}

        {/* Connection Modal */}
        {showConnectionModal && (
          <ConnectionModal
            integration={showConnectionModal}
            isDarkMode={isDarkMode}
            onConnect={(credentials) => {
              const newConnection: IntegrationConnection = {
                id: `conn-${Date.now()}`,
                integrationId: showConnectionModal.id,
                userId: 'current-user',
                credentials,
                settings: {
                  enabledFeatures: showConnectionModal.supportedFeatures,
                  syncFrequency: 'hourly',
                },
                status: 'active',
                connectedAt: new Date(),
              };
              setConnections([...connections, newConnection]);
              setIntegrations(integrations.map(integration =>
                integration.id === showConnectionModal.id
                  ? { ...integration, isConnected: true, isEnabled: true, connectionStatus: 'connected', lastConnected: new Date() }
                  : integration
              ));
              setShowConnectionModal(null);
            }}
            onClose={() => setShowConnectionModal(null)}
          />
        )}

        {/* Plugin Upload Modal */}
        {showPluginModal && (
          <PluginUploadModal
            isDarkMode={isDarkMode}
            onUpload={handleUploadPlugin}
            onClose={() => setShowPluginModal(false)}
          />
        )}
      </div>
    </div>
  );
}

// Directory Tab Component
function DirectoryTab({ integrations, isDarkMode, onConnect, onToggleEnabled }: {
  integrations: Integration[];
  isDarkMode: boolean;
  onConnect: (integration: Integration) => void;
  onToggleEnabled: (integrationId: string) => void;
}) {
  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPricingColor = (pricing: string) => {
    switch (pricing) {
      case 'free': return 'bg-blue-100 text-blue-800';
      case 'freemium': return 'bg-purple-100 text-purple-800';
      case 'paid': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {integrations.map((integration) => (
        <div
          key={integration.id}
          className={`p-6 rounded-lg border ${
            isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          } hover:shadow-lg transition-shadow`}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                <img
                  src={integration.logo}
                  alt={integration.name}
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.nextElementSibling!.classList.remove('hidden');
                  }}
                />
                <div className="hidden w-8 h-8 bg-gray-300 rounded flex items-center justify-center text-gray-600 text-xs font-bold">
                  {integration.name.substring(0, 2).toUpperCase()}
                </div>
              </div>
              <div>
                <h3 className="font-semibold">{integration.name}</h3>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {integration.provider}
                </p>
              </div>
            </div>
            <button
              onClick={() => window.open(integration.website, '_blank')}
              className={`p-1 rounded ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              <ExternalLink size={16} />
            </button>
          </div>

          <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            {integration.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`px-2 py-1 text-xs rounded capitalize ${getComplexityColor(integration.setupComplexity)}`}>
              {integration.setupComplexity} setup
            </span>
            <span className={`px-2 py-1 text-xs rounded capitalize ${getPricingColor(integration.pricing)}`}>
              {integration.pricing}
            </span>
          </div>

          <div className="mb-4">
            <h4 className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Features
            </h4>
            <div className="flex flex-wrap gap-1">
              {integration.supportedFeatures.slice(0, 3).map((feature) => (
                <span
                  key={feature}
                  className={`px-2 py-1 text-xs rounded ${
                    isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {feature}
                </span>
              ))}
              {integration.supportedFeatures.length > 3 && (
                <span className={`px-2 py-1 text-xs rounded ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  +{integration.supportedFeatures.length - 3} more
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            {integration.isConnected ? (
              <div className="flex items-center gap-2">
                <span className="text-green-500 text-sm font-medium">Connected</span>
                <button
                  onClick={() => onToggleEnabled(integration.id)}
                  className={`p-1 rounded ${
                    integration.isEnabled
                      ? 'text-green-500 hover:bg-green-100'
                      : 'text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  {integration.isEnabled ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            ) : (
              <button
                onClick={() => onConnect(integration)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  isDarkMode
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                Connect
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Connected Tab Component
function ConnectedTab({ integrations, connections, isDarkMode, onDisconnect, onToggleEnabled }: {
  integrations: Integration[];
  connections: IntegrationConnection[];
  isDarkMode: boolean;
  onDisconnect: (integrationId: string) => void;
  onToggleEnabled: (integrationId: string) => void;
}) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="text-green-500" size={20} />;
      case 'error': return <XCircle className="text-red-500" size={20} />;
      case 'pending': return <Clock className="text-yellow-500" size={20} />;
      default: return <AlertCircle className="text-gray-500" size={20} />;
    }
  };

  const getConnection = (integrationId: string) => 
    connections.find(conn => conn.integrationId === integrationId);

  return (
    <div className="space-y-4">
      {integrations.map((integration) => {
        const connection = getConnection(integration.id);
        return (
          <div
            key={integration.id}
            className={`p-6 rounded-lg border ${
              isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  <img
                    src={integration.logo}
                    alt={integration.name}
                    className="w-10 h-10 object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling!.classList.remove('hidden');
                    }}
                  />
                  <div className="hidden w-10 h-10 bg-gray-300 rounded flex items-center justify-center text-gray-600 text-sm font-bold">
                    {integration.name.substring(0, 2).toUpperCase()}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg">{integration.name}</h3>
                    {getStatusIcon(integration.connectionStatus)}
                  </div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {integration.description}
                  </p>
                  {connection?.lastSyncAt && (
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                      Last synced: {connection.lastSyncAt.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleEnabled(integration.id)}
                  className={`p-2 rounded-md ${
                    integration.isEnabled
                      ? 'text-green-500 hover:bg-green-100'
                      : 'text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  <Power size={18} />
                </button>
                <button
                  className={`p-2 rounded-md ${
                    isDarkMode
                      ? 'hover:bg-gray-700 text-gray-400'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  <Settings size={18} />
                </button>
                <button
                  onClick={() => onDisconnect(integration.id)}
                  className={`px-3 py-1 text-sm rounded border ${
                    isDarkMode
                      ? 'border-red-600 text-red-400 hover:bg-red-900/20'
                      : 'border-red-300 text-red-600 hover:bg-red-50'
                  }`}
                >
                  Disconnect
                </button>
              </div>
            </div>

            {integration.connectionStatus === 'error' && connection?.errorMessage && (
              <div className={`mt-4 p-3 rounded ${
                isDarkMode ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'
              }`}>
                <p className="text-red-600 text-sm">{connection.errorMessage}</p>
              </div>
            )}

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Status</span>
                <p className="font-medium capitalize">{integration.connectionStatus}</p>
              </div>
              <div>
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Sync Frequency</span>
                <p className="font-medium">{connection?.settings.syncFrequency || 'Manual'}</p>
              </div>
              <div>
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Features</span>
                <p className="font-medium">{connection?.settings.enabledFeatures.length || 0} enabled</p>
              </div>
              <div>
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Connected</span>
                <p className="font-medium">{connection?.connectedAt.toLocaleDateString() || 'Unknown'}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Plugins Tab Component
function PluginsTab({ plugins, isDarkMode, onTogglePlugin, onDeletePlugin }: {
  plugins: CustomPlugin[];
  isDarkMode: boolean;
  onTogglePlugin: (pluginId: string) => void;
  onDeletePlugin: (pluginId: string) => void;
}) {
  const getStatusColor = (plugin: CustomPlugin) => {
    if (!plugin.isApproved) return 'bg-yellow-100 text-yellow-800';
    if (plugin.isActive) return 'bg-green-100 text-green-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (plugin: CustomPlugin) => {
    if (!plugin.isApproved) return 'Pending Approval';
    if (plugin.isActive) return 'Active';
    return 'Inactive';
  };

  return (
    <div className="space-y-4">
      {plugins.map((plugin) => (
        <div
          key={plugin.id}
          className={`p-6 rounded-lg border ${
            isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-semibold text-lg">{plugin.name}</h3>
                <span className="text-sm text-gray-500">v{plugin.version}</span>
                <span className={`px-2 py-1 text-xs rounded ${getStatusColor(plugin)}`}>
                  {getStatusText(plugin)}
                </span>
              </div>
              <p className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {plugin.description}
              </p>
              <div className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                By {plugin.author} • Uploaded {plugin.uploadedAt.toLocaleDateString()}
                {plugin.approvedAt && ` • Approved ${plugin.approvedAt.toLocaleDateString()}`}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {plugin.isApproved && (
                <button
                  onClick={() => onTogglePlugin(plugin.id)}
                  className={`p-2 rounded-md ${
                    plugin.isActive
                      ? 'text-green-500 hover:bg-green-100'
                      : 'text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  <Power size={18} />
                </button>
              )}
              <button
                onClick={() => onDeletePlugin(plugin.id)}
                className={`p-2 rounded-md ${
                  isDarkMode
                    ? 'hover:bg-gray-700 text-red-400'
                    : 'hover:bg-gray-100 text-red-600'
                }`}
              >
                <XCircle size={18} />
              </button>
            </div>
          </div>

          {plugin.permissions.length > 0 && (
            <div className="mt-4">
              <h4 className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Required Permissions
              </h4>
              <div className="flex flex-wrap gap-2">
                {plugin.permissions.map((permission) => (
                  <span
                    key={permission}
                    className={`px-2 py-1 text-xs rounded ${
                      isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {permission}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Connection Modal
function ConnectionModal({ integration, isDarkMode, onConnect, onClose }: {
  integration: Integration;
  isDarkMode: boolean;
  onConnect: (credentials: Record<string, string>) => void;
  onClose: () => void;
}) {
  const [credentials, setCredentials] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConnect(credentials);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className={`w-full max-w-md p-6 rounded-lg ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h3 className="text-lg font-semibold mb-4">Connect to {integration.name}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">API Key / Access Token *</label>
            <input
              type="password"
              required
              value={credentials.apiKey || ''}
              onChange={(e) => setCredentials({ ...credentials, apiKey: e.target.value })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="Enter your API key or access token"
            />
          </div>
          
          {integration.id === 'slack' && (
            <div>
              <label className="block text-sm font-medium mb-1">Webhook URL</label>
              <input
                type="url"
                value={credentials.webhookUrl || ''}
                onChange={(e) => setCredentials({ ...credentials, webhookUrl: e.target.value })}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="https://hooks.slack.com/services/..."
              />
            </div>
          )}

          <div className={`p-3 rounded ${
            isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
          }`}>
            <h4 className="text-sm font-medium mb-2">Required Permissions:</h4>
            <ul className="text-sm space-y-1">
              {integration.requiredPermissions.map((permission) => (
                <li key={permission} className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  {permission}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-3 justify-end">
            <button 
              type="button" 
              onClick={onClose} 
              className={`px-4 py-2 rounded ${
                isDarkMode 
                  ? 'bg-gray-600 text-white hover:bg-gray-700' 
                  : 'bg-gray-500 text-white hover:bg-gray-600'
              }`}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Connect
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Plugin Upload Modal
function PluginUploadModal({ isDarkMode, onUpload, onClose }: {
  isDarkMode: boolean;
  onUpload: (pluginData: Partial<CustomPlugin>) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    version: '1.0.0',
    author: '',
    permissions: '',
    file: null as File | null,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpload({
      name: formData.name,
      description: formData.description,
      version: formData.version,
      author: formData.author,
      permissions: formData.permissions.split(',').map(p => p.trim()).filter(Boolean),
      fileUrl: formData.file ? URL.createObjectURL(formData.file) : '',
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className={`w-full max-w-md p-6 rounded-lg ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h3 className="text-lg font-semibold mb-4">Upload Custom Plugin</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Plugin Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description *</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Version</label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Author</label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Permissions (comma-separated)</label>
            <input
              type="text"
              value={formData.permissions}
              onChange={(e) => setFormData({ ...formData, permissions: e.target.value })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="deals:read, analytics:view"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Plugin File (.zip) *</label>
            <input
              type="file"
              accept=".zip"
              required
              onChange={(e) => setFormData({ ...formData, file: e.target.files?.[0] || null })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            />
          </div>
          <div className="flex gap-3 justify-end">
            <button 
              type="button" 
              onClick={onClose} 
              className={`px-4 py-2 rounded ${
                isDarkMode 
                  ? 'bg-gray-600 text-white hover:bg-gray-700' 
                  : 'bg-gray-500 text-white hover:bg-gray-600'
              }`}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
            >
              Upload Plugin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 