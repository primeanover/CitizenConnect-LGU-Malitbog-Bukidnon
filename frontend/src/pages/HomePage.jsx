import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Award, 
  MessageSquare, 
  Building2, 
  Users, 
  ArrowRight,
  CheckCircle,
  Clock,
  Shield,
  ChevronRight,
  ExternalLink,
  Heart,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getAnnouncements, getOfficials, seedData } from '@/lib/api';

const services = [
  {
    id: 'permits',
    title: 'Business Permits',
    description: 'Apply for new business permits or renew existing ones online.',
    icon: Building2,
    color: '#1B4D3E',
    category: 'permit'
  },
  {
    id: 'certificates',
    title: 'Certificates',
    description: 'Request birth, death, marriage certificates and other documents.',
    icon: Award,
    color: '#006D77',
    category: 'certificate'
  },
  {
    id: 'clearance',
    title: 'Barangay Clearance',
    description: 'Get your barangay clearance for various purposes.',
    icon: FileText,
    color: '#D4AF37',
    category: 'certificate'
  },
  {
    id: 'complaints',
    title: 'File Complaints',
    description: 'Report issues, concerns, or feedback to the local government.',
    icon: MessageSquare,
    color: '#E63946',
    category: 'complaint'
  },
  {
    id: 'cedula',
    title: 'Community Tax',
    description: 'Pay your community tax certificate (Cedula) online.',
    icon: FileText,
    color: '#2D6A4F',
    category: 'permit'
  },
  {
    id: 'directory',
    title: 'Officials Directory',
    description: 'Contact information for all municipal officials and offices.',
    icon: Users,
    color: '#006D77',
    category: 'info'
  }
];

const features = [
  {
    icon: Clock,
    title: '24/7 Access',
    description: 'Submit requests anytime, anywhere'
  },
  {
    icon: CheckCircle,
    title: 'Track Status',
    description: 'Real-time updates on your requests'
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your data is protected and confidential'
  }
];

