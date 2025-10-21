"""
URL configuration for inventarioProject project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from inventario import views

# Router para los ViewSets
router = DefaultRouter()
router.register(r'usuarios', views.UserViewSet, basename='usuario')
router.register(r'categorias', views.CategoriaViewSet, basename='categoria')
router.register(r'productos', views.ProductoViewSet, basename='producto')
router.register(r'movimientos', views.MovimientoInventarioViewSet, basename='movimiento')
router.register(r'alertas', views.AlertaViewSet, basename='alerta')
router.register(r'configuraciones', views.ConfiguracionSistemaViewSet, basename='configuracion')

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Autenticación
    path('api/auth/login/', views.login_view, name='login'),
    path('api/auth/register/', views.register_view, name='register'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/user/', views.current_user_view, name='current_user'),
    
    # Dashboard
    path('api/dashboard/', views.dashboard_view, name='dashboard'),
    
    # API REST
    path('api/', include(router.urls)),
]