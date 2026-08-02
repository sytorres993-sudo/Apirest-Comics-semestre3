from django.db import models


class Categoria(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    descripcion = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Categoria'
        verbose_name_plural = 'Categorias'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Editorial(models.Model):
    nombre = models.CharField(max_length=150, unique=True)
    pais = models.CharField(max_length=100, blank=True)
    anio_fundacion = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        verbose_name = 'Editorial'
        verbose_name_plural = 'Editoriales'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Autor(models.Model):
    nombre = models.CharField(max_length=150)
    biografia = models.TextField(blank=True)
    fecha_nacimiento = models.DateField(null=True, blank=True)

    class Meta:
        verbose_name = 'Autor'
        verbose_name_plural = 'Autores'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Comic(models.Model):
    CONDICION_CHOICES = [
        ('nuevo', 'Nuevo'),
        ('usado', 'Usado'),
        ('coleccion', 'Coleccion'),
    ]

    titulo = models.CharField(max_length=200)
    numero = models.PositiveIntegerField(null=True, blank=True)
    autor = models.ForeignKey(
        Autor, on_delete=models.SET_NULL, null=True, blank=True, related_name='comics'
    )
    editorial = models.ForeignKey(
        Editorial, on_delete=models.SET_NULL, null=True, blank=True, related_name='comics'
    )
    categoria = models.ForeignKey(
        Categoria, on_delete=models.SET_NULL, null=True, blank=True, related_name='comics'
    )
    condicion = models.CharField(max_length=20, choices=CONDICION_CHOICES, default='nuevo')
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField(default=0)
    fecha_publicacion = models.DateField(null=True, blank=True)
    portada_url = models.URLField(blank=True)
    descripcion = models.TextField(blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Comic'
        verbose_name_plural = 'Comics'
        ordering = ['titulo']

    def __str__(self):
        return f'{self.titulo} #{self.numero}' if self.numero else self.titulo
