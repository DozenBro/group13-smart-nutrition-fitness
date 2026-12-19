import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import SQLAlchemyError

from .accounts.admin import router as admin_router
from .accounts.auth import router as auth_router
from .accounts.profiles import router as profiles_router
from .health.estimates import router as health_router
from .health.measurements import router as measurements_router
from .nutrition.foods import router as foods_router
from .nutrition.meals import router as meal_router
from .workouts.routes import router as workout_router


app = FastAPI(title='Group 13 · Smart Nutrition & Fitness', version='0.1.0')
app.include_router(auth_router)
app.include_router(profiles_router)
app.include_router(measurements_router)
app.include_router(health_router)
app.include_router(workout_router)
app.include_router(admin_router)
app.include_router(foods_router)
app.include_router(meal_router)


@app.exception_handler(RequestValidationError)
async def validation_error(request, error):
    if request.url.path not in ('/api/auth/register', '/api/auth/login'):
        return await request_validation_exception_handler(request, error)

    # Validation errors may include the complete request body, including credentials.
    details = [
        {key: entry[key] for key in ('loc', 'msg', 'type')}
        for entry in error.errors()
    ]
    return JSONResponse(status_code=422, content={'detail': details})


@app.exception_handler(SQLAlchemyError)
async def database_error(request, error):
    logging.getLogger(__name__).error('Database operation failed (%s)', type(error).__name__)
    return JSONResponse(status_code=503, content={
        'detail': 'Unable to connect to the database. Please try again later.'
    })


dist = Path(__file__).resolve().parents[1] / 'web' / 'dist'
if (dist / 'assets').exists():
    app.mount('/assets', StaticFiles(directory=dist / 'assets'), name='assets')
if (dist / 'images').exists():
    app.mount('/images', StaticFiles(directory=dist / 'images'), name='images')


@app.get('/', include_in_schema=False)
def home():
    if not (dist / 'index.html').exists():
        raise HTTPException(503, 'Build the web app first with npm --prefix apps/web run build.')
    return FileResponse(dist / 'index.html')

