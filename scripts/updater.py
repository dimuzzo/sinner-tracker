import argparse
import json
import os
import re
import ssl
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_FILE = os.path.join(BASE_DIR, 'data', 'data.json')

API_KEY = os.getenv("API_KEY", "").strip()
HOST = "tennis-api-atp-wta-itf.p.rapidapi.com"
ALLOWED_SCHEMES = {"https"}
PLACEHOLDER_KEYS = {
    "YOUR_API_KEY", "API_KEY", "CHANGEME", "CHANGE_ME", "TEST", "DEMO",
    "NULL", "NONE", "PLACEHOLDER", "SECRET", "TOKEN", "XXX", "EXAMPLE"
}
FORBIDDEN_KEY_NAMES = {
    "api_key", "apikey", "x-rapidapi-key", "rapidapi-key", "rapidapi_key",
    "secret", "client_secret", "access_token", "auth_token", "password", "private_key"
}
SECRET_VALUE_PATTERNS = [
    re.compile(r"x-rapidapi-key", re.IGNORECASE),
    re.compile(r"ghp_[A-Za-z0-9]{20,}"),
    re.compile(r"github_pat_[A-Za-z0-9_]{20,}"),
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
]

HEADERS = {
    'X-RapidAPI-Key': API_KEY,
    'X-RapidAPI-Host': HOST,
    'User-Agent': 'SinnerTrackerBot/2.0 (GitHubActions)'
}

PLAYER_ID = 207989
SEASON = 2026
RACE_YEAR = 2026
MAX_POINTS_HISTORY = 180
ROADMAP_CURRENT_WINDOW_DAYS = 14
ROADMAP_VISIBLE_COUNT = 5

RIVALS = {
    "Carlos Alcaraz": {"id": 207984, "country": "ES"},
    "Novak Djokovic": {"id": 104925, "country": "SR"},
    "Alexander Zverev": {"id": 100644, "country": "DE"},
}

H2H_POOL = {
    "Carlos Alcaraz": 207984,
    "Novak Djokovic": 104925,
    "Alexander Zverev": 100644,
    "Alex De Minaur": 200282,
    "Daniil Medvedev": 106421,
    "Andrey Rublev": 126094,
    "Stefanos Tsitsipas": 126774,
    "Taylor Fritz": 126203,
    "Casper Ruud": 134770,
    "Holger Rune": 208029,
}

TOURNAMENT_NAME_MAP = {
    "Australian Open": "Australian Open",
    "Indian Wells": "Indian Wells Open",
    "BNP Paribas Open": "Indian Wells Open",
    "Miami": "Miami Open",
    "Miami Open": "Miami Open",
    "Monte-Carlo": "Monte-Carlo Masters",
    "Monte Carlo": "Monte-Carlo Masters",
    "Madrid": "Madrid Open",
    "Mutua Madrid Open": "Madrid Open",
    "Rome": "Italian Open",
    "Internazionali BNL d'Italia": "Italian Open",
    "Roland Garros": "Roland Garros",
    "French Open": "Roland Garros",
    "Halle": "Halle Open",
    "Wimbledon": "Wimbledon",
    "Canada": "Canadian Open",
    "Toronto": "Canadian Open",
    "Montreal": "Canadian Open",
    "National Bank Open": "Canadian Open",
    "Cincinnati": "Cincinnati Open",
    "US Open": "US Open",
    "Beijing": "China Open",
    "China Open": "China Open",
    "Shanghai": "Shanghai Masters",
    "Rolex Shanghai Masters": "Shanghai Masters",
    "Vienna": "Vienna Open",
    "Erste Bank Open": "Vienna Open",
    "Paris": "Paris Masters",
    "Rolex Paris Masters": "Paris Masters",
    "Turin": "Nitto ATP Finals",
    "Nitto ATP Finals": "Nitto ATP Finals",
}

