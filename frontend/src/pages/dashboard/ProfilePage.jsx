/**
 * BouziCars — Profile Page
 */
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Award, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/api';
import { profileSchema } from '../../validators/schemas';
import { Button } from '../../components/common';
import { pageTransition } from '../../animations/variants';
import { getApiError } from '../../utils/helpers';
import { toast } from 'react-toastify';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(profileSchema),
    defaultValues: { fullname: user?.fullname || '', phone: user?.phone || '' },
  });

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await profileService.update(data);
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-foreground" >Profile Settings</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile card */}
        <div className="card p-6 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">{user?.fullname?.charAt(0)?.toUpperCase()}</span>
          </div>
          <h3 className="font-semibold text-foreground" >{user?.fullname}</h3>
          <p className="text-sm text-ghost" >{user?.email}</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className={`badge ${user?.role === 'ADMIN' ? 'badge-active' : 'badge-confirmed'}`}>{user?.role}</span>
            {user?.isVerified && <span className="badge badge-active">Verified</span>}
          </div>
          <div className="mt-4 p-3 rounded-xl bg-elevated" >
            <div className="flex items-center justify-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-semibold text-foreground" >{user?.loyaltyPoints || 0} Points</span>
            </div>
          </div>
        </div>
        {/* Edit form */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="text-lg font-semibold mb-6 text-foreground" >Edit Profile</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="input-label">Full Name</label>
              <input {...register('fullname')} className={`input-field ${errors.fullname ? 'input-error' : ''}`} />
              {errors.fullname && <p className="error-text">{errors.fullname.message}</p>}
            </div>
            <div>
              <label className="input-label">Email</label>
              <input value={user?.email || ''} disabled className="input-field opacity-60" />
              <p className="text-xs mt-1 text-ghost" >Email cannot be changed</p>
            </div>
            <div>
              <label className="input-label">Phone</label>
              <input {...register('phone')} className={`input-field ${errors.phone ? 'input-error' : ''}`} />
              {errors.phone && <p className="error-text">{errors.phone.message}</p>}
            </div>
            <Button type="submit" variant="primary" loading={saving}><Save className="w-4 h-4" /> Save Changes</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
