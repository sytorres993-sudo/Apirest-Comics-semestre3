from django.contrib import admin

from .models import Autor, Categoria, Comic, Editorial


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('nombre',)
    search_fields = ('nombre',)


@admin.register(Editorial)
class EditorialAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'pais', 'anio_fundacion')
    search_fields = ('nombre', 'pais')


@admin.register(Autor)
class AutorAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'fecha_nacimiento')
    search_fields = ('nombre',)


@admin.register(Comic)
class ComicAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'numero', 'editorial', 'categoria', 'precio', 'stock')
    list_filter = ('categoria', 'editorial', 'condicion')
    search_fields = ('titulo', 'autor__nombre')
