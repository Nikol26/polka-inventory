"""SQLAlchemy ORM: модель товара и независимый от HTTP репозиторий."""
from pathlib import Path

from sqlalchemy import CheckConstraint, Integer, String, URL, create_engine, func, select, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker


class Base(DeclarativeBase):
    pass


class Product(Base):
    """Схема совместима с таблицей products из предыдущей версии проекта."""

    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint("length(trim(name)) BETWEEN 1 AND 120"),
        CheckConstraint("quantity >= 0"),
        CheckConstraint("price_kopecks >= 0"),
        {"sqlite_autoincrement": True},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    quantity: Mapped[int] = mapped_column(Integer)
    price_kopecks: Mapped[int] = mapped_column(Integer)
    updated_at: Mapped[str] = mapped_column(
        String,
        server_default=text("(strftime('%Y-%m-%dT%H:%M:%fZ','now'))"),
        onupdate=func.strftime("%Y-%m-%dT%H:%M:%fZ", "now"),
    )


class ProductNotFound(Exception):
    """Товара с таким ID нет в базе."""


class ProductRepository:
    def __init__(self, database):
        self.database = Path(database)
        self.database.parent.mkdir(parents=True, exist_ok=True)
        self.engine = create_engine(
            URL.create("sqlite", database=str(self.database.resolve())),
            connect_args={"check_same_thread": False, "timeout": 10},
        )
        Base.metadata.create_all(self.engine)
        self.sessions = sessionmaker(bind=self.engine)

    def close(self):
        self.engine.dispose()

    @staticmethod
    def present(product):
        return {
            "id": product.id,
            "name": product.name,
            "quantity": product.quantity,
            "price": f"{product.price_kopecks // 100}.{product.price_kopecks % 100:02}",
            "updatedAt": product.updated_at,
        }

    @staticmethod
    def find(session, product_id):
        product = session.get(Product, product_id)
        if product is None:
            raise ProductNotFound(product_id)
        return product

    def list(self):
        with self.sessions() as session:
            products = session.scalars(select(Product).order_by(Product.id.desc()))
            return [self.present(product) for product in products]

    def get(self, product_id):
        with self.sessions() as session:
            return self.present(self.find(session, product_id))

    def create(self, name, quantity, price_kopecks):
        with self.sessions.begin() as session:
            product = Product(name=name, quantity=quantity, price_kopecks=price_kopecks)
            session.add(product)
            session.flush()
            session.refresh(product)
            return self.present(product)

    def update(self, product_id, name, quantity, price_kopecks):
        with self.sessions.begin() as session:
            product = self.find(session, product_id)
            product.name = name
            product.quantity = quantity
            product.price_kopecks = price_kopecks
            session.flush()
            session.refresh(product)
            return self.present(product)

    def delete(self, product_id):
        with self.sessions.begin() as session:
            session.delete(self.find(session, product_id))
