# User Tracking & ML Training Guide

This guide explains how to use **user_id** across all database tables to track user interactions for ML model training.

## Database Structure

### Primary Tables

1. **`users`** - Main user table
   - `user_id` (PRIMARY KEY, SERIAL)
   - `email`, `password_hash`, `display_name`, `username`, `role`
   - `avatar_url`, `bio`, `preferences` (JSONB for ML features)

2. **`game_posts`** - Main game post table
   - `game_post_id` (PRIMARY KEY, SERIAL)
   - All child tables reference this via `game_post_id` (FOREIGN KEY)

### User Interaction Tables (for ML Training)

3. **`user_reviews`** - User reviews with user_id
   - `id` (PRIMARY KEY)
   - `user_id` (FOREIGN KEY → `users.user_id`)
   - `game_post_id` (FOREIGN KEY → `game_posts.game_post_id`)
   - `username`, `comment`, `rating` (1-5)
   - **Unique constraint**: One review per user per game

4. **`user_ratings`** - Quick ratings (separate from reviews)
   - `id` (PRIMARY KEY)
   - `user_id` (FOREIGN KEY → `users.user_id`)
   - `game_post_id` (FOREIGN KEY → `game_posts.game_post_id`)
   - `rating` (1.0-10.0), `max_rating`
   - **Unique constraint**: One rating per user per game (can be updated)

5. **`user_game_interactions`** - Track all user actions (for ML)
   - `id` (PRIMARY KEY)
   - `user_id` (FOREIGN KEY → `users.user_id`)
   - `game_post_id` (FOREIGN KEY → `game_posts.game_post_id`)
   - `interaction_type`: `view`, `click`, `favorite`, `share`, `download`, `play`, `watch_trailer`, `read_review`, `search`, `filter`, `compare`
   - `metadata` (JSONB): `{duration: 120, source: "homepage", device: "mobile"}`
   - **Indexed** for fast queries

6. **`user_favorites`** - User favorites/wishlist
   - `id` (PRIMARY KEY)
   - `user_id` (FOREIGN KEY → `users.user_id`)
   - `game_post_id` (FOREIGN KEY → `game_posts.game_post_id`)
   - `favorite_type`: `favorite`, `wishlist`, `played`, `playing`, `completed`
   - **Unique constraint**: One entry per user per game per type

## Primary & Foreign Key Relationships

```
users (user_id PK)
  ├── user_reviews (user_id FK)
  ├── user_ratings (user_id FK)
  ├── user_game_interactions (user_id FK)
  └── user_favorites (user_id FK)

game_posts (game_post_id PK)
  ├── games (game_post_id FK)
  ├── platforms (game_post_id FK)
  ├── genres (game_post_id FK)
  ├── user_reviews (game_post_id FK)
  ├── user_ratings (game_post_id FK)
  ├── user_game_interactions (game_post_id FK)
  └── user_favorites (game_post_id FK)
```

## API Endpoints for User Tracking

### User Reviews

```http
POST /api/v1/users/{user_id}/reviews
Body: {
  "game_post_id": 1,
  "comment": "Great game!",
  "rating": 5
}

GET /api/v1/users/{user_id}/reviews
GET /api/v1/gameposts/{game_post_id}/reviews
```

### User Ratings

```http
POST /api/v1/users/{user_id}/ratings
Body: {
  "game_post_id": 1,
  "rating": 8.5,
  "max_rating": 10.0
}

GET /api/v1/users/{user_id}/ratings
```

### User Interactions (for ML training)

```http
POST /api/v1/users/{user_id}/interactions
Body: {
  "game_post_id": 1,
  "interaction_type": "view",
  "metadata": {
    "duration": 120,
    "source": "homepage",
    "device": "mobile"
  }
}

GET /api/v1/users/{user_id}/interactions?game_post_id=1&interaction_type=view
```

### User Favorites

