"""Python twin of scripts/venue-display.mjs (Andy, 2026-12-12): a venue in
content/venues.json with "showArt": false AND "showLogo": false is PLAIN, and its
stories never go into Instagram art (banners, promos, the reel)."""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def load_venues():
    return json.loads((ROOT / "content" / "venues.json").read_text())["venues"]


def _match(text, venues):
    if not text:
        return None
    hay, best, best_len = str(text).lower(), None, 0
    for key, v in venues.items():
        for alias in v.get("match", []):
            if len(alias) > best_len and alias.lower() in hay:
                best, best_len = key, len(alias)
    return best


def story_venue_key(story, venues):
    if story.get("venueKey") in venues:
        return story["venueKey"]
    where = next((f.get("value") for f in story.get("facts", []) if f.get("label", "").lower() in ("where", "venue")), None)
    return _match((story.get("event") or {}).get("locationName"), venues) or _match(where, venues)


def is_plain(story, venues):
    v = venues.get(story_venue_key(story, venues) or "", {})
    return v.get("showArt") is False and v.get("showLogo") is False


def visible_stories(ep, venues=None):
    """Feature + stories, without any plain venue's stories."""
    venues = venues if venues is not None else load_venues()
    return [s for s in [ep["feature"], *ep["stories"]] if not is_plain(s, venues)]
