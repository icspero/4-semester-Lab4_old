from sqlalchemy import Column, Date, Integer, String, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship, declarative_base
from datetime import datetime
from datetime import date

Base = declarative_base()

class Role(Base):
    __tablename__ = "roles"
    role_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True)

    staff = relationship("Staff", back_populates="role")


class Staff(Base):
    __tablename__ = "staff"
    staff_id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(30))
    middle_name = Column(String(30))
    last_name = Column(String(30))
    phone_number = Column(String(30))
    login = Column(String(30), unique=True)
    password = Column(String(128))
    role_id = Column(Integer, ForeignKey("roles.role_id"))

    role = relationship("Role", back_populates="staff")
    doctor_patients = relationship("DoctorPatient", back_populates="doctor")
    access_logs = relationship("AccessLog", back_populates="doctor")


class PatientVisitor(Base):
    __tablename__ = "patientvisitor"
    visitor_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100))
    phone_number = Column(String(30))
    is_patient = Column(Boolean, default=True)
    date_registration = Column(Date, default=date.today, nullable=False)

    medical_cards = relationship("MedicalCard", back_populates="patient")
    doctor_links = relationship("DoctorPatient", back_populates="patient")


class MedicalCard(Base):
    __tablename__ = "medicalcard"
    card_id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patientvisitor.visitor_id"))
    diagnosis = Column(String(200))
    treatment_plan = Column(String(200))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("PatientVisitor", back_populates="medical_cards")
    access_logs = relationship("AccessLog", back_populates="card")


class DoctorPatient(Base):
    __tablename__ = "doctorpatient"
    doctor_id = Column(Integer, ForeignKey("staff.staff_id"), primary_key=True)
    patient_id = Column(Integer, ForeignKey("patientvisitor.visitor_id"), primary_key=True)

    doctor = relationship("Staff", back_populates="doctor_patients")
    patient = relationship("PatientVisitor", back_populates="doctor_links")


class AccessLog(Base):
    __tablename__ = "accesslog"
    log_id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("staff.staff_id"))
    card_id = Column(Integer, ForeignKey("medicalcard.card_id"))
    access_time = Column(DateTime)
    access_type = Column(String(10))  # 'view' или 'edit'

    doctor = relationship("Staff", back_populates="access_logs")
    card = relationship("MedicalCard", back_populates="access_logs")
