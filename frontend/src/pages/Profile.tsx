import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/api/auth';
import { useMutation } from '@tanstack/react-query';
import { User, Lock, Loader2 } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

const passwordSchema = z.object({
  current_password: z.string().min(6),
  password: z.string().min(6),
  password_confirmation: z.string(),
}).refine((data) => data.password === data.password_confirmation, {
  message: "Passwords don't match",
  path: ['password_confirmation'],
});

type PasswordForm = z.infer<typeof passwordSchema>;

export default function Profile() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      address: user?.address || '',
      city: user?.city || '',
      state: user?.state || '',
    },
  });

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, formState: { errors: passwordErrors }, reset: resetPassword } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const updateProfile = useMutation({
    mutationFn: (data: ProfileForm) => authApi.updateProfile(data),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      alert('Profile updated successfully!');
    },
  });

  const updatePassword = useMutation({
    mutationFn: (data: PasswordForm) => authApi.updatePassword(data.current_password, data.password, data.password_confirmation),
    onSuccess: () => {
      alert('Password updated successfully!');
      resetPassword();
    },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Profile</h1>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="border-b">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-6 py-4 font-medium flex items-center gap-2 ${activeTab === 'profile' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
            >
              <User size={18} /> Profile
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`px-6 py-4 font-medium flex items-center gap-2 ${activeTab === 'password' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
            >
              <Lock size={18} /> Change Password
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit((data) => updateProfile.mutate(data))} className="space-y-6">
              <div className="flex items-center gap-6 mb-6">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-lg">{user?.name}</p>
                  <p className="text-gray-500">{user?.email}</p>
                  <p className="text-sm text-primary capitalize">{user?.role}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input {...registerProfile('name')} className="input-field" />
                  {profileErrors.name && <p className="text-red-500 text-sm mt-1">{profileErrors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input {...registerProfile('phone')} className="input-field" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input {...registerProfile('address')} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input {...registerProfile('city')} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input {...registerProfile('state')} className="input-field" />
                </div>
              </div>

              <button type="submit" disabled={updateProfile.isPending} className="btn-primary">
                {updateProfile.isPending && <Loader2 size={18} className="animate-spin mr-2" />}
                Save Changes
              </button>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit((data) => updatePassword.mutate(data))} className="space-y-6 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <input type="password" {...registerPassword('current_password')} className="input-field" />
                {passwordErrors.current_password && <p className="text-red-500 text-sm mt-1">{passwordErrors.current_password.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <input type="password" {...registerPassword('password')} className="input-field" />
                {passwordErrors.password && <p className="text-red-500 text-sm mt-1">{passwordErrors.password.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <input type="password" {...registerPassword('password_confirmation')} className="input-field" />
                {passwordErrors.password_confirmation && <p className="text-red-500 text-sm mt-1">{passwordErrors.password_confirmation.message}</p>}
              </div>
              <button type="submit" disabled={updatePassword.isPending} className="btn-primary">
                {updatePassword.isPending && <Loader2 size={18} className="animate-spin mr-2" />}
                Update Password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}