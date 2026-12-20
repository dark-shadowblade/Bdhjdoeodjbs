// Vercel serverless endpoint.
// Resolves a supplied direct media URL, or extracts one from an Arya Vidya
// play.php link. Empty video_url values require the provider's authorized
// playback integration; this endpoint does not defeat protected playback.
const ALLOWED_PAGE_HOST = "stream.aryavidya.cc";
const MEDIA_HOSTS = new Set(["stream.aryavidya.cc", "static.pw.live"]);
function validMedia(raw) {
  let media;
  try { media = new URL(raw); } catch { return null; }
  if (media.protocol !== "https:" || !MEDIA_HOSTS.has(media.hostname)) return null;
  return media;
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  let input;
  try { input = typeof req.body === "string" ? JSON.parse(req.body) : req.body; }
  catch { return res.status(400).json({ error: "Invalid JSON body." }); }
  try {
    if (!input || typeof input.url !== "string" || input.url.length > 12000) {
      return res.status(400).json({ error: "Provide a valid lecture or media URL." });
    }
    const parsed = new URL(input.url);
    if (parsed.protocol !== "https:") {
      return res.status(400).json({ error: "Only HTTPS URLs are accepted." });
    }
    // Direct, user-supplied media URL mode.
    if (MEDIA_HOSTS.has(parsed.hostname) && !parsed.pathname.endsWith("/play.php")) {
      return res.status(200).json({
        metadata: { title: input.title || "Direct video", poster: input.poster || "", video_id: "", batch_id: "", subject_id: "", topic_id: "" },
        source: parsed.toString()
      });
    }
    if (parsed.hostname !== ALLOWED_PAGE_HOST || !parsed.pathname.endsWith("/play.php")) {
      return res.status(400).json({ error: "Paste an Arya Vidya play.php link or a direct HTTPS media URL from an allowed media host." });
    }
    const q = parsed.searchParams;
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
      error: "Lecture details loaded, but video_url is empty. This link needs the provider's authorized playback-resolver API; no stream URL is present in the link itself."
    });
    const media = validMedia(raw);
    if (!media) return res.status(400).json({ metadata, error: "The media URL is invalid or its host is not allowlisted." });
    return res.status(200).json({ metadata, source: media.toString() });
  } catch {
    return res.status(400).json({ error: "Malformed lecture URL." });
  }
};
