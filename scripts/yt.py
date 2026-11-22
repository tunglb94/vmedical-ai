"""YouTube: đăng nhập từng kênh và kéo chỉ số về máy.

  python scripts/yt.py auth    # mở trình duyệt, chọn 1 kênh; chạy 3 lần cho 3 kênh
  python scripts/yt.py stats   # kéo chỉ số mọi kênh đã đăng nhập -> data/youtube/analytics/<channelId>.json
"""
import datetime as dt
import json
import sys
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

ROOT = Path(__file__).resolve().parent.parent
SECRETS = ROOT / "secrets"
OUT = ROOT / "data" / "youtube" / "analytics"
SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]
METRICS = "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost,likes,comments,shares"


def auth():
    flow = InstalledAppFlow.from_client_secrets_file(SECRETS / "client_secret.json", SCOPES)
    # prompt=select_account để lần sau chọn được kênh (Brand Account) khác
    creds = flow.run_local_server(port=0, prompt="consent select_account")
    ch = build("youtube", "v3", credentials=creds).channels().list(part="snippet", mine=True).execute()["items"][0]
    (SECRETS / f"token-{ch['id']}.json").write_text(creds.to_json(), encoding="utf-8")
    print(f"OK: {ch['snippet']['title']} ({ch['id']})")


def load(path):
    creds = Credentials.from_authorized_user_file(path, SCOPES)
    if not creds.valid:
        creds.refresh(Request())
        path.write_text(creds.to_json(), encoding="utf-8")
    return creds


def rows(resp):
    cols = [h["name"] for h in resp.get("columnHeaders", [])]
    return [dict(zip(cols, r)) for r in resp.get("rows", [])]


def stats():
    tokens = sorted(SECRETS.glob("token-*.json"))
    if not tokens:
        sys.exit("Chưa có kênh nào. Chạy: python scripts/yt.py auth")
    OUT.mkdir(parents=True, exist_ok=True)
    end = dt.date.today()
    start = end - dt.timedelta(days=365)  # 12 tháng: mốc YPP 4.000 giờ xem tính trên 12 tháng
    failed = 0
    for t in tokens:
        try:
            fetch(t, start, end)
        except Exception as e:  # một kênh hỏng token không chặn các kênh khác
            failed += 1
            print(f"LỖI {t.stem}: {e}", file=sys.stderr)
    if failed:
        sys.exit(f"{failed} kênh lỗi. Token hết hạn thì chạy lại: python scripts/yt.py auth")


def fetch(t, start, end):
    creds = load(t)
    yt = build("youtube", "v3", credentials=creds)
    ya = build("youtubeAnalytics", "v2", credentials=creds)
    ch = yt.channels().list(part="snippet,statistics,contentDetails", mine=True).execute()["items"][0]
    uploads = ch["contentDetails"]["relatedPlaylists"]["uploads"]

    ids, page = [], None
    while True:
        r = yt.playlistItems().list(part="contentDetails", playlistId=uploads, maxResults=50, pageToken=page).execute()
        ids += [i["contentDetails"]["videoId"] for i in r["items"]]
        page = r.get("nextPageToken")
        if not page:
            break
    videos = []
    for i in range(0, len(ids), 50):
        r = yt.videos().list(part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50])).execute()
        videos += [{"id": v["id"], "title": v["snippet"]["title"], "publishedAt": v["snippet"]["publishedAt"],
                    "duration": v["contentDetails"]["duration"], **v["statistics"]} for v in r["items"]]

    q = dict(ids="channel==MINE", startDate=str(start), endDate=str(end), metrics=METRICS)
    daily = rows(ya.reports().query(dimensions="day", sort="day", **q).execute())
    per_video = rows(ya.reports().query(dimensions="video", sort="-views", maxResults=200, **q).execute())

    data = {"fetchedAt": dt.datetime.now().isoformat(timespec="seconds"), "channel": {
        "id": ch["id"], "title": ch["snippet"]["title"], **ch["statistics"]},
        "range": [str(start), str(end)], "daily": daily, "perVideo": per_video, "videos": videos}
    (OUT / f"{ch['id']}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{ch['snippet']['title']}: {ch['statistics'].get('subscriberCount', '?')} sub, {len(videos)} video, {len(daily)} ngày")


if __name__ == "__main__":
    {"auth": auth, "stats": stats}.get(sys.argv[1] if len(sys.argv) > 1 else "", lambda: sys.exit(__doc__))()
