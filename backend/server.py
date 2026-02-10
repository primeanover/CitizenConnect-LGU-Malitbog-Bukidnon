from fastapi import FastAPI, APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Annotated
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import jwt, JWTError
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'malitbog-citizenconnect-secret-key-2024')
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI(title="CitizenConnect LGU Malitbog Bukidnon Portal")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ===================== MODELS =====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    first_name: str
    last_name: str
    contact_number: Optional[str] = None
    address: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    first_name: str
    last_name: str
    contact_number: Optional[str] = None
    address: Optional[str] = None
    role: str = "citizen"
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class ServiceRequestCreate(BaseModel):
    service_type: str  # permit, certificate, complaint
    category: str  # business_permit, barangay_clearance, birth_certificate, etc.
    subject: str
    description: str
    attachments: Optional[List[str]] = []

class ServiceRequestResponse(BaseModel):
    id: str
    reference_number: str
    user_id: str
    user_name: str
    service_type: str
    category: str
    subject: str
    description: str
    status: str  # pending, processing, approved, rejected, completed
    attachments: List[str] = []
    admin_remarks: Optional[str] = None
    created_at: datetime
    updated_at: datetime

class ServiceRequestUpdate(BaseModel):
    status: Optional[str] = None
    admin_remarks: Optional[str] = None

class OfficialCreate(BaseModel):
    name: str
    position: str
    department: str
    contact_number: Optional[str] = None
    email: Optional[str] = None
    image_url: Optional[str] = None
    order: int = 0

class OfficialResponse(BaseModel):
    id: str
    name: str
    position: str
    department: str
    contact_number: Optional[str] = None
    email: Optional[str] = None
    image_url: Optional[str] = None
    order: int

class AnnouncementCreate(BaseModel):
    title: str
    content: str
    category: str  # news, event, announcement
    image_url: Optional[str] = None
    is_featured: bool = False

class AnnouncementResponse(BaseModel):
    id: str
    title: str
    content: str
    category: str
    image_url: Optional[str] = None
    is_featured: bool
    author_name: str
    created_at: datetime
    updated_at: datetime

# ===================== HELPER FUNCTIONS =====================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(user_id: str, email: str, role: str) -> str:
    expires = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": expires
    }
    return jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)]):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

def generate_reference_number(service_type: str) -> str:
    prefix = {
        "permit": "PRM",
        "certificate": "CRT",
        "complaint": "CMP"
    }.get(service_type, "REQ")
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M")
    random_suffix = str(uuid.uuid4())[:4].upper()
    return f"{prefix}-{timestamp}-{random_suffix}"

# ===================== AUTH ENDPOINTS =====================

@api_router.post("/auth/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate):
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=409, detail="Email already registered")
    
    user_doc = {
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "first_name": user_data.first_name,
        "last_name": user_data.last_name,
        "contact_number": user_data.contact_number,
        "address": user_data.address,
        "role": "citizen",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    access_token = create_access_token(user_id, user_data.email, "citizen")
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse(
            id=user_id,
            email=user_data.email,
            first_name=user_data.first_name,
            last_name=user_data.last_name,
            contact_number=user_data.contact_number,
            address=user_data.address,
            role="citizen",
            created_at=datetime.fromisoformat(user_doc["created_at"])
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email})
    
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, user["email"], user.get("role", "citizen"))
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse(
            id=user_id,
            email=user["email"],
            first_name=user["first_name"],
            last_name=user["last_name"],
            contact_number=user.get("contact_number"),
            address=user.get("address"),
            role=user.get("role", "citizen"),
            created_at=datetime.fromisoformat(user["created_at"])
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"_id": ObjectId(current_user["user_id"])})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=str(user["_id"]),
        email=user["email"],
        first_name=user["first_name"],
        last_name=user["last_name"],
        contact_number=user.get("contact_number"),
        address=user.get("address"),
        role=user.get("role", "citizen"),
        created_at=datetime.fromisoformat(user["created_at"])
    )

# ===================== SERVICE REQUEST ENDPOINTS =====================

