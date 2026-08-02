# Comic Store API

API REST de una tienda de comics construida con **Django** + **Django REST Framework** y base de datos **SQLite**.

## Estructura

```
comics_api/                 Carpeta del proyecto Django
├── config/                 Configuracion del proyecto (settings, urls)
├── comics/                 App principal (modelos, serializers, vistas)
│   └── management/commands/seed_data.py   Datos de ejemplo
├── db.sqlite3              Base de datos SQLite
├── manage.py
├── requirements.txt
└── venv/                   Entorno virtual (no se versiona)

postman/                    Carpeta del proyecto para Postman
└── Comic_Store_API.postman_collection.json
```

## Requisitos

- Python 3.12+
- Pip

## Instalacion y ejecucion

```bash
cd comics_api

# 1. Crear y activar el entorno virtual
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux / macOS

# 2. Instalar dependencias
pip install -r requirements.txt

# 3. Migraciones y datos de ejemplo
python manage.py migrate
python manage.py seed_data

# 4. Crear un usuario para poder escribir en el API
python manage.py createsuperuser

# 5. Levantar el servidor
python manage.py runserver
```

El servidor corre en `http://127.0.0.1:8000`.

> Usuario demo ya creado en la BD: `admin` / `admin123` (superusuario).

## Endpoints

| Metodo | Ruta                    | Descripcion                          |
|--------|-------------------------|--------------------------------------|
| GET    | `/api/categorias/`      | Listar categorias                    |
| POST   | `/api/categorias/`      | Crear categoria                      |
| GET    | `/api/categorias/{id}/` | Detalle de una categoria             |
| PUT/PATCH/DELETE | `/api/categorias/{id}/` | Actualizar / eliminar      |
| GET    | `/api/editoriales/`     | Listar editoriales                   |
| GET    | `/api/autores/`         | Listar autores                       |
| GET    | `/api/comics/`          | Listar comics                        |
| POST   | `/api/comics/`          | Crear comic                          |
| GET    | `/api/comics/{id}/`     | Detalle de un comic                  |
| PUT/PATCH/DELETE | `/api/comics/{id}/` | Actualizar / eliminar      |

Los metodos que modifican datos (POST/PUT/PATCH/DELETE) requieren autenticacion
(Basic Auth o sesion de admin). Los GET son publicos.

### Filtros, busqueda y paginacion

```bash
# Filtrar comics
/api/comics/?categoria=1
/api/comics/?editorial=2
/api/comics/?autor=3
/api/comics/?condicion=coleccion

# Busqueda por texto
/api/comics/?search=spider

# Ordenar (usa '-' para descendente)
/api/comics/?ordering=precio
/api/comics/?ordering=-precio

# Paginacion (10 por pagina)
/api/comics/?page=2
```

## Modelo de datos

- **Categoria**: nombre, descripcion
- **Editorial**: nombre, pais, anio_fundacion
- **Autor**: nombre, biografia, fecha_nacimiento
- **Comic**: titulo, numero, autor (FK), editorial (FK), categoria (FK),
  condicion (nuevo/usado/coleccion), precio, stock, fecha_publicacion,
  portada_url, descripcion

## Postman

En la carpeta `postman/` se encuentra la coleccion `Comic_Store_API.postman_collection.json`.

1. Abre Postman > *Import* > selecciona el archivo JSON.
2. La coleccion ya incluye la variable `base_url = http://127.0.0.1:8000`.
3. La autenticacion Basic Auth (admin/admin123) esta configurada a nivel de coleccion.
