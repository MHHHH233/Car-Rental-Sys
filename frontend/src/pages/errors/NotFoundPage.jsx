/**
 * BouziCars — 404 Page
 */
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';
import { pageTransition } from '../../animations/variants';

export default function NotFoundPage() {
  return (
    <motion.div {...pageTransition} className="min-h-[70vh] flex items-center justify-center">
      <div className="text-center px-4">
        <h1 className="text-8xl font-bold text-primary-500 mb-4">404</h1>
        <h2 className="text-2xl font-bold mb-2 text-foreground" >Page Not Found</h2>
        <p className="text-base mb-8 max-w-md mx-auto text-ghost" >
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/" className="btn-base btn-primary"><Home className="w-4 h-4" /> Go Home</Link>
          <button onClick={() => window.history.back()} className="btn-base btn-secondary"><ArrowLeft className="w-4 h-4" /> Go Back</button>
        </div>
      </div>
    </motion.div>
  );
}
