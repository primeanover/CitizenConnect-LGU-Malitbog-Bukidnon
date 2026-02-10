import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getAnnouncements } from '@/lib/api';
import { Bell, Calendar, Loader2, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'news', label: 'News' },
  { id: 'event', label: 'Events' },
  { id: 'announcement', label: 'Announcements' }
];

export const AnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const loadAnnouncements = async () => {
      try {
        const params = selectedCategory !== 'all' ? { category: selectedCategory } : {};
        const data = await getAnnouncements(params);
        setAnnouncements(data);
      } catch (error) {
        console.error('Failed to load announcements:', error);
      } finally {
        setLoading(false);
      }
    };
    loadAnnouncements();
  }, [selectedCategory]);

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
              Stay Informed
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl font-bold text-white mb-4"
            >
              News & Announcements
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-white/80 max-w-2xl mx-auto"
            >
              Get the latest updates, news, and events from the Municipality of Malitbog, Bukidnon.
            </motion.p>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-8 border-b border-[#E2E2E2] bg-white sticky top-16 z-40">
          <div className="container-custom">
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'ghost'}
                  onClick={() => setSelectedCategory(category.id)}
                  className={selectedCategory === category.id 
                    ? 'btn-primary' 
                    : 'btn-ghost'
                  }
                  data-testid={`category-filter-${category.id}`}
                >
                  {category.label}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Announcements Grid */}
        <section className="section-padding" data-testid="announcements-list">
          <div className="container-custom">
            {loading ? (
              <div className="text-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#1B4D3E] mx-auto" />
                <p className="text-[#71717A] mt-4">Loading announcements...</p>
              </div>
            ) : announcements.length === 0 ? (
              <div className="text-center py-20">
                <Bell className="w-12 h-12 text-[#E2E2E2] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">No announcements</h3>
                <p className="text-[#71717A]">There are no announcements in this category yet.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {announcements.map((announcement, index) => (
                  <motion.article
                    key={announcement.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="card-custom overflow-hidden group"
                    data-testid={`announcement-card-${announcement.id}`}
                  >
                    {announcement.image_url && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={announcement.image_url}
                          alt={announcement.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {announcement.is_featured && (
                          <span className="absolute top-4 left-4 px-3 py-1 bg-[#D4AF37] text-white text-xs font-medium rounded-full">
                            Featured
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-3">
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#1B4D3E]/10 rounded-full text-[#1B4D3E] text-xs font-medium capitalize">
                          <Tag className="w-3 h-3" />
                          {announcement.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-[#71717A]">
                          <Calendar className="w-3 h-3" />
                          {new Date(announcement.created_at).toLocaleDateString('en-PH', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#1A1A1A] mb-2 line-clamp-2 group-hover:text-[#1B4D3E] transition-colors">
                        {announcement.title}
                      </h3>
                      <p className="text-[#4A4A4A] text-sm line-clamp-3 mb-4">
                        {announcement.content}
                      </p>
                      <p className="text-xs text-[#71717A]">
                        By {announcement.author_name}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AnnouncementsPage;
