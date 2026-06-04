from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import engine, get_db
from app import models, schemas
from app.routers import products, customers, orders

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Inventory & Order Management API",
    description="Manages products, customers, orders, and inventory tracking.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "Inventory API is running"}


@app.get("/dashboard/stats", response_model=schemas.DashboardStats, tags=["Dashboard"])
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_products = db.query(func.count(models.Product.id)).scalar()
    total_customers = db.query(func.count(models.Customer.id)).scalar()
    total_orders = db.query(func.count(models.Order.id)).scalar()
    low_stock_products = db.query(func.count(models.Product.id)).filter(models.Product.stock_quantity <= 5).scalar()
    pending_orders = db.query(func.count(models.Order.id)).filter(models.Order.status == models.OrderStatus.pending).scalar()
    total_revenue = db.query(func.sum(models.Order.total_amount)).filter(
        models.Order.status != models.OrderStatus.cancelled
    ).scalar() or 0.0

    return schemas.DashboardStats(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        low_stock_products=low_stock_products,
        pending_orders=pending_orders,
        total_revenue=round(total_revenue, 2),
    )
