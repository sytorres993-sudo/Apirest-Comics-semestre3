from rest_framework import serializers

from .models import Autor, Categoria, Comic, Editorial


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'descripcion']


class EditorialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Editorial
        fields = ['id', 'nombre', 'pais', 'anio_fundacion']


class AutorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Autor
        fields = ['id', 'nombre', 'biografia', 'fecha_nacimiento']


class ComicListSerializer(serializers.ModelSerializer):
    autor = serializers.CharField(source='autor.nombre', read_only=True)
    editorial = serializers.CharField(source='editorial.nombre', read_only=True)
    categoria = serializers.CharField(source='categoria.nombre', read_only=True)

    class Meta:
        model = Comic
        fields = [
            'id', 'titulo', 'numero', 'autor', 'editorial', 'categoria',
            'condicion', 'precio', 'stock', 'fecha_publicacion', 'portada_url',
        ]


class ComicDetailSerializer(serializers.ModelSerializer):
    autor = AutorSerializer(read_only=True)
    editorial = EditorialSerializer(read_only=True)
    categoria = CategoriaSerializer(read_only=True)

    class Meta:
        model = Comic
        fields = [
            'id', 'titulo', 'numero', 'autor', 'editorial', 'categoria',
            'condicion', 'precio', 'stock', 'fecha_publicacion',
            'portada_url', 'descripcion', 'creado_en', 'actualizado_en',
        ]


class ComicWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comic
        fields = [
            'id', 'titulo', 'numero', 'autor', 'editorial', 'categoria',
            'condicion', 'precio', 'stock', 'fecha_publicacion',
            'portada_url', 'descripcion',
        ]
