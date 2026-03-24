import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardApi } from '@/api/orders';
import { Loader2 } from 'lucide-react';

const tabs = [
  { id: 'general', label: 'General' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'payments', label: 'Payments' },
  { id: 'social', label: 'Social' },
  { id: 'about', label: 'About' },
];

export default function DashboardSettings() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('general');
  const [success, setSuccess] = useState(false);

  const { data: settingsData = {}, isLoading } = useQuery({
    queryKey: ['dashboard-settings'],
    queryFn: () => dashboardApi.getSettings() as Promise<Record<string, string>>,
  });

  const [settings, setSettings] = useState({
    shop_name: '',
    tagline: '',
    email: '',
    phone: '',
    address: '',
    delivery_fee: '',
    min_order_amount: '',
    free_delivery_threshold: '',
    whatsapp: '',
    facebook: '',
    twitter: '',
    instagram: '',
    about: '',
    business_hours: '',
    payment_instructions: '',
  });

  if (!isLoading && settings.shop_name === '' && Object.keys(settingsData).length > 0) {
    setSettings({
      shop_name: settingsData.shop_name || 'AgriMarket',
      tagline: settingsData.tagline || 'Fresh from Farm to Table',
      email: settingsData.email || 'info@agrimarket.com',
      phone: settingsData.phone || '',
      address: settingsData.address || '',
      delivery_fee: settingsData.delivery_fee || '5.99',
      min_order_amount: settingsData.min_order_amount || '20',
      free_delivery_threshold: settingsData.free_delivery_threshold || '50',
      whatsapp: settingsData.whatsapp || '',
      facebook: settingsData.facebook || '',
      twitter: settingsData.twitter || '',
      instagram: settingsData.instagram || '',
      about: settingsData.about || '',
      business_hours: settingsData.business_hours || 'Mon-Sat: 8AM - 6PM',
      payment_instructions: settingsData.payment_instructions || '',
    });
  }

  const updateSettings = useMutation({
    mutationFn: (data: typeof settings) => dashboardApi.updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-settings'] });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    },
  });

  const handleSave = () => {
    updateSettings.mutate(settings);
  };

  const updateField = (field: string, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Settings</h1>

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          Settings saved successfully!
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="border-b">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-medium whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-b-2 border-primary text-primary'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Shop Name</label>
                  <input
                    type="text"
                    value={settings.shop_name}
                    onChange={(e) => updateField('shop_name', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={settings.tagline}
                    onChange={(e) => updateField('tagline', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={settings.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Fee (NGN)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={settings.delivery_fee}
                    onChange={(e) => updateField('delivery_fee', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Order Amount (NGN)</label>
                  <input
                    type="number"
                    value={settings.min_order_amount}
                    onChange={(e) => updateField('min_order_amount', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Free Delivery Threshold (NGN)</label>
                  <input
                    type="number"
                    value={settings.free_delivery_threshold}
                    onChange={(e) => updateField('free_delivery_threshold', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Business Hours</label>
                  <input
                    type="text"
                    value={settings.business_hours}
                    onChange={(e) => updateField('business_hours', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Instructions</label>
                <textarea
                  value={settings.payment_instructions}
                  onChange={(e) => updateField('payment_instructions', e.target.value)}
                  className="input-field"
                  rows={4}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
                <input
                  type="tel"
                  value={settings.whatsapp}
                  onChange={(e) => updateField('whatsapp', e.target.value)}
                  className="input-field"
                />
                <p className="text-sm text-gray-500 mt-1">For WhatsApp order notifications</p>
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Facebook</label>
                <input
                  type="url"
                  value={settings.facebook}
                  onChange={(e) => updateField('facebook', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Twitter</label>
                <input
                  type="url"
                  value={settings.twitter}
                  onChange={(e) => updateField('twitter', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Instagram</label>
                <input
                  type="url"
                  value={settings.instagram}
                  onChange={(e) => updateField('instagram', e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">About Text</label>
                <textarea
                  value={settings.about}
                  onChange={(e) => updateField('about', e.target.value)}
                  className="input-field"
                  rows={6}
                />
              </div>
            </div>
          )}

          <div className="mt-6 pt-6 border-t">
            <button 
              onClick={handleSave} 
              disabled={updateSettings.isPending}
              className="btn-primary"
            >
              {updateSettings.isPending && <Loader2 className="animate-spin mr-2" />}
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
