import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  const tracks = [
    ["Neon Skyline", 201000],
    ["Midnight Drive", 185000],
    ["Ocean Echo", 242000],
    ["Golden Hour", 198000],
    ["Static Hearts", 176000],
    ["Cloud Parade", 223000],
    ["Signal Fire", 207000],
    ["Lunar Bloom", 214000],
    ["Velvet Rain", 231000],
    ["City Lights", 193000],
    ["Wild Current", 205000],
    ["Paper Planes", 189000],
    ["Afterglow", 218000],
    ["Silver Lines", 196000],
    ["Northern Stars", 228000],
    ["Summer Ghosts", 211000],
    ["Slow Motion", 220000],
    ["Open Road", 199000],
    ["Daydream Static", 203000],
    ["Electric Tide", 225000],
  ];

  const playlists = [
    ["Morning Boost", "Upbeat songs to start the day strong."],
    ["Late Night Coding", "Focused tracks for long coding sessions."],
    ["Rainy Afternoon", "Soft songs for a gray and cozy day."],
    ["Road Trip", "Sing-along tracks for the highway."],
    ["Gym Push", "High-energy tracks for workouts."],
    ["Lo-Fi Focus", "Steady background music for studying."],
    ["Weekend Chill", "Easygoing songs for relaxing at home."],
    ["Sunset Walk", "Warm tracks for an evening walk."],
    ["Indie Mix", "A mix of bright and moody indie favorites."],
    ["Deep Work", "Minimal distractions and smooth momentum."],
  ];

  const playlistTracks = [
    [1, 1],
    [1, 4],
    [1, 10],
    [2, 2],
    [2, 7],
    [2, 13],
    [3, 3],
    [3, 9],
    [4, 11],
    [4, 18],
    [5, 5],
    [5, 20],
    [6, 6],
    [6, 17],
    [7, 16],
    [8, 8],
    [8, 15],
    [9, 12],
    [9, 19],
    [10, 14],
  ];

  for (const [name, durationMs] of tracks) {
    await db.query(
      "INSERT INTO tracks (name, duration_ms) VALUES ($1, $2)",
      [name, durationMs],
    );
  }

  for (const [name, description] of playlists) {
    await db.query(
      "INSERT INTO playlists (name, description) VALUES ($1, $2)",
      [name, description],
    );
  }

  for (const [playlistId, trackId] of playlistTracks) {
    await db.query(
      "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2)",
      [playlistId, trackId],
    );
  }
}