ROADMAP_SCHEDULE = [
    {"name": "Australian Open", "date": "2026-01-18T00:00:00Z", "end": "2026-02-01T23:59:59Z", "country": "AUS", "court": "Hard"},
    {"name": "Indian Wells Open", "date": "2026-03-04T00:00:00Z", "end": "2026-03-15T23:59:59Z", "country": "USA", "court": "Hard"},
    {"name": "Miami Open", "date": "2026-03-18T00:00:00Z", "end": "2026-03-29T23:59:59Z", "country": "USA", "court": "Hard"},
    {"name": "Monte-Carlo Masters", "date": "2026-04-05T00:00:00Z", "end": "2026-04-12T23:59:59Z", "country": "MON", "court": "Clay"},
    {"name": "Madrid Open", "date": "2026-04-22T00:00:00Z", "end": "2026-05-03T23:59:59Z", "country": "ESP", "court": "Clay"},
    {"name": "Italian Open", "date": "2026-05-06T00:00:00Z", "end": "2026-05-17T23:59:59Z", "country": "ITA", "court": "Clay"},
    {"name": "Roland Garros", "date": "2026-05-24T00:00:00Z", "end": "2026-06-07T23:59:59Z", "country": "FRA", "court": "Clay"},
    {"name": "Halle Open", "date": "2026-06-15T00:00:00Z", "end": "2026-06-21T23:59:59Z", "country": "GER", "court": "Grass", "withdrawn": True},
    {"name": "Wimbledon", "date": "2026-06-29T00:00:00Z", "end": "2026-07-12T23:59:59Z", "country": "GBR", "court": "Grass"},
    {"name": "Canadian Open", "date": "2026-08-03T00:00:00Z", "end": "2026-08-13T23:59:59Z", "country": "CAN", "court": "Hard", "withdrawn": True},
    {"name": "Cincinnati Open", "date": "2026-08-13T00:00:00Z", "end": "2026-08-23T23:59:59Z", "country": "USA", "court": "Hard", "withdrawn": True},
    {"name": "US Open", "date": "2026-08-31T00:00:00Z", "end": "2026-09-13T23:59:59Z", "country": "USA", "court": "Hard", "withdrawn": True},
    {"name": "China Open", "date": "2026-09-24T00:00:00Z", "end": "2026-09-30T23:59:59Z", "country": "CHN", "court": "Hard", "withdrawn": True},
    {"name": "Shanghai Masters", "date": "2026-10-01T00:00:00Z", "end": "2026-10-11T23:59:59Z", "country": "CHN", "court": "Hard", "withdrawn": True},
    {"name": "Paris Masters", "date": "2026-10-26T00:00:00Z", "end": "2026-11-01T23:59:59Z", "country": "FRA", "court": "I.Hard", "withdrawn": True},
    {"name": "ATP Finals Turin", "date": "2026-11-08T00:00:00Z", "end": "2026-11-15T23:59:59Z", "country": "ITA", "court": "I.Hard", "withdrawn": True},
    {"name": "Australian Open", "date": "2027-01-17T00:00:00Z", "end": "2027-01-31T23:59:59Z", "country": "AUS", "court": "Hard", "withdrawn": True},
    {"name": "Indian Wells Open", "date": "2027-03-03T00:00:00Z", "end": "2027-03-14T23:59:59Z", "country": "USA", "court": "Hard"},
    {"name": "Miami Open", "date": "2027-03-17T00:00:00Z", "end": "2027-03-28T23:59:59Z", "country": "USA", "court": "Hard"},
]


# ======================================================================
# SECURITY GUARDS
# ======================================================================
def sanitize_log(message, secret=None):
    """Ensure API key or sensitive headers can never appear in logs."""
    text = str(message)
    candidate = API_KEY if secret is None else secret
    if candidate:
        text = text.replace(candidate, "[REDACTED]")
    text = re.sub(r"(X-RapidAPI-Key\s*[:=]\s*)\S+", r"\1[REDACTED]", text, flags=re.IGNORECASE)
    return text


