const Movie = require("../models/Movie");
const Show = require("../models/Show");
const User = require("../models/User");
const Subscription = require("../models/Subscription");
const UserProgress = require("../models/UserProgress");

// Helpers
const parseGenreTop = (docs) =>
  (docs || []).map((d) => ({ genre: d._id ?? "", count: d.count ?? 0 }));

// GET /api/admin/analytics
// Overview + chart-ready aggregates.
const getAnalytics = async (req, res) => {
  try {
    const [
      totalMovies,
      totalShows,
      totalUsers,
      totalSubscriptions,
      genresAgg,
      platformsAgg,
      popularContentAgg,
      mostActiveUsersAgg,
      subscriptionAgg,
      movieMostPopularAgg,
      showMostPopularAgg,
    ] = await Promise.all([
      Movie.countDocuments(),
      Show.countDocuments(),
      User.countDocuments(),
      Subscription.countDocuments(),

      // Movies by genre
      Movie.aggregate([
        { $group: { _id: "$genre", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),

      // Shows by platform
      Show.aggregate([
        { $group: { _id: "$platform", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),

      // Most tracked content (by number of progress docs)
      UserProgress.aggregate([
        { $group: { _id: { contentType: "$contentType", contentId: "$contentId" }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),

      // Most active users (by progress docs count)
      UserProgress.aggregate([
        { $group: { _id: "$userId", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),

      // Subscription distribution by platform
      Subscription.aggregate([
        { $group: { _id: "$platform", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      // Most popular movies/shows by watch progress (UserProgress only)
      UserProgress.aggregate([
        { $match: { contentType: "movie" } },
        {
          $group: {
            _id: "$contentId",
            views: {
              $sum: {
                $cond: [{ $in: ["$status", ["watching", "completed"]] }, 1, 0],
              },
            },
            completed: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
          },
        },
        { $sort: { views: -1 } },
        { $limit: 10 },
      ]),

      UserProgress.aggregate([
        { $match: { contentType: "show" } },
        {
          $group: {
            _id: "$contentId",
            views: {
              $sum: {
                $cond: [{ $in: ["$status", ["watching", "completed"]] }, 1, 0],
              },
            },
            completed: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
          },
        },
        { $sort: { views: -1 } },
        { $limit: 10 },
      ]),
    ]);

    const genres = parseGenreTop(genresAgg);
    const platforms = (platformsAgg || []).map((d) => ({ platform: d._id ?? "", count: d.count ?? 0 }));

    // Determine most popular/genre based on available aggregates
    const mostPopularPlatform = platforms[0]?.platform && platforms[0].platform !== "" ? platforms[0].platform : null;
    const mostWatchedGenre = genres[0]?.genre || null;

    const subscriptionDistribution = (subscriptionAgg || []).map((d) => ({
      platform: d._id ?? "",
      count: d.count ?? 0,
    }));

    // Keep response shape compatible with the frontend (AdminDashboard/AdminAnalytics).
    // Also avoid sending raw empty aggregates.
    res.json({
      totalMovies,
      totalShows,
      totalUsers,
      totalSubscriptions,
      mostPopularPlatform,
      mostWatchedGenre,
      analytics: {
        moviesByGenre: genres,
        showsByPlatform: platforms,
        mostTrackedContent: popularContentAgg || [],
        mostActiveUsers: mostActiveUsersAgg || [],
        subscriptionDistribution: subscriptionDistribution || [],
        popularMovies: movieMostPopularAgg || [],
        popularShows: showMostPopularAgg || [],
      },
    });

  } catch (err) {
    console.error("getAnalytics error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/trending
// Return most watched movies/shows based on UserProgress.
// Uses status in progress as a proxy for watch count.
const getTrending = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const [trendingMovies, trendingShows] = await Promise.all([
      UserProgress.aggregate([
        { $match: { contentType: "movie", status: { $in: ["watching", "completed"] } } },
        {
          $group: {
            _id: "$contentId",
            views: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
          },
        },
        { $sort: { views: -1 } },
        { $limit: Number(limit) },
      ]),
      UserProgress.aggregate([
        { $match: { contentType: "show", status: { $in: ["watching", "completed"] } } },
        {
          $group: {
            _id: "$contentId",
            views: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
          },
        },
        { $sort: { views: -1 } },
        { $limit: Number(limit) },
      ]),
    ]);

    res.json({
      trendingMovies: (trendingMovies || []).map((d) => ({
        contentId: d._id,
        views: d.views ?? 0,
        completed: d.completed ?? 0,
      })),
      trendingShows: (trendingShows || []).map((d) => ({
        contentId: d._id,
        views: d.views ?? 0,
        completed: d.completed ?? 0,
      })),
    });
  } catch (err) {
    console.error("getTrending error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/platforms
// Return content count grouped by platform.
const getPlatforms = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const [moviePlatformsAgg, showPlatformsAgg] = await Promise.all([
      Movie.aggregate([
        { $group: { _id: "$platform", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: Number(limit) },
      ]),
      Show.aggregate([
        { $group: { _id: "$platform", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: Number(limit) },
      ]),
    ]);

    // Merge counts per platform
    const byPlatform = new Map();
    for (const d of moviePlatformsAgg || []) byPlatform.set(d._id, (byPlatform.get(d._id) || 0) + (d.count ?? 0));
    for (const d of showPlatformsAgg || []) byPlatform.set(d._id, (byPlatform.get(d._id) || 0) + (d.count ?? 0));

    const platforms = Array.from(byPlatform.entries())
      .map(([platform, count]) => ({ platform: platform ?? "", count }))
      .sort((a, b) => b.count - a.count);

    res.json({ platforms });
  } catch (err) {
    console.error("getPlatforms error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/genres
// Return content grouped by genre.
const getGenres = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    // Movie has `genre`, Show has `genre` too.
    const [movieGenresAgg, showGenresAgg] = await Promise.all([
      Movie.aggregate([
        { $match: { genre: { $exists: true, $ne: "" } } },
        { $group: { _id: "$genre", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: Number(limit) },
      ]),
      Show.aggregate([
        { $match: { genre: { $exists: true, $ne: "" } } },
        { $group: { _id: "$genre", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: Number(limit) },
      ]),
    ]);

    const byGenre = new Map();
    for (const d of movieGenresAgg || []) byGenre.set(d._id, (byGenre.get(d._id) || 0) + (d.count ?? 0));
    for (const d of showGenresAgg || []) byGenre.set(d._id, (byGenre.get(d._id) || 0) + (d.count ?? 0));

    const genres = Array.from(byGenre.entries())
      .map(([genre, count]) => ({ genre: genre ?? "", count }))
      .sort((a, b) => b.count - a.count);

    res.json({ genres });
  } catch (err) {
    console.error("getGenres error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/activity
// Return recent activity feed:
// - new users
// - recently added movies/shows
// - recent watch progress updates
const getActivity = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const [recentUsers, recentMovies, recentShows, recentProgress] = await Promise.all([
      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email role createdAt")
        .lean(),
      Movie.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("title platform createdAt")
        .lean(),
      Show.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("title platform createdAt")
        .lean(),
      UserProgress.aggregate([
        { $sort: { updatedAt: -1 } },
        { $limit: 10 },
        {
          $project: {
            _id: 0,
            userId: 1,
            contentId: 1,
            contentType: 1,
            status: 1,
            updatedAt: 1,
          },
        },
      ]),
    ]);

    const feed = [];

    for (const u of recentUsers || []) {
      feed.push({
        type: "new_user",
        title: `New user: ${u.name}`,
        subtitle: u.email,
        createdAt: u.createdAt,
      });
    }

    for (const m of recentMovies || []) {
      feed.push({
        type: "recent_movie_added",
        title: `Movie added: ${m.title}`,
        subtitle: m.platform,
        createdAt: m.createdAt,
      });
    }

    for (const s of recentShows || []) {
      feed.push({
        type: "recent_show_added",
        title: `Show added: ${s.title}`,
        subtitle: s.platform,
        createdAt: s.createdAt,
      });
    }

    for (const p of recentProgress || []) {
      feed.push({
        type: "watch_progress_updated",
        title: `${p.contentType === "movie" ? "Movie" : "Show"} progress updated`,
        subtitle: `Status: ${p.status}`,
        createdAt: p.updatedAt,
        meta: {
          userId: p.userId,
          contentId: p.contentId,
          contentType: p.contentType,
          status: p.status,
        },
      });
    }

    feed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({ activity: feed.slice(0, Number(limit)) });
  } catch (err) {
    console.error("getActivity error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/user-activity-trends
// Return user activity grouped by date.
const getUserActivityTrends = async (req, res) => {
  try {
    const { days = 14 } = req.query;
    const daysNum = Number(days) || 14;

    const since = new Date();
    since.setDate(since.getDate() - daysNum);

    const trends = await UserProgress.aggregate([
      { $match: { updatedAt: { $gte: since } } },
      {
        $group: {
          _id: {
            date: {
              $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" },
            },
            userId: "$userId",
          },
          activityCount: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.date",
          activeUsers: { $sum: 1 },
          totalActivityCount: { $sum: "$activityCount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      trends: (trends || []).map((d) => ({
        date: d._id,
        activeUsers: d.activeUsers ?? 0,
        totalActivityCount: d.totalActivityCount ?? 0,
      })),
      rangeDays: daysNum,
    });
  } catch (err) {
    console.error("getUserActivityTrends error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// FIXED: Exports - Added getUserActivityTrends which was missing
module.exports = {
  getAnalytics,
  getTrending,
  getPlatforms,
  getGenres,
  getActivity,
  getUserActivityTrends, // ← THIS WAS MISSING - NOW ADDED
};