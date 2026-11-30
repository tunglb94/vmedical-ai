"""YouTube: đăng nhập, kéo chỉ số, đăng video.

  python scripts/yt.py auth                # mở trình duyệt, chọn 1 kênh
  python scripts/yt.py stats               # kéo chỉ số mọi kênh đã đăng nhập
  python scripts/yt.py upload <slug> <channelId> [publishAt]  # đăng private kèm thumbnail, phụ đề; có publishAt (UTC, vd 2026-11-24T01:00:00Z) thì tự công khai lúc đó
  python scripts/yt.py publish <videoId>         # công khai ngay (bỏ hẹn giờ)
  python scripts/yt.py captions <slug> <videoId>  # gắn phụ đề cho video đã đăng (token cần quyền force-ssl)
"""
import datetime as dt
import json
import re
import sys
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

ROOT = Path(__file__).resolve().parent.parent
SECRETS = ROOT / "secrets"
OUT = ROOT / "data" / "youtube" / "analytics"
SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.force-ssl",  # phụ đề, playlist, sửa video, bình luận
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
    # Giữ đúng quyền token đã được cấp (token cũ chưa có force-ssl vẫn làm mới được).
    creds = Credentials.from_authorized_user_file(path)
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


def parse_upload_txt(path):
    text = path.read_text(encoding="utf-8")
    title = text.split("\n", 1)[0].strip()
    desc = re.search(r"=== DESCRIPTION.*?===\n(.*?)(?:\n===|\Z)", text, re.S)
    tags = re.search(r"=== TAGS ===\n(.*?)(?:\n===|\Z)", text, re.S)
    return {
        "title": title,
        "description": desc.group(1).strip() if desc else "",
        "tags": [t.strip() for t in tags.group(1).split(",") if t.strip()] if tags else [],
    }


def upload():
    if len(sys.argv) < 4:
        sys.exit("Dùng: python scripts/yt.py upload <slug> <channelId>")
    slug, channel_id = sys.argv[2], sys.argv[3]
    out = ROOT / "out" / slug
    video = out / "video.mp4"
    thumb = out / "thumbnail.jpg"
    upload_txt = out / "upload.txt"
    if not video.exists():
        sys.exit(f"Không tìm thấy {video}")
    token_path = SECRETS / f"token-{channel_id}.json"
    if not token_path.exists():
        sys.exit(f"Chưa đăng nhập kênh {channel_id}. Chạy: python scripts/yt.py auth")
    creds = load(token_path)
    yt = build("youtube", "v3", credentials=creds)
    meta = parse_upload_txt(upload_txt) if upload_txt.exists() else {"title": slug, "description": "", "tags": []}
    body = {
        "snippet": {
            "title": meta["title"],
            "description": meta["description"],
            "tags": meta["tags"],
            "categoryId": {"UCkr4sZtuOVXy8nR0Mf14TYQ": "27"}.get(channel_id, "24"),  # kênh 3 (lịch sử): Education; còn lại Entertainment
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": {
            "privacyStatus": "private",
            "selfDeclaredMadeForKids": False,
            "containsSyntheticMedia": True,  # cả 3 kênh dựng hình và giọng bằng AI: luôn gắn nhãn nội dung tổng hợp
        },
    }
    if len(sys.argv) > 4:  # hẹn giờ: giữ private, YouTube tự công khai lúc publishAt (ISO 8601, UTC)
        body["status"]["publishAt"] = sys.argv[4]
    print(f"Đang đăng '{meta['title']}' lên kênh {channel_id} (private)...")
    media = MediaFileUpload(str(video), mimetype="video/mp4", resumable=True, chunksize=10 * 1024 * 1024)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            print(f"  {int(status.progress() * 100)}%", flush=True)
    video_id = resp["id"]
    print(f"Video đã lên: https://youtu.be/{video_id} (private)")
    if thumb.exists():
        try:
            yt.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(str(thumb), mimetype="image/jpeg")).execute()
            print("Thumbnail đã gắn.")
        except Exception as e:
            print(f"Thumbnail lỗi (kênh chưa xác minh SĐT?): {e}", file=sys.stderr)
    try:
        add_captions(yt, video_id, out / "subtitles.en.srt")
    except Exception as e:
        print(f"Phụ đề chưa gắn (token thiếu quyền force-ssl? chạy lại auth): {e}", file=sys.stderr)
    return video_id


def add_captions(yt, video_id, srt):
    if not srt.exists():
        return
    yt.captions().insert(part="snippet", body={"snippet": {"videoId": video_id, "language": "en", "name": "English"}},
                         media_body=MediaFileUpload(str(srt), mimetype="application/octet-stream")).execute()
    print("Phụ đề đã gắn.")


def publish():
    """python scripts/yt.py publish <videoId>: công khai ngay một video đang private/hẹn giờ (bỏ publishAt). Cần quyền force-ssl."""
    vid = sys.argv[2]
    for path in sorted(SECRETS.glob("token-*.json")):
        yt = build("youtube", "v3", credentials=load(path))
        items = yt.videos().list(part="status", id=vid).execute().get("items", [])
        if not items:
            continue
        st = items[0]["status"]
        st["privacyStatus"] = "public"
        st.pop("publishAt", None)
        yt.videos().update(part="status", body={"id": vid, "status": st}).execute()
        print(f"Đã công khai: https://youtu.be/{vid}"); return
    sys.exit("Không token nào thấy video này")


def captions():
    """python scripts/yt.py captions <slug> <videoId>: gắn out/<slug>/subtitles.en.srt cho video đã đăng."""
    slug, video_id = sys.argv[2], sys.argv[3]
    for path in sorted(SECRETS.glob("token-*.json")):
        yt = build("youtube", "v3", credentials=load(path))
        try:
            add_captions(yt, video_id, Path("out") / slug / "subtitles.en.srt"); return
        except Exception as e:
            last = e
    sys.exit(f"Không kênh nào gắn được phụ đề: {last}")


if __name__ == "__main__":
    {"auth": auth, "stats": stats, "upload": upload, "captions": captions, "publish": publish}.get(sys.argv[1] if len(sys.argv) > 1 else "", lambda: sys.exit(__doc__))()
