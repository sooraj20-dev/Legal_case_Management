import React, { useState, useEffect, useContext } from "react";
import {
  User,
  Mail,
  Calendar,
  Bell,
  Edit2,
  Save,
  X,
  Eye,
  EyeOff,
  Shield,
} from "lucide-react";

// Mock ThemeContext - replace with your actual ThemeContext
const ThemeContext = React.createContext({
  isDarkMode: false,
});

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Profile = () => {
  const { isDarkMode } = useContext(ThemeContext);

  // ---------- STATES ----------
  const [userData, setUserData] = useState({
    fullName: "",
    email: "",
    createdAt: "",
    updatedAt: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [preferences, setPreferences] = useState(() => {
    const stored = localStorage.getItem("userPreferences");
    return (
      JSON.parse(stored) || {
        emailNotifications: true,
        pushNotifications: false,
        marketingEmails: true,
        securityAlerts: true,
      }
    );
  });

  const [editingSections, setEditingSections] = useState({
    personal: false,
    account: false,
    preferences: false,
  });

  const [personalForm, setPersonalForm] = useState({ fullName: "" });
  const [accountForm, setAccountForm] = useState({
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // ---------- HELPERS ----------
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const safeJson = async (response) => {
    try {
      return await response.json();
    } catch {
      return null;
    }
  };

  // ---------- FETCH USER DATA ----------
  useEffect(() => {
    fetchUserData();
  }, []);

const fetchUserData = async () => {
  try {
    setLoading(true);
    const response = await fetch(`${API_URL}/api/auth/profile`, {
      headers: getAuthHeaders(),
    });

    if (response.ok) {
      const data = await safeJson(response);
      if (data) {
        setUserData(data);
        setPersonalForm({ fullName: data.fullName });
        setAccountForm((prev) => ({ ...prev, email: data.email }));
      }
    } else {
      const errData = await safeJson(response);
      setError(errData?.message || `Failed to load profile (${response.status})`);
    }
  } catch (err) {
    setError("Error loading profile. Please check your backend server.");
  } finally {
    setLoading(false);
  }
};

// ---------- SAVE HANDLERS ----------
const handleSavePersonal = async () => {
  try {
    const response = await fetch(`${API_URL}/api/auth/profile`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ fullName: personalForm.fullName }),
    });

    if (response.ok) {
      const updatedData = await response.json();
      setUserData((prev) => ({ ...prev, fullName: updatedData.fullName }));
      setEditingSections((prev) => ({ ...prev, personal: false }));
      setSuccess("Personal information updated successfully");
    } else {
      const errData = await safeJson(response);
      setError(errData?.message || "Failed to update personal information");
    }
  } catch {
    setError("Error updating personal information");
  }
};

const handleSaveAccount = async () => {
  if (
    accountForm.newPassword &&
    accountForm.newPassword !== accountForm.confirmPassword
  ) {
    setError("New passwords do not match");
    return;
  }

  try {
    const updateData = { email: accountForm.email };
    if (accountForm.newPassword) {
      updateData.currentPassword = accountForm.currentPassword;
      updateData.newPassword = accountForm.newPassword;
    }

    const response = await fetch(`${API_URL}/api/auth/account`, {
      method: "PUT",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      const errData = await safeJson(response);
      throw new Error(errData?.message || "Failed to update account settings");
    }

    const updatedData = await response.json();

    setUserData((prev) => ({ ...prev, email: updatedData.email }));
    setEditingSections((prev) => ({ ...prev, account: false }));
    setAccountForm((prev) => ({
      ...prev,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }));
    setSuccess("Account settings updated successfully");
    setError("");
  } catch (err) {
    console.error("Update account error:", err);
    setError(err.message || "Error updating account settings");
  }
};

  const handleSavePreferences = () => {
    localStorage.setItem("userPreferences", JSON.stringify(preferences));
    setEditingSections((prev) => ({ ...prev, preferences: false }));
    setSuccess("Preferences saved successfully");
  };

  // ---------- UTIL ----------
  const handleEditSection = (section) => {
    setEditingSections((prev) => ({ ...prev, [section]: true }));
    setError("");
    setSuccess("");
  };

  const handleCancelEdit = (section) => {
    setEditingSections((prev) => ({ ...prev, [section]: false }));
    if (section === "personal") {
      setPersonalForm({ fullName: userData.fullName });
    } else if (section === "account") {
      setAccountForm({
        email: userData.email,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    }
    setError("");
    setSuccess("");
  };

  const getInitials = (name) =>
    name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  // ---------- RENDER ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <div className="max-w-4xl mx-auto px-3 py-4 sm:px-4 sm:py-6 lg:px-8 lg:py-8">
        {/* Header */}
        <nav className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm sm:text-base">
            Manage your account information and settings
          </p>
        </nav>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-green-800 dark:text-green-200 text-sm sm:text-base">{success}</p>
          </div>
        )}
        {error && (
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-200 text-sm sm:text-base">{error}</p>
          </div>
        )}

        <div className="space-y-4 sm:space-y-6">
          {/* Profile Header */}
          <div className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xl sm:text-2xl font-bold text-white">
                  {getInitials(userData.fullName)}
                </span>
              </div>
              <div className="text-center sm:text-left min-w-0 flex-1">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white break-words">
                  {userData.fullName}
                </h2>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mt-2">
                  <div className="flex items-center justify-center sm:justify-start gap-2 text-gray-600 dark:text-gray-400">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm sm:text-base break-all">{userData.email}</span>
                  </div>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-2 text-gray-500 dark:text-gray-500 mt-1">
                  <Calendar className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">Member since {formatDate(userData.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <User className="w-5 h-5" />
                Personal Information
              </h3>
              {!editingSections.personal && (
                <button
                  onClick={() => handleEditSection('personal')}
                  className="flex items-center justify-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors text-sm sm:text-base"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>Edit</span>
                </button>
              )}
            </div>
            
            <div className="p-4 sm:p-6">
              {editingSections.personal ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={personalForm.fullName}
                      onChange={(e) => setPersonalForm(prev => ({ ...prev, fullName: e.target.value }))}
                      className="w-full px-3 py-3 sm:py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                    />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 pt-4">
                    <button
                      onClick={handleSavePersonal}
                      className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-base font-medium"
                    >
                      <Save className="w-4 h-4" />
                      Save
                    </button>
                    <button
                      onClick={() => handleCancelEdit('personal')}
                      className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-base"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block">Full Name</span>
                    <p className="text-gray-900 dark:text-white font-medium break-words">{userData.fullName}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Account Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Account Settings
              </h3>
              {!editingSections.account && (
                <button
                  onClick={() => handleEditSection('account')}
                  className="flex items-center justify-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors text-sm sm:text-base"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>Edit</span>
                </button>
              )}
            </div>
            
            <div className="p-4 sm:p-6">
              {editingSections.account ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={accountForm.email}
                      onChange={(e) => setAccountForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-3 sm:py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                    />
                  </div>
                  
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-4 text-base">Change Password</h4>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Current Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword.current ? "text" : "password"}
                            value={accountForm.currentPassword}
                            onChange={(e) => setAccountForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                            className="w-full px-3 py-3 sm:py-2 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                          >
                            {showPassword.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          New Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword.new ? "text" : "password"}
                            value={accountForm.newPassword}
                            onChange={(e) => setAccountForm(prev => ({ ...prev, newPassword: e.target.value }))}
                            className="w-full px-3 py-3 sm:py-2 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                          >
                            {showPassword.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Confirm New Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword.confirm ? "text" : "password"}
                            value={accountForm.confirmPassword}
                            onChange={(e) => setAccountForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                            className="w-full px-3 py-3 sm:py-2 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                          >
                            {showPassword.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 pt-4">
                    <button
                      onClick={handleSaveAccount}
                      className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-base font-medium"
                    >
                      <Save className="w-4 h-4" />
                      Save Changes
                    </button>
                    <button
                      onClick={() => handleCancelEdit('account')}
                      className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-base"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block">Email Address</span>
                    <p className="text-gray-900 dark:text-white font-medium break-all">{userData.email}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block">Password</span>
                    <p className="text-gray-900 dark:text-white font-medium">••••••••</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification Preferences
              </h3>
              {!editingSections.preferences && (
                <button
                  onClick={() => handleEditSection('preferences')}
                  className="flex items-center justify-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors text-sm sm:text-base"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>Edit</span>
                </button>
              )}
            </div>
            
            <div className="p-4 sm:p-6">
              {editingSections.preferences ? (
                <div className="space-y-4">
                  {[
                    { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive notifications via email' },
                    { key: 'pushNotifications', label: 'Push Notifications', description: 'Receive push notifications in browser' },
                    { key: 'marketingEmails', label: 'Marketing Emails', description: 'Receive promotional and marketing emails' },
                    { key: 'securityAlerts', label: 'Security Alerts', description: 'Important security-related notifications' }
                  ].map((pref) => (
                    <div key={pref.key} className="flex items-start justify-between gap-4 py-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white text-base">{pref.label}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{pref.description}</p>
                      </div>
                      <button
                        onClick={() => setPreferences(prev => ({ ...prev, [pref.key]: !prev[pref.key] }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 ${
                          preferences[pref.key] ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            preferences[pref.key] ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                  
                  <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={handleSavePreferences}
                      className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-base font-medium"
                    >
                      <Save className="w-4 h-4" />
                      Save Preferences
                    </button>
                    <button
                      onClick={() => handleCancelEdit('preferences')}
                      className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-base"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block">Email Notifications</span>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {preferences.emailNotifications ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block">Push Notifications</span>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {preferences.pushNotifications ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block">Marketing Emails</span>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {preferences.marketingEmails ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block">Security Alerts</span>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {preferences.securityAlerts ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;