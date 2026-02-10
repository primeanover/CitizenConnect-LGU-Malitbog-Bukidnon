import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getServiceRequests, getStats, updateServiceRequest } from '@/lib/api';
import { toast } from 'sonner';
import { 
  FileText, 
  Users, 
  Bell, 
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Eye,
  Search,
  LayoutDashboard
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const statusColors = {
  pending: 'status-pending',
  processing: 'status-processing',
  approved: 'status-approved',
  rejected: 'status-rejected',
  completed: 'status-completed'
};

export const AdminPage = () => {
  const { user, isAdmin } = useAuth();
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [updateData, setUpdateData] = useState({ status: '', admin_remarks: '' });
  const [updating, setUpdating] = useState(false);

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

  const filteredRequests = requests.filter(req => {
    const matchesSearch = req.reference_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateRequest = async () => {
    if (!selectedRequest) return;
    
    setUpdating(true);
    try {
      await updateServiceRequest(selectedRequest.id, updateData);
      toast.success('Request updated successfully');
      
      // Refresh data
      const [requestsData, statsData] = await Promise.all([
        getServiceRequests(),
        getStats()
      ]);
      setRequests(requestsData);
      setStats(statsData);
      setSelectedRequest(null);
      setUpdateData({ status: '', admin_remarks: '' });
    } catch (error) {
      toast.error('Failed to update request');
    } finally {
      setUpdating(false);
    }
  };

  const statCards = [
    { title: 'Total Users', value: stats?.total_users || 0, icon: Users, color: '#1B4D3E' },
    { title: 'Total Requests', value: stats?.total_requests || 0, icon: FileText, color: '#006D77' },
    { title: 'Pending', value: stats?.pending_requests || 0, icon: Clock, color: '#D4AF37' },
    { title: 'Completed', value: stats?.completed_requests || 0, icon: CheckCircle, color: '#2D6A4F' }
  ];

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F9F9F7]">
        <Navbar />
        <main className="pt-16">
          <div className="container-custom py-20 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-[#1A1A1A] mb-2">Access Denied</h1>
            <p className="text-[#4A4A4A] mb-6">You don't have permission to access this page.</p>
            <Link to="/dashboard">
              <Button className="btn-primary">Go to Dashboard</Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      <Navbar />
      
      <main className="pt-16">
        <div className="container-custom py-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <LayoutDashboard className="w-6 h-6 text-[#1B4D3E]" />
                <span className="text-sm font-medium text-[#1B4D3E] bg-[#1B4D3E]/10 px-3 py-1 rounded-full">
                  Admin Panel
                </span>
              </div>
              <h1 className="text-3xl font-bold text-[#1A1A1A]" data-testid="admin-title">
                Admin Dashboard
              </h1>
              <p className="text-[#4A4A4A] mt-1">
                Manage service requests and announcements
              </p>
            </div>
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
                data-testid={`admin-stat-${stat.title.toLowerCase().replace(' ', '-')}`}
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

          {/* Filters */}
          <div className="card-custom p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#71717A]" />
                <Input
                  placeholder="Search by reference, name, or subject..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-custom pl-10"
                  data-testid="admin-search-input"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48 input-custom" data-testid="admin-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Requests Table */}
          <div className="card-custom overflow-hidden" data-testid="admin-requests-table">
            <div className="p-6 border-b border-[#E2E2E2]">
              <h2 className="text-xl font-bold text-[#1A1A1A]">Service Requests</h2>
              <p className="text-sm text-[#71717A] mt-1">
                {filteredRequests.length} request(s) found
              </p>
            </div>

            {loading ? (
              <div className="p-12 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#1B4D3E] mx-auto" />
                <p className="text-[#71717A] mt-4">Loading requests...</p>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="w-12 h-12 text-[#E2E2E2] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">No requests found</h3>
                <p className="text-[#71717A]">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#F9F9F7]">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase">Reference</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase">Citizen</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase">Type</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase">Subject</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[#71717A] uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E2E2]">
                    {filteredRequests.map((request, index) => (
                      <tr 
                        key={request.id} 
                        className="hover:bg-[#F9F9F7]/50 transition-colors"
                        data-testid={`admin-request-row-${index}`}
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm font-medium text-[#1B4D3E]">
                            {request.reference_number}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[#1A1A1A]">{request.user_name}</td>
                        <td className="px-6 py-4 capitalize text-[#4A4A4A]">{request.service_type}</td>
                        <td className="px-6 py-4 text-[#4A4A4A] max-w-xs truncate">{request.subject}</td>
                        <td className="px-6 py-4">
                          <span className={`status-badge ${statusColors[request.status]}`}>
                            {request.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[#71717A] text-sm">
                          {new Date(request.created_at).toLocaleDateString('en-PH')}
                        </td>
                        <td className="px-6 py-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="btn-ghost"
                            onClick={() => {
                              setSelectedRequest(request);
                              setUpdateData({
                                status: request.status,
                                admin_remarks: request.admin_remarks || ''
                              });
                            }}
                            data-testid={`view-request-btn-${index}`}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Request Detail Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="font-mono text-[#1B4D3E]">{selectedRequest?.reference_number}</span>
            </DialogTitle>
            <DialogDescription>
              Review and update this service request
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-6 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-[#71717A]">Citizen</Label>
                  <p className="font-medium">{selectedRequest.user_name}</p>
                </div>
                <div>
                  <Label className="text-xs text-[#71717A]">Service Type</Label>
                  <p className="font-medium capitalize">{selectedRequest.service_type}</p>
                </div>
                <div>
                  <Label className="text-xs text-[#71717A]">Category</Label>
                  <p className="font-medium capitalize">{selectedRequest.category?.replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <Label className="text-xs text-[#71717A]">Date Submitted</Label>
                  <p className="font-medium">
                    {new Date(selectedRequest.created_at).toLocaleDateString('en-PH', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-xs text-[#71717A]">Subject</Label>
                <p className="font-medium">{selectedRequest.subject}</p>
              </div>

              <div>
                <Label className="text-xs text-[#71717A]">Description</Label>
                <p className="text-[#4A4A4A] whitespace-pre-wrap">{selectedRequest.description}</p>
              </div>

              <div className="border-t border-[#E2E2E2] pt-6">
                <h4 className="font-semibold mb-4">Update Request</h4>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select 
                      value={updateData.status} 
                      onValueChange={(value) => setUpdateData({ ...updateData, status: value })}
                    >
                      <SelectTrigger className="input-custom" data-testid="update-status-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Admin Remarks</Label>
                    <Textarea
                      value={updateData.admin_remarks}
                      onChange={(e) => setUpdateData({ ...updateData, admin_remarks: e.target.value })}
                      placeholder="Add notes or remarks..."
                      className="input-custom min-h-[100px]"
                      data-testid="admin-remarks-textarea"
                    />
                  </div>

                  <Button
                    onClick={handleUpdateRequest}
                    className="w-full btn-primary"
                    disabled={updating}
                    data-testid="update-request-btn"
                  >
                    {updating ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Updating...
                      </span>
                    ) : (
                      'Update Request'
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default AdminPage;