def validate_api_key(key):
    """Strict validation of API_KEY before making any outbound request."""
    if not key or not isinstance(key, str):
        return False, "API_KEY is missing or empty."
    if any(ch in key for ch in ("\r", "\n", "\t", " ")):
        return False, "API_KEY contains whitespace or control characters."
    if key.upper() in PLACEHOLDER_KEYS:
        return False, "API_KEY is still a placeholder value."
    if len(key) < 16:
        return False, "API_KEY length is below minimum threshold."
    if not re.fullmatch(r"[A-Za-z0-9._-]+", key):
        return False, "API_KEY contains unexpected characters."
    return True, "OK"


class NoCrossHostRedirectHandler(urllib.request.HTTPRedirectHandler):
    """Block HTTP redirects to other hosts/schemes so X-RapidAPI-Key cannot leak."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        parsed = urllib.parse.urlparse(newurl)
        if parsed.scheme.lower() not in ALLOWED_SCHEMES or parsed.hostname != HOST:
            raise urllib.error.HTTPError(
                req.full_url, code,
                "Blocked redirect to untrusted host/scheme.",
                headers, fp
            )
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def build_safe_opener():
    ctx = ssl.create_default_context()
    return urllib.request.build_opener(
        urllib.request.HTTPSHandler(context=ctx),
        NoCrossHostRedirectHandler()
    )


def _scan_keys_recursive(obj, path="root"):
    """Reject forbidden secret-like key names anywhere in public JSON."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            low = str(k).strip().lower()
            if low in FORBIDDEN_KEY_NAMES:
                raise ValueError(f"Forbidden secret-like key '{k}' found at {path}")
            _scan_keys_recursive(v, f"{path}.{k}")
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            _scan_keys_recursive(item, f"{path}[{idx}]")


def assert_no_secret_leak(serialized_json, api_key=""):
    """Verify serialized public JSON contains no API key or secret token."""
    if api_key and len(api_key) >= 8 and api_key in serialized_json:
        raise RuntimeError("SECURITY ABORT: API_KEY value detected inside output JSON.")
    for pattern in SECRET_VALUE_PATTERNS:
        if pattern.search(serialized_json):
            raise RuntimeError("SECURITY ABORT: secret token pattern detected inside output JSON.")
    parsed = json.loads(serialized_json)
    _scan_keys_recursive(parsed)


def atomic_write_json(path, data, api_key=""):
    """Serialize, run leak guard, then atomically replace target file."""
    payload = json.dumps(data, indent=2, ensure_ascii=False)
    assert_no_secret_leak(payload, api_key=api_key)

    directory = os.path.dirname(os.path.abspath(path))
    os.makedirs(directory, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".data_tmp_", suffix=".json", dir=directory)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as tmp_file:
            tmp_file.write(payload)
            tmp_file.write("\n")
            tmp_file.flush()
            os.fsync(tmp_file.fileno())
        os.replace(tmp_path, path)
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass


# ======================================================================
# API CALL HELPER (HOST-PINNED HTTPS ONLY)
# ======================================================================
def api_call(endpoint_path):
    if not isinstance(endpoint_path, str) or not endpoint_path.startswith("/"):
        print(f"[SECURITY] Invalid endpoint path rejected: {sanitize_log(endpoint_path)}")
        return {}

    url = f"https://{HOST}{endpoint_path}"
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or parsed.hostname != HOST:
        print("[SECURITY] Blocked outbound call to non-pinned host/scheme.")
        return {}

    req = urllib.request.Request(url, headers=HEADERS, method="GET")
    opener = build_safe_opener()
    try:
        with opener.open(req, timeout=15) as response:
            if response.status != 200:
                print(f"[API HTTP {response.status}] {endpoint_path}")
                return {}
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        # Never dump response body or headers to logs
        print(f"[API HTTP ERROR {e.code}] {endpoint_path}")
        return {}
    except urllib.error.URLError as e:
        print(f"[API URL ERROR] {endpoint_path}: {sanitize_log(e.reason)}")
        return {}
    except Exception as e:
        print(f"[API ERROR] {endpoint_path}: {sanitize_log(e)}")
        return {}


