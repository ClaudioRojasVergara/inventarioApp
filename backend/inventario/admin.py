from django.contrib import admin
from .models import Perfil, Categoria, Producto, MovimientoInventario, Alerta, ConfiguracionSistema


@admin.register(Perfil)
class PerfilAdmin(admin.ModelAdmin):
    list_display = ['user', 'rol', 'telefono', 'creado_en']
    list_filter = ['rol', 'creado_en']
    search_fields = ['user__username', 'user__email', 'telefono']
    readonly_fields = ['creado_en', 'actualizado_en']


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'activo', 'creado_en']
    list_filter = ['activo', 'creado_en']
    search_fields = ['nombre', 'descripcion']
    readonly_fields = ['creado_en', 'actualizado_en']


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ['sku', 'nombre', 'categoria', 'stock_actual', 'stock_minimo', 'precio', 'activo']
    list_filter = ['categoria', 'activo', 'creado_en']
    search_fields = ['sku', 'nombre', 'descripcion']
    readonly_fields = ['creado_por', 'creado_en', 'actualizado_en']
    fieldsets = (
        ('Información Básica', {
            'fields': ('sku', 'nombre', 'descripcion', 'categoria', 'precio')
        }),
        ('Inventario', {
            'fields': ('stock_actual', 'stock_minimo', 'ubicacion')
        }),
        ('Caducidad', {
            'fields': ('fecha_caducidad', 'dias_alerta_caducidad')
        }),
        ('Estado', {
            'fields': ('activo',)
        }),
        ('Información del Sistema', {
            'fields': ('creado_por', 'creado_en', 'actualizado_en'),
            'classes': ('collapse',)
        }),
    )


@admin.register(MovimientoInventario)
class MovimientoInventarioAdmin(admin.ModelAdmin):
    list_display = ['producto', 'tipo', 'cantidad', 'stock_anterior', 'stock_nuevo', 'realizado_por', 'fecha']
    list_filter = ['tipo', 'fecha']
    search_fields = ['producto__nombre', 'producto__sku', 'motivo']
    readonly_fields = ['stock_anterior', 'stock_nuevo', 'realizado_por', 'fecha']
    date_hierarchy = 'fecha'


@admin.register(Alerta)
class AlertaAdmin(admin.ModelAdmin):
    list_display = ['producto', 'tipo', 'leida', 'fecha_creacion']
    list_filter = ['tipo', 'leida', 'fecha_creacion']
    search_fields = ['producto__nombre', 'producto__sku', 'mensaje']
    readonly_fields = ['fecha_creacion', 'fecha_lectura']
    actions = ['marcar_como_leidas']
    
    def marcar_como_leidas(self, request, queryset):
        from django.utils import timezone
        count = queryset.filter(leida=False).update(leida=True, fecha_lectura=timezone.now())
        self.message_user(request, f'{count} alertas marcadas como leídas.')
    marcar_como_leidas.short_description = "Marcar alertas seleccionadas como leídas"


@admin.register(ConfiguracionSistema)
class ConfiguracionSistemaAdmin(admin.ModelAdmin):
    list_display = ['clave', 'valor', 'actualizado_en']
    search_fields = ['clave', 'descripcion']
    readonly_fields = ['actualizado_en']