import React, { useState } from 'react';
import { Save, Server, Shield, Smartphone, Laptop } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onCancel: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onSave, onCancel }) => {
  const [formData, setFormData] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center">
            <Server className="w-6 h-6 mr-2 text-blue-600" />
            Backend Connection Settings
        </h2>
        <p className="text-slate-500 mb-6">
            Configure how your application stores data. To sync between devices (Phone & Laptop), you must connect to a remote server.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => setFormData({...formData, useServer: false})}>
                <input 
                    type="radio" 
                    name="mode" 
                    checked={!formData.useServer}
                    onChange={() => setFormData({...formData, useServer: false})}
                    className="w-5 h-5 text-blue-600"
                />
                <div className="ml-4">
                    <p className="font-semibold text-slate-800">Demo Mode (Local Memory)</p>
                    <p className="text-sm text-slate-500">Data is lost on reload. Good for testing UI.</p>
                </div>
                <div className="ml-auto bg-slate-200 text-slate-600 text-xs px-2 py-1 rounded">Offline</div>
            </div>

            <div className="flex items-center p-4 border border-blue-200 bg-blue-50 rounded-xl cursor-pointer" onClick={() => setFormData({...formData, useServer: true})}>
                <input 
                    type="radio" 
                    name="mode" 
                    checked={formData.useServer}
                    onChange={() => setFormData({...formData, useServer: true})}
                    className="w-5 h-5 text-blue-600"
                />
                <div className="ml-4">
                    <p className="font-semibold text-blue-900">Server Mode (Cloud Sync)</p>
                    <p className="text-sm text-blue-700">Connect to your Python/Node backend. Enables sync.</p>
                </div>
                 <div className="ml-auto bg-green-500 text-white text-xs px-2 py-1 rounded flex items-center">
                    <Smartphone className="w-3 h-3 mr-1" />
                    <Laptop className="w-3 h-3" />
                 </div>
            </div>
          </div>

          {formData.useServer && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="block text-sm font-semibold text-slate-700 mb-2">API Base URL</label>
                <input
                    type="url"
                    required={formData.useServer}
                    placeholder="https://your-api-domain.com/api"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                    value={formData.serverUrl}
                    onChange={(e) => setFormData({ ...formData, serverUrl: e.target.value })}
                />
                <p className="text-xs text-slate-500 mt-2">
                    Must support <code>GET /expenses</code>, <code>POST /expenses</code>, and <code>POST /login</code>.
                </p>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Save className="w-4 h-4 inline mr-2" />
              Save Settings
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 bg-slate-100 text-slate-600 rounded-lg font-semibold hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};