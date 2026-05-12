/**
 * BouziCars — Public Layout (Navbar + Footer)
 */
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background" >
      <Navbar />
      <main className="flex-1" style={{ paddingTop: 'var(--nav-height)' }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
