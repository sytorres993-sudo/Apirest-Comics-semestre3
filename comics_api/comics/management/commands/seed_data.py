from datetime import date

from django.core.management.base import BaseCommand

from comics.models import Autor, Categoria, Comic, Editorial


class Command(BaseCommand):
    help = 'Carga datos de ejemplo para la tienda de comics'

    def handle(self, *args, **options):
        if Categoria.objects.exists():
            self.stdout.write('Los datos ya existen, no se cargara nada.')
            return

        categorias = {
            'Superheroes': Categoria.objects.create(
                nombre='Superheroes',
                descripcion='Comics de superheroes clasicos y modernos',
            ),
            'Manga': Categoria.objects.create(
                nombre='Manga',
                descripcion='Manga japones y manhwa',
            ),
            'Ciencia Ficcion': Categoria.objects.create(
                nombre='Ciencia Ficcion',
                descripcion='Historias de ciencia ficcion y space opera',
            ),
            'Terror': Categoria.objects.create(
                nombre='Terror',
                descripcion='Horror y suspense',
            ),
        }

        editoriales = {
            'Marvel': Editorial.objects.create(
                nombre='Marvel', pais='Estados Unidos', anio_fundacion=1939
            ),
            'DC Comics': Editorial.objects.create(
                nombre='DC Comics', pais='Estados Unidos', anio_fundacion=1934
            ),
            'Panini': Editorial.objects.create(
                nombre='Panini', pais='Italia', anio_fundacion=1961
            ),
            'Image': Editorial.objects.create(
                nombre='Image', pais='Estados Unidos', anio_fundacion=1992
            ),
            'Vertigo': Editorial.objects.create(
                nombre='Vertigo', pais='Estados Unidos', anio_fundacion=1993
            ),
        }

        autores = {
            'Stan Lee': Autor.objects.create(
                nombre='Stan Lee',
                biografia='Legendario guionista y editor de Marvel Comics.',
                fecha_nacimiento=date(1922, 12, 28),
            ),
            'Jack Kirby': Autor.objects.create(
                nombre='Jack Kirby',
                biografia='Dibujante estadounidense, cocreador de muchos heroes.',
                fecha_nacimiento=date(1917, 8, 28),
            ),
            'Frank Miller': Autor.objects.create(
                nombre='Frank Miller',
                biografia='Guionista y dibujante conocido por Batman y Sin City.',
                fecha_nacimiento=date(1957, 1, 27),
            ),
            'Alan Moore': Autor.objects.create(
                nombre='Alan Moore',
                biografia='Guionista britanico autor de Watchmen y V for Vendetta.',
                fecha_nacimiento=date(1953, 11, 18),
            ),
            'Naoko Takeuchi': Autor.objects.create(
                nombre='Naoko Takeuchi',
                biografia='Mangaka japonesa, creadora de Sailor Moon.',
                fecha_nacimiento=date(1967, 3, 15),
            ),
            'Brian Michael Bendis': Autor.objects.create(
                nombre='Brian Michael Bendis',
                biografia='Guionista estadounidense de Daredevil, Avengers y Ultimate Spider-Man.',
                fecha_nacimiento=date(1967, 8, 18),
            ),
        }

        comics_data = [
            {
                'titulo': 'The Amazing Spider-Man',
                'numero': 1,
                'autor': 'Stan Lee',
                'editorial': 'Marvel',
                'categoria': 'Superheroes',
                'precio': 89.99,
                'stock': 3,
                'fecha_publicacion': date(1963, 3, 10),
                'portada_url': 'https://i.annihil.us/u/prod/marvel/i/mg/c/e0/535fecbbb9784.jpg',
                'descripcion': 'Primera aparicion de Spider-Man en su propia serie.',
            },
            {
                'titulo': 'The Amazing Spider-Man',
                'numero': 700,
                'autor': 'Brian Michael Bendis',
                'editorial': 'Marvel',
                'categoria': 'Superheroes',
                'precio': 12.99,
                'stock': 15,
                'fecha_publicacion': date(2012, 12, 26),
                'portada_url': 'https://i.annihil.us/u/prod/marvel/i/mg/6/a0/514a2ed9532da.jpg',
                'descripcion': 'El destino de Peter Parker y el Dr. Octopus.',
            },
            {
                'titulo': 'Batman: The Dark Knight Returns',
                'numero': 1,
                'autor': 'Frank Miller',
                'editorial': 'DC Comics',
                'categoria': 'Superheroes',
                'precio': 19.99,
                'stock': 10,
                'fecha_publicacion': date(1986, 2, 1),
                'portada_url': 'https://www.dccomics.com/sites/default/files/DC_Covers/BTDR_01_cover.jpg',
                'descripcion': 'Batman vuelve de su retiro para salvar Gotham.',
            },
            {
                'titulo': 'Watchmen',
                'numero': 1,
                'autor': 'Alan Moore',
                'editorial': 'DC Comics',
                'categoria': 'Superheroes',
                'precio': 24.99,
                'stock': 7,
                'fecha_publicacion': date(1986, 9, 1),
                'portada_url': 'https://www.dccomics.com/sites/default/files/DC_Covers/COFC098.jpg',
                'descripcion': 'Los superheroes de la vieja escuela son vigilados y asesinados.',
            },
            {
                'titulo': 'Sailor Moon',
                'numero': 1,
                'autor': 'Naoko Takeuchi',
                'editorial': 'Panini',
                'categoria': 'Manga',
                'precio': 9.95,
                'stock': 20,
                'fecha_publicacion': date(1992, 7, 1),
                'portada_url': 'https://static.wikia.nocookie.net/sailormoon/images/1/10/Moon_1.jpg',
                'descripcion': 'Usagi Tsukino se convierte en la guerrera Sailor Moon.',
            },
            {
                'titulo': 'The Walking Dead',
                'numero': 1,
                'autor': 'Alan Moore',
                'editorial': 'Image',
                'categoria': 'Terror',
                'precio': 15.99,
                'stock': 8,
                'fecha_publicacion': date(2003, 10, 1),
                'portada_url': 'https://images.squarespace-cdn.com/content/v1/5b87b58ee2ccd1a2dd75f2e0/1571188960040-1HEHYT3SEDAS7MPK8Y7I/TWD1.jpg',
                'descripcion': 'Rick Grimes despierta en un mundo dominado por zombies.',
            },
        ]

        for data in comics_data:
            data['autor'] = autores[data['autor']]
            data['editorial'] = editoriales[data['editorial']]
            data['categoria'] = categorias[data['categoria']]
            Comic.objects.create(**data)

        self.stdout.write(self.style.SUCCESS(
            f'Datos de ejemplo cargados: {Categoria.objects.count()} categorias, '
            f'{Editorial.objects.count()} editoriales, {Autor.objects.count()} autores '
            f'y {Comic.objects.count()} comics.'
        ))
