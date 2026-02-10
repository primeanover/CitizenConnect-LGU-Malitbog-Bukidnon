#!/usr/bin/env python3

import requests
import sys
from datetime import datetime

class CitizenConnectAPITester:
    def __init__(self, base_url="https://citizenconnect-lgu.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        default_headers = {'Content-Type': 'application/json'}
        if headers:
            default_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=default_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=default_headers, timeout=30)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=default_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                self.test_results.append({'test': name, 'status': 'PASS', 'details': f"Status: {response.status_code}"})
                return True, response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.test_results.append({'test': name, 'status': 'FAIL', 'details': f"Expected {expected_status}, got {response.status_code}"})
                return False, {}

        except requests.exceptions.RequestException as e:
            print(f"❌ Failed - Network Error: {str(e)}")
            self.test_results.append({'test': name, 'status': 'ERROR', 'details': f"Network Error: {str(e)}"})
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "/api/", 200)

    def test_seed_data(self):
        """Test seeding data"""
        return self.run_test("Seed Data", "POST", "/api/seed", 200)

    def test_register_user(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"testuser_{timestamp}@test.com",
            "password": "testpass123",
            "first_name": "Test",
            "last_name": "User",
            "contact_number": "09123456789",
            "address": "Test Address"
        }
        success, response = self.run_test("User Registration", "POST", "/api/auth/register", 201, user_data)
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Registered user: {user_data['email']}")
            return True
        return False

    def test_admin_login(self):
        """Test admin login"""
        admin_data = {
            "email": "admin@malitbog.gov.ph",
            "password": "admin123"
        }
        success, response = self.run_test("Admin Login", "POST", "/api/auth/login", 200, admin_data)
        if success and 'access_token' in response:
            self.admin_token = response['access_token']
            print(f"   Admin login successful")
            return True
        return False

    def test_user_profile(self):
        """Test get user profile"""
        if not self.token:
            print("❌ User profile test skipped - no token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.token}"}
        return self.run_test("Get User Profile", "GET", "/api/auth/me", 200, headers=headers)

    def test_get_officials(self):
        """Test get officials (public endpoint)"""
        return self.run_test("Get Officials", "GET", "/api/officials", 200)

    def test_get_announcements(self):
        """Test get announcements (public endpoint)"""
        return self.run_test("Get Announcements", "GET", "/api/announcements", 200)

    def test_get_announcements_filtered(self):
        """Test get announcements with filters"""
        return self.run_test("Get Featured Announcements", "GET", "/api/announcements?featured=true", 200)

    def test_create_service_request(self):
        """Test creating a service request"""
        if not self.token:
            print("❌ Service request test skipped - no token available")
            return False
        
        request_data = {
            "service_type": "permit",
            "category": "business_permit",
            "subject": "New Business Permit Application",
            "description": "I would like to apply for a new business permit for my small grocery store."
        }
        headers = {"Authorization": f"Bearer {self.token}"}
        success, response = self.run_test("Create Service Request", "POST", "/api/requests", 201, request_data, headers)
        if success:
            self.service_request_id = response.get('id')
            print(f"   Created request with reference: {response.get('reference_number')}")
            return True
        return False

    def test_get_service_requests_user(self):
        """Test get service requests for user"""
        if not self.token:
            print("❌ Get service requests test skipped - no token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.token}"}
        return self.run_test("Get User Service Requests", "GET", "/api/requests", 200, headers=headers)

    def test_get_service_requests_admin(self):
        """Test get all service requests (admin)"""
        if not self.admin_token:
            print("❌ Get all service requests test skipped - no admin token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        return self.run_test("Get All Service Requests (Admin)", "GET", "/api/requests", 200, headers=headers)

    def test_get_stats_user(self):
        """Test get user stats"""
        if not self.token:
            print("❌ Get user stats test skipped - no token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.token}"}
        return self.run_test("Get User Stats", "GET", "/api/stats", 200, headers=headers)

    def test_get_stats_admin(self):
        """Test get admin stats"""
        if not self.admin_token:
            print("❌ Get admin stats test skipped - no admin token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        return self.run_test("Get Admin Stats", "GET", "/api/stats", 200, headers=headers)

    def test_update_service_request(self):
        """Test updating a service request (admin only)"""
        if not self.admin_token or not hasattr(self, 'service_request_id'):
            print("❌ Update service request test skipped - no admin token or request ID available")
            return False
        
        update_data = {
            "status": "processing",
            "admin_remarks": "Request is being reviewed by the appropriate department."
        }
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        endpoint = f"/api/requests/{self.service_request_id}"
        return self.run_test("Update Service Request", "PATCH", endpoint, 200, update_data, headers)

def main():
    print("="*60)
    print("🏛️  CitizenConnect LGU Malitbog Bukidnon Portal - API Tests")
    print("="*60)
    
    # Setup
    tester = CitizenConnectAPITester()
    
    # Run tests in order
    print("\n📋 Running API Tests...")
    
    # Basic connectivity
    tester.test_root_endpoint()
    
    # Seed data (required for officials and announcements)
    tester.test_seed_data()
    
    # Public endpoints
    tester.test_get_officials()
    tester.test_get_announcements()
    tester.test_get_announcements_filtered()
    
    # Authentication tests
    tester.test_register_user()
    tester.test_admin_login()
    
    # Authenticated endpoints
    tester.test_user_profile()
    tester.test_get_stats_user()
    tester.test_get_stats_admin()
    
    # Service requests
    tester.test_create_service_request()
    tester.test_get_service_requests_user()
    tester.test_get_service_requests_admin()
    tester.test_update_service_request()
    
    # Print results
    print("\n" + "="*60)
    print("📊 TEST RESULTS SUMMARY")
    print("="*60)
    
    passed = failed = errors = 0
    for result in tester.test_results:
        if result['status'] == 'PASS':
            passed += 1
        elif result['status'] == 'FAIL':
            failed += 1
        else:
            errors += 1
    
    print(f"✅ Tests Passed: {passed}")
    print(f"❌ Tests Failed: {failed}")
    print(f"⚠️  Errors: {errors}")
    print(f"📋 Total Tests: {tester.tests_run}")
    
    success_rate = (passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"📈 Success Rate: {success_rate:.1f}%")
    
    if failed > 0 or errors > 0:
        print("\n🔍 FAILED/ERROR TEST DETAILS:")
        for result in tester.test_results:
            if result['status'] != 'PASS':
                print(f"   {result['status']}: {result['test']} - {result['details']}")
    
    print("\n" + "="*60)
    
    # Return appropriate exit code
    return 0 if passed == tester.tests_run else 1

if __name__ == "__main__":
    exit_code = main()
    sys.exit(exit_code)