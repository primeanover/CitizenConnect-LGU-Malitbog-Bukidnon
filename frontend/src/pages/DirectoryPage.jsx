import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getOfficials } from '@/lib/api';
import { Phone, Mail, Building2, Loader2 } from 'lucide-react';

export const DirectoryPage = () => {
  const [officials, setOfficials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOfficials = async () => {
      try {
        const data = await getOfficials();
        setOfficials(data);
      } catch (error) {
        console.error('Failed to load officials:', error);
      } finally {
        setLoading(false);
      }
    };
    loadOfficials();
  }, []);

  // Group officials by department
  const departments = officials.reduce((acc, official) => {
    if (!acc[official.department]) {
      acc[official.department] = [];
    }
    acc[official.department].push(official);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      <Navbar />
      
      <main className="pt-16">
        {/* Hero */}
        <section className="gradient-hero py-20">
          <div className="container-custom text-center">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-2 bg-white/20 rounded-full text-white/90 text-sm font-medium mb-4"
            >
              Contact Directory
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl font-bold text-white mb-4"
            >
              Municipal Officials & Offices
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-white/80 max-w-2xl mx-auto"
            >
              Connect with your local government officials. Find contact information for all
              municipal departments and offices.
            </motion.p>
          </div>
        </section>

        {/* Officials Grid */}
        <section className="section-padding" data-testid="officials-directory">
          <div className="container-custom">
            {loading ? (
              <div className="text-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#1B4D3E] mx-auto" />
                <p className="text-[#71717A] mt-4">Loading directory...</p>
              </div>
            ) : officials.length === 0 ? (
              <div className="text-center py-20">
                <Building2 className="w-12 h-12 text-[#E2E2E2] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">No officials listed</h3>
                <p className="text-[#71717A]">The directory is being updated. Please check back later.</p>
              </div>
            ) : (
              <div className="space-y-12">
                {Object.entries(departments).map(([department, deptOfficials], deptIndex) => (
                  <motion.div
                    key={department}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: deptIndex * 0.1 }}
                  >
                    <h2 className="text-xl font-bold text-[#1A1A1A] mb-6 flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-[#1B4D3E]" />
                      {department}
                    </h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {deptOfficials.map((official, index) => (
                        <motion.div
                          key={official.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: deptIndex * 0.1 + index * 0.05 }}
                          className="card-custom p-6"
                          data-testid={`official-card-${official.id}`}
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 border-2 border-[#1B4D3E]/20">
                              <img
                                src={official.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(official.name)}&background=1B4D3E&color=fff&size=64`}
                                alt={official.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-[#1A1A1A] truncate">{official.name}</h3>
                              <p className="text-sm text-[#1B4D3E] font-medium">{official.position}</p>
                              
                              <div className="mt-3 space-y-1">
                                {official.contact_number && (
                                  <a 
                                    href={`tel:${official.contact_number}`}
                                    className="flex items-center gap-2 text-sm text-[#4A4A4A] hover:text-[#1B4D3E] transition-colors"
                                  >
                                    <Phone className="w-4 h-4" />
                                    {official.contact_number}
                                  </a>
                                )}
                                {official.email && (
                                  <a 
                                    href={`mailto:${official.email}`}
                                    className="flex items-center gap-2 text-sm text-[#4A4A4A] hover:text-[#1B4D3E] transition-colors truncate"
                                  >
                                    <Mail className="w-4 h-4 flex-shrink-0" />
                                    <span className="truncate">{official.email}</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Contact Info */}
        <section className="bg-white py-16" data-testid="contact-info-section">
          <div className="container-custom">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="card-custom p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-[#1B4D3E]/10 flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-6 h-6 text-[#1B4D3E]" />
                </div>
                <h3 className="font-bold text-[#1A1A1A] mb-2">Municipal Hall</h3>
                <p className="text-sm text-[#4A4A4A]">
                  Municipal Hall, Poblacion<br />
                  Malitbog, Bukidnon, Philippines
                </p>
              </div>
              <div className="card-custom p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-[#D4AF37]/10 flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-6 h-6 text-[#D4AF37]" />
                </div>
                <h3 className="font-bold text-[#1A1A1A] mb-2">Phone</h3>
                <p className="text-sm text-[#4A4A4A]">
                  (088) 123-4567<br />
                  Mon-Fri: 8:00 AM - 5:00 PM
                </p>
              </div>
              <div className="card-custom p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-[#006D77]/10 flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-6 h-6 text-[#006D77]" />
                </div>
                <h3 className="font-bold text-[#1A1A1A] mb-2">Email</h3>
                <p className="text-sm text-[#4A4A4A]">
                  info@malitbog.gov.ph<br />
                  We respond within 24 hours
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default DirectoryPage;
