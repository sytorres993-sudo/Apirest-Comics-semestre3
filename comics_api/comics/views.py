from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from .models import Autor, Categoria, Comic, Editorial
from .serializers import (
    AutorSerializer,
    CategoriaSerializer,
    ComicDetailSerializer,
    ComicListSerializer,
    ComicWriteSerializer,
    EditorialSerializer,
)


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre']
    ordering_fields = ['nombre']


class EditorialViewSet(viewsets.ModelViewSet):
    queryset = Editorial.objects.all()
    serializer_class = EditorialSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'pais']
    ordering_fields = ['nombre', 'anio_fundacion']


class AutorViewSet(viewsets.ModelViewSet):
    queryset = Autor.objects.all()
    serializer_class = AutorSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre']
    ordering_fields = ['nombre', 'fecha_nacimiento']


class ComicViewSet(viewsets.ModelViewSet):
    queryset = Comic.objects.select_related('autor', 'editorial', 'categoria')
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ['categoria', 'editorial', 'autor', 'condicion', 'stock']
    search_fields = ['titulo', 'autor__nombre', 'editorial__nombre', 'descripcion']
    ordering_fields = ['titulo', 'precio', 'fecha_publicacion', 'stock']

    def get_serializer_class(self):
        if self.action == 'list':
            return ComicListSerializer
        if self.action in ('retrieve',):
            return ComicDetailSerializer
        return ComicWriteSerializer
