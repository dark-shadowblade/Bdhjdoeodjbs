// Vercel serverless endpoint. Accepts only a direct media URL supplied in
// the play.php query. It intentionally does not decrypt protected payloads.
const ALLOWED_PAGE_HOST = "stream.aryavidya.cc";
const MEDIA_HOSTS = new Set(["stream.aryavidya.cc", "static.pw.live"]);
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  let input;
  try { input = typeof req.body === "string" ? JSON.parse(req.body) : req.body; }
  catch { return res.status(400).json({ error: "Invalid JSON body." }); }
  try {
    if (!input || typeof input.url !== "string" || input.url.length > 12000) {
      return res.status(400).json({ error: "Provide a valid play.php URL." });
    }
    const page = new URL(input.url);
    if (page.protocol !== "https:" || page.hostname !== ALLOWED_PAGE_HOST || !page.pathname.endsWith("/play.php")) {
      return res.status(400).json({ error: "Only an HTTPS stream.aryavidya.cc play.php link is accepted." });
    }
    const q = page.searchParams;
    const metadata = {
      title: q.get("title") || "Untitled lecture",
      poster: q.get("poster") || "",
      video_id: q.get("video_id") || "",
      batch_id: q.get("batch_id") || "",
      subject_id: q.get("subject_id") || "",
      topic_id: q.get("topic_id") || ""
    };
    const raw = q.get("video_url") || "";
    if (!raw) return res.status(409).json({
      metadata,
      error: "Lecture details loaded, but video_url is empty. An authorized provider resolver is still required; this endpoint does not decrypt protected playback data."
    });
    let media;
    try { media = new URL(raw); } catch { return res.status(400).json({ metadata, error: "The video_url is not a valid URL." }); }
    if (media.protocol !== "https:" || !MEDIA_HOSTS.has(media.hostname)) {
      return res.status(400).json({ metadata, error: "The media host is not allowlisted. Add an authorized host in api/resolve.js if appropriate." });
    }
    return res.status(200).json({ metadata, source: media.toString() });
  } catch {
    return res.status(400).json({ error: "Malformed lecture URL." });
  }
};