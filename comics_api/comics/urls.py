from django.urls import include, path
from django.views.generic import TemplateView
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r'categorias', views.CategoriaViewSet, basename='categoria')
router.register(r'editoriales', views.EditorialViewSet, basename='editorial')
router.register(r'autores', views.AutorViewSet, basename='autor')
router.register(r'comics', views.ComicViewSet, basename='comic')

urlpatterns = [
    path('', TemplateView.as_view(template_name='index.html'), name='home'),
    path('api/', include(router.urls)),
]
