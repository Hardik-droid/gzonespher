// src/pages/GamePage.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link, useLocation } from "react-router-dom";

import GameHeader from "../components/gamepage/GameHeader";
import GameCarousel from "../components/gamepage/GameCarousel";
import GameStory from "../components/gamepage/GameStory";
import GameGameplay from "../components/gamepage/GameGameplay";
import GameRequirements from "../components/gamepage/GameSystemRequirements";
import GameExpertReviews from "../components/gamepage/GameExpertReviews";
import GameUserReviews from "../components/gamepage/GameUserReviews";
import GameExtras from "../components/gamepage/GameExtras";
import GameCommunityLinks from "../components/gamepage/GameCommunityLinks";
import GameBuyLinks from "../components/gamepage/GameBuyLinks";
import GameSimilar from "../components/gamepage/GameSimilar";
import GameSidebar from "../components/gamepage/GameSidebar";
import GameCommunityHub from "../components/gamepage/GameCommunityHub";

/**
 * NOTE: In production, move this to src/data/games.(ts|js) and import it.
 * Keeping inline here only to match the current structure you shared.
 */
const gameData = {
  games: {
    valorant: {
      title: "Valorant",
      poster: "/images/Valorantposter.jpg",
      trailer: "https://www.youtube.com/embed/e_E9W2vsRbQ",
      developer: "Riot Games",
      publisher: "Riot Games",
      releaseDate: "June 2, 2020",
      platforms: ["PC", "PlayStation", "Xbox", "Mobile"],
      genres: ["Shooter", "Tactical", "Multiplayer"],
      description:
        "Valorant is a 5v5 character-based tactical shooter where precise gunplay meets unique agent abilities.",
      images: [
        "/images/gaming.jpg",
        "/images/gaming2.jpg",
        "/images/game_wall.jpg",
        "/images/gaming5.png",
      ],
      plot: "In the near future, Earth is forever changed by an event known as First Light...",
      gameplay: {
        mechanics: [
          "Tactical 5v5 shooting with precise gunplay",
          "Character abilities and strategic team play",
          "Round-based economy system",
          "Spike planting and defusal objectives",
        ],
        modes: [
          { mode: "Unrated", desc: "Casual competitive play without rank implications" },
          { mode: "Competitive", desc: "Ranked gameplay with skill-based matchmaking" },
          { mode: "Spike Rush", desc: "Shorter rounds with pre-equipped weapons" },
          { mode: "Deathmatch", desc: "Free-for-all combat training" },
        ],
        controls: {
          movement: "WASD keys for movement",
          combat: "Mouse for aiming and shooting",
          abilities: "Q, E, C, X keys for agent abilities",
          interface: "Tab for scoreboard, B for buy menu",
        },
      },
      requirements: {
        os: { min: "Windows 10 64-bit", rec: "Windows 11 64-bit" },
        cpu: { min: "Intel i3-4150", rec: "Intel i5-9400F" },
        ram: { min: "4 GB", rec: "8 GB" },
        gpu: { min: "Intel HD 4000", rec: "GTX 1050 Ti" },
        storage: { min: "8 GB", rec: "16 GB" },
        directx: "Version 11",
      },
      reviews: {
        expert: [
          {
            site: "IGN",
            quote:
              "A gorgeous open-world game with a unique setting, satisfying combat, and a strong protagonist.",
            rating: 9.3,
            maxRating: 10,
          },
          {
            site: "Metacritic",
            desc: "Metascore – Generally Favorable based on around 115 critic reviews",
            rating: 89,
            maxRating: 100,
            reviewsCount: 115,
          },
          {
            site: "OpenCritic",
            desc: "Holds a Strong rating with an average score of approximately 89/100",
            rating: 89,
            maxRating: 100,
          },
        ],
        aggregate: 9.0,
        user: [
          { username: "ProGamer2023", comment: "Amazing tactical gameplay, love the agent abilities!", rating: 5 },
          { username: "FPSFan", comment: "Great game but can be frustrating for beginners.", rating: 4 },
        ],
      },
      dlcs: [{ title: "Night Market Expansion", desc: "New maps and agents.", image: "/images/dlc1.jpg" }],
      awards: [{ year: 2023, title: "Best Multiplayer Game", org: "The Game Awards" }],
      achievements: [{ title: "First Blood", desc: "Win your first match." }],
      similarGames: ["apex", "csgo", "overwatch"],
      platformLinks: [
        { label: "Official Website", icon: "/images/website.svg", url: "https://gzonesphere.com" },
        { label: "Instagram", icon: "/images/instagram.svg", url: "https://instagram.com/gzonesphere" },
        { label: "YouTube", icon: "/images/youtube.svg", url: "https://youtube.com/gzonesphere" },
        { label: "WhatsApp", icon: "/images/whatsapp.svg", url: "https://wa.me/123456789" },
        { label: "Facebook", icon: "/images/facebook.svg", url: "https://facebook.com/gzonesphere" },
        { label: "LinkedIn", icon: "/images/linkedin.svg", url: "https://linkedin.com/company/gzonesphere" },
        { label: "Twitter/X", icon: "/images/twitter.svg", url: "https://twitter.com/gzonesphere" },
        { label: "Twitch", icon: "/images/twitch.svg", url: "https://twitch.tv/gzonesphere" },
        { label: "Official Forum", icon: "/images/forum.svg", url: "https://forum.gzonesphere.com" },
      ],
      gameLinks: [
        { label: "Game Official Site", icon: "/images/website.svg", url: "https://playvalorant.com" },
        { label: "Instagram", icon: "/images/instagram.svg", url: "https://instagram.com/valorant" },
        { label: "YouTube", icon: "/images/youtube.svg", url: "https://youtube.com/valorant" },
        { label: "Discord", icon: "/images/discord.svg", url: "https://discord.gg/valorant" },
        { label: "Reddit Community", icon: "/images/reddit.svg", url: "https://reddit.com/r/valorant" },
        { label: "Twitter/X", icon: "/images/twitter.svg", url: "https://twitter.com/valorant" },
        { label: "Esports Live", icon: "/images/trophy.svg", url: "https://valorantesports.com/" },
        { label: "Twitch", icon: "/images/twitch.svg", url: "https://twitch.tv/valorant" },
        { label: "Official Forum", icon: "/images/forum.svg", url: "https://forums.playvalorant.com/" },
      ],
    },
    apex: { title: "Apex Legends", poster: "/images/apex.jpg" },
    csgo: { title: "Counter-Strike: GO", poster: "/images/csgo.jpg" },
    overwatch: { title: "Overwatch", poster: "/images/overwatch.jpg" },
  },
  ui: {
    userReviews: [
      { username: "Gamer123", comment: "This game is awesome!", rating: 5, isFeatured: true },
      { username: "Newbie", comment: "Fun but tough to master.", rating: 4, isFeatured: false },
    ],
  },
};

