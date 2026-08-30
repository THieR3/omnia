from app.routes.products import products_bp
from app.routes.orders import orders_bp
from app.routes.payments import payments_bp
from app.routes.buyers import buyers_bp
from app.routes.users import users_bp
from app.routes.auth import auth_bp


def register_routes(app):
    app.register_blueprint(products_bp)
    app.register_blueprint(orders_bp)
    app.register_blueprint(payments_bp)
    app.register_blueprint(buyers_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(auth_bp)