# ======================================================================
# DATABASE HELPERS
# ======================================================================
def parse_iso_datetime(value):
    if not value:
        return None
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None


def safe_int(value, default=0):
    try:
        return int(round(float(value)))
    except (TypeError, ValueError):
        return default


def safe_float(value, default=0.0):
    try:
        return round(float(value), 1)
    except (TypeError, ValueError):
        return default


def load_database():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {
        "ranking": 1,
        "total_points": 0,
        "win_loss": "0 - 0",
        "race_points": 0,
        "surface_mastery": {"Hard": 0, "Clay": 0, "Grass": 0},
        "current_streak": 0,
        "recent_form": [],
        "next_match": None,
        "stats": {},
        "bio": {},
        "trophies": [],
        "rivalries": [],
        "special_h2h": {},
        "roadmap": [],
        "tournaments": [],
        "injury": {"active": False},
        "history": {"points": [], "tournaments": []}
    }


def extract_ranking(data, fallback):
    try:
        for row in data.get("data", []):
            if row.get("player_id") == PLAYER_ID or "Sinner" in str(row.get("name", "")):
                return safe_int(row.get("ranking"), fallback["ranking"]), safe_int(row.get("points"), fallback["total_points"])
    except Exception:
        pass
    return fallback["ranking"], fallback["total_points"]


def fetch_player_bio(existing_bio):
    data = api_call(f"/tennis/v2/atp/player/profile/{PLAYER_ID}")
    profile = data.get("data", data)
    if not isinstance(profile, dict) or not profile:
        return existing_bio
    bio = dict(existing_bio or {})
    mapping = {
        "height": profile.get("height") or profile.get("heightCm"),
        "weight": profile.get("weight") or profile.get("weightKg"),
        "plays": profile.get("plays") or profile.get("hand"),
        "turned_pro": profile.get("turned_pro") or profile.get("proSince") or profile.get("turnedPro"),
        "coach": profile.get("coach") or profile.get("coaches"),
        "birthplace": profile.get("birthplace") or profile.get("birthPlace"),
    }
    for key, val in mapping.items():
        if val not in (None, "", []):
            bio[key] = ", ".join(val) if isinstance(val, list) else val
    return bio


def fetch_player_stats(existing_stats):
    data = api_call(f"/tennis/v2/atp/player/stats/{PLAYER_ID}?year={SEASON}")
    raw = data.get("data", data)
    if not isinstance(raw, dict) or not raw:
        return existing_stats
    stats = dict(existing_stats or {})
    field_map = {
        "first_serve_in": ["first_serve_in", "firstServeIn", "first_serve_percentage"],
        "break_points_saved": ["break_points_saved", "breakPointsSaved"],
        "first_return_won": ["first_return_won", "firstReturnWon", "first_serve_return_won"],
        "break_points_converted": ["break_points_converted", "breakPointsConverted"],
    }
    for target, candidates in field_map.items():
        for key in candidates:
            if raw.get(key) is not None:
                stats[target] = safe_float(raw[key], stats.get(target, 0.0))
                break
    return stats


def _match_win_loss_from_item(match):
    winner = match.get("winner_id") or match.get("winnerId")
    if winner is not None:
        return int(winner) == PLAYER_ID
    result = str(match.get("result", "")).lower()
    return result in ("w", "win", "won")