@api_router.post("/requests", response_model=ServiceRequestResponse, status_code=status.HTTP_201_CREATED)
async def create_service_request(request_data: ServiceRequestCreate, current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"_id": ObjectId(current_user["user_id"])})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    request_doc = {
        "reference_number": generate_reference_number(request_data.service_type),
        "user_id": current_user["user_id"],
        "user_name": f"{user['first_name']} {user['last_name']}",
        "service_type": request_data.service_type,
        "category": request_data.category,
        "subject": request_data.subject,
        "description": request_data.description,
        "status": "pending",
        "attachments": request_data.attachments or [],
        "admin_remarks": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    result = await db.service_requests.insert_one(request_doc)
    
    return ServiceRequestResponse(
        id=str(result.inserted_id),
        reference_number=request_doc["reference_number"],
        user_id=request_doc["user_id"],
        user_name=request_doc["user_name"],
        service_type=request_doc["service_type"],
        category=request_doc["category"],
        subject=request_doc["subject"],
        description=request_doc["description"],
        status=request_doc["status"],
        attachments=request_doc["attachments"],
        admin_remarks=request_doc["admin_remarks"],
        created_at=datetime.fromisoformat(request_doc["created_at"]),
        updated_at=datetime.fromisoformat(request_doc["updated_at"])
    )

@api_router.get("/requests", response_model=List[ServiceRequestResponse])
async def get_service_requests(current_user: dict = Depends(get_current_user)):
    query = {}
    if current_user.get("role") != "admin":
        query["user_id"] = current_user["user_id"]
    
    requests = await db.service_requests.find(query).sort("created_at", -1).to_list(100)
    
    return [
        ServiceRequestResponse(
            id=str(req["_id"]),
            reference_number=req["reference_number"],
            user_id=req["user_id"],
            user_name=req["user_name"],
            service_type=req["service_type"],
            category=req["category"],
            subject=req["subject"],
            description=req["description"],
            status=req["status"],
            attachments=req.get("attachments", []),
            admin_remarks=req.get("admin_remarks"),
            created_at=datetime.fromisoformat(req["created_at"]),
            updated_at=datetime.fromisoformat(req["updated_at"])
        )
        for req in requests
    ]

@api_router.get("/requests/{request_id}", response_model=ServiceRequestResponse)
async def get_service_request(request_id: str, current_user: dict = Depends(get_current_user)):
    try:
        req = await db.service_requests.find_one({"_id": ObjectId(request_id)})
    except:
        raise HTTPException(status_code=404, detail="Request not found")
    
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    if current_user.get("role") != "admin" and req["user_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return ServiceRequestResponse(
        id=str(req["_id"]),
        reference_number=req["reference_number"],
        user_id=req["user_id"],
        user_name=req["user_name"],
        service_type=req["service_type"],
        category=req["category"],
        subject=req["subject"],
        description=req["description"],
        status=req["status"],
        attachments=req.get("attachments", []),
        admin_remarks=req.get("admin_remarks"),
        created_at=datetime.fromisoformat(req["created_at"]),
        updated_at=datetime.fromisoformat(req["updated_at"])
    )

@api_router.patch("/requests/{request_id}", response_model=ServiceRequestResponse)
async def update_service_request(request_id: str, update_data: ServiceRequestUpdate, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    try:
        req = await db.service_requests.find_one({"_id": ObjectId(request_id)})
    except:
        raise HTTPException(status_code=404, detail="Request not found")
    
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    update_dict = {"updated_at": datetime.now(timezone.utc).isoformat()}
    if update_data.status:
        update_dict["status"] = update_data.status
    if update_data.admin_remarks is not None:
        update_dict["admin_remarks"] = update_data.admin_remarks
    
    await db.service_requests.update_one({"_id": ObjectId(request_id)}, {"$set": update_dict})
    
    req = await db.service_requests.find_one({"_id": ObjectId(request_id)})
    
    return ServiceRequestResponse(
        id=str(req["_id"]),
        reference_number=req["reference_number"],
        user_id=req["user_id"],
        user_name=req["user_name"],
        service_type=req["service_type"],
        category=req["category"],
        subject=req["subject"],
        description=req["description"],
        status=req["status"],
        attachments=req.get("attachments", []),
        admin_remarks=req.get("admin_remarks"),
        created_at=datetime.fromisoformat(req["created_at"]),
        updated_at=datetime.fromisoformat(req["updated_at"])
    )

# ===================== OFFICIALS ENDPOINTS =====================

@api_router.get("/officials", response_model=List[OfficialResponse])
async def get_officials():
    officials = await db.officials.find({}).sort("order", 1).to_list(100)
    
    return [
        OfficialResponse(
            id=str(off["_id"]),
            name=off["name"],
            position=off["position"],
            department=off["department"],
            contact_number=off.get("contact_number"),
            email=off.get("email"),
            image_url=off.get("image_url"),
            order=off.get("order", 0)
        )
        for off in officials
    ]

@api_router.post("/officials", response_model=OfficialResponse, status_code=status.HTTP_201_CREATED)
async def create_official(official_data: OfficialCreate, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    official_doc = {
        "name": official_data.name,
        "position": official_data.position,
        "department": official_data.department,
        "contact_number": official_data.contact_number,
        "email": official_data.email,
        "image_url": official_data.image_url,
        "order": official_data.order
    }
    
    result = await db.officials.insert_one(official_doc)
    
    return OfficialResponse(
        id=str(result.inserted_id),
        **official_data.model_dump()
    )

# ===================== ANNOUNCEMENTS ENDPOINTS =====================

@api_router.get("/announcements", response_model=List[AnnouncementResponse])
async def get_announcements(featured: Optional[bool] = None, category: Optional[str] = None):
    query = {}
    if featured is not None:
        query["is_featured"] = featured
    if category:
        query["category"] = category
    
    announcements = await db.announcements.find(query).sort("created_at", -1).to_list(50)
    
    return [
        AnnouncementResponse(
            id=str(ann["_id"]),
            title=ann["title"],
            content=ann["content"],
            category=ann["category"],
            image_url=ann.get("image_url"),
            is_featured=ann.get("is_featured", False),
            author_name=ann.get("author_name", "Admin"),
            created_at=datetime.fromisoformat(ann["created_at"]),
            updated_at=datetime.fromisoformat(ann["updated_at"])
        )
        for ann in announcements
    ]

@api_router.post("/announcements", response_model=AnnouncementResponse, status_code=status.HTTP_201_CREATED)
async def create_announcement(announcement_data: AnnouncementCreate, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    user = await db.users.find_one({"_id": ObjectId(current_user["user_id"])})
    
    announcement_doc = {
        "title": announcement_data.title,
        "content": announcement_data.content,
        "category": announcement_data.category,
        "image_url": announcement_data.image_url,
        "is_featured": announcement_data.is_featured,
        "author_id": current_user["user_id"],
        "author_name": f"{user['first_name']} {user['last_name']}" if user else "Admin",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    result = await db.announcements.insert_one(announcement_doc)
    
    return AnnouncementResponse(
        id=str(result.inserted_id),
        title=announcement_doc["title"],
        content=announcement_doc["content"],
        category=announcement_doc["category"],
        image_url=announcement_doc["image_url"],
        is_featured=announcement_doc["is_featured"],
        author_name=announcement_doc["author_name"],
        created_at=datetime.fromisoformat(announcement_doc["created_at"]),
        updated_at=datetime.fromisoformat(announcement_doc["updated_at"])
    )

# ===================== STATS ENDPOINTS =====================

@api_router.get("/stats")
async def get_stats(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        # Return user's own stats
        total_requests = await db.service_requests.count_documents({"user_id": current_user["user_id"]})
        pending = await db.service_requests.count_documents({"user_id": current_user["user_id"], "status": "pending"})
        processing = await db.service_requests.count_documents({"user_id": current_user["user_id"], "status": "processing"})
        completed = await db.service_requests.count_documents({"user_id": current_user["user_id"], "status": "completed"})
        
        return {
            "total_requests": total_requests,
            "pending": pending,
            "processing": processing,
            "completed": completed
        }
    
    # Admin stats
    total_users = await db.users.count_documents({})
    total_requests = await db.service_requests.count_documents({})
    pending_requests = await db.service_requests.count_documents({"status": "pending"})
    processing_requests = await db.service_requests.count_documents({"status": "processing"})
    completed_requests = await db.service_requests.count_documents({"status": "completed"})
    total_announcements = await db.announcements.count_documents({})
    
    return {
        "total_users": total_users,
        "total_requests": total_requests,
        "pending_requests": pending_requests,
        "processing_requests": processing_requests,
        "completed_requests": completed_requests,
        "total_announcements": total_announcements
    }

# ===================== SEED DATA ENDPOINT =====================

@api_router.post("/seed")
async def seed_data():
    # Seed officials if empty
    officials_count = await db.officials.count_documents({})
    if officials_count == 0:
        officials = [
            {
                "name": "Hon. Romeo A. Macalintal",
                "position": "Municipal Mayor",
                "department": "Office of the Mayor",
                "contact_number": "(088) 123-4567",
                "email": "mayor@malitbog.gov.ph",
                "image_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
                "order": 1
            },
            {
                "name": "Hon. Maria Santos",
                "position": "Vice Mayor",
                "department": "Office of the Vice Mayor",
                "contact_number": "(088) 123-4568",
                "email": "vicemayor@malitbog.gov.ph",
                "image_url": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
                "order": 2
            },
            {
                "name": "Engr. Juan Dela Cruz",
                "position": "Municipal Engineer",
                "department": "Engineering Office",
                "contact_number": "(088) 123-4569",
                "email": "engineering@malitbog.gov.ph",
                "image_url": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
                "order": 3
            },
            {
                "name": "Dr. Ana Reyes",
                "position": "Municipal Health Officer",
                "department": "Health Office",
                "contact_number": "(088) 123-4570",
                "email": "health@malitbog.gov.ph",
                "image_url": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop",
                "order": 4
            }
        ]
        await db.officials.insert_many(officials)
    
    # Seed announcements if empty
    announcements_count = await db.announcements.count_documents({})
    if announcements_count == 0:
        now = datetime.now(timezone.utc).isoformat()
        announcements = [
            {
                "title": "Tax Amnesty Program Extended",
                "content": "The Municipal Government of Malitbog extends the tax amnesty program until March 31, 2026. Avail of discounts on penalties and surcharges. Visit the Treasurer's Office for more details.",
                "category": "announcement",
                "image_url": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=400&fit=crop",
                "is_featured": True,
                "author_name": "Admin",
                "created_at": now,
                "updated_at": now
            },
            {
                "title": "Brigada Eskwela 2026",
                "content": "Join us in preparing our schools for the upcoming school year. Volunteer work will be held on June 1-7, 2026. All barangays are encouraged to participate.",
                "category": "event",
                "image_url": "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&h=400&fit=crop",
                "is_featured": True,
                "author_name": "Admin",
                "created_at": now,
                "updated_at": now
            },
            {
                "title": "Free Medical Mission",
                "content": "The Municipal Health Office in partnership with NGO partners will conduct a free medical mission on February 15, 2026 at the Municipal Gymnasium. Services include general consultation, dental services, and medicines.",
                "category": "news",
                "image_url": "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=800&h=400&fit=crop",
                "is_featured": False,
                "author_name": "Admin",
                "created_at": now,
                "updated_at": now
            }
        ]
        await db.announcements.insert_many(announcements)
    
    # Create admin user if not exists
    admin = await db.users.find_one({"email": "admin@malitbog.gov.ph"})
    if not admin:
        admin_doc = {
            "email": "admin@malitbog.gov.ph",
            "password": hash_password("admin123"),
            "first_name": "System",
            "last_name": "Administrator",
            "contact_number": "(088) 123-4567",
            "address": "Municipal Hall, Malitbog, Bukidnon",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_doc)
    
    return {"message": "Seed data created successfully"}

@api_router.get("/")
async def root():
    return {"message": "CitizenConnect LGU Malitbog Bukidnon Portal API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