// -------- minimal default seed to merge over when previewing --------
const defaultSeed = {
  title: "Untitled Game",
  description: "",
  poster: "",
  trailer: "",
  developer: "",
  publisher: "",
  releaseDate: "",
  platforms: [],
  genres: [],
  images: [],
  plot: "",
  gameplay: { mechanics: [], modes: [], controls: {} },
  requirements: {},
  reviews: { expert: [], aggregate: null, user: [] },
  dlcs: [],
  awards: [],
  achievements: [],
  similarGames: [],
  platformLinks: [],
  gameLinks: [],
};

/** Safely read a stored gamepost from localStorage (used for admin previews). */
function readStoredGameBySlug(slug) {
  try {
    const raw = window?.localStorage?.getItem("gzs.games");
    if (!raw) return null;
    const rows = JSON.parse(raw);
    return rows.find((r) => r.slug === slug) || null;
  } catch {
    return null;
  }
}

const useQuery = () => new URLSearchParams(useLocation().search);

/**
 * Preview-aware:
 * - accepts props: { slug: slugProp, preview, injectedData, disableLive }
 * - uses injectedData (from Admin Preview) when provided
 * - otherwise reads localStorage (admin drafts) or falls back to seed gameData
 * - reads ?preview=1|true if preview prop not passed
 */
