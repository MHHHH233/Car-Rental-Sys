/**
 * BouziCars — Documents Upload Page
 */
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/api';
import DocumentUpload from '../../components/forms/DocumentUpload';
import { DOCUMENT_TYPES } from '../../constants';
import { staggerContainer, staggerItem } from '../../animations/variants';

export default function DocumentsPage() {
  const { user, updateUser } = useAuth();

  const pathMap = { CIN_RECTO: user?.cinRectoPath, CIN_VERSO: user?.cinVersoPath, PASSPORT: user?.passportPath, PERMIS: user?.permisPath };

  const refreshProfile = async () => {
    try {
      const r = await profileService.get();
      updateUser(r.data.data);
    } catch {}
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2 text-foreground" >Identity Documents</h1>
      <p className="text-sm mb-8 text-ghost" >Upload your documents to verify your identity and speed up the rental process.</p>
      <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DOCUMENT_TYPES.map(doc => (
          <motion.div key={doc.key} variants={staggerItem} className="card p-6">
            <DocumentUpload documentType={doc.key} label={doc.label} currentPath={pathMap[doc.key]} onUploadSuccess={refreshProfile} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
