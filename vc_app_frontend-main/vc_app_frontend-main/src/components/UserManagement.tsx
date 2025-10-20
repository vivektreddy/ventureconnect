import React, { useState } from 'react';
import { Users, Shield, Activity, Mail, Plus, Edit2, Trash2, Eye, EyeOff, Search } from 'lucide-react';
import { User, Role, Permission, ActivityLog } from '../types';
import { defaultPermissions, defaultRoles, mockUsers, mockActivityLogs } from '../data';

interface UserManagementProps {
  isDarkMode: boolean;
}

export function UserManagement({ isDarkMode }: UserManagementProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'activity'>('users');
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [roles, setRoles] = useState<Role[]>(defaultRoles);
  const [permissions] = useState<Permission[]>(defaultPermissions);
  const [activityLogs] = useState<ActivityLog[]>(mockActivityLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const tabs = [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'roles', label: 'Roles & Permissions', icon: Shield },
    { id: 'activity', label: 'Activity Logs', icon: Activity },
  ] as const;

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredActivity = activityLogs.filter(log =>
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.resource.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getUserById = (id: string) => users.find(user => user.id === id);
  const getRoleById = (id: string) => roles.find(role => role.id === id);

  const handleInviteUser = (userData: Partial<User>) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      email: userData.email || '',
      name: userData.name || '',
      roleId: userData.roleId || 'observer',
      status: 'pending',
      invitedAt: new Date(),
      invitedBy: 'current-user',
      department: userData.department,
      title: userData.title,
    };
    setUsers([...users, newUser]);
    setShowInviteModal(false);
  };

  const handleUpdateUserRole = (userId: string, newRoleId: string) => {
    setUsers(users.map(user =>
      user.id === userId ? { ...user, roleId: newRoleId } : user
    ));
  };

  const handleToggleUserStatus = (userId: string) => {
    setUsers(users.map(user =>
      user.id === userId
        ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' }
        : user
    ));
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(users.filter(user => user.id !== userId));
  };

  const handleSaveRole = (roleData: Partial<Role>) => {
    if (editingRole) {
      setRoles(roles.map(role =>
        role.id === editingRole.id
          ? { ...role, ...roleData, updatedAt: new Date() }
          : role
      ));
      setEditingRole(null);
    } else {
      const newRole: Role = {
        id: `role-${Date.now()}`,
        name: roleData.name || '',
        description: roleData.description || '',
        permissions: roleData.permissions || [],
        color: roleData.color || 'bg-gray-500',
        isSystem: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setRoles([...roles, newRole]);
    }
    setShowRoleModal(false);
  };

  const handleDeleteRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role && !role.isSystem) {
      setRoles(roles.filter(r => r.id !== roleId));
    }
  };

  return (
    <div className={`p-6 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">User Management & Access Control</h2>
          <p className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Manage team members, roles, and permissions across your organization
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

        {/* Search and Actions */}
        <div className="flex items-center justify-between mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                isDarkMode
                  ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              } focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
            />
          </div>
          <div className="flex gap-2">
            {activeTab === 'users' && (
              <button
                onClick={() => setShowInviteModal(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                  isDarkMode
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                <Mail size={18} />
                Invite User
              </button>
            )}
            {activeTab === 'roles' && (
              <button
                onClick={() => setShowRoleModal(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                  isDarkMode
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                <Plus size={18} />
                Create Role
              </button>
            )}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'users' && (
          <UsersTab
            users={filteredUsers}
            roles={roles}
            isDarkMode={isDarkMode}
            onUpdateUserRole={handleUpdateUserRole}
            onToggleUserStatus={handleToggleUserStatus}
            onDeleteUser={handleDeleteUser}
          />
        )}

        {activeTab === 'roles' && (
          <RolesTab
            roles={roles}
            permissions={permissions}
            isDarkMode={isDarkMode}
            onEditRole={(role) => {
              setEditingRole(role);
              setShowRoleModal(true);
            }}
            onDeleteRole={handleDeleteRole}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityTab
            activityLogs={filteredActivity}
            users={users}
            isDarkMode={isDarkMode}
          />
        )}

        {/* Modals */}
        {showInviteModal && (
          <InviteUserModal
            roles={roles}
            isDarkMode={isDarkMode}
            onInvite={handleInviteUser}
            onClose={() => setShowInviteModal(false)}
          />
        )}

        {showRoleModal && (
          <RoleModal
            role={editingRole}
            permissions={permissions}
            isDarkMode={isDarkMode}
            onSave={handleSaveRole}
            onClose={() => {
              setShowRoleModal(false);
              setEditingRole(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

// Users Tab Component
function UsersTab({ users, roles, isDarkMode, onUpdateUserRole, onToggleUserStatus, onDeleteUser }: {
  users: User[];
  roles: Role[];
  isDarkMode: boolean;
  onUpdateUserRole: (userId: string, roleId: string) => void;
  onToggleUserStatus: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
}) {
  const getRoleById = (id: string) => roles.find(role => role.id === id);

  const getStatusColor = (status: User['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      {users.map((user) => {
        const role = getRoleById(user.roleId);
        return (
          <div
            key={user.id}
            className={`p-6 rounded-lg border ${
              isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                    alt={user.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 ${
                    isDarkMode ? 'border-gray-800' : 'border-white'
                  } ${
                    user.status === 'active' ? 'bg-green-500' :
                    user.status === 'inactive' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}></div>
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{user.name}</h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {user.email}
                  </p>
                  {user.title && user.department && (
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                      {user.title} • {user.department}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                    {user.status}
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={`w-3 h-3 rounded ${role?.color}`}></div>
                    <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {role?.name}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <select
                    value={user.roleId}
                    onChange={(e) => onUpdateUserRole(user.id, e.target.value)}
                    className={`px-3 py-1 text-sm rounded border ${
                      isDarkMode
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    {roles.map(role => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => onToggleUserStatus(user.id)}
                    className={`p-2 rounded-md ${
                      isDarkMode
                        ? 'hover:bg-gray-700 text-gray-400'
                        : 'hover:bg-gray-100 text-gray-600'
                    }`}
                  >
                    {user.status === 'active' ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button
                    onClick={() => onDeleteUser(user.id)}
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
          </div>
        );
      })}
    </div>
  );
}

// Roles Tab Component
function RolesTab({ roles, permissions, isDarkMode, onEditRole, onDeleteRole }: {
  roles: Role[];
  permissions: Permission[];
  isDarkMode: boolean;
  onEditRole: (role: Role) => void;
  onDeleteRole: (roleId: string) => void;
}) {
  const getPermissionsByCategory = (rolePermissions: string[]) => {
    const categories = permissions.reduce((acc, perm) => {
      if (!acc[perm.category]) acc[perm.category] = [];
      if (rolePermissions.includes(perm.id)) {
        acc[perm.category].push(perm.name);
      }
      return acc;
    }, {} as Record<string, string[]>);
    return categories;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {roles.map((role) => {
        const permissionsByCategory = getPermissionsByCategory(role.permissions);
        return (
          <div
            key={role.id}
            className={`p-6 rounded-lg border ${
              isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded ${role.color}`}></div>
                <div>
                  <h3 className="font-semibold text-lg">{role.name}</h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {role.description}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onEditRole(role)}
                  className={`p-2 rounded-md ${
                    isDarkMode
                      ? 'hover:bg-gray-700 text-gray-400'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  <Edit2 size={16} />
                </button>
                {!role.isSystem && (
                  <button
                    onClick={() => onDeleteRole(role.id)}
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
            <div className="space-y-3">
              {Object.entries(permissionsByCategory).map(([category, perms]) => (
                <div key={category}>
                  <h4 className={`text-sm font-medium capitalize ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {category}
                  </h4>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {perms.map((perm) => (
                      <span
                        key={perm}
                        className={`px-2 py-1 text-xs rounded ${
                          isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Activity Tab Component
function ActivityTab({ activityLogs, users, isDarkMode }: {
  activityLogs: ActivityLog[];
  users: User[];
  isDarkMode: boolean;
}) {
  const getUserById = (id: string) => users.find(user => user.id === id);

  const getActionColor = (action: string) => {
    if (action.includes('Created')) return 'bg-green-100 text-green-800';
    if (action.includes('Updated') || action.includes('Moved')) return 'bg-blue-100 text-blue-800';
    if (action.includes('Deleted') || action.includes('Removed')) return 'bg-red-100 text-red-800';
    if (action.includes('Invited')) return 'bg-purple-100 text-purple-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-4">
      {activityLogs.map((log) => {
        const user = getUserById(log.userId);
        return (
          <div
            key={log.id}
            className={`p-4 rounded-lg border ${
              isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
                  alt={user?.name}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{user?.name}</span>
                    <span className={`px-2 py-1 text-xs rounded ${getActionColor(log.action)}`}>
                      {log.action}
                    </span>
                  </div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {log.resource} • {log.details}
                  </p>
                </div>
              </div>
              <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {log.timestamp.toLocaleString()}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Invite User Modal
function InviteUserModal({ roles, isDarkMode, onInvite, onClose }: {
  roles: Role[];
  isDarkMode: boolean;
  onInvite: (userData: Partial<User>) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    roleId: 'observer',
    department: '',
    title: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInvite(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className={`w-full max-w-md p-6 rounded-lg ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h3 className="text-lg font-semibold mb-4">Invite New User</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Name *</label>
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
            <label className="block text-sm font-medium mb-1">Role *</label>
            <select
              value={formData.roleId}
              onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              {roles.map(role => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Department</label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
              Send Invitation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Role Modal
function RoleModal({ role, permissions, isDarkMode, onSave, onClose }: {
  role: Role | null;
  permissions: Permission[];
  isDarkMode: boolean;
  onSave: (roleData: Partial<Role>) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    name: role?.name || '',
    description: role?.description || '',
    color: role?.color || 'bg-gray-500',
    permissions: role?.permissions || [],
  });

  const colorOptions = [
    'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500',
    'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500',
    'bg-gray-500', 'bg-emerald-500', 'bg-cyan-500', 'bg-violet-500'
  ];

  const permissionsByCategory = permissions.reduce((acc, perm) => {
    if (!acc[perm.category]) acc[perm.category] = [];
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  const handlePermissionToggle = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(id => id !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className={`w-full max-w-2xl p-6 rounded-lg max-h-[90vh] overflow-y-auto ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h3 className="text-lg font-semibold mb-4">
          {role ? 'Edit Role' : 'Create Role'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name *</label>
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
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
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
          <div>
            <label className="block text-sm font-medium mb-1">Color</label>
            <div className="grid grid-cols-6 gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-8 h-8 rounded ${color} ${
                    formData.color === color ? 'ring-2 ring-blue-500 ring-offset-2' : ''
                  }`}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-3">Permissions</label>
            <div className="space-y-4">
              {Object.entries(permissionsByCategory).map(([category, perms]) => (
                <div key={category}>
                  <h4 className={`text-sm font-medium capitalize mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {category}
                  </h4>
                  <div className="space-y-2">
                    {perms.map((perm) => (
                      <label key={perm.id} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formData.permissions.includes(perm.id)}
                          onChange={() => handlePermissionToggle(perm.id)}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <span className="text-sm font-medium">{perm.name}</span>
                          <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {perm.description}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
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
              {role ? 'Update Role' : 'Create Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 