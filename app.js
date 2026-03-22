import express from "express";
import db from "#db/client";

const app = express();
app.locals.db = db;

app.use(express.json());

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

app.get("/tracks", async (req, res, next) => {
  try {
    const { rows } = await req.app.locals.db.query(
      "SELECT * FROM tracks ORDER BY id",
    );
    res.send(rows);
  } catch (error) {
    next(error);
  }
});

app.get("/tracks/:id", async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).send({ error: "Track id must be a number." });
  }

  try {
    const { rows: [track] } = await req.app.locals.db.query(
      "SELECT * FROM tracks WHERE id = $1",
      [id],
    );

    if (!track) {
      return res.status(404).send({ error: "Track not found." });
    }

    res.send(track);
  } catch (error) {
    next(error);
  }
});

app.get("/playlists", async (req, res, next) => {
  try {
    const { rows } = await req.app.locals.db.query(
      "SELECT * FROM playlists ORDER BY id",
    );
    res.send(rows);
  } catch (error) {
    next(error);
  }
});

app.post("/playlists", async (req, res, next) => {
  const { name, description } = req.body ?? {};
  if (!name || !description) {
    return res
      .status(400)
      .send({ error: "Request body must include name and description." });
  }

  try {
    const { rows: [playlist] } = await req.app.locals.db.query(
      "INSERT INTO playlists (name, description) VALUES ($1, $2) RETURNING *",
      [name, description],
    );
    res.status(201).send(playlist);
  } catch (error) {
    next(error);
  }
});

app.get("/playlists/:id", async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).send({ error: "Playlist id must be a number." });
  }

  try {
    const { rows: [playlist] } = await req.app.locals.db.query(
      "SELECT * FROM playlists WHERE id = $1",
      [id],
    );

    if (!playlist) {
      return res.status(404).send({ error: "Playlist not found." });
    }

    res.send(playlist);
  } catch (error) {
    next(error);
  }
});

app.get("/playlists/:id/tracks", async (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).send({ error: "Playlist id must be a number." });
  }

  try {
    const { rows: [playlist] } = await req.app.locals.db.query(
      "SELECT * FROM playlists WHERE id = $1",
      [id],
    );

    if (!playlist) {
      return res.status(404).send({ error: "Playlist not found." });
    }

    const { rows } = await req.app.locals.db.query(
      `SELECT tracks.*
       FROM playlists_tracks
       JOIN tracks ON tracks.id = playlists_tracks.track_id
       WHERE playlists_tracks.playlist_id = $1
       ORDER BY tracks.id`,
      [id],
    );

    res.send(rows);
  } catch (error) {
    next(error);
  }
});

app.post("/playlists/:id/tracks", async (req, res, next) => {
  const playlistId = parseId(req.params.id);
  if (playlistId === null) {
    return res.status(400).send({ error: "Playlist id must be a number." });
  }

  const { trackId } = req.body ?? {};
  if (!Number.isInteger(trackId)) {
    return res.status(400).send({ error: "Request body must include trackId." });
  }

  try {
    const { rows: [playlist] } = await req.app.locals.db.query(
      "SELECT * FROM playlists WHERE id = $1",
      [playlistId],
    );

    if (!playlist) {
      return res.status(404).send({ error: "Playlist not found." });
    }

    const { rows: [track] } = await req.app.locals.db.query(
      "SELECT * FROM tracks WHERE id = $1",
      [trackId],
    );

    if (!track) {
      return res.status(400).send({ error: "Track not found." });
    }

    const { rows: [playlistTrack] } = await req.app.locals.db.query(
      `INSERT INTO playlists_tracks (playlist_id, track_id)
       VALUES ($1, $2)
       RETURNING *`,
      [playlistId, trackId],
    );

    res.status(201).send(playlistTrack);
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  if (error.code === "23505") {
    return res.status(400).send({ error: "Track is already in this playlist." });
  }

  if (error.code?.startsWith("23")) {
    return res.status(400).send({ error: "Database constraint error." });
  }

  console.error(error);
  res.status(500).send({ error: "Internal server error." });
});

export default app;
