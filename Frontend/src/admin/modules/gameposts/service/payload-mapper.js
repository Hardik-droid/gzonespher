/**
 * Maps GamePostEditor payload format to API schema format
 */

/**
 * Transform GamePostEditor format to API format
 * @param {Object} gamePayload - Payload from GamePostEditor component
 * @returns {Object} - API-compatible payload
 */
export function transformEditorPayloadToAPI(gamePayload) {
  if (!gamePayload || typeof gamePayload !== 'object') {
    return {};
  }

  const apiPayload = {
    // Basic Info - direct mappings
    title: gamePayload.title || '',
    developer: gamePayload.developer || null,
    publisher: gamePayload.publisher || null,
    platforms: Array.isArray(gamePayload.platforms) ? gamePayload.platforms : [],
    genres: Array.isArray(gamePayload.genres) ? gamePayload.genres : [],
    
    // Field name mappings
    poster_url: gamePayload.poster || null,
    trailer_url: gamePayload.trailer || null,
    short_description: gamePayload.description || null,
    storyline: gamePayload.plot || null,
    release_date: gamePayload.releaseDate || null,
    
    // Media
    images: Array.isArray(gamePayload.images) ? gamePayload.images : [],
    
    // Gameplay - flatten nested structure
    mechanics: Array.isArray(gamePayload.gameplay?.mechanics) 
      ? gamePayload.gameplay.mechanics 
      : [],
    
    // Modes - transform structure (desc -> description)
    modes: Array.isArray(gamePayload.gameplay?.modes)
      ? gamePayload.gameplay.modes.map(mode => ({
          mode: mode.mode || '',
          description: mode.desc || mode.description || ''
        }))
      : [],
    
    // Controls - transform nested object: convert string values to arrays
    // API expects: { movement: ["..."], combat: ["..."], ... }
    // Editor sends: { movement: "...", combat: "...", ... }
    controls: (() => {
      const controlsObj = gamePayload.gameplay?.controls || {};
      const result = {};
      // Convert each control category from string to array
      Object.keys(controlsObj).forEach(key => {
        const value = controlsObj[key];
        if (typeof value === 'string' && value.trim()) {
          // Split by comma or newline, or keep as single item array
          result[key] = value.split(/[,\n]/).map(s => s.trim()).filter(s => s.length > 0);
        } else if (Array.isArray(value)) {
          result[key] = value;
        } else if (value) {
          // Convert other types to array
          result[key] = [String(value)];
        } else {
          result[key] = [];
        }
      });
      return result;
    })(),
    
    // System Requirements - flatten nested structure
    os_min: gamePayload.requirements?.os?.min || null,
    os_rec: gamePayload.requirements?.os?.rec || null,
    cpu_min: gamePayload.requirements?.cpu?.min || null,
    cpu_rec: gamePayload.requirements?.cpu?.rec || null,
    ram_min: gamePayload.requirements?.ram?.min || null,
    ram_rec: gamePayload.requirements?.ram?.rec || null,
    gpu_min: gamePayload.requirements?.gpu?.min || null,
    gpu_rec: gamePayload.requirements?.gpu?.rec || null,
    storage_min: gamePayload.requirements?.storage?.min || null,
    storage_rec: gamePayload.requirements?.storage?.rec || null,
    directx: gamePayload.requirements?.directx || null,
    
    // Reviews - flatten nested structure
    expert_reviews: Array.isArray(gamePayload.reviews?.expert)
      ? gamePayload.reviews.expert.map(review => ({
          site: review.site || '',
          quote: review.quote || null,
          rating: review.rating || null,
          max_rating: review.maxRating || review.max_rating || null
        }))
      : [],
    
    user_reviews: Array.isArray(gamePayload.reviews?.user)
      ? gamePayload.reviews.user.map(review => ({
          username: review.username || '',
          comment: review.comment || null,
          rating: review.rating || null
        }))
      : [],
    
    aggregate_rating: gamePayload.reviews?.aggregate || null,
    
    // Extras
    dlcs: Array.isArray(gamePayload.dlcs)
      ? gamePayload.dlcs.map(dlc => ({
          title: dlc.title || '',
          description: dlc.desc || dlc.description || null,
          image_url: dlc.image || dlc.image_url || null
        }))
      : [],
    
    awards: Array.isArray(gamePayload.awards)
      ? gamePayload.awards.map(award => ({
          year: award.year || null,
          title: award.title || '',
          organization: award.org || award.organization || null
        }))
      : [],
    
    achievements: Array.isArray(gamePayload.achievements)
      ? gamePayload.achievements.map(ach => ({
          title: ach.title || '',
          description: ach.desc || ach.description || null
        }))
      : [],
    
    similar_games: Array.isArray(gamePayload.similarGames) 
      ? gamePayload.similarGames 
      : [],
  };

  return apiPayload;
}

