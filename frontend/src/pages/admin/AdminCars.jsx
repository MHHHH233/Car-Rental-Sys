/**
 * BouziCars — Admin Cars Management
 */
import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Plus, Pencil, Trash2, RefreshCw, ImagePlus, X } from 'lucide-react';
import { adminCarService } from '../../services/api';
import { carSchema } from '../../validators/schemas';
import { formatPrice, getApiError, getCarImageUrl } from '../../utils/helpers';
import { Button, Modal, EmptyState } from '../../components/common';
import { GEARBOX_OPTIONS } from '../../constants';
import { toast } from 'react-toastify';

export default function AdminCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const imageInputRef = useRef(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: yupResolver(carSchema) });

  const fetchData = () => {
    setLoading(true);
    adminCarService.getAll().then(r => setCars(r.data.data || [])).finally(() => setLoading(false));
  };
  useEffect(fetchData, []);

  const openCreate = () => {
    setEditingCar(null);
    setImageFile(null);
    setImagePreview(null);
    reset({ nom: '', brand: '', matricule: '', kilometrage: 0, capacite: 5, prixActuel: 0, prixReduit: null, gearbox: 'MANUAL', airbag: true, bluetooth: true, climatisation: true, disponible: true });
    setModalOpen(true);
  };

  const openEdit = (car) => {
    setEditingCar(car);
    setImageFile(null);
    setImagePreview(null);
    reset(car);
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!['image/jpeg', 'image/png'].includes(f.type)) {
      toast.error('Only JPG and PNG images are allowed');
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setImageFile(f);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(f);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      let savedCarId;
      if (editingCar) {
        await adminCarService.update(editingCar.id, data);
        savedCarId = editingCar.id;
        toast.success('Car updated');
      } else {
        const res = await adminCarService.create(data);
        savedCarId = res.data.data.id;
        toast.success('Car created');
      }

      if (imageFile && savedCarId) {
        const formData = new FormData();
        formData.append('image', imageFile);
        await adminCarService.uploadImage(savedCarId, formData);
      }

      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this car?')) return;
    try { await adminCarService.delete(id); toast.success('Deleted'); fetchData(); } catch (err) { toast.error(getApiError(err)); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Cars Management</h1>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={fetchData}><RefreshCw className="w-4 h-4" /></Button>
          <Button variant="primary" size="sm" onClick={openCreate}><Plus className="w-4 h-4" /> Add Car</Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div>
      ) : cars.length === 0 ? (
        <EmptyState title="No cars registered" />
      ) : (
        <div className="card overflow-hidden border-none shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-elevated)' }}>
                  {['Vehicle', 'Brand', 'Price', 'Gearbox', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-ghost">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cars.map(c => (
                  <tr key={c.id} className="group transition-colors hover:bg-[var(--bg-secondary)]" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-100">
                          <img
                            src={getCarImageUrl(c.imagePath)}
                            alt={c.nom}
                            className="w-full h-full object-cover"
                            onError={e => { e.target.src = '/placeholder-car.svg'; }}
                          />
                        </div>
                        <span className="text-sm font-bold text-foreground">{c.nom}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-muted">{c.brand}</td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-primary-600">{formatPrice(c.prixReduit || c.prixActuel)}</span>
                      {c.prixReduit && <span className="ml-2 text-[10px] line-through opacity-30">{formatPrice(c.prixActuel)}</span>}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-ghost">{c.gearbox}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tight ${c.disponible ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                        {c.disponible ? 'Live' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(c)} className="p-2 rounded-lg hover:bg-primary-500 hover:text-white transition-colors" title="Edit"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(c.id)} className="p-2 rounded-lg hover:bg-red-500 hover:text-white transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCar ? 'Edit Car' : 'Add Car'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="input-label">Name</label><input {...register('nom')} className={`input-field ${errors.nom ? 'input-error' : ''}`} />{errors.nom && <p className="error-text">{errors.nom.message}</p>}</div>
            <div><label className="input-label">Brand</label><input {...register('brand')} className={`input-field ${errors.brand ? 'input-error' : ''}`} /></div>
            <div><label className="input-label">Matricule</label><input {...register('matricule')} className={`input-field ${errors.matricule ? 'input-error' : ''}`} /></div>
            <div><label className="input-label">Kilometrage</label><input type="number" {...register('kilometrage')} className="input-field" /></div>
            <div><label className="input-label">Capacity</label><input type="number" {...register('capacite')} className="input-field" /></div>
            <div><label className="input-label">Gearbox</label><select {...register('gearbox')} className="input-field">{GEARBOX_OPTIONS.map(g => <option key={g}>{g}</option>)}</select></div>
            <div><label className="input-label">Price / Day (DH)</label><input type="number" {...register('prixActuel')} className="input-field" /></div>
            <div><label className="input-label">Discounted Price (DH)</label><input type="number" {...register('prixReduit')} className="input-field" placeholder="Optional" /></div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="input-label">Car Photo</label>
            <div
              className="relative border-2 border-dashed rounded-xl p-4 transition-all"
              style={{ borderColor: 'var(--border-primary)' }}
            >
              {imagePreview ? (
                <div className="flex items-center gap-4">
                  <img src={imagePreview} alt="Preview" className="w-20 h-14 object-cover rounded-lg" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground truncate">{imageFile?.name}</p>
                    <p className="text-xs text-ghost">{imageFile ? `${(imageFile.size / 1024).toFixed(1)} KB` : ''}</p>
                  </div>
                  <button type="button" onClick={removeImage} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)]">
                    <X className="w-4 h-4 text-ghost" />
                  </button>
                </div>
              ) : editingCar?.imagePath && !imageFile ? (
                <div className="flex items-center gap-4">
                  <img
                    src={getCarImageUrl(editingCar.imagePath)}
                    alt="Current"
                    className="w-20 h-14 object-cover rounded-lg"
                    onError={e => { e.target.src = '/placeholder-car.svg'; }}
                  />
                  <div className="flex-1">
                    <p className="text-xs text-ghost">Current photo — click below to replace</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center py-2 gap-1">
                  <ImagePlus className="w-8 h-8 text-ghost" />
                  <p className="text-sm text-muted font-medium">Click to add a car photo</p>
                  <p className="text-xs text-ghost">JPG, PNG — Max 5MB</p>
                </div>
              )}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            {['airbag', 'bluetooth', 'climatisation', 'disponible'].map(f => (
              <label key={f} className="flex items-center gap-2 text-sm cursor-pointer text-muted">
                <input type="checkbox" {...register(f)} className="rounded" /> {f.charAt(0).toUpperCase() + f.slice(1)}
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" loading={saving}>{editingCar ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
