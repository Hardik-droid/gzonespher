# Implementation Summary: User Tracking with Primary/Foreign Keys for ML

## What Was Created

### 1. Database Models (`models_new.py`)

#### GamePost Models (`app/modules/gameposts/models_new.py`)
- **GamePost**: Main table with `game_post_id` as PRIMARY KEY
- **Game**: Basic game info (title, poster, developer, etc.)
- **Platform, Genre**: Many-to-many relationships
- **GameMediaStory, GameMediaImage**: Media content
- **GameplayMechanic, GameplayMode, GameplayControl**: Gameplay details
- **GameSystemRequirement**: System requirements
- **ExpertReview, UserReview**: Reviews
- **DLC, Award, Achievement**: Extras
- **SimilarContent, Link**: Related content

All child tables have `game_post_id` as FOREIGN KEY → `game_posts.game_post_id`

#### User Models (`app/modules/users/models_new.py`)
- **User**: Main user table with `user_id` as PRIMARY KEY
- **UserReview**: Reviews with `user_id` FK (updated from original)
- **UserRating**: Quick ratings (1-10 scale)
- **UserGameInteraction**: Track all user actions (views, clicks, favorites, etc.)
- **UserFavorite**: Favorites/wishlist

All user interaction tables have:
- `user_id` FOREIGN KEY → `users.user_id`
- `game_post_id` FOREIGN KEY → `game_posts.game_post_id`

### 2. Database Migration (`add_user_tracking_for_ml.sql`)

The migration:
1. Creates `users` table with `user_id` as PRIMARY KEY
2. Adds `user_id` column to `user_reviews` table
3. Creates `user_ratings` table
4. Creates `user_game_interactions` table (for ML training)
5. Creates `user_favorites` table
6. Adds all necessary indexes and constraints
7. Uses `ON DELETE CASCADE` for data integrity

### 3. Schemas (`schemas_new.py`)

Pydantic schemas for:
- User creation, update, output
- UserReview input/output
- UserRating input/output
- UserGameInteraction input/output
- UserFavorite input/output
- MLTrainingData, MLTrainingDataset

### 4. Documentation

- **USER_TRACKING_ML_GUIDE.md**: Complete guide on how to use user tracking
- **IMPLEMENTATION_SUMMARY.md**: This file

## Key Features

### Primary/Foreign Key Structure

```
users (user_id PK)
  ├── user_reviews.user_id (FK)
  ├── user_ratings.user_id (FK)
  ├── user_game_interactions.user_id (FK)
  └── user_favorites.user_id (FK)

game_posts (game_post_id PK)
  ├── games.game_post_id (FK)
  ├── platforms.game_post_id (FK)
  ├── genres.game_post_id (FK)
  ├── user_reviews.game_post_id (FK)
  ├── user_ratings.game_post_id (FK)
  ├── user_game_interactions.game_post_id (FK)
  └── user_favorites.game_post_id (FK)
```

### User Tracking for ML

Every user interaction is tracked with:
- **user_id**: Who did it
- **game_post_id**: What game
- **interaction_type**: What action (view, click, favorite, etc.)
- **metadata**: Additional context (duration, source, device)

### Unique Constraints

- One review per user per game: `UNIQUE(user_id, game_post_id)` in `user_reviews`
- One rating per user per game: `UNIQUE(user_id, game_post_id)` in `user_ratings`
- One favorite per user per game per type: `UNIQUE(user_id, game_post_id, favorite_type)` in `user_favorites`

## How to Use

### 1. Run the Migration

```bash
# Option 1: Direct SQL
psql -U your_user -d your_database -f alembic/versions/add_user_tracking_for_ml.sql

# Option 2: Using Alembic (if configured)
alembic upgrade head
```

### 2. Update Your Models

Replace your current models with the new ones:
- `app/modules/gameposts/models.py` → Use `models_new.py` as reference
- `app/modules/users/models.py` → Use `models_new.py` as reference

### 3. Update Alembic env.py

Add imports to `alembic/env.py`:
```python
from app.modules.gameposts.models_new import GamePost, Game, Platform, Genre, UserReview, ...
from app.modules.users.models_new import User, UserRating, UserGameInteraction, UserFavorite
```

### 4. Track User Interactions

In your frontend/API, track every user action:

```python
# When user views a game
POST /api/v1/users/{user_id}/interactions
{
  "game_post_id": 1,
  "interaction_type": "view",
  "metadata": {"duration": 120, "source": "homepage"}
}

# When user rates a game
POST /api/v1/users/{user_id}/ratings
{
  "game_post_id": 1,
  "rating": 8.5,
  "max_rating": 10.0
}

# When user reviews a game
POST /api/v1/users/{user_id}/reviews
{
  "game_post_id": 1,
  "comment": "Great game!",
  "rating": 5
}
```

### 5. Query ML Training Data

```sql
-- Get all user interactions
SELECT 
    u.user_id,
    ugi.game_post_id,
    ugi.interaction_type,
    ugi.metadata,
    ur.rating,
    uf.favorite_type
FROM users u
INNER JOIN user_game_interactions ugi ON u.user_id = ugi.user_id
LEFT JOIN user_ratings ur ON u.user_id = ur.user_id AND ugi.game_post_id = ur.game_post_id
LEFT JOIN user_favorites uf ON u.user_id = uf.user_id AND ugi.game_post_id = uf.game_post_id
WHERE ugi.created_at >= NOW() - INTERVAL '30 days';
```

## Files Created

1. `Backend/server/app/modules/gameposts/models_new.py` - GamePost models
2. `Backend/server/app/modules/users/models_new.py` - User models
3. `Backend/server/app/modules/users/schemas_new.py` - Pydantic schemas
4. `Backend/server/alembic/versions/add_user_tracking_for_ml.sql` - Migration SQL
5. `USER_TRACKING_ML_GUIDE.md` - Complete usage guide
6. `IMPLEMENTATION_SUMMARY.md` - This file

## Next Steps

1. **Review the models** and adjust field types if needed
2. **Run the migration** to create tables
3. **Create API endpoints** (see USER_TRACKING_ML_GUIDE.md for examples)
4. **Start tracking** user interactions in your frontend
5. **Build ML models** using the collected data

## Important Notes

- All foreign keys use `ON DELETE CASCADE` - deleting a user deletes all their interactions
- All interaction tables are indexed for fast queries
- `user_id` is consistently used across all interaction tables
- `game_post_id` links all game-related data
- JSONB fields (`metadata`, `preferences`) allow flexible ML features
- Unique constraints prevent duplicate entries

This structure gives you everything you need to:
- ✅ Track every user interaction
- ✅ Build user profiles for recommendations
- ✅ Train ML models on user behavior
- ✅ Analyze user preferences and patterns
- ✅ Generate personalized recommendations