/**
 * Transform API format to GamePostEditor format
 * @param {Object} apiPayload - Payload from API
 * @returns {Object} - GamePostEditor-compatible payload
 */
export function transformAPIToEditorPayload(apiPayload) {
  if (!apiPayload || typeof apiPayload !== 'object') {
    return null;
  }

  return {
    // Basic Info
    title: apiPayload.title || '',
    poster: apiPayload.poster_url || null,
    trailer: apiPayload.trailer_url || null,
    developer: apiPayload.developer || null,
    publisher: apiPayload.publisher || null,
    releaseDate: apiPayload.release_date || null,
    platforms: Array.isArray(apiPayload.platforms) ? apiPayload.platforms : [],
    genres: Array.isArray(apiPayload.genres) ? apiPayload.genres : [],
    description: apiPayload.short_description || null,
    
    // Media
    images: Array.isArray(apiPayload.images) ? apiPayload.images : [],
    plot: apiPayload.storyline || null,
    
    // Gameplay
    gameplay: {
      mechanics: Array.isArray(apiPayload.mechanics) ? apiPayload.mechanics : [],
      modes: Array.isArray(apiPayload.modes)
        ? apiPayload.modes.map(mode => ({
            mode: mode.mode || '',
            desc: mode.description || ''
          }))
        : [],
      // Controls: convert arrays back to strings for editor (join with comma)
      controls: (() => {
        const controlsObj = apiPayload.controls || {};
        const result = {};
        Object.keys(controlsObj).forEach(key => {
          const value = controlsObj[key];
          if (Array.isArray(value)) {
            // Join array items with comma for editor display
            result[key] = value.join(', ');
          } else if (typeof value === 'string') {
            result[key] = value;
          } else {
            result[key] = '';
          }
        });
        return result;
      })()
    },
    
    // System Requirements
    requirements: {
      os: {
        min: apiPayload.os_min || null,
        rec: apiPayload.os_rec || null
      },
      cpu: {
        min: apiPayload.cpu_min || null,
        rec: apiPayload.cpu_rec || null
      },
      ram: {
        min: apiPayload.ram_min || null,
        rec: apiPayload.ram_rec || null
      },
      gpu: {
        min: apiPayload.gpu_min || null,
        rec: apiPayload.gpu_rec || null
      },
      storage: {
        min: apiPayload.storage_min || null,
        rec: apiPayload.storage_rec || null
      },
      directx: apiPayload.directx || null
    },
    
    // Reviews
    reviews: {
      expert: Array.isArray(apiPayload.expert_reviews)
        ? apiPayload.expert_reviews.map(review => ({
            site: review.site || '',
            quote: review.quote || null,
            rating: review.rating || null,
            maxRating: review.max_rating || null
          }))
        : [],
      user: Array.isArray(apiPayload.user_reviews)
        ? apiPayload.user_reviews.map(review => ({
            username: review.username || '',
            comment: review.comment || null,
            rating: review.rating || null
          }))
        : [],
      aggregate: apiPayload.aggregate_rating || null
    },
    
    // Extras
    dlcs: Array.isArray(apiPayload.dlcs)
      ? apiPayload.dlcs.map(dlc => ({
          title: dlc.title || '',
          desc: dlc.description || null,
          image: dlc.image_url || null
        }))
      : [],
    
    awards: Array.isArray(apiPayload.awards)
      ? apiPayload.awards.map(award => ({
          year: award.year || null,
          title: award.title || '',
          org: award.organization || null
        }))
      : [],
    
    achievements: Array.isArray(apiPayload.achievements)
      ? apiPayload.achievements.map(ach => ({
          title: ach.title || '',
          desc: ach.description || null
        }))
      : [],
    
    similarGames: Array.isArray(apiPayload.similar_games) 
      ? apiPayload.similar_games 
      : [],
  };
}