export default function GamePage({
  slug: slugProp,
  preview: previewProp = false,
  injectedData = null,
  disableLive = false,
}) {
  const params = useParams();
  const q = useQuery();

  // Extract slug from route params - route uses :gameId
  const routeSlug = params?.gameId || params?.slug || params?.id;
  
  // Accept any slug from route - let API handle validation
  // Filter out route template strings and special routes like "GamePost"
  const slug = slugProp || (
    routeSlug && 
    typeof routeSlug === 'string' && 
    !routeSlug.startsWith(':') && 
    routeSlug.toLowerCase() !== 'gamepost' // Exclude "GamePost" route
      ? routeSlug.trim() 
      : null
  );

  // Prefer prop, else URL ?preview=1|true
  const preview = previewProp ?? (q.get("preview") === "1" || q.get("preview") === "true");

  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [post, setPost] = useState(injectedData || null);

  // Reset carousel when the slug changes
  useEffect(() => {
    setCurrentSlide(0);
  }, [slug]);

  // Load from injectedData (admin) OR API (published posts) OR localStorage (admin saved) OR fallback seed
  useEffect(() => {
    let mounted = true;

    // If Admin Preview passed the record/payload, trust it
    if (injectedData) {
      setPost(injectedData);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        setError(null);

        if (preview) {
          // Preview: read saved record from localStorage
          const stored = readStoredGameBySlug(slug);
          setPost(stored || null);
        } else {
          // Public route: fetch from API
          // Skip only if slug is clearly invalid (route template)
          if (!slug || slug.startsWith(':')) {
            setPost(null);
            return;
          }
          
          try {
            const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
            const cleanApiUrl = apiUrl.replace(/\/+$/, '').replace(/\/api\/v1$/, '');
            
            // Normalize slug: trim whitespace and convert to lowercase
            // This ensures consistent matching with backend
            const normalizedSlug = slug.trim().toLowerCase();
            
            if (!normalizedSlug) {
              setPost(null);
              return;
            }
            
            // Create AbortController for timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
            
            // Properly encode slug for URL - encodeURIComponent handles special characters
            // FastAPI will decode it automatically
            const encodedSlug = encodeURIComponent(normalizedSlug);
            
            const apiEndpoint = `${cleanApiUrl}/api/v1/gameposts/public/${encodedSlug}`;
            
            const response = await fetch(apiEndpoint, {
              signal: controller.signal,
              headers: {
                'Accept': 'application/json',
              }
            });
            
            clearTimeout(timeoutId);
            
            // 304 Not Modified – keep existing post state, don't overwrite
            if (response.status === 304) {
              return;
            }

            if (response.ok) {
              try {
                const data = await response.json();
                if (data && typeof data === 'object') {
                  setPost(data);
                  setError(null);
                } else {
                  setPost(null);
                  setError(null);
                }
              } catch (jsonError) {
                console.error('Failed to parse response JSON:', jsonError);
                setPost(null);
                setError(null);
              }
            } else if (response.status === 404) {
              // Not found - this is expected for non-existent gameposts
              setError(null);
              setPost(null);
            } else {
              // Other HTTP errors - silently handle
              setError(null);
              setPost(null);
            }
          } catch (apiError) {
            // Silently handle errors - just show "Game not found" UI
            // No error messages for network issues or other failures
            setError(null);
            setPost(null);
          }
        }
      } catch (e) {
        // Silently handle any errors - show "Game not found" UI instead
        setError(null);
        setPost(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [slug, preview, injectedData]);

  /**
   * Final game object resolution order:
   *  - If previewing:
   *      a) injectedData.payload || injectedData
   *      b) localStorage record.payload (from Admin)
   *      c) merge over defaultSeed so UI never shows placeholders
   *  - If not previewing (public route):
   *      a) API post data (from backend)
   *      b) static seed gameData.games[slug] (fallback)
   */
  const game = useMemo(() => {
    if (preview) {
      const injectedPayload = injectedData?.payload || injectedData;
      if (injectedPayload && typeof injectedPayload === "object") {
        return { ...defaultSeed, ...injectedPayload };
      }

      const stored = post?.payload || post;
      if (stored && typeof stored === "object") {
        return { ...defaultSeed, ...stored };
      }

      // minimal to keep UI stable in preview even if nothing is saved yet
      return { ...defaultSeed };
    }

    // Public route: use API data if available
    if (post && typeof post === "object") {
      // Transform API format to component format
      return {
        title: post.title || "",
        poster: post.poster_url || post.cover_image_url || "",
        trailer: post.trailer_url || "",
        developer: post.developer || "",
        publisher: post.publisher || "",
        releaseDate: post.release_date || "",
        platforms: post.platforms || [],
        genres: post.genres || [],
        description: post.short_description || "",
        images: post.images || [],
        plot: post.storyline || "",
        gameplay: {
          mechanics: post.mechanics || [],
          modes: (post.modes || []).map(m => ({ mode: m.mode || "", desc: m.description || "" })),
          controls: post.controls || {}
        },
        requirements: {
          os: { min: post.os_min || "", rec: post.os_rec || "" },
          cpu: { min: post.cpu_min || "", rec: post.cpu_rec || "" },
          ram: { min: post.ram_min || "", rec: post.ram_rec || "" },
          gpu: { min: post.gpu_min || "", rec: post.gpu_rec || "" },
          storage: { min: post.storage_min || "", rec: post.storage_rec || "" },
          directx: post.directx || ""
        },
        reviews: {
          expert: (post.expert_reviews || []).map(r => ({
            site: r.site || "",
            quote: r.quote || null,
            rating: r.rating || null,
            maxRating: r.max_rating || null
          })),
          aggregate: post.aggregate_rating || null,
          user: (post.user_reviews || []).map(r => ({
            username: r.username || "",
            comment: r.comment || null,
            rating: r.rating || null
          }))
        },
        dlcs: (post.dlcs || []).map(d => ({
          title: d.title || "",
          desc: d.description || null,
          image: d.image_url || null
        })),
        awards: (post.awards || []).map(a => ({
          year: a.year || null,
          title: a.title || "",
          org: a.organization || null
        })),
        achievements: (post.achievements || []).map(a => ({
          title: a.title || "",
          desc: a.description || null
        })),
        similarGames: post.similar_games || [],
        platformLinks: (post.platform_links || []).map(l => ({
          label: l.label || "",
          icon_url: l.icon_url || null,
          target_url: l.target_url || ""
        })),
        gameLinks: (post.game_links || []).map(l => ({
          label: l.label || "",
          icon_url: l.icon_url || null,
          target_url: l.target_url || ""
        }))
      };
    }

    // No fallback to seed data for public routes - return null if API data not available
    // This ensures deleted gameposts don't show up from seed data
    return null;
  }, [preview, injectedData, post, slug]);

  const initialUserReviews = gameData.ui.userReviews;

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center p-8">Loading…</div>;
  }

  // Show "Game not found" message - no error messages, just clean UI
  if (!preview && !game && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-8 text-center">
        <div className="max-w-lg">
          <div className="mb-4">
            <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Game Not Found</h1>
          <p className="text-gray-600 mb-6">
            The game you're looking for doesn't exist or may have been removed.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link 
              to="/games" 
              className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse All Games
            </Link>
            <Link 
              to="/" 
              className="inline-block bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Guard: preview mode should have game data
  if (preview && !game) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-8 text-center">
        <div className="max-w-lg">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Preview Mode</h1>
          <p className="text-gray-600 mb-4">No game data available for preview.</p>
        </div>
      </div>
    );
  }

  const gpuSummary = `${game?.requirements?.gpu?.min || "-"} / ${game?.requirements?.gpu?.rec || "-"}`;

  return (
    <div className="bg-[#f8fafc] min-h-screen py-4 px-2 md:px-10 font-sans">
      {/* Header */}
      <GameHeader
        title={game?.title || "Untitled Game"}
        description={game?.description || ""}
        poster={game?.poster}
      />

      {/* Carousel */}
      <GameCarousel
        gameTitle={game?.title}
        trailer={game?.trailer}
        images={game?.images || []}
        currentSlide={currentSlide}
        setCurrentSlide={setCurrentSlide}
        autoPlay
        intervalMs={4000}
      />

      <div className="grid md:grid-cols-4 gap-8">
        {/* Main column */}
        <div className="md:col-span-3 flex flex-col gap-8">
          <GameStory plot={game?.plot || ""} />

          <GameGameplay gameplay={game?.gameplay || { mechanics: [], modes: [], controls: {} }} />

          <GameRequirements requirements={game?.requirements || {}} />

          <GameExpertReviews
            slug={slug}
            expert={game?.reviews?.expert || []}
            aggregate={game?.reviews?.aggregate ?? null}
          />

          <GameUserReviews
            slug={slug}
            user={game?.reviews?.user || initialUserReviews || []}
          />

          <GameExtras
            dlcs={game?.dlcs || []}
            awards={game?.awards || []}
            achievements={game?.achievements || []}
          />

          <GameCommunityLinks
            platformLinks={game?.platformLinks || []}
            gameLinks={game?.gameLinks || []}
            gameTitle={game?.title}
          />

          <GameBuyLinks gameTitle={game?.title} stores={game?.stores} offers={game?.offers} />

          <GameSimilar similarGames={game?.similarGames || []} gameData={gameData.games} />

          {/* Community hub — allow disabling live WS in Admin preview */}
          <GameCommunityHub
            slug={slug}
            initialChatMessages={[]}
            initialUserReviews={(game?.reviews?.user || []).map((r) => ({
              user: r.username,
              text: r.comment,
              rating: r.rating,
            }))}
            disableLive={disableLive}
          />
        </div>

        {/* Sidebar */}
        <GameSidebar
          poster={game?.poster}
          title={game?.title}
          releaseDate={game?.releaseDate}
          developer={game?.developer}
          publisher={game?.publisher}
          platforms={game?.platforms || []}
          gpu={gpuSummary}
          genres={game?.genres || []}
        />
      </div>
    </div>
  );
}
