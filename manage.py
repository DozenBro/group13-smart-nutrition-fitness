"""Start the project's isolated PostgreSQL and run the learning demo."""
import argparse
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
LOCAL = ROOT / '.local'
PG_PORT = 55432

# Handle .exe extension only on Windows
EXE = '.exe' if sys.platform == 'win32' else ''


def postgres_bin():
    configured = os.environ.get('POSTGRES_BIN')
    if configured:
        return Path(configured)
    
    # 1. Try to find pg_ctl in system PATH (works on Linux/macOS/Windows)
    installed = shutil.which('pg_ctl')
    if installed:
        return Path(installed).parent
    
    # 2. Linux/macOS fallback paths
    if sys.platform != 'win32':
        for version in ['18', '17', '16', '15', '14']:
            candidate = Path(f'/usr/lib/postgresql/{version}/bin')
            if (candidate / 'pg_ctl').exists():
                return candidate
    
    # 3. Windows fallback
    if sys.platform == 'win32':
        candidates = sorted(Path('C:/Program Files/PostgreSQL').glob('*/bin/pg_ctl.exe'))
        if candidates:
            return candidates[-1].parent
            
    raise SystemExit('Install PostgreSQL, or set POSTGRES_BIN to its bin directory.')


def execute(command, **kwargs):
    subprocess.run([str(item) for item in command], cwd=ROOT, check=True, **kwargs)


