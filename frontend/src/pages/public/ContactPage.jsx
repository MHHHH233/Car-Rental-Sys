/**
 * BouziCars — Contact Page
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';
import { contactService } from '../../services/api';
import { contactSchema } from '../../validators/schemas';
import { Button } from '../../components/common';
import { pageTransition, scrollReveal } from '../../animations/variants';
import { toast } from 'react-toastify';
import { getApiError } from '../../utils/helpers';

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm({ resolver: yupResolver(contactSchema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contactService.submit(data);
      setSent(true);
      reset();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div {...pageTransition} className="py-16">
      <div className="container-narrow max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 text-foreground" >Get in Touch</h1>
          <p className="text-lg text-ghost" >We'd love to hear from you</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {[
              { icon: Mail, label: 'Email', value: 'contact@bouzicars.ma' },
              { icon: Phone, label: 'Phone', value: '+212 522 123 456' },
              { icon: MapPin, label: 'Address', value: '123 Boulevard Mohamed V, Casablanca' },
            ].map(item => (
              <motion.div key={item.label} {...scrollReveal} className="card p-5">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground" >{item.label}</p>
                    <p className="text-sm mt-0.5 text-ghost" >{item.value}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="lg:col-span-3">
            <div className="card p-8">
              {sent ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 text-accent-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2 text-foreground" >Message Sent!</h3>
                  <p className="text-ghost" >We'll get back to you soon.</p>
                  <Button variant="secondary" className="mt-6" onClick={() => setSent(false)}>Send Another</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="input-label">Name</label>
                    <input {...register('name')} className={`input-field ${errors.name ? 'input-error' : ''}`} placeholder="Your name" />
                    {errors.name && <p className="error-text">{errors.name.message}</p>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">Email</label>
                      <input {...register('email')} className={`input-field ${errors.email ? 'input-error' : ''}`} placeholder="you@email.com" />
                      {errors.email && <p className="error-text">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label className="input-label">Phone</label>
                      <input {...register('phone')} className={`input-field ${errors.phone ? 'input-error' : ''}`} placeholder="+212..." />
                      {errors.phone && <p className="error-text">{errors.phone.message}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="input-label">Message</label>
                    <textarea {...register('message')} className={`input-field min-h-[120px] ${errors.message ? 'input-error' : ''}`} placeholder="How can we help?" />
                    {errors.message && <p className="error-text">{errors.message.message}</p>}
                  </div>
                  <Button type="submit" variant="primary" className="w-full" loading={loading}><Send className="w-4 h-4" /> Send Message</Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