```http
POST /api/v1/users/{user_id}/favorites
Body: {
  "game_post_id": 1,
  "favorite_type": "wishlist"
}

GET /api/v1/users/{user_id}/favorites?favorite_type=wishlist
DELETE /api/v1/users/{user_id}/favorites/{favorite_id}
```

### ML Training Data

```http
GET /api/v1/users/{user_id}/stats/{game_post_id}
# Returns aggregated stats for ML training

GET /api/v1/ml/training-data?start_date=2024-01-01&end_date=2024-12-31&limit=1000
# Returns complete dataset for ML training
```

## How to Track User Interactions for ML

### 1. When User Views a Game

```javascript
// Frontend: Track view
await fetch(`/api/v1/users/${userId}/interactions`, {
  method: 'POST',
  body: JSON.stringify({
    game_post_id: gameId,
    interaction_type: 'view',
    metadata: {
      duration: timeSpent,
      source: 'game_list',
      device: 'desktop'
    }
  })
});
```

### 2. When User Clicks on a Game

```javascript
await fetch(`/api/v1/users/${userId}/interactions`, {
  method: 'POST',
  body: JSON.stringify({
    game_post_id: gameId,
    interaction_type: 'click',
    metadata: {
      source: 'search_results',
      position: 3
    }
  })
});
```

### 3. When User Rates a Game

```javascript
await fetch(`/api/v1/users/${userId}/ratings`, {
  method: 'POST',
  body: JSON.stringify({
    game_post_id: gameId,
    rating: 8.5,
    max_rating: 10.0
  })
});
```

### 4. When User Reviews a Game

```javascript
await fetch(`/api/v1/users/${userId}/reviews`, {
  method: 'POST',
  body: JSON.stringify({
    game_post_id: gameId,
    comment: "Amazing game!",
    rating: 5
  })
});
```

### 5. When User Favorites/Wishlists

```javascript
await fetch(`/api/v1/users/${userId}/favorites`, {
  method: 'POST',
  body: JSON.stringify({
    game_post_id: gameId,
    favorite_type: 'wishlist' // or 'favorite', 'played', 'playing', 'completed'
  })
});
```

## ML Training Data Collection

### Query All User Interactions for a User

```sql
SELECT 
    u.user_id,
    u.email,
    u.preferences,
    COUNT(DISTINCT ugi.game_post_id) as games_interacted,
    COUNT(ugi.id) as total_interactions,
    COUNT(CASE WHEN ugi.interaction_type = 'view' THEN 1 END) as views,
    COUNT(CASE WHEN ugi.interaction_type = 'click' THEN 1 END) as clicks,
    COUNT(CASE WHEN ugi.interaction_type = 'favorite' THEN 1 END) as favorites
FROM users u
LEFT JOIN user_game_interactions ugi ON u.user_id = ugi.user_id
WHERE u.user_id = 1
GROUP BY u.user_id;
```

### Query All Interactions for a Game

```sql
SELECT 
    gp.game_post_id,
    COUNT(DISTINCT ugi.user_id) as unique_users,
    COUNT(ugi.id) as total_interactions,
    AVG(ur.rating) as avg_rating,
    COUNT(uf.id) as favorites_count
FROM game_posts gp
LEFT JOIN user_game_interactions ugi ON gp.game_post_id = ugi.game_post_id
LEFT JOIN user_ratings ur ON gp.game_post_id = ur.game_post_id
LEFT JOIN user_favorites uf ON gp.game_post_id = uf.game_post_id
WHERE gp.game_post_id = 1
GROUP BY gp.game_post_id;
```

### Get Complete ML Training Dataset

```sql
-- Get all user-game pairs with interactions
SELECT 
    u.user_id,
    ugi.game_post_id,
    u.preferences as user_features,
    COUNT(ugi.id) as interaction_count,
    MAX(ugi.created_at) as last_interaction,
    ur.rating,
    CASE WHEN uf.id IS NOT NULL THEN true ELSE false END as is_favorite
FROM users u
INNER JOIN user_game_interactions ugi ON u.user_id = ugi.user_id
LEFT JOIN user_ratings ur ON u.user_id = ur.user_id AND ugi.game_post_id = ur.game_post_id
LEFT JOIN user_favorites uf ON u.user_id = uf.user_id AND ugi.game_post_id = uf.game_post_id
WHERE ugi.created_at >= NOW() - INTERVAL '30 days'
GROUP BY u.user_id, ugi.game_post_id, u.preferences, ur.rating, uf.id;
```