def prepare_database():
    LOCAL.mkdir(exist_ok=True)
    config_path = LOCAL / 'database.json'
    if not config_path.exists():
        config_path.write_text(json.dumps({'password': secrets.token_hex(24)}), encoding='utf-8')
    config = json.loads(config_path.read_text(encoding='utf-8'))
    
    pg = postgres_bin()
    data = LOCAL / 'postgres'
    initialized = (data / 'PG_VERSION').exists() and (data / 'pg_hba.conf').exists()
    
    if data.exists() and not initialized:
        raise SystemExit('Incomplete PostgreSQL setup in .local/postgres. Check its contents before retrying.')
        
    if not initialized:
        password_file = LOCAL / 'init-password.txt'
        password_file.write_text(config['password'], encoding='utf-8')
        try:
            execute([pg / f'initdb{EXE}', '-D', data, '-U', 'fitness',
                     '--auth=scram-sha-256', f'--pwfile={password_file}',
                     '--encoding=UTF8', '--locale=C'])
        finally:
            password_file.unlink(missing_ok=True)
            
    running = subprocess.run(
        [str(pg / f'pg_ctl{EXE}'), '-D', str(data), 'status'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    ).returncode == 0
    
    if not running:
            pg_opts = f"-p {PG_PORT} -h 127.0.0.1" if sys.platform == 'win32' else f"-p {PG_PORT} -h 127.0.0.1 -c unix_socket_directories='/tmp'"
            execute([str(pg / f'pg_ctl{EXE}'), '-D', str(data), '-l', LOCAL / 'postgres.log',
                     '-o', pg_opts, '-w', 'start'])
                 
    import psycopg
    from psycopg import sql

    with psycopg.connect(
        host='127.0.0.1', port=PG_PORT, user='fitness', password=config['password'],
        dbname='postgres', autocommit=True,
    ) as connection:
        for name in ('fitness_demo', 'fitness_test'):
            if not connection.execute('SELECT 1 FROM pg_database WHERE datname = %s', (name,)).fetchone():
                connection.execute(sql.SQL('CREATE DATABASE {}').format(sql.Identifier(name)))
    return config


def database_url(config, name):
    return f'postgresql+psycopg://fitness:{config["password"]}@127.0.0.1:{PG_PORT}/{name}'


def sync_catalog_seed(*, fill_missing_exercises=False):
    from sqlalchemy import select
    from apps.api.core.database import SessionLocal
    from apps.api.core.models import Exercise, ExerciseCategory
    from apps.api.nutrition.seed_foods import sync_foods

    ex_path = ROOT / 'data' / 'exercises_seed.json'
    food_path = ROOT / 'data' / 'vietnamese_foods.csv'

    with SessionLocal() as session:
        if ex_path.exists():
            categories = {c.name: c for c in session.scalars(select(ExerciseCategory))}
            existing_ex = {e.name: e for e in session.scalars(select(Exercise))}
            # Names can change in Admin. Only populate an empty catalog by default.
            add_missing = not existing_ex or fill_missing_exercises
            exercises = json.loads(ex_path.read_text(encoding='utf-8')).get('exercises', [])
            for item in exercises:
                row = existing_ex.get(item['name'])
                if row is not None:
                    if not row.image_url and item.get('image_url'):
                        row.image_url = item['image_url']
                    if not row.video_url and item.get('video_url'):
                        row.video_url = item['video_url']
                    continue
                if not add_missing:
                    continue
                cat = categories.get(item['category'])
                if cat is not None and not cat.is_active:
                    continue
                if cat is None:
                    cat = ExerciseCategory(name=item['category'])
                    session.add(cat)
                    session.flush()
                    categories[item['category']] = cat
                session.add(Exercise(
                    name=item['name'],
                    category_id=cat.id,
                    equipment=item['equipment'],
                    difficulty=item['difficulty'],
                    instructions=item['instructions'],
                    activity_unit=item['activity_unit'],
                    goal_tags=','.join(item['goal_tags']),
                    source=item['source'],
                    image_url=item.get('image_url'),
                    video_url=item.get('video_url'),
                    review_status=item.get('review_status', 'pending'),
                ))

        if food_path.exists():
            sync_foods(session, food_path)

        session.commit()


def backup_demo(config):
    """Make a private local snapshot without running a migration first."""
    directory = LOCAL / 'backups'
    directory.mkdir(exist_ok=True)
    path = directory / f'fitness_demo_{secrets.token_hex(6)}.dump'
    execute([postgres_bin() / f'pg_dump{EXE}', '-h', '127.0.0.1', '-p', PG_PORT,
             '-U', 'fitness', '-Fc', '-f', path, 'fitness_demo'],
            env={**os.environ, 'PGPASSWORD': config['password']})
    print(f'Backup saved in {path.name} under .local/backups.')
    return path


def restore_copy(config, filename):
    """Restore a local backup to a separate database, never over the demo."""
    directory = (LOCAL / 'backups').resolve()
    path = (directory / filename).resolve()
    if path.parent != directory or path.suffix != '.dump' or not path.is_file():
        raise SystemExit('Specify a trusted .dump filename from .local/backups.')
    name = 'fitness_restore_' + secrets.token_hex(6)
    pg = postgres_bin()
    connection = ['-h', '127.0.0.1', '-p', PG_PORT, '-U', 'fitness']
    env = {**os.environ, 'PGPASSWORD': config['password']}
    execute([pg / f'createdb{EXE}', *connection, name], env=env)
    execute([pg / f'pg_restore{EXE}', *connection, '--exit-on-error', '--single-transaction',
             '-d', name, path], env=env)
    print(f'Restored a separate copy in {name}. The app still uses fitness_demo.')
    return name


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['run', 'migrate', 'test', 'stop-db', 'create-admin', 'seed-demo',
                                           'backup', 'restore-copy'])
    parser.add_argument('--file', help='For restore-copy, a trusted dump filename under .local/backups.')
    parser.add_argument(
        '--fill-missing-exercises', action='store_true',
        help='With seed-demo, add missing exercises by original name, including renamed samples.',
    )
    args = parser.parse_args()
    if bool(args.file) != (args.action == 'restore-copy'):
        parser.error('Specify --file only and always with restore-copy.')
    if args.fill_missing_exercises and args.action != 'seed-demo':
        parser.error('--fill-missing-exercises requires seed-demo.')
    os.chdir(ROOT)
    
    if args.action == 'stop-db':
        execute([str(postgres_bin() / f'pg_ctl{EXE}'), '-D', LOCAL / 'postgres', '-m', 'fast', '-w', 'stop'])
        return
        
    config = prepare_database()
    if args.action == 'backup':
        backup_demo(config)
        return
    if args.action == 'restore-copy':
        restore_copy(config, args.file)
        return
    name = 'fitness_test' if args.action == 'test' else 'fitness_demo'
    os.environ['DATABASE_URL'] = database_url(config, name)
    
    # Run migrations
    execute([sys.executable, '-m', 'alembic', '-c', 'apps/api/alembic.ini', 'upgrade', 'head'])
    
    if args.action == 'test':
        os.environ['TEST_DATABASE_URL'] = os.environ['DATABASE_URL']
        execute([sys.executable, '-m', 'pytest', '-q', 'apps/api/tests'])
        
    elif args.action == 'create-admin':
        from apps.api.accounts.passwords import get_password_hash
        from apps.api.core.models import User
        from apps.api.core.database import SessionLocal
        
        with SessionLocal() as session:
            existing = session.query(User).filter(User.email == 'admin@example.com').first()
            if existing:
                if existing.role != 'admin':
                    raise SystemExit('admin@example.com belongs to a non-Admin account. Use another Admin account.')
                if existing.is_locked:
                    raise SystemExit('admin@example.com is locked. Ask another Admin to unlock it.')
                print("  Admin already exists.")
            else:
                admin = User(
                    email='admin@example.com',
                    password_hash=get_password_hash('Admin123!'),
                    role='admin',
                    is_locked=False
                )
                session.add(admin)
                session.commit()
                print("  Admin created successfully!")
                print("   Email: admin@example.com")
                print("   Password: Admin123!")

    elif args.action == 'seed-demo':
        sync_catalog_seed(fill_missing_exercises=args.fill_missing_exercises)
        from decimal import Decimal
        from apps.api.accounts.passwords import get_password_hash
        from apps.api.core.models import Measurement, User
        from apps.api.core.database import SessionLocal

        with SessionLocal() as session:
            # Member account
            member = session.query(User).filter(User.email == 'member@example.com').first()
            if not member:
                member = User(
                    email='member@example.com',
                    password_hash=get_password_hash('Member123!'),
                    role='member',
                    is_locked=False,
                )
                session.add(member)
                session.commit()
                print('  Created member@example.com / Member123!')
            else:
                print('  Member already exists.')

            # Reset the Demo User's placeholder password
            demo = session.query(User).filter(User.email == 'demo@example.com').first()
            if demo and demo.password_hash == 'placeholder_hash_for_demo':
                demo.password_hash = get_password_hash('Demo123!')
                session.commit()
                print('  Set demo@example.com password to Demo123!')

            # Fixed sample measurements
            count = session.query(Measurement).filter(Measurement.user_id == member.id).count()
            if count == 0:
                for w, h in [(70, 175), (71, 175), (72, 175)]:
                    session.add(Measurement(
                        weight_kg=Decimal(w), height_cm=Decimal(h), user_id=member.id,
                    ))
                session.commit()
                print('  Added 3 demo measurements for member@example.com.')
            else:
                print(f'  Member already has {count} measurements; skipping.')
            
    elif args.action == 'run':
        if not (ROOT / 'apps/web/dist/index.html').exists():
            raise SystemExit('Build the web app first with npm --prefix apps/web ci and npm --prefix apps/web run build.')
        sync_catalog_seed()
        print('Open http://127.0.0.1:8013 and API docs at http://127.0.0.1:8013/docs', flush=True)
        execute([sys.executable, '-m', 'uvicorn', 'apps.api.main:app', '--host', '127.0.0.1', '--port', '8013'])


if __name__ == '__main__':
    main()