def fetch_matches_and_form(db):
    data = api_call(f"/tennis/v2/atp/player/results/{PLAYER_ID}?pageSize=15&pageNo=1")
    items = data.get("data", []) if isinstance(data, dict) else []
    if not isinstance(items, list) or not items:
        return

    recent = []
    wins = 0
    losses = 0
    surface = {"Hard": 0, "Clay": 0, "Grass": 0}
    for item in items:
        match_date = parse_iso_datetime(item.get("date"))
        opponent = item.get("opponent") or item.get("player2_name") or item.get("opponent_name") or "Unknown Player"
        score = item.get("score") or item.get("result") or "TBD"
        won = _match_win_loss_from_item(item)
        if len(recent) < 5:
            recent.append({"win": won, "opponent": opponent, "result": score})
        if match_date and match_date.year == SEASON:
            if won:
                wins += 1
                court = str(item.get("surface") or item.get("court") or "").lower()
                if "clay" in court:
                    surface["Clay"] += 1
                elif "grass" in court:
                    surface["Grass"] += 1
                else:
                    surface["Hard"] += 1
            else:
                losses += 1

    if recent:
        db["recent_form"] = recent
        streak = 0
        for item in recent:
            if item["win"]:
                streak += 1
            else:
                break
        db["current_streak"] = streak
    if wins + losses > 0:
        db["win_loss"] = f"{wins} - {losses}"
        db["surface_mastery"] = surface


def fetch_next_match(existing_match):
    data = api_call(f"/tennis/v2/atp/player/fixtures/{PLAYER_ID}")
    items = data.get("data", []) if isinstance(data, dict) else []
    if not isinstance(items, list) or not items:
        return existing_match
    now = datetime.now(timezone.utc)
    future = []
    for item in items:
        dt = parse_iso_datetime(item.get("date") or item.get("start_date"))
        if dt and dt >= now:
            future.append((dt, item))
    if not future:
        return existing_match
    future.sort(key=lambda pair: pair[0])
    dt, item = future[0]
    tourn = item.get("tournament") or item.get("tournament_name") or "Unknown Tournament"
    return {
        "tournament": tourn,
        "opponent": item.get("opponent") or item.get("opponent_name") or "TBD",
        "round": item.get("round") or "TBD",
        "date": dt.isoformat().replace("+00:00", "Z"),
        "countryAcr": item.get("country") or item.get("countryAcr") or "ITA",
    }


def fetch_h2h_record(rival_id):
    data = api_call(f"/tennis/v2/atp/h2h/matches/{PLAYER_ID}/{rival_id}")
    raw = data.get("data", data)
    if not isinstance(raw, dict):
        return None
    wins = raw.get("player1_wins") or raw.get("wins")
    losses = raw.get("player2_wins") or raw.get("losses")
    if wins is None or losses is None:
        return None
    return safe_int(wins), safe_int(losses)


def update_h2h(db):
    rival_rows = []
    for name, meta in RIVALS.items():
        rec = fetch_h2h_record(meta["id"])
        if rec is None:
            continue
        rival_rows.append({"name": name, "country": meta["country"], "wins": rec[0], "losses": rec[1]})
    if rival_rows:
        db["rivalries"] = rival_rows

    pool = []
    for name, rid in H2H_POOL.items():
        rec = fetch_h2h_record(rid)
        if rec is None:
            continue
        w, l = rec
        pool.append({"name": name, "wins": w, "losses": l, "diff": w - l})
    if pool:
        best = max(pool, key=lambda x: (x["diff"], x["wins"]))
        worst = min(pool, key=lambda x: (x["diff"], -x["losses"]))
        db["special_h2h"] = {"pigeon": best, "nemesis": worst}


