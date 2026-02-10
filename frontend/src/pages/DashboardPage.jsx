import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { getServiceRequests, getStats } from '@/lib/api';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Plus,
  ArrowRight,
  Loader2,
  Eye
} from 'lucide-react';

const statusColors = {
  pending: 'status-pending',
  processing: 'status-processing',
  approved: 'status-approved',
  rejected: 'status-rejected',
  completed: 'status-completed'
};

const statusIcons = {
  pending: Clock,
  processing: Loader2,
  approved: CheckCircle,
  rejected: AlertCircle,
  completed: CheckCircle
};

export const DashboardPage = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [requestsData, statsData] = await Promise.all([
          getServiceRequests(),
          getStats()
        ]);
        setRequests(requestsData);
        setStats(statsData);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const statCards = [
    {
      title: 'Total Requests',
      value: stats?.total_requests || 0,
      icon: FileText,
      color: '#1B4D3E'
    },
    {
      title: 'Pending',
      value: stats?.pending || 0,
      icon: Clock,
      color: '#D4AF37'
    },
    {
      title: 'Processing',
      value: stats?.processing || 0,
      icon: Loader2,
      color: '#006D77'
    },
    {
      title: 'Completed',
      value: stats?.completed || 0,
      icon: CheckCircle,
      color: '#2D6A4F'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      <Navbar />
      
      <main className="pt-16">
        <div className="container-custom py-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[#1A1A1A]" data-testid="dashboard-title">
                Welcome, {user?.first_name}!
              </h1>
              <p className="text-[#4A4A4A] mt-1">
                Track your service requests and manage your account
              </p>
            </div>
            <Link to="/services">
              <Button className="btn-primary" data-testid="new-request-btn">
                <Plus className="w-4 h-4 mr-2" />
                New Request
              </Button>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card-custom p-6"
                data-testid={`stat-card-${stat.title.toLowerCase().replace(' ', '-')}`}
              >
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${stat.color}15` }}
                  >
                    <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#1A1A1A]">{stat.value}</p>
                    <p className="text-sm text-[#71717A]">{stat.title}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Recent Requests */}
          <div className="card-custom overflow-hidden" data-testid="requests-table-container">
            <div className="p-6 border-b border-[#E2E2E2] flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1A1A1A]">Recent Requests</h2>
              {requests.length > 5 && (
                <Button variant="ghost" className="btn-ghost text-sm">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              )}
            </div>

            {loading ? (
              <div className="p-12 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#1B4D3E] mx-auto" />
                <p className="text-[#71717A] mt-4">Loading your requests...</p>
              </div>
            ) : requests.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="w-12 h-12 text-[#E2E2E2] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">No requests yet</h3>
                <p className="text-[#71717A] mb-6">Start by submitting your first service request</p>
                <Link to="/services">
                  <Button className="btn-primary" data-testid="empty-new-request-btn">
                    <Plus className="w-4 h-4 mr-2" />
                    New Request
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#F9F9F7]">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                        Reference #
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                        Service
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E2E2]">
                    {requests.slice(0, 10).map((request, index) => {
                      const StatusIcon = statusIcons[request.status] || Clock;
                      return (
                        <tr 
                          key={request.id} 
                          className="hover:bg-[#F9F9F7]/50 transition-colors"
                          data-testid={`request-row-${index}`}
                        >
                          <td className="px-6 py-4">
                            <span className="font-mono text-sm font-medium text-[#1B4D3E]">
                              {request.reference_number}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="capitalize text-[#1A1A1A]">
                              {request.service_type}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#4A4A4A] line-clamp-1">
                              {request.subject}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`status-badge ${statusColors[request.status]}`}>
                              <StatusIcon className="w-3 h-3 inline mr-1" />
                              {request.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-[#71717A] text-sm">
                            {new Date(request.created_at).toLocaleDateString('en-PH')}
                          </td>
                          <td className="px-6 py-4">
                            <Link to={`/request/${request.id}`}>
                              <Button variant="ghost" size="sm" className="btn-ghost">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default DashboardPage;
