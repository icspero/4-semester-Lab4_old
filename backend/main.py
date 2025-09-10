from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import SessionLocal, engine
from models import Base, Role, Staff, PatientVisitor, MedicalCard, AccessLog, DoctorPatient
from schemas import *
from auth import get_db, verify_user, create_access_token, get_current_user, hash_password

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/roles", response_model=RoleOut)
def create_role(role: RoleCreate, db: Session = Depends(get_db)):
    db_obj = Role(**role.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/roles", response_model=list[RoleOut])
def get_roles(db: Session = Depends(get_db)):
    return db.query(Role).all()

@app.get("/roles/{role_id}", response_model=RoleOut)
def get_role(role_id: int, db: Session = Depends(get_db)):
    role = db.query(Role).filter(Role.role_id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Роль не найдена")
    return role

@app.put("/roles/{role_id}", response_model=RoleOut)
def update_role(role_id: int, updated: RoleCreate, db: Session = Depends(get_db)):
    role = db.query(Role).filter(Role.role_id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Роль не найдена")
    for key, value in updated.dict().items():
        setattr(role, key, value)
    db.commit()
    db.refresh(role)
    return role

@app.delete("/roles/{role_id}", status_code=204)
def delete_role(role_id: int, db: Session = Depends(get_db)):
    role = db.query(Role).filter(Role.role_id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Роль не найдена")
    db.delete(role)
    db.commit()

@app.post("/register", response_model=StaffOut, status_code=201)
def register(user: StaffCreate, db: Session = Depends(get_db)):
    print("Получен login:", user.login)
    existing_user = db.query(Staff).filter(Staff.login == user.login).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Пользователь уже существует")

    user_data = user.dict()
    user_data["password"] = hash_password(user.password)
    db_user = Staff(**user_data)
    db.add(db_user)

    role = db.query(Role).filter(Role.role_id == user.role_id).first()
    if role and role.name == "patient":
        
        existing_patient = db.query(PatientVisitor).filter(
            PatientVisitor.phone_number == user.phone_number
        ).first()
        if existing_patient:
            raise HTTPException(status_code=400, detail="Пациент с таким телефоном уже существует")

        patient = PatientVisitor(
            full_name=f"{user.last_name} {user.first_name} {user.middle_name}",
            phone_number=user.phone_number,
            is_patient=True
        )
        db.add(patient)

    db.commit()
    db.refresh(db_user)

    return db_user

@app.post("/token", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = verify_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=400, detail="Неверный логин или пароль")
    access_token = create_access_token(data={"sub": user.login})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=StaffOut)
def read_users_me(current_user: Staff = Depends(get_current_user)):
    return current_user

@app.get("/staff", response_model=list[StaffOut])
def get_all_staff(db: Session = Depends(get_db)):
    return db.query(Staff).join(Role).filter(Role.name != "patient").all()

@app.get("/staff/{staff_id}", response_model=StaffOut)
def get_staff_by_id(staff_id: int, db: Session = Depends(get_db)):
    staff = db.query(Staff).filter(Staff.staff_id == staff_id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Сотрудник не найден")
    return staff

@app.delete("/staff/{staff_id}", status_code=204)
def delete_staff(staff_id: int, db: Session = Depends(get_db)):
    staff = db.query(Staff).filter(Staff.staff_id == staff_id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Сотрудник не найден")
    db.delete(staff)
    db.commit()

@app.post("/visitors", response_model=PatientVisitorOut, status_code=201)
def create_visitor(item: PatientVisitorCreate, db: Session = Depends(get_db)):
    db_obj = PatientVisitor(**item.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/visitors", response_model=list[PatientVisitorOut])
def get_visitors(db: Session = Depends(get_db)):
    return db.query(PatientVisitor).all()

@app.get("/visitors/{visitor_id}", response_model=PatientVisitorOut)
def get_visitor_by_id(visitor_id: int, db: Session = Depends(get_db)):
    visitor = db.query(PatientVisitor).filter(PatientVisitor.visitor_id == visitor_id).first()
    if not visitor:
        raise HTTPException(status_code=404, detail="Посетитель не найден")
    return visitor

@app.delete("/visitors/{visitor_id}", status_code=204)
def delete_visitor(visitor_id: int, db: Session = Depends(get_db)):
    visitor = db.query(PatientVisitor).filter(PatientVisitor.visitor_id == visitor_id).first()
    if not visitor:
        raise HTTPException(status_code=404, detail="Посетитель не найден")
    db.delete(visitor)
    db.commit()

@app.post("/medicalcards", response_model=MedicalCardOut, status_code=201)
def create_card(item: MedicalCardCreate, db: Session = Depends(get_db)):
    db_obj = MedicalCard(**item.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.put("/medicalcards/{card_id}", response_model=MedicalCardOut)
def update_card(card_id: int, update: MedicalCardCreate, db: Session = Depends(get_db)):
    card = db.query(MedicalCard).filter(MedicalCard.card_id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Медкарта не найдена")

    for key, value in update.dict().items():
        setattr(card, key, value)

    card.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(card)
    return card

@app.get("/medicalcards", response_model=list[MedicalCardOut])
def get_cards(db: Session = Depends(get_db)):
    return db.query(MedicalCard).all()

@app.get("/medicalcards/{card_id}", response_model=MedicalCardOut)
def get_card_by_id(card_id: int, db: Session = Depends(get_db)):
    card = db.query(MedicalCard).filter(MedicalCard.card_id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Медкарта не найдена")
    return card

@app.delete("/medicalcards/{card_id}", status_code=204)
def delete_card(card_id: int, db: Session = Depends(get_db)):
    card = db.query(MedicalCard).filter(MedicalCard.card_id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Медкарта не найдена")
    db.delete(card)
    db.commit()

@app.post("/accesslogs", response_model=AccessLogOut, status_code=201)
def create_log(item: AccessLogCreate, db: Session = Depends(get_db)):
    db_obj = AccessLog(**item.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/accesslogs", response_model=list[AccessLogOut])
def get_logs(db: Session = Depends(get_db)):
    return db.query(AccessLog).all()

@app.post("/doctorpatient", status_code=201)
def add_doctor_patient_link(item: DoctorPatientLink, db: Session = Depends(get_db)):
    db_obj = DoctorPatient(**item.dict())
    db.add(db_obj)
    db.commit()
    return {"detail": "Связь добавлена"}

@app.delete("/doctorpatient", status_code=204)
def delete_doctor_patient_link(item: DoctorPatientLink, db: Session = Depends(get_db)):
    obj = db.query(DoctorPatient).filter_by(**item.dict()).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Связь не найдена")
    db.delete(obj)
    db.commit()

@app.get("/doctorpatient", response_model=list[DoctorPatientLink])
def get_doctor_patient_links(db: Session = Depends(get_db)):
    return db.query(DoctorPatient).all()
