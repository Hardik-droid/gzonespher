// src/admin/modules/gameposts/service/gameposts.service.js
import api from '@/admin/core/api/client.js';

/** ---- Core service ---- */
export const GamePosts = {
  /**
   * List posts with optional filters and sorting.
   * @param {Object} filters
   * @param {"all"|"draft"|"scheduled"|"published"} [filters.status]
   * @param {string} [filters.q] - case-insensitive substring match on title
   * @param {"updated_at"|"publish_at"|"title"|"created_at"} [filters.sort="updated_at"]
   * @param {"asc"|"desc"} [filters.dir="desc"]
   * @param {number} [filters.limit]
   * @param {number} [filters.offset=0]
   */
  async list(filters = {}) {
    try {
      const {
        status,
        q,
        sort = "updated_at",
        dir = "desc",
        limit = 100,
        offset = 0,
      } = filters;

      const params = {
        sort,
        dir,
        limit,
        offset,
      };

      // Add optional filters
      if (status && status !== "all") {
        params.status = status;
      }
      if (q && typeof q === "string" && q.trim()) {
        params.q = q.trim();
      }

      const response = await api.get('/api/admin/gameposts', params);
      
      // Return array of items from response
      if (response.items && Array.isArray(response.items)) {
        return response.items.map(item => ({
          ...item,
          id: item.id || item.game_post_id
        }));
      }
      
      // Fallback if response structure is different
      const list = Array.isArray(response) ? response : [];
      return list.map(item => ({
        ...item,
        id: item.id || item.game_post_id
      }));
    } catch (error) {
      console.error("Error listing gameposts:", error);
      throw new Error(error.message || "Failed to load gameposts");
    }
  },

  /** Get a single post by ID. */
  async get(id) {
    try {
      if (!id) {
        return null;
      }
      
      const response = await api.get(`/api/admin/gameposts/${id}`);
      if (response) {
        response.id = response.id || response.game_post_id;
      }
      return response || null;
    } catch (error) {
      console.error("Error getting gamepost:", error);
      
      // Handle 404 gracefully
      if (error.message && error.message.includes('404')) {
        return null;
      }
      
      throw new Error(error.message || "Failed to load gamepost");
    }
  },

  /**
   * Insert or update a post.
   * - If record has an ID, updates existing post
   * - If no ID, creates new post
   * Returns the final ID.
   */
  async upsert(record) {
    try {
      if (!record || typeof record !== "object") {
        throw new Error("Invalid record: must be an object");
      }

      // Validate title
      const title = String(record.title || "").trim();
      if (!title) {
        throw new Error("Title is required");
      }

      const payload = { ...record };
      payload.title = title;

      // If record has ID, update existing post
      if (record.id) {
        const response = await api.put(`/api/admin/gameposts/${record.id}`, payload);
        return response.id || response.game_post_id || record.id;
      } else {
        // Create new post
        const response = await api.post('/api/admin/gameposts', payload);
        return response.id || response.game_post_id;
      }
    } catch (error) {
      console.error("Error upserting gamepost:", error);
      throw new Error(error.message || "Failed to save gamepost");
    }
  },

  /** Remove a post by ID. */
  async remove(id) {
    try {
      if (!id) {
        throw new Error("ID is required");
      }
      
      await api.delete(`/api/admin/gameposts/${id}`);
      return;
    } catch (error) {
      console.error("Error removing gamepost:", error);
      throw new Error(error.message || "Failed to delete gamepost");
    }
  },

  /**
   * Mark a post published and set publish_at (ISO string).
   * If `date` is not provided, uses now.
   */
  async publish(id, date) {
    try {
      if (!id) {
        throw new Error("ID is required");
      }

      // Use publish endpoint if date is provided, otherwise use PUT to update status
      if (date) {
        await api.post(`/api/admin/gameposts/${id}/publish`, { date });
      } else {
        await api.post(`/api/admin/gameposts/${id}/publish`);
      }
      
      return true;
    } catch (error) {
      console.error("Error publishing gamepost:", error);
      throw new Error(error.message || "Failed to publish gamepost");
    }
  },

  /** Clear all posts (dev utility) - Not available via API */
  async clear() {
    console.warn("clear() is not available when using API backend");
    throw new Error("Clear operation not supported via API");
  },
};

// Friendly default export so you can `import svc from ".../service.js"`
export default GamePosts;
