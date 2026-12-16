# يرفع النسخة الاحتياطية الكاملة لـ dataset خاص في Hugging Face ويعاود ينزّلها ويتحقق. ما يمسح والو.
#   python3 scripts/backup_hf.py out DATE
# الوجهة: tikabro/hadaf-archive-private تحت backups/DATE/ (خاص: فيه معلومات اللاعبين، ما يتنشرش أبدا).
import hashlib, json, os, re, sys, unicodedata
from huggingface_hub import HfApi, hf_hub_download

PRIV = "tikabro/hadaf-archive-private"


def main(out, date):
    raw = os.environ.get("HF_TOKEN", "")
    tok = re.sub(r"[^A-Za-z0-9_]", "", unicodedata.normalize("NFKC", raw))
    if not tok:
        raise SystemExit("::error::HF_TOKEN missing: no private copy made")
    api = HfApi(token=tok)
    api.create_repo(PRIV, repo_type="dataset", private=True, exist_ok=True)
    info = api.repo_info(PRIV, repo_type="dataset")
    if not info.private:
        raise SystemExit("::error::the backup dataset is not private; refusing to upload")
    folder = os.path.join(out, date)
    rev = api.upload_folder(repo_id=PRIV, repo_type="dataset", folder_path=folder, path_in_repo=f"backups/{date}",
                            commit_message=f"full backup {date}").oid
    man = json.load(open(os.path.join(folder, "manifest.json"), encoding="utf-8"))
    bad = []
    for e in man["tables"]:
        p = hf_hub_download(PRIV, f"backups/{date}/{e['path']}", repo_type="dataset", revision=rev, token=tok,
                            cache_dir=os.path.join(out, ".hfcheck"))
        if hashlib.sha256(open(p, "rb").read()).hexdigest() != e["sha256"]:
            bad.append(e["path"])
    print(f"hugging face (private): {len(man['tables']) - len(bad)} verified, {len(bad)} mismatched")
    if bad:
        raise SystemExit("hf mismatch: " + ", ".join(bad))


if __name__ == "__main__":
    main(*sys.argv[1:3])
