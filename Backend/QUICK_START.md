# Quick Start Guide

## Database Configuration

- **Database Name**: `Gamepost1`
- **Username**: `postgres`
- **Password**: `123`
- **Host**: `localhost`
- **Port**: `5432`

## Connection String

```
postgresql://postgres:123@localhost:5432/Gamepost1
```

## Setup Steps

### 1. Create Database

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE "Gamepost1";
```

### 2. Create .env File

Create `Backend/.env` file:

```env
DATABASE_URL=postgresql://postgres:123@localhost:5432/Gamepost1
ENV=dev
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### 3. Run Migration

```bash
cd Backend/server
psql -U postgres -d Gamepost1 -f alembic/versions/create_complete_database_structure.sql
```

### 4. Verify Connection

```python
from app.database.connection import engine

with engine.connect() as conn:
    print("✅ Connected to Gamepost1 database!")
```

## All Set!

Your database is now configured with:
- ✅ Database name: **Gamepost1**
- ✅ Password: **123**
- ✅ All tables from Gamepost1.sql structure
- ✅ Ready to use!
