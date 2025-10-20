import { Navigate } from 'react-router-dom';
import { PageBase } from '../components/page/PageBase';
import { PageHeader } from '../components/page/PageHeader';
import { PageMenu } from '../components/page/PageMenu';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../utils/supabaseClient';
import { User } from '@supabase/supabase-js';

// function to update user information in supabase
const updateDisplayName = async (displayName: string) => {
  
  // Update Display Name only
  const { data, error } = await supabase.auth.updateUser({
    data: {
      display_name: displayName,
    },
  })

  if (error) {
    console.error('Error updating user:', error.message)
  } else {
    console.log('Updated user:', data)
  }
}

const updateEmail = async (email: string) => {
  const { data, error } = await supabase.auth.updateUser({
    email: email,
  })

  if (error) {
    console.error('Error updating user:', error.message)
  } else {
    console.log('Updated user:', data)
  }
}

export function Account({ isDarkMode }: { isDarkMode: boolean }) {
  const { user, session, loading } = useAuth();
  if (loading) return <div>Loading...</div>
  if (!user) return <Navigate to="/login" />

  const handleSaveChanges = () => {
    const displayNameInput = document.querySelector('input[type="text"]') as HTMLInputElement;
    const emailInput = document.querySelector('input[type="email"]') as HTMLInputElement;

    if (displayNameInput) {
      updateDisplayName(displayNameInput.value);
    }

    if (emailInput) {
      updateEmail(emailInput.value);
    }
  };

  // Dummy data - replace with actual user data later
  const dummyUser = {
    name: "Jane Smith",
    email: "jane.smith@company.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jane",
    organization: "Acme Corp",
    role: "Admin",
    permissions: [
      "Create Projects",
      "Manage Users",
      "View Analytics",
      "Access Settings"
    ],
    joinDate: "2023-09-15",
    username: "janesmith123",
    stats: {
      projectsCreated: 24,
      dealsShared: 18
    }
  };

  return (
    <PageBase isDarkMode={isDarkMode}>
      <PageHeader isDarkMode={isDarkMode} title="Account Settings">
        <button 
          className={`px-4 py-2 rounded-md border transition-all duration-200 ${
            isDarkMode 
              ? 'bg-green-900 border-green-700 hover:bg-green-800 text-white' 
              : 'bg-green-100 border-green-200 hover:bg-green-200 text-green-800'
          }`}
          onClick={handleSaveChanges}
        >
          Save Changes
        </button>
      </PageHeader>
      
      <div className="flex flex-col h-full overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Personal Information Section */}
              <div className={`rounded-xl p-6 transition-all duration-200 ${
                isDarkMode ? 'bg-gray-800 shadow-lg shadow-gray-900/50' : 'bg-white shadow-lg shadow-gray-200/50'
              }`}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Personal Information
                  </h2>
                  <div className="relative">
                    <div className="h-14 w-14 rounded-full overflow-hidden ring-2 ring-green-500 ring-offset-2">
                      <img 
                        src={dummyUser.avatar} 
                        alt="Profile" 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <button
                      className={`absolute -bottom-2 -right-2 p-1.5 rounded-full ${
                        isDarkMode 
                          ? 'bg-gray-700 hover:bg-gray-600' 
                          : 'bg-white hover:bg-gray-50'
                      } shadow-md`}
                    >
                      <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Display Name
                      </label>
                      <input
                        type="text"
                        className={`w-full px-3 py-2 rounded-lg transition-colors duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 border-gray-600 text-white focus:border-green-500' 
                            : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-green-500'
                        } border focus:ring-1 focus:ring-green-500`}
                        defaultValue={user.user_metadata.display_name || `${user.user_metadata.first_name || ''} ${user.user_metadata.last_name || ''}`.trim() || user.email}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      className={`w-full px-3 py-2 rounded-lg transition-colors duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-green-500' 
                          : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-green-500'
                      } border focus:ring-1 focus:ring-green-500`}
                      defaultValue={user.email}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Username
                    </label>
                    <input
                      type="text"
                      className={`w-full px-3 py-2 rounded-lg transition-colors duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-green-500' 
                          : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-green-500'
                      } border focus:ring-1 focus:ring-green-500`}
                      defaultValue={dummyUser.username}
                    />
                  </div>
                </div>
              </div>

              {/* Organization Settings */}
              <div className={`rounded-xl p-6 transition-all duration-200 ${
                isDarkMode ? 'bg-gray-800 shadow-lg shadow-gray-900/50' : 'bg-white shadow-lg shadow-gray-200/50'
              }`}>
                <h2 className={`text-xl font-semibold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Organization Settings
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Organization
                    </label>
                    <input
                      type="text"
                      className={`w-full px-3 py-2 rounded-lg transition-colors duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-green-500' 
                          : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-green-500'
                      } border focus:ring-1 focus:ring-green-500`}
                      defaultValue={dummyUser.organization}
                      readOnly
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Role
                    </label>
                    <div className={`px-3 py-2 rounded-lg ${
                      isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                    } border border-green-500`}>
                      {dummyUser.role}
                    </div>
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Permissions
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {dummyUser.permissions.map((permission, index) => (
                        <div 
                          key={index}
                          className={`px-3 py-2 rounded-lg text-sm ${
                            isDarkMode 
                              ? 'bg-gray-700 text-gray-300' 
                              : 'bg-gray-50 text-gray-600'
                          }`}
                        >
                          {permission}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Notification Settings */}
              <div className={`rounded-xl p-6 transition-all duration-200 ${
                isDarkMode ? 'bg-gray-800 shadow-lg shadow-gray-900/50' : 'bg-white shadow-lg shadow-gray-200/50'
              }`}>
                <h2 className={`text-xl font-semibold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Notification Settings
                </h2>
                
                <div className="space-y-4">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 mt-1">
                      <div className="relative inline-block">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          id="email-notifications"
                        />
                        <div className={`w-11 h-6 rounded-full transition-colors duration-200 
                          ${isDarkMode ? 'bg-gray-600' : 'bg-gray-200'} 
                          peer-checked:bg-green-500 peer-focus:ring-2 peer-focus:ring-green-500 peer-focus:ring-offset-2
                          ${isDarkMode ? 'peer-focus:ring-offset-gray-800' : 'peer-focus:ring-offset-white'}`}>
                        </div>
                        <div className="absolute left-1 top-1 w-4 h-4 rounded-full transition-transform duration-200 transform 
                          bg-white peer-checked:translate-x-5"></div>
                      </div>
                    </div>
                    <div className="flex-grow">
                      <label htmlFor="email-notifications" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                        Email Notifications
                      </label>
                      <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        Receive email updates about your account activity, new features, and important announcements.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 mt-1">
                      <div className="relative inline-block">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          id="browser-notifications"
                        />
                        <div className={`w-11 h-6 rounded-full transition-colors duration-200 
                          ${isDarkMode ? 'bg-gray-600' : 'bg-gray-200'} 
                          peer-checked:bg-green-500 peer-focus:ring-2 peer-focus:ring-green-500 peer-focus:ring-offset-2
                          ${isDarkMode ? 'peer-focus:ring-offset-gray-800' : 'peer-focus:ring-offset-white'}`}>
                        </div>
                        <div className="absolute left-1 top-1 w-4 h-4 rounded-full transition-transform duration-200 transform 
                          bg-white peer-checked:translate-x-5"></div>
                      </div>
                    </div>
                    <div className="flex-grow">
                      <label htmlFor="browser-notifications" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                        Browser Notifications
                      </label>
                      <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        Get real-time notifications in your browser about important updates and activities.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Settings */}
              <div className={`rounded-xl p-6 transition-all duration-200 ${
                isDarkMode ? 'bg-gray-800 shadow-lg shadow-gray-900/50' : 'bg-white shadow-lg shadow-gray-200/50'
              }`}>
                <h2 className={`text-xl font-semibold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Security Settings
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Current Password
                    </label>
                    <input
                      type="password"
                      className={`w-full px-3 py-2 rounded-lg transition-colors duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-green-500' 
                          : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-green-500'
                      } border focus:ring-1 focus:ring-green-500`}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      New Password
                    </label>
                    <input
                      type="password"
                      className={`w-full px-3 py-2 rounded-lg transition-colors duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-green-500' 
                          : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-green-500'
                      } border focus:ring-1 focus:ring-green-500`}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      className={`w-full px-3 py-2 rounded-lg transition-colors duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white focus:border-green-500' 
                          : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-green-500'
                      } border focus:ring-1 focus:ring-green-500`}
                    />
                  </div>

                  <div className="pt-4">
                    <button
                      className={`w-full px-4 py-2 rounded-lg transition-colors duration-200 ${
                        isDarkMode 
                          ? 'bg-green-900 hover:bg-green-800 text-white' 
                          : 'bg-green-100 hover:bg-green-200 text-green-800'
                      }`}
                    >
                      Update Password
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageBase>
  );
}