def build_roadmap_window(existing_roadmap=None):
    now = datetime.now(timezone.utc)
    events = [dict(e) for e in ROADMAP_SCHEDULE]
    if existing_roadmap:
        withdrawn_keys = {
            (e.get("name"), str(e.get("date", ""))[:10])
            for e in existing_roadmap
            if e.get("withdrawn")
        }
        for e in events:
            if (e.get("name"), str(e.get("date", ""))[:10]) in withdrawn_keys:
                e["withdrawn"] = True

    parsed = []
    for e in events:
        start = parse_iso_datetime(e.get("date"))
        end = parse_iso_datetime(e.get("end")) or start
        if start and end:
            parsed.append((start, end, e))
    parsed.sort(key=lambda x: x[0])

    played = [x for x in parsed if not x[2].get("withdrawn") and x[1] < now]
    last_played = played[-1] if played else None
    current = next((x for x in parsed if x[0] <= now <= x[1]), None)
    future = [x for x in parsed if x[0] > now]
    upcoming = ([current] if current else []) + future

    window = [last_played[2]] if last_played else []
    for _, _, ev in upcoming:
        if any(s["name"] == ev["name"] and s["date"] == ev["date"] for s in window):
            continue
        window.append(ev)
        if len(window) >= ROADMAP_VISIBLE_COUNT:
            break
    return window[:ROADMAP_VISIBLE_COUNT]


def append_points_history(db):
    history = db.setdefault("history", {})
    points_log = history.setdefault("points", [])
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    current_pts = safe_int(db.get("total_points", 0))
    if points_log and points_log[-1].get("date") == today:
        points_log[-1]["points"] = current_pts
    else:
        points_log.append({"date": today, "points": current_pts})
    if len(points_log) > MAX_POINTS_HISTORY:
        history["points"] = points_log[-MAX_POINTS_HISTORY:]


def validate_database(db):
    required = [
        "ranking", "total_points", "win_loss", "surface_mastery",
        "recent_form", "stats", "bio", "trophies", "rivalries", "roadmap", "tournaments"
    ]
    missing = [k for k in required if k not in db]
    if missing:
        raise ValueError(f"Missing required keys in database: {', '.join(missing)}")
    if not isinstance(db["ranking"], int) or db["ranking"] < 1:
        raise ValueError("ranking must be a positive integer")
    if not isinstance(db["total_points"], int) or db["total_points"] < 0:
        raise ValueError("total_points must be a non-negative integer")
    if not isinstance(db["tournaments"], list):
        raise ValueError("tournaments must be a list")
    if not isinstance(db["roadmap"], list):
        raise ValueError("roadmap must be a list")
    if "injury" in db and db["injury"] is not None and not isinstance(db["injury"], dict):
        raise ValueError("injury must be an object/dict if present")
    return True


def main():
    parser = argparse.ArgumentParser(description="Sinner Tracker hardened updater")
    parser.add_argument("--validate-only", action="store_true", help="Validate data/data.json schema without API calls.")
    parser.add_argument("--check-security", action="store_true", help="Verify data/data.json contains no leaked API keys or secret patterns.")
    args = parser.parse_args()

    if args.validate_only or args.check_security:
        db = load_database()
        if args.validate_only:
            validate_database(db)
            print("Database schema validation passed.")
        if args.check_security:
            raw_text = open(DATA_FILE, "r", encoding="utf-8").read() if os.path.exists(DATA_FILE) else json.dumps(db)
            assert_no_secret_leak(raw_text, api_key=API_KEY)
            print("Security leak check passed.")
        return

    ok, reason = validate_api_key(API_KEY)
    if not ok:
        raise SystemExit(f"SECURITY GUARD FAILED: {reason}")

    db = load_database()

    rank_data = api_call("/tennis/v2/atp/ranking/singles")
    if rank_data:
        db["ranking"], db["total_points"] = extract_ranking(rank_data, db)

    db["bio"] = fetch_player_bio(db.get("bio"))
    db["stats"] = fetch_player_stats(db.get("stats"))
    fetch_matches_and_form(db)
    db["next_match"] = fetch_next_match(db.get("next_match"))
    update_h2h(db)
    db["roadmap"] = build_roadmap_window(db.get("roadmap"))
    append_points_history(db)

    db["last_updated"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    validate_database(db)
    atomic_write_json(DATA_FILE, db, api_key=API_KEY)
    print("Update complete and security checks passed.")


if __name__ == "__main__":
    main()