## ML Features You Can Extract

### User Features
- `user_id`: Unique identifier
- `preferences`: JSONB with user preferences
- `total_interactions`: Total number of interactions
- `favorite_genres`: From user's favorite games
- `favorite_platforms`: From user's favorite games
- `avg_rating_given`: Average rating user gives
- `review_count`: Number of reviews written

### Game Features
- `game_post_id`: Unique identifier
- `genres`: Array of genres
- `platforms`: Array of platforms
- `developer`, `publisher`
- `release_date`
- `aggregate_rating`: Overall rating

### Interaction Features
- `view_count`: Number of times viewed
- `click_count`: Number of times clicked
- `favorite_count`: Number of times favorited
- `play_count`: Number of times played
- `watch_trailer_count`: Number of times trailer watched
- `total_time_spent`: Total time spent (from metadata)
- `last_interaction_at`: Last interaction timestamp
- `interaction_frequency`: Interactions per day

### Target Variables for ML
- `rating`: User's rating (1-10)
- `is_favorite`: Boolean (favorite/wishlist)
- `will_interact`: Prediction target
- `interaction_type`: Classification target

## Example ML Training Query

```python
# Python example for ML training data
import psycopg2
import pandas as pd

query = """
SELECT 
    u.user_id,
    ugi.game_post_id,
    u.preferences->>'favorite_genre' as user_favorite_genre,
    COUNT(CASE WHEN ugi.interaction_type = 'view' THEN 1 END) as views,
    COUNT(CASE WHEN ugi.interaction_type = 'click' THEN 1 END) as clicks,
    COUNT(CASE WHEN ugi.interaction_type = 'favorite' THEN 1 END) as favorites,
    ur.rating as user_rating,
    CASE WHEN uf.id IS NOT NULL THEN 1 ELSE 0 END as is_favorite,
    g.genres,
    g.platforms,
    g.developer,
    g.publisher
FROM users u
INNER JOIN user_game_interactions ugi ON u.user_id = ugi.user_id
LEFT JOIN user_ratings ur ON u.user_id = ur.user_id AND ugi.game_post_id = ur.game_post_id
LEFT JOIN user_favorites uf ON u.user_id = uf.user_id AND ugi.game_post_id = uf.game_post_id
LEFT JOIN (
    SELECT game_post_id, 
           json_agg(name) as genres
    FROM genres
    GROUP BY game_post_id
) g ON ugi.game_post_id = g.game_post_id
WHERE ugi.created_at >= NOW() - INTERVAL '90 days'
GROUP BY u.user_id, ugi.game_post_id, u.preferences, ur.rating, uf.id, g.genres, g.platforms, g.developer, g.publisher;
"""

df = pd.read_sql(query, conn)
# Now you have a DataFrame ready for ML training!
```

## Migration Instructions

1. **Run the migration SQL file**:
   ```bash
   psql -U your_user -d your_database -f alembic/versions/add_user_tracking_for_ml.sql
   ```

2. **Or use Alembic** (if configured):
   ```bash
   alembic upgrade head
   ```

## Notes

- All foreign keys use `ON DELETE CASCADE` for data integrity
- All user interaction tables are indexed for fast queries
- `user_id` is used consistently across all interaction tables
- `game_post_id` links all game-related data
- JSONB fields (`metadata`, `preferences`) allow flexible ML features
- Unique constraints prevent duplicate entries (one rating/review per user per game)

This structure allows you to:
- Track every user interaction
- Build user profiles for recommendations
- Train ML models on user behavior
- Analyze user preferences and patterns
- Generate personalized recommendations
