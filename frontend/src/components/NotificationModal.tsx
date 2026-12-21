import React, { useState, useEffect } from 'react';
import { Bell, X, ShieldAlert, CheckCircle, Smartphone, Send, AlertTriangle, Info, RefreshCw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { pushService, PushAlertMessage } from '../services/pushNotifications';
import { api } from '../services/api';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({ isOpen, onClose }) => {
  const { isTamil } = useLanguage();
  const { currentDistrict } = useDistrict();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [testSuccess, setTestSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'alerts' | 'settings'>('alerts');

  useEffect(() => {
    if (isOpen) {
      loadAlerts();
      setToken(pushService.getStoredToken());
    }
  }, [isOpen]);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const data = await api.getDistrictAlerts();
      if (data && data.alerts) {
        setAlerts(data.alerts);
      }
    } catch (e) {
      console.error('Failed to load district alerts', e);
    } finally {
      setLoading(false);
    }
  };

  const handleEnablePush = async () => {
    const granted = await pushService.requestPermissions();
    if (granted) {
      setToken(pushService.getStoredToken() || 'REGISTERED');
    }
  };

  const handleSendTestPush = async () => {
    setSendingTest(true);
    setTestSuccess(false);
    try {
      const title = isTamil 
        ? '📢 ராமநாதபுரம் குடிமக்கள் அறிவிப்பு (சோதனை)'
        : '📢 Ramanathapuram Citizen Advisory (Test)';
      const body = isTamil
        ? 'உங்கள் மொபைல் ஆப்பில் Firebase Push Notification அமைப்பு வெற்றிகரமாக இயங்குகிறது!'
        : 'Firebase Push Notification integration is active and working on your mobile device!';
      
      await api.sendTestNotification(title, body, 'scheme');
      setTestSuccess(true);
      await loadAlerts();
      setTimeout(() => setTestSuccess(false), 4000);
    } catch (e) {
      console.error('Failed to trigger test push', e);
    } finally {
      setSendingTest(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">
                {isTamil ? 'அரசு அறிவிப்புகள் & எச்சரிக்கைகள்' : 'Government Alerts & Notifications'}
              </h3>
              <p className="text-xs text-blue-100">
                {isTamil ? currentDistrict.admin_title_ta : currentDistrict.admin_title_en}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 pt-2">
          <button
            onClick={() => setActiveTab('alerts')}
            className={`pb-2.5 px-4 font-semibold text-sm border-b-2 transition-colors ${
              activeTab === 'alerts' 
                ? 'border-blue-700 text-blue-700' 
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {isTamil ? `அறிவிப்புகள் (${alerts.length})` : `Alerts (${alerts.length})`}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-2.5 px-4 font-semibold text-sm border-b-2 transition-colors ${
              activeTab === 'settings' 
                ? 'border-blue-700 text-blue-700' 
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {isTamil ? 'Firebase நிலை (FCM)' : 'Firebase Status (FCM)'}
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {activeTab === 'alerts' ? (
            <>
              {loading ? (
                <div className="py-12 text-center text-slate-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                  <p className="text-sm">{isTamil ? 'அறிவிப்புகள் பெறப்படுகின்றன...' : 'Loading announcements...'}</p>
                </div>
              ) : alerts.length === 0 ? (
                <div className="py-12 text-center text-slate-500">
                  <Info className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                  <p className="text-sm font-medium">{isTamil ? 'தற்போது புதிய எச்சரிக்கைகள் இல்லை.' : 'No active alerts right now.'}</p>
                </div>
              ) : (
                alerts.map((alert) => (
                  <div 
                    key={alert.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      alert.urgency === 'high'
                        ? 'bg-red-50/80 border-red-200 text-red-950'
                        : 'bg-blue-50/60 border-blue-200 text-blue-950'
                    }`}
                  >
                    <div className="flex items-start space-x-2.5">
                      {alert.urgency === 'high' ? (
                        <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      ) : (
                        <ShieldAlert className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-sm leading-snug">
                            {isTamil ? alert.title_ta : alert.title_en}
                          </h4>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                            alert.urgency === 'high' ? 'bg-red-200 text-red-800' : 'bg-blue-200 text-blue-800'
                          }`}>
                            {alert.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                          {isTamil ? alert.body_ta : alert.body_en}
                        </p>
                        {alert.timestamp && (
                          <p className="text-[10px] text-slate-400 mt-1.5">
                            {new Date(alert.timestamp).toLocaleDateString(isTamil ? 'ta-IN' : 'en-IN', {
                              day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </>
          ) : (
            <div className="space-y-4">
              {/* FCM Status Box */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">
                      {isTamil ? 'FCM Push Token நிலை' : 'FCM Push Token Status'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Firebase Cloud Messaging for Ramanathapuram App
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-600">
                      {isTamil ? 'பதிவு நிலை (Registration):' : 'Status:'}
                    </span>
                    <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <CheckCircle className="w-3.5 h-3.5 mr-1" />
                      {token ? (isTamil ? 'இயங்குகிறது (Ready)' : 'Active') : (isTamil ? 'காத்திருக்கிறது' : 'Ready to Register')}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-500 break-all bg-slate-50 p-2 rounded border border-slate-100 mt-2">
                    {token || (isTamil ? 'FCM Device Token இன்னும் பெறப்படவில்லை' : 'No token registered yet')}
                  </p>
                </div>

                {!token && (
                  <button
                    onClick={handleEnablePush}
                    className="w-full py-2.5 px-4 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <Bell className="w-4 h-4" />
                    <span>{isTamil ? 'அறிவிப்பு அனுமதியை இயக்குக (Enable Push)' : 'Enable Push Notifications'}</span>
                  </button>
                )}
              </div>

              {/* Test Notification Trigger */}
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                <h4 className="font-bold text-sm text-amber-900 flex items-center space-x-2">
                  <Send className="w-4 h-4" />
                  <span>{isTamil ? 'சோதனை அறிவிப்பு அனுப்ப (Test Push Alert)' : 'Send Test Notification'}</span>
                </h4>
                <p className="text-xs text-amber-800">
                  {isTamil 
                    ? 'Firebase மற்றும் அறிவிப்பு அமைப்பு சரியாக வேலை செய்கிறதா என்று உடனே திரையில் சோதித்துப் பார்க்கவும்.' 
                    : 'Dispatch a test alert to verify notification delivery on your screen or Android device.'}
                </p>
                <button
                  onClick={handleSendTestPush}
                  disabled={sendingTest}
                  className="w-full mt-2 py-2 px-4 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  {sendingTest ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>{isTamil ? 'சோதனை அறிவிப்பை அனுப்புக' : 'Send Test Alert Now'}</span>
                </button>

                {testSuccess && (
                  <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 p-2 rounded border border-emerald-200 text-center animate-in fade-in">
                    {isTamil ? '✅ சோதனை அறிவிப்பு வெற்றிகரமாக அனுப்பப்பட்டது!' : '✅ Test notification dispatched successfully!'}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>{isTamil ? 'அவசர உதவிக்கு DEOC: 1077' : 'Disaster Helpline DEOC: 1077'}</span>
          <button 
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-medium transition-colors"
          >
            {isTamil ? 'மூடுக' : 'Close'}
          </button>
        </div>

      </div>
    </div>
  );
};
