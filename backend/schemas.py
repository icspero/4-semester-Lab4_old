from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum

class AccessType(str, Enum):
    view = "view"
    edit = "edit"

class User(BaseModel):
    login: str

class DoctorPatientLink(BaseModel):
    doctor_id: int
    patient_id: int

    class Config:
        from_attributes = True

class RoleBase(BaseModel):
    name: str

class RoleCreate(RoleBase):
    pass

class RoleOut(RoleBase):
    role_id: int

    class Config:
        from_attributes = True

class StaffBase(BaseModel):
    first_name: str
    middle_name: str
    last_name: Optional[str] = None
    phone_number: str
    login: str
    role_id: int

class StaffCreate(StaffBase):
    password: str

class StaffOut(StaffBase):
    staff_id: int
    role: RoleOut

    class Config:
        from_attributes = True

class PatientVisitorBase(BaseModel):
    full_name: str
    phone_number: str
    is_patient: bool = True
    date_registration: datetime

class PatientVisitorCreate(PatientVisitorBase):
    pass

class PatientVisitorOut(PatientVisitorBase):
    visitor_id: int

    class Config:
        from_attributes = True

class MedicalCardBase(BaseModel):
    patient_id: int
    diagnosis: str
    treatment_plan: str

class MedicalCardCreate(MedicalCardBase):
    pass

class MedicalCardOut(MedicalCardBase):
    card_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AccessLogBase(BaseModel):
    doctor_id: int
    card_id: int
    access_time: datetime
    access_type: AccessType

class AccessLogCreate(AccessLogBase):
    pass

class AccessLogOut(AccessLogBase):
    log_id: int

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    login: Optional[str] = None
