from passlib.context import CryptContext

# Prehash new passwords so every UTF-8 byte counts, including after byte 72.
# The second scheme keeps accounts created with plain bcrypt usable.
pwd_context = CryptContext(schemes=['bcrypt_sha256', 'bcrypt'], deprecated='auto')


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except ValueError:
        # The migration's demo placeholder has no usable password until seed-demo.
        return False


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)
