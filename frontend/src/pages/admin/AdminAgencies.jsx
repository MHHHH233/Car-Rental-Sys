/**
 * BouziCars — Admin Agencies Management
 */
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Plus, Pencil, Trash2, RefreshCw, MapPin } from 'lucide-react';
import { agencyService, adminAgencyService } from '../../services/api';
import { agencySchema } from '../../validators/schemas';
import { getApiError } from '../../utils/helpers';
import { Button, Modal, EmptyState } from '../../components/common';
import { toast } from 'react-toastify';

export default function AdminAgencies() {
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: yupResolver(agencySchema) });

  const fetchData = () => { setLoading(true); agencyService.getAll().then(r => setAgencies(r.data.data || [])).finally(() => setLoading(false)); };
  useEffect(fetchData, []);

  const openCreate = () => { setEditing(null); reset({ city: '', description: '', address: '', telephone: '', latitude: '', longitude: '' }); setModalOpen(true); };
  const openEdit = (a) => { setEditing(a); reset(a); setModalOpen(true); };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (editing) { await adminAgencyService.update(editing.id, data); toast.success('Updated'); }
      else { await adminAgencyService.create(data); toast.success('Created'); }
      setModalOpen(false); fetchData();
    } catch (err) { toast.error(getApiError(err)); } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return;
    try { await adminAgencyService.delete(id); toast.success('Deleted'); fetchData(); } catch (err) { toast.error(getApiError(err)); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground" >Agencies</h1>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={fetchData}><RefreshCw className="w-4 h-4" /></Button>
          <Button variant="primary" size="sm" onClick={openCreate}><Plus className="w-4 h-4" /> Add Agency</Button>
        </div>
      </div>
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
      ) : agencies.length === 0 ? (
        <EmptyState icon={MapPin} title="No agencies" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {agencies.map(a => (
            <div key={a.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0"><MapPin className="w-5 h-5 text-primary-600" /></div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground" >{a.city}</h3>
                    <p className="text-xs mt-0.5 text-ghost" >{a.address}</p>
                    <p className="text-xs text-ghost" >{a.telephone}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-600"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(a.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Agency' : 'Add Agency'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><label className="input-label">City</label><input {...register('city')} className={`input-field ${errors.city ? 'input-error' : ''}`} />{errors.city && <p className="error-text">{errors.city.message}</p>}</div>
          <div><label className="input-label">Address</label><input {...register('address')} className={`input-field ${errors.address ? 'input-error' : ''}`} /></div>
          <div><label className="input-label">Description</label><input {...register('description')} className={`input-field ${errors.description ? 'input-error' : ''}`} /></div>
          <div><label className="input-label">Phone</label><input {...register('telephone')} className={`input-field ${errors.telephone ? 'input-error' : ''}`} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="input-label">Latitude</label><input type="number" step="any" {...register('latitude')} className="input-field" /></div>
            <div><label className="input-label">Longitude</label><input type="number" step="any" {...register('longitude')} className="input-field" /></div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" loading={saving}>{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
