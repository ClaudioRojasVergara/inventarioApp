from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.db.models import Q, Sum, Count, F
from django_filters.rest_framework import DjangoFilterBackend
from .models import Perfil, Categoria, Producto, MovimientoInventario, Alerta, ConfiguracionSistema
from .serializers import (
    UserSerializer, PerfilSerializer, CategoriaSerializer,
    ProductoSerializer, MovimientoInventarioSerializer,
    AlertaSerializer, ConfiguracionSistemaSerializer
)
from .permissions import IsAdminUser, IsAdminOrReadOnly


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Vista de login que retorna tokens JWT"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response(
            {'error': 'Usuario y contraseña son requeridos'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user = authenticate(username=username, password=password)
    
    if user is not None:
        if not user.is_active:
            return Response(
                {'error': 'Usuario inactivo'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserSerializer(user).data
        })
    else:
        return Response(
            {'error': 'Credenciales inválidas'},
            status=status.HTTP_401_UNAUTHORIZED
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    """Vista de registro de nuevos usuarios"""
    serializer = UserSerializer(data=request.data)
    
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'message': 'Usuario creado exitosamente',
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_view(request):
    """Retorna información del usuario actual"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


class UserViewSet(viewsets.ModelViewSet):
    """ViewSet para gestión de usuarios (solo administradores)"""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering_fields = ['username', 'date_joined']
    ordering = ['-date_joined']
    
    @action(detail=True, methods=['post'])
    def cambiar_estado(self, request, pk=None):
        """Activa o desactiva un usuario"""
        user = self.get_object()
        user.is_active = not user.is_active
        user.save()
        return Response({
            'message': f"Usuario {'activado' if user.is_active else 'desactivado'} exitosamente",
            'is_active': user.is_active
        })


class CategoriaViewSet(viewsets.ModelViewSet):
    """ViewSet para gestión de categorías"""
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'descripcion']
    ordering_fields = ['nombre', 'creado_en']
    ordering = ['nombre']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        activo = self.request.query_params.get('activo')
        if activo is not None:
            queryset = queryset.filter(activo=activo.lower() == 'true')
        return queryset


class ProductoViewSet(viewsets.ModelViewSet):
    """ViewSet para gestión de productos"""
    queryset = Producto.objects.select_related('categoria', 'creado_por').all()
    serializer_class = ProductoSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['categoria', 'activo']
    search_fields = ['sku', 'nombre', 'descripcion']
    ordering_fields = ['nombre', 'stock_actual', 'precio', 'fecha_caducidad', 'creado_en']
    ordering = ['nombre']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filtro por stock bajo
        stock_bajo = self.request.query_params.get('stock_bajo')
        if stock_bajo == 'true':
            queryset = queryset.filter(stock_actual__lte=F('stock_minimo'))
        
        return queryset
    
    def perform_create(self, serializer):
        serializer.save(creado_por=self.request.user)
    
    @action(detail=False, methods=['get'])
    def estadisticas(self, request):
        """Retorna estadísticas generales de productos"""
        total_productos = Producto.objects.filter(activo=True).count()
        total_stock = Producto.objects.filter(activo=True).aggregate(
            total=Sum('stock_actual')
        )['total'] or 0
        
        productos_stock_bajo = Producto.objects.filter(
            activo=True,
            stock_actual__lte=F('stock_minimo')
        ).count()
        
        from django.utils import timezone
        productos_proximos_caducar = len([
            p for p in Producto.objects.filter(activo=True)
            if p.proximo_a_caducar
        ])
        
        return Response({
            'total_productos': total_productos,
            'total_stock': total_stock,
            'productos_stock_bajo': productos_stock_bajo,
            'productos_proximos_caducar': productos_proximos_caducar
        })


class MovimientoInventarioViewSet(viewsets.ModelViewSet):
    """ViewSet para gestión de movimientos de inventario"""
    queryset = MovimientoInventario.objects.select_related('producto', 'realizado_por').all()
    serializer_class = MovimientoInventarioSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['producto', 'tipo']
    search_fields = ['producto__nombre', 'producto__sku', 'motivo']
    ordering_fields = ['fecha']
    ordering = ['-fecha']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filtro por rango de fechas
        fecha_desde = self.request.query_params.get('fecha_desde')
        fecha_hasta = self.request.query_params.get('fecha_hasta')
        
        if fecha_desde:
            queryset = queryset.filter(fecha__gte=fecha_desde)
        if fecha_hasta:
            queryset = queryset.filter(fecha__lte=fecha_hasta)
        
        return queryset
    
    def perform_create(self, serializer):
        serializer.save(realizado_por=self.request.user)
    
    @action(detail=False, methods=['get'])
    def estadisticas(self, request):
        """Retorna estadísticas de movimientos"""
        from django.utils import timezone
        from datetime import timedelta
        
        hoy = timezone.now().date()
        hace_30_dias = hoy - timedelta(days=30)
        
        ingresos_mes = MovimientoInventario.objects.filter(
            tipo='INGRESO',
            fecha__gte=hace_30_dias
        ).aggregate(total=Sum('cantidad'))['total'] or 0
        
        egresos_mes = MovimientoInventario.objects.filter(
            tipo='EGRESO',
            fecha__gte=hace_30_dias
        ).aggregate(total=Sum('cantidad'))['total'] or 0
        
        return Response({
            'ingresos_ultimos_30_dias': ingresos_mes,
            'egresos_ultimos_30_dias': egresos_mes,
            'diferencia': ingresos_mes - egresos_mes
        })


class AlertaViewSet(viewsets.ModelViewSet):
    """ViewSet para gestión de alertas"""
    queryset = Alerta.objects.select_related('producto').all()
    serializer_class = AlertaSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['tipo', 'leida']
    ordering_fields = ['fecha_creacion']
    ordering = ['-fecha_creacion']
    
    @action(detail=True, methods=['post'])
    def marcar_leida(self, request, pk=None):
        """Marca una alerta como leída"""
        alerta = self.get_object()
        alerta.marcar_como_leida()
        return Response({
            'message': 'Alerta marcada como leída',
            'alerta': AlertaSerializer(alerta).data
        })
    
    @action(detail=False, methods=['post'])
    def marcar_todas_leidas(self, request):
        """Marca todas las alertas como leídas"""
        from django.utils import timezone
        alertas_no_leidas = Alerta.objects.filter(leida=False)
        count = alertas_no_leidas.count()
        alertas_no_leidas.update(leida=True, fecha_lectura=timezone.now())
        return Response({
            'message': f'{count} alertas marcadas como leídas'
        })
    
    @action(detail=False, methods=['get'])
    def no_leidas(self, request):
        """Retorna solo las alertas no leídas"""
        alertas = self.get_queryset().filter(leida=False)
        serializer = self.get_serializer(alertas, many=True)
        return Response(serializer.data)


class ConfiguracionSistemaViewSet(viewsets.ModelViewSet):
    """ViewSet para gestión de configuraciones del sistema"""
    queryset = ConfiguracionSistema.objects.all()
    serializer_class = ConfiguracionSistemaSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    filter_backends = [filters.SearchFilter]
    search_fields = ['clave', 'descripcion']


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_view(request):
    """Vista del dashboard con información resumida"""
    from django.utils import timezone
    
    # Estadísticas de productos
    total_productos = Producto.objects.filter(activo=True).count()
    total_categorias = Categoria.objects.filter(activo=True).count()
    
    productos_stock_bajo = Producto.objects.filter(
        activo=True,
        stock_actual__lte=F('stock_minimo')
    ).count()
    
    productos_proximos_caducar = len([
        p for p in Producto.objects.filter(activo=True)
        if p.proximo_a_caducar
    ])
    
    # Alertas no leídas
    alertas_no_leidas = Alerta.objects.filter(leida=False).count()
    
    # Movimientos recientes (últimos 7 días)
    from datetime import timedelta
    hace_7_dias = timezone.now() - timedelta(days=7)
    
    movimientos_recientes = MovimientoInventario.objects.filter(
        fecha__gte=hace_7_dias
    ).count()
    
    ingresos_recientes = MovimientoInventario.objects.filter(
        tipo='INGRESO',
        fecha__gte=hace_7_dias
    ).aggregate(total=Sum('cantidad'))['total'] or 0
    
    egresos_recientes = MovimientoInventario.objects.filter(
        tipo='EGRESO',
        fecha__gte=hace_7_dias
    ).aggregate(total=Sum('cantidad'))['total'] or 0
    
    # Productos más movidos
    productos_mas_movidos = MovimientoInventario.objects.values(
        'producto__nombre', 'producto__sku'
    ).annotate(
        total_movimientos=Count('id')
    ).order_by('-total_movimientos')[:5]
    
    return Response({
        'productos': {
            'total': total_productos,
            'stock_bajo': productos_stock_bajo,
            'proximos_caducar': productos_proximos_caducar
        },
        'categorias': {
            'total': total_categorias
        },
        'alertas': {
            'no_leidas': alertas_no_leidas
        },
        'movimientos': {
            'total_ultimos_7_dias': movimientos_recientes,
            'ingresos_ultimos_7_dias': ingresos_recientes,
            'egresos_ultimos_7_dias': egresos_recientes
        },
        'productos_mas_movidos': list(productos_mas_movidos)
    })