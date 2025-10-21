from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from .models import Perfil, Categoria, Producto, MovimientoInventario, Alerta, ConfiguracionSistema


class PerfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Perfil
        fields = ['id', 'rol', 'telefono', 'creado_en', 'actualizado_en']
        read_only_fields = ['id', 'creado_en', 'actualizado_en']


class UserSerializer(serializers.ModelSerializer):
    perfil = PerfilSerializer(required=False)
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'password', 'perfil', 'is_active', 'date_joined']
        read_only_fields = ['id', 'date_joined']
        extra_kwargs = {
            'email': {'required': True},
            'first_name': {'required': True},
            'last_name': {'required': True},
        }
    
    def create(self, validated_data):
        perfil_data = validated_data.pop('perfil', {})
        validated_data['password'] = make_password(validated_data['password'])
        user = User.objects.create(**validated_data)
        Perfil.objects.create(user=user, **perfil_data)
        return user
    
    def update(self, instance, validated_data):
        perfil_data = validated_data.pop('perfil', {})
        
        if 'password' in validated_data:
            validated_data['password'] = make_password(validated_data['password'])
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        if perfil_data and hasattr(instance, 'perfil'):
            perfil = instance.perfil
            for attr, value in perfil_data.items():
                setattr(perfil, attr, value)
            perfil.save()
        
        return instance


class CategoriaSerializer(serializers.ModelSerializer):
    productos_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'descripcion', 'activo', 'productos_count', 'creado_en', 'actualizado_en']
        read_only_fields = ['id', 'creado_en', 'actualizado_en']
    
    def get_productos_count(self, obj):
        return obj.productos.filter(activo=True).count()


class ProductoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    creado_por_nombre = serializers.CharField(source='creado_por.get_full_name', read_only=True)
    stock_bajo = serializers.BooleanField(read_only=True)
    proximo_a_caducar = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Producto
        fields = [
            'id', 'sku', 'nombre', 'descripcion', 'categoria', 'categoria_nombre',
            'precio', 'stock_actual', 'stock_minimo', 'ubicacion',
            'fecha_caducidad', 'dias_alerta_caducidad', 'activo',
            'creado_por', 'creado_por_nombre', 'stock_bajo', 'proximo_a_caducar',
            'creado_en', 'actualizado_en'
        ]
        read_only_fields = ['id', 'stock_actual', 'creado_por', 'creado_en', 'actualizado_en']
    
    def validate_sku(self, value):
        """Valida que el SKU sea único"""
        instance = self.instance
        if instance is None:
            if Producto.objects.filter(sku=value).exists():
                raise serializers.ValidationError("Ya existe un producto con este SKU.")
        else:
            if Producto.objects.filter(sku=value).exclude(pk=instance.pk).exists():
                raise serializers.ValidationError("Ya existe un producto con este SKU.")
        return value.upper()
    
    def validate_precio(self, value):
        """Valida que el precio sea mayor a 0"""
        if value <= 0:
            raise serializers.ValidationError("El precio debe ser mayor a cero.")
        return value
    
    def validate_stock_minimo(self, value):
        """Valida que el stock mínimo sea mayor o igual a 0"""
        if value < 0:
            raise serializers.ValidationError("El stock mínimo no puede ser negativo.")
        return value


class MovimientoInventarioSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_sku = serializers.CharField(source='producto.sku', read_only=True)
    realizado_por_nombre = serializers.CharField(source='realizado_por.get_full_name', read_only=True)
    
    class Meta:
        model = MovimientoInventario
        fields = [
            'id', 'producto', 'producto_nombre', 'producto_sku', 'tipo',
            'cantidad', 'stock_anterior', 'stock_nuevo', 'motivo', 'observaciones',
            'realizado_por', 'realizado_por_nombre', 'fecha'
        ]
        read_only_fields = ['id', 'stock_anterior', 'stock_nuevo', 'realizado_por', 'fecha']
    
    def validate_cantidad(self, value):
        """Valida que la cantidad sea mayor a 0"""
        if value <= 0:
            raise serializers.ValidationError("La cantidad debe ser mayor a cero.")
        return value
    
    def validate(self, data):
        """Validaciones adicionales del movimiento"""
        if data['tipo'] == 'EGRESO':
            producto = data['producto']
            cantidad = data['cantidad']
            if producto.stock_actual < cantidad:
                raise serializers.ValidationError({
                    'cantidad': f"No hay suficiente stock. Stock disponible: {producto.stock_actual}"
                })
        return data
    
    def create(self, validated_data):
        producto = validated_data['producto']
        tipo = validated_data['tipo']
        cantidad = validated_data['cantidad']
        
        # Guardar stock anterior
        validated_data['stock_anterior'] = producto.stock_actual
        
        # Actualizar stock
        if tipo == 'INGRESO':
            producto.stock_actual += cantidad
        else:  # EGRESO
            producto.stock_actual -= cantidad
        
        producto.save()
        
        # Guardar stock nuevo
        validated_data['stock_nuevo'] = producto.stock_actual
        
        movimiento = MovimientoInventario.objects.create(**validated_data)
        
        # Verificar alertas después del movimiento
        self._verificar_alertas(producto)
        
        return movimiento
    
    def _verificar_alertas(self, producto):
        """Verifica y crea alertas si es necesario"""
        # Alerta de stock bajo
        if producto.stock_bajo:
            Alerta.objects.get_or_create(
                producto=producto,
                tipo='STOCK_BAJO',
                leida=False,
                defaults={
                    'mensaje': f"El producto {producto.nombre} tiene stock bajo. Stock actual: {producto.stock_actual}, Stock mínimo: {producto.stock_minimo}"
                }
            )
        
        # Alerta de caducidad
        if producto.proximo_a_caducar:
            from django.utils import timezone
            dias_restantes = (producto.fecha_caducidad - timezone.now().date()).days
            Alerta.objects.get_or_create(
                producto=producto,
                tipo='CADUCIDAD',
                leida=False,
                defaults={
                    'mensaje': f"El producto {producto.nombre} está próximo a caducar. Días restantes: {dias_restantes}"
                }
            )


class AlertaSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_sku = serializers.CharField(source='producto.sku', read_only=True)
    
    class Meta:
        model = Alerta
        fields = [
            'id', 'producto', 'producto_nombre', 'producto_sku',
            'tipo', 'mensaje', 'leida', 'fecha_creacion', 'fecha_lectura'
        ]
        read_only_fields = ['id', 'fecha_creacion', 'fecha_lectura']


class ConfiguracionSistemaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConfiguracionSistema
        fields = ['id', 'clave', 'valor', 'descripcion', 'actualizado_en']
        read_only_fields = ['id', 'actualizado_en']