export const HomePage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [officials, setOfficials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Seed data first
        await seedData();
        
        const [announcementsData, officialsData] = await Promise.all([
          getAnnouncements({ featured: true }),
          getOfficials()
        ]);
        setAnnouncements(announcementsData.slice(0, 3));
        setOfficials(officialsData.slice(0, 4));
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden" data-testid="hero-section">
        <div className="gradient-hero">
          <div className="container-custom py-20 md:py-32">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-block px-4 py-2 bg-white/20 rounded-full text-white/90 text-sm font-medium mb-6">
                  Welcome to CitizenConnect
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
                  Your Gateway to <br />
                  <span className="text-[#D4AF37]">Municipal Services</span>
                </h1>
                <p className="text-lg text-white/80 mb-8 max-w-lg">
                  Access government services online, track your requests, and connect with 
                  the Local Government Unit of Malitbog, Bukidnon anytime, anywhere.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link to="/services">
                    <Button className="btn-primary bg-white text-[#1B4D3E] hover:bg-white/90" data-testid="hero-services-btn">
                      Explore Services
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button className="btn-secondary border-white/30 text-white hover:bg-white/10" data-testid="hero-register-btn">
                      Create Account
                    </Button>
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="hidden lg:block"
              >
                <img
                  src="https://images.unsplash.com/photo-1633936280678-48db240c072d?crop=entropy&cs=srgb&fm=jpg&w=800&h=600&fit=crop"
                  alt="Malitbog Bukidnon landscape"
                  className="rounded-2xl shadow-2xl"
                />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Features Strip */}
        <div className="bg-white border-b border-[#E2E2E2]">
          <div className="container-custom py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-[#1B4D3E]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#1A1A1A]">{feature.title}</h3>
                    <p className="text-sm text-[#4A4A4A]">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="section-padding" data-testid="services-section">
        <div className="container-custom">
          <div className="text-center mb-16">
            <motion.span
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="inline-block px-4 py-2 bg-[#1B4D3E]/10 rounded-full text-[#1B4D3E] text-sm font-medium mb-4"
            >
              Our Services
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-4"
            >
              Government Services at Your Fingertips
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-[#4A4A4A] max-w-2xl mx-auto"
            >
              Access essential municipal services online. No more long queues - submit your requests 
              and track their progress from the comfort of your home.
            </motion.p>
          </div>

          <div className="bento-grid">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={service.id === 'directory' ? '/directory' : `/services?category=${service.category}`}
                  data-testid={`service-card-${service.id}`}
                >
                  <div className="service-card h-full">
                    <div 
                      className="w-14 h-14 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                      style={{ backgroundColor: `${service.color}15` }}
                    >
                      <service.icon className="w-7 h-7" style={{ color: service.color }} />
                    </div>
                    <h3 className="text-xl font-bold text-[#1A1A1A]">{service.title}</h3>
                    <p className="text-[#4A4A4A] text-sm">{service.description}</p>
                    <span className="inline-flex items-center text-[#1B4D3E] text-sm font-medium group-hover:gap-2 transition-all">
                      Learn more <ChevronRight className="w-4 h-4 ml-1" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements Section */}
      {announcements.length > 0 && (
        <section className="section-padding bg-white" data-testid="announcements-section">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-12">
              <div>
                <span className="inline-block px-4 py-2 bg-[#D4AF37]/10 rounded-full text-[#D4AF37] text-sm font-medium mb-4">
                  Stay Updated
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A1A]">
                  Latest Announcements
                </h2>
              </div>
              <Link to="/announcements" className="hidden md:flex">
                <Button variant="ghost" className="btn-ghost" data-testid="view-all-announcements-btn">
                  View All
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {announcements.map((announcement, index) => (
                <motion.div
                  key={announcement.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="card-custom overflow-hidden"
                  data-testid={`announcement-card-${index}`}
                >
                  {announcement.image_url && (
                    <img
                      src={announcement.image_url}
                      alt={announcement.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6">
                    <span className="inline-block px-3 py-1 bg-[#1B4D3E]/10 rounded-full text-[#1B4D3E] text-xs font-medium mb-3 capitalize">
                      {announcement.category}
                    </span>
                    <h3 className="text-lg font-bold text-[#1A1A1A] mb-2 line-clamp-2">
                      {announcement.title}
                    </h3>
                    <p className="text-[#4A4A4A] text-sm line-clamp-3">
                      {announcement.content}
                    </p>
                    <p className="text-xs text-[#71717A] mt-4">
                      {new Date(announcement.created_at).toLocaleDateString('en-PH', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="md:hidden mt-8 text-center">
              <Link to="/announcements">
                <Button variant="ghost" className="btn-ghost">
                  View All Announcements
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Officials Section */}
      {officials.length > 0 && (
        <section className="section-padding" data-testid="officials-section">
          <div className="container-custom">
            <div className="text-center mb-12">
              <span className="inline-block px-4 py-2 bg-[#006D77]/10 rounded-full text-[#006D77] text-sm font-medium mb-4">
                Your Public Servants
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-4">
                Meet Our Officials
              </h2>
              <p className="text-[#4A4A4A] max-w-2xl mx-auto">
                The dedicated leaders working to serve the people of Malitbog, Bukidnon.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {officials.map((official, index) => (
                <motion.div
                  key={official.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                  data-testid={`official-card-${index}`}
                >
                  <div className="w-24 h-24 md:w-32 md:h-32 mx-auto mb-4 rounded-full overflow-hidden border-4 border-white shadow-lg">
                    <img
                      src={official.image_url || `https://ui-avatars.com/api/?name=${official.name}&background=1B4D3E&color=fff&size=128`}
                      alt={official.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-bold text-[#1A1A1A]">{official.name}</h3>
                  <p className="text-sm text-[#1B4D3E] font-medium">{official.position}</p>
                  <p className="text-xs text-[#71717A]">{official.department}</p>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-12">
              <Link to="/directory">
                <Button className="btn-secondary" data-testid="view-directory-btn">
                  View Full Directory
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20" data-testid="cta-section">
        <div className="container-custom">
          <div className="gradient-hero rounded-3xl p-12 md:p-16 text-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold text-white mb-4"
            >
              Ready to Get Started?
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-white/80 max-w-2xl mx-auto mb-8"
            >
              Create your account today and access all government services online. 
              It only takes a minute to register.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap justify-center gap-4"
            >
              <Link to="/register">
                <Button className="btn-primary bg-white text-[#1B4D3E] hover:bg-white/90" data-testid="cta-register-btn">
                  Create Free Account
                </Button>
              </Link>
              <Link to="/services">
                <Button className="btn-secondary border-white/30 text-white hover:bg-white/10" data-testid="cta-services-btn">
                  Browse Services
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* J.E.D.I. Mission Section */}
      <section className="py-16 bg-white border-t border-[#E2E2E2]" data-testid="jedi-mission-section">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="card-custom p-8 md:p-12 bg-gradient-to-br from-[#F9F9F7] to-white border-[#1B4D3E]/10">
              <div className="flex flex-col md:flex-row items-start gap-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1B4D3E] to-[#006D77] flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <Heart className="w-5 h-5 text-[#D4AF37]" />
                    <span className="text-sm font-semibold text-[#1B4D3E] uppercase tracking-wide">
                      Our Commitment to You
                    </span>
                  </div>
                  <p className="text-[#4A4A4A] leading-relaxed mb-6">
                    This platform is driven by a vision for ethical, transparent, and resilient governance. 
                    To learn more about the mission, values, and the <strong className="text-[#1B4D3E]">'J.E.D.I.'</strong> framework 
                    guiding this digital transformation for the people of Malitbog, please visit the Jedi Angel AI chat site.
                  </p>
                  <a
                    href="https://jediangel.ph"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#1B4D3E] text-white rounded-full font-semibold hover:bg-[#1B4D3E]/90 hover:scale-[1.02] transition-all duration-300 shadow-lg"
                    style={{ boxShadow: '0 4px 20px -2px rgba(27, 77, 62, 0.3)' }}
                    data-testid="jedi-angel-link"
                  >
                    <span>Visit jediangel.ph</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
