import { useState } from 'react';
import { User, Sliders, Zap, Bell, Key, Save, Check, Trash2, Plus, Shield } from 'lucide-react';

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`w-10 h-5.5 rounded-full relative transition-colors flex items-center px-1 shrink-0 ${
        enabled ? 'bg-up' : 'bg-main border border-main'
      }`}
    >
      <div
        className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
          enabled ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'account' | 'preferences' | 'trading' | 'notifications' | 'api'>('account');
  const [saved, setSaved] = useState(false);

  // Mock Settings States
  const [tradingSettings, setTradingSettings] = useState({ oneClick: true, autoClose: false, defaultSlippage: '0.1', defaultLeverage: '5' });
  const [notifSettings, setNotifSettings] = useState({ orders: true, priceAlerts: true, botStopped: true, marketing: false });
  const [apiKeys, setApiKeys] = useState([
    { id: '1', name: 'TradingBot Alpha', key: 'pk_live_123...abc', created: '2024-02-15', lastUsed: '1 hour ago' }
  ]);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { id: 'account', label: 'Account Profile', icon: <User size={16} /> },
    { id: 'preferences', label: 'Preferences', icon: <Sliders size={16} /> },
    { id: 'trading', label: 'Trading Settings', icon: <Zap size={16} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
    { id: 'api', label: 'API Keys', icon: <Key size={16} /> },
  ] as const;

  return (
    <div className="flex flex-col w-full h-full gap-0 overflow-hidden select-none p-0 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-5 pb-4 shrink-0 border-b border-main bg-panel">
        <h2 className="text-xl font-bold font-display text-main">Settings</h2>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-up hover:brightness-110 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-sm"
        >
          {saved ? <Check size={16} /> : <Save size={16} />}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden bg-main">
        {/* Sidebar */}
        <div className="w-64 shrink-0 border-r border-main bg-panel p-4 flex flex-col gap-2 overflow-y-auto no-scrollbar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                activeTab === tab.id
                  ? 'bg-main border border-white/20 text-main shadow-sm'
                  : 'text-muted hover:bg-main/50 hover:text-main border border-transparent'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto no-scrollbar relative max-w-4xl">
          
          {activeTab === 'account' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="glass-panel p-6 border border-main rounded-xl">
                <h3 className="text-lg font-bold text-main mb-4 border-b border-main pb-2">Profile Information</h3>
                <div className="flex items-center gap-6 mb-6">
                  <div className="w-20 h-20 bg-main border-2 border-panel rounded-full flex items-center justify-center text-2xl font-bold text-muted shadow-inner">
                    JD
                  </div>
                  <button className="px-4 py-2 bg-panel border border-main hover:border-white/20 rounded-lg text-sm font-bold text-main transition-colors">
                    Change Avatar
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Username</label>
                    <input type="text" defaultValue="johndoe_trader" className="w-full bg-panel border border-main rounded-lg px-3 py-2 text-sm text-main outline-none focus:border-white/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Email Address</label>
                    <input type="email" defaultValue="johndoe@example.com" className="w-full bg-panel border border-main rounded-lg px-3 py-2 text-sm text-main outline-none focus:border-white/30" />
                  </div>
                </div>
              </div>

              <div className="glass-panel p-6 border border-main rounded-xl">
                <h3 className="text-lg font-bold text-main mb-4 border-b border-main pb-2 flex items-center gap-2">
                  <Shield size={18} className="text-up" /> Security
                </h3>
                <div className="flex items-center justify-between p-3 bg-panel/50 rounded-lg border border-main">
                  <div>
                    <div className="font-bold text-main text-sm">Two-Factor Authentication (2FA)</div>
                    <div className="text-xs text-muted">Secure your account with TOTP (Authenticator App)</div>
                  </div>
                  <button className="px-4 py-2 bg-up/10 text-up border border-up/30 rounded-lg text-xs font-bold hover:bg-up/20 transition-colors">
                    Enable 2FA
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="glass-panel p-6 border border-main rounded-xl">
                <h3 className="text-lg font-bold text-main mb-4 border-b border-main pb-2">Display Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Base Currency</label>
                    <select className="w-full bg-panel border border-main rounded-lg px-3 py-2 text-sm text-main outline-none focus:border-white/30 appearance-none">
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Timezone</label>
                    <select className="w-full bg-panel border border-main rounded-lg px-3 py-2 text-sm text-main outline-none focus:border-white/30 appearance-none">
                      <option value="UTC">UTC (Universal Coordinated Time)</option>
                      <option value="EST">EST (Eastern Standard Time)</option>
                      <option value="PST">PST (Pacific Standard Time)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trading' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="glass-panel p-6 border border-main rounded-xl">
                <h3 className="text-lg font-bold text-main mb-4 border-b border-main pb-2">Execution Defaults</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-panel/50 rounded-lg border border-main">
                    <div>
                      <div className="font-bold text-main text-sm">One-Click Trading</div>
                      <div className="text-xs text-muted">Skip confirmation dialogues when placing orders manually.</div>
                    </div>
                    <Toggle enabled={tradingSettings.oneClick} onChange={() => setTradingSettings({...tradingSettings, oneClick: !tradingSettings.oneClick})} />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-panel/50 rounded-lg border border-main">
                    <div>
                      <div className="font-bold text-main text-sm">Auto-Close at End of Day</div>
                      <div className="text-xs text-muted">Automatically close all open positions at 23:59 UTC to avoid overnight fees.</div>
                    </div>
                    <Toggle enabled={tradingSettings.autoClose} onChange={() => setTradingSettings({...tradingSettings, autoClose: !tradingSettings.autoClose})} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Default Max Slippage (%)</label>
                    <input 
                      type="number" 
                      value={tradingSettings.defaultSlippage} 
                      onChange={(e) => setTradingSettings({...tradingSettings, defaultSlippage: e.target.value})}
                      className="w-full bg-panel border border-main rounded-lg px-3 py-2 text-sm text-main outline-none focus:border-white/30" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Default Leverage</label>
                    <select 
                      value={tradingSettings.defaultLeverage}
                      onChange={(e) => setTradingSettings({...tradingSettings, defaultLeverage: e.target.value})}
                      className="w-full bg-panel border border-main rounded-lg px-3 py-2 text-sm text-main outline-none focus:border-white/30 appearance-none">
                      <option value="1">1x (No Leverage)</option>
                      <option value="2">2x</option>
                      <option value="5">5x</option>
                      <option value="10">10x</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="glass-panel p-6 border border-main rounded-xl">
                <h3 className="text-lg font-bold text-main mb-4 border-b border-main pb-2">Alert Preferences</h3>
                <div className="space-y-2">
                  {[
                    { id: 'orders', title: 'Order Executions', desc: 'Get notified when your limit/stop orders are filled.' },
                    { id: 'priceAlerts', title: 'Price Alerts', desc: 'Alerts when watched assets hit your target prices.' },
                    { id: 'botStopped', title: 'Bot Activity', desc: 'Critical alerts if an auto-trading bot errors or stops.' },
                    { id: 'marketing', title: 'Marketing & News', desc: 'Weekly digests and platform updates.' },
                  ].map(setting => (
                    <div key={setting.id} className="flex items-center justify-between p-3 bg-panel/50 rounded-lg border border-main hover:border-white/10 transition-colors">
                      <div>
                        <div className="font-bold text-main text-sm">{setting.title}</div>
                        <div className="text-xs text-muted">{setting.desc}</div>
                      </div>
                      <Toggle 
                        enabled={notifSettings[setting.id as keyof typeof notifSettings]} 
                        onChange={() => setNotifSettings({...notifSettings, [setting.id]: !notifSettings[setting.id as keyof typeof notifSettings]})} 
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="glass-panel p-6 border border-main rounded-xl">
                <div className="flex items-center justify-between mb-4 border-b border-main pb-2">
                  <h3 className="text-lg font-bold text-main">Developer API Keys</h3>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 bg-main hover:bg-panel border border-main hover:border-white/20 rounded-lg text-xs font-bold text-main transition-colors">
                    <Plus size={14} /> Create Key
                  </button>
                </div>
                <div className="space-y-3">
                  {apiKeys.map(key => (
                    <div key={key.id} className="flex items-center justify-between p-4 bg-panel/50 rounded-lg border border-main">
                      <div>
                        <div className="font-bold text-main text-sm flex items-center gap-2">
                          {key.name}
                          <span className="px-2 py-0.5 bg-up/10 text-up text-[10px] uppercase rounded">Active</span>
                        </div>
                        <div className="text-xs text-muted font-mono mt-1">Key: {key.key}</div>
                        <div className="text-[10px] text-muted mt-2">Last used: {key.lastUsed}</div>
                      </div>
                      <button className="p-2 text-muted hover:text-down hover:bg-down/10 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <p className="text-xs text-yellow-500 font-medium">Keep your API keys completely secret. Anyone with your API keys can execute trades on your behalf via the REST API.</p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}