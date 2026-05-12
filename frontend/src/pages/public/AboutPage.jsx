/**
 * BouziCars — About Page
 */
import { motion } from 'framer-motion';
import { Shield, Clock, Award, Users, Target, Heart } from 'lucide-react';
import { pageTransition, scrollReveal, staggerContainer, staggerItem } from '../../animations/variants';

export default function AboutPage() {
  const values = [
    { icon: Shield, title: 'Trust', desc: 'Fully insured vehicles with transparent pricing.' },
    { icon: Clock, title: 'Efficiency', desc: 'Book in minutes, drive in no time.' },
    { icon: Award, title: 'Quality', desc: 'Premium, well-maintained fleet.' },
    { icon: Heart, title: 'Care', desc: '24/7 customer support across Morocco.' },
  ];
  const stats = [
    { value: '2018', label: 'Founded' },
    { value: '500+', label: 'Vehicles' },
    { value: '15K+', label: 'Customers' },
    { value: '12', label: 'Agencies' },
  ];
  const timeline = [
    { year: '2018', event: 'BouziCars founded in Casablanca' },
    { year: '2019', event: 'Expanded to Marrakech & Rabat' },
    { year: '2021', event: 'Launched digital booking platform' },
    { year: '2023', event: 'Reached 10,000+ customers' },
    { year: '2024', event: 'Premium fleet & loyalty program' },
  ];

  return (
    <motion.div {...pageTransition}>
      {/* Hero */}
      <section className="py-20 text-center">
        <div className="container-narrow">
          <motion.div {...scrollReveal}>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground" >About BouziCars</h1>
            <p className="text-lg max-w-2xl mx-auto text-ghost" >
              Morocco's premium car rental platform, delivering exceptional driving experiences since 2018.
            </p>
          </motion.div>
        </div>
      </section>
      {/* Stats */}
      <section className="py-12 bg-surface" >
        <div className="container-narrow">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map(s => (
              <motion.div key={s.label} {...scrollReveal}>
                <p className="text-3xl font-bold text-primary-600">{s.value}</p>
                <p className="text-sm mt-1 text-ghost" >{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      {/* Values */}
      <section className="py-20">
        <div className="container-narrow">
          <motion.div {...scrollReveal} className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3 text-foreground" >Our Values</h2>
          </motion.div>
          <motion.div variants={staggerContainer} initial="initial" whileInView="animate" viewport={{ once: true }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(v => (
              <motion.div key={v.title} variants={staggerItem} className="card p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mx-auto mb-4">
                  <v.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="font-semibold mb-2 text-foreground" >{v.title}</h3>
                <p className="text-sm text-ghost" >{v.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
      {/* Timeline */}
      <section className="py-20 bg-surface" >
        <div className="container-narrow max-w-2xl">
          <motion.div {...scrollReveal} className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground" >Our Journey</h2>
          </motion.div>
          <div className="space-y-6">
            {timeline.map((t, i) => (
              <motion.div key={t.year} {...scrollReveal} className="flex gap-4 items-start">
                <div className="w-16 text-right flex-shrink-0">
                  <span className="text-sm font-bold text-primary-600">{t.year}</span>
                </div>
                <div className="relative flex-shrink-0">
                  <div className="w-3 h-3 rounded-full bg-primary-500 mt-1.5" />
                  {i < timeline.length - 1 && <div className="absolute left-1.5 top-4 w-px h-10 bg-primary-200" />}
                </div>
                <p className="text-sm pt-0.5 text-muted" >{t.event}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
}
