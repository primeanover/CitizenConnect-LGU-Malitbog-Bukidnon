import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createServiceRequest } from '@/lib/api';
import { toast } from 'sonner';
import { 
  FileText, 
  Building2, 
  Award, 
  MessageSquare,
  ArrowLeft,
  Send,
  CheckCircle
} from 'lucide-react';

const serviceTypes = [
  {
    id: 'permit',
    title: 'Permits',
    description: 'Business permits, building permits, and other licenses',
    icon: Building2,
    categories: [
      { id: 'business_permit', label: 'Business Permit (New)' },
      { id: 'business_permit_renewal', label: 'Business Permit (Renewal)' },
      { id: 'building_permit', label: 'Building Permit' },
      { id: 'occupancy_permit', label: 'Occupancy Permit' },
      { id: 'electrical_permit', label: 'Electrical Permit' },
      { id: 'other_permit', label: 'Other Permit' }
    ]
  },
  {
    id: 'certificate',
    title: 'Certificates',
    description: 'Request official certificates and documents',
    icon: Award,
    categories: [
      { id: 'barangay_clearance', label: 'Barangay Clearance' },
      { id: 'police_clearance', label: 'Police Clearance' },
      { id: 'birth_certificate', label: 'Birth Certificate Copy' },
      { id: 'death_certificate', label: 'Death Certificate Copy' },
      { id: 'marriage_certificate', label: 'Marriage Certificate Copy' },
      { id: 'cedula', label: 'Community Tax Certificate (Cedula)' },
      { id: 'residency_certificate', label: 'Certificate of Residency' },
      { id: 'indigency_certificate', label: 'Certificate of Indigency' },
      { id: 'other_certificate', label: 'Other Certificate' }
    ]
  },
  {
    id: 'complaint',
    title: 'Complaints & Feedback',
    description: 'Report issues, concerns, or provide feedback',
    icon: MessageSquare,
    categories: [
      { id: 'infrastructure', label: 'Infrastructure Issue' },
      { id: 'public_safety', label: 'Public Safety Concern' },
      { id: 'environmental', label: 'Environmental Issue' },
      { id: 'public_service', label: 'Public Service Feedback' },
      { id: 'corruption', label: 'Report Corruption' },
      { id: 'suggestion', label: 'Suggestion/Feedback' },
      { id: 'other_complaint', label: 'Other' }
    ]
  }
];

export const ServicesPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';
  
  const [step, setStep] = useState(initialCategory ? 2 : 1);
  const [selectedType, setSelectedType] = useState(
    serviceTypes.find(t => t.id === initialCategory) || null
  );
  const [formData, setFormData] = useState({
    service_type: initialCategory || '',
    category: '',
    subject: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');

  const handleTypeSelect = (type) => {
    setSelectedType(type);
    setFormData({ ...formData, service_type: type.id });
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to submit a request');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const response = await createServiceRequest(formData);
      setReferenceNumber(response.reference_number);
      setSuccess(true);
      toast.success('Request submitted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#F9F9F7]">
        <Navbar />
        <main className="pt-16">
          <div className="container-custom py-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-lg mx-auto text-center"
            >
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-[#1A1A1A] mb-4">Request Submitted!</h1>
              <p className="text-[#4A4A4A] mb-6">
                Your request has been successfully submitted. You can track its progress using the reference number below.
              </p>
              <div className="bg-[#1B4D3E]/5 rounded-xl p-6 mb-8">
                <p className="text-sm text-[#71717A] mb-2">Reference Number</p>
                <p className="text-2xl font-mono font-bold text-[#1B4D3E]" data-testid="reference-number">
                  {referenceNumber}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/dashboard">
                  <Button className="btn-primary" data-testid="go-to-dashboard-btn">
                    Go to Dashboard
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  className="btn-secondary"
                  onClick={() => {
                    setSuccess(false);
                    setStep(1);
                    setSelectedType(null);
                    setFormData({ service_type: '', category: '', subject: '', description: '' });
                  }}
                  data-testid="submit-another-btn"
                >
                  Submit Another Request
                </Button>
              </div>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      <Navbar />
      
      <main className="pt-16">
        <div className="container-custom py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-2 bg-[#1B4D3E]/10 rounded-full text-[#1B4D3E] text-sm font-medium mb-4">
              Online Services
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-4">
              How Can We Help You?
            </h1>
            <p className="text-[#4A4A4A] max-w-2xl mx-auto">
              Select a service type to get started. Our team will process your request promptly.
            </p>
          </div>

          {/* Step 1: Select Service Type */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto"
            >
              {serviceTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => handleTypeSelect(type)}
                  className="service-card text-left"
                  data-testid={`service-type-${type.id}`}
                >
                  <div className="w-14 h-14 rounded-xl bg-[#1B4D3E]/10 flex items-center justify-center">
                    <type.icon className="w-7 h-7 text-[#1B4D3E]" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1A1A1A]">{type.title}</h3>
                  <p className="text-[#4A4A4A] text-sm">{type.description}</p>
                </button>
              ))}
            </motion.div>
          )}

          {/* Step 2: Fill Form */}
          {step === 2 && selectedType && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto"
            >
              <Button
                variant="ghost"
                onClick={() => {
                  setStep(1);
                  setSelectedType(null);
                }}
                className="mb-6 btn-ghost"
                data-testid="back-btn"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Services
              </Button>

              <div className="card-custom p-8" data-testid="service-form-container">
                <div className="flex items-center gap-4 mb-8 pb-6 border-b border-[#E2E2E2]">
                  <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 flex items-center justify-center">
                    <selectedType.icon className="w-6 h-6 text-[#1B4D3E]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#1A1A1A]">{selectedType.title}</h2>
                    <p className="text-sm text-[#71717A]">{selectedType.description}</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                      required
                    >
                      <SelectTrigger className="input-custom" data-testid="category-select">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {selectedType.categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Brief description of your request"
                      className="input-custom"
                      required
                      data-testid="subject-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Provide detailed information about your request..."
                      className="input-custom min-h-[150px]"
                      required
                      data-testid="description-textarea"
                    />
                  </div>

                  {!isAuthenticated && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-yellow-800 text-sm">
                        You need to{' '}
                        <Link to="/login" className="font-medium underline">
                          login
                        </Link>{' '}
                        or{' '}
                        <Link to="/register" className="font-medium underline">
                          create an account
                        </Link>{' '}
                        to submit a request.
                      </p>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full btn-primary"
                    disabled={loading || !isAuthenticated}
                    data-testid="submit-request-btn"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                        Submitting...
                      </span>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Submit Request
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ServicesPage;
