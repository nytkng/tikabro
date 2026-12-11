# رفع الأرشيف لـ Hugging Face والتحقق منو (نسخة ثانية برّا GitHub). يستعمل huggingface_hub الرسمي برك.
# العمومي -> tikabro/hadaf-predictions (dataset عمومي، CC BY 4.0) تحت archive/
# الخاص   -> tikabro/hadaf-archive-private (dataset خاص، يتخلق وحدو؛ الحساب المجاني عندو 100 GB خاص)
# المفتاح: HF_TOKEN من أسرار GitHub برك. ما يتطبعش أبدا.
#   python3 scripts/archive_hf.py OUT
import hashlib, json, os, re, sys, unicodedata
from huggingface_hub import HfApi, hf_hub_download

PUB, PRIV = "tikabro/hadaf-predictions", "tikabro/hadaf-archive-private"


def main(out):
    raw = os.environ.get("HF_TOKEN", "")
    # التيليفون يزيد ساعات حروف مخفية (علامة اتجاه RTL، فراغ، حروف "عريضة"): المفتاح الحقيقي فيه غير A-Z a-z 0-9 _
    tok = re.sub(r"[^A-Za-z0-9_]", "", unicodedata.normalize("NFKC", raw))
    if tok != raw:
        print(f"HF_TOKEN cleaned: removed {len(raw) - len(tok)} hidden/invalid character(s) (the value is never printed)")
    if not tok:
        print("::warning::HF_TOKEN missing: only the GitHub Release copy was made (public files). Add the secret for the 2nd copy.")
        return 0
    api = HfApi(token=tok)
    # تشخيص بلا ما نطبعو المفتاح: الشكل برك (البداية hf_ والطول)
    print(f"HF_TOKEN shape: starts_with_hf_={tok.startswith('hf_')} length={len(tok)} (a real token is hf_ + 34 = 37)")
    try:
        who = api.whoami()["name"]
    except Exception as e:
        code = getattr(getattr(e, "response", None), "status_code", None)
        raise SystemExit(f"::error::Hugging Face refused HF_TOKEN: {type(e).__name__} HTTP {code}. If 401: the value in the GitHub secret is not a live token; paste it again from the token's Copy button.")
    print(f"hugging face user: {who}")
    api.create_repo(PRIV, repo_type="dataset", private=True, exist_ok=True)
    man = [json.loads(x) for x in open(os.path.join(out, "manifest.jsonl"), encoding="utf-8")]
    days = sorted({e["day"] for e in man})
    msg = f"archive {days[0]}..{days[-1]}" if days else "archive"
    revs = {}
    for vis, repo in (("pub", PUB), ("priv", PRIV)):
        folder = os.path.join(out, vis)
        if os.path.isdir(folder):
            revs[vis] = api.upload_folder(repo_id=repo, repo_type="dataset", folder_path=folder, path_in_repo="archive", commit_message=msg).oid
    bad = []
    for e in man:
        vis = "pub" if e["visibility"] == "public" else "priv"
        p = hf_hub_download(PUB if vis == "pub" else PRIV, f"archive/{e['path']}", repo_type="dataset", revision=revs[vis], token=tok, cache_dir=os.path.join(out, ".hfcheck"))
        if hashlib.sha256(open(p, "rb").read()).hexdigest() != e["sha256"]:
            bad.append(e["path"])
    print(f"hugging face: {len(man) - len(bad)} verified, {len(bad)} mismatched")
    if bad:
        raise SystemExit("hf mismatch: " + ", ".join(bad))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "out"))
