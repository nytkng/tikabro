"""يبني خط Cairo عربي فيه Presentation Forms (FE70–FEFF + ڤ پ چ گ) باش satori يرسم العربية بلا تشكيل.
usage: python3 scripts/build_ar_font.py <weight>  -> lib/fonts/cairo-ar-<w>.ttf"""
import sys
from fontTools.ttLib import TTFont
w=sys.argv[1] if len(sys.argv)>1 else "700"
f=TTFont(f"node_modules/@fontsource/cairo/files/cairo-arabic-{w}-normal.woff")
f.flavor=None
cm=f.getBestCmap()
gsub=f["GSUB"].table
def subst(feat):
    m={}
    for fr in gsub.FeatureList.FeatureRecord:
        if fr.FeatureTag!=feat: continue
        for li in fr.Feature.LookupListIndex:
            lk=gsub.LookupList.Lookup[li]
            for st in lk.SubTable:
                if lk.LookupType==7: st=st.ExtSubTable
                if getattr(st,"mapping",None): m.update(st.mapping)
    return m
F={t:subst(t) for t in ("isol","fina","init","medi")}
# base -> (iso, fin, ini, med) presentation codepoints
D={}
def dual(b,s): D[b]=(s,s+1,s+2,s+3)
def right(b,s): D[b]=(s,s+1,None,None)
for b,s in [(0x622,0xFE81),(0x623,0xFE83),(0x624,0xFE85),(0x625,0xFE87),(0x627,0xFE8D),(0x629,0xFE93),(0x62F,0xFEA9),(0x630,0xFEAB),(0x631,0xFEAD),(0x632,0xFEAF),(0x648,0xFEED),(0x649,0xFEEF)]: right(b,s)
for b,s in [(0x626,0xFE89),(0x628,0xFE8F),(0x62A,0xFE95),(0x62B,0xFE99),(0x62C,0xFE9D),(0x62D,0xFEA1),(0x62E,0xFEA5),(0x633,0xFEB1),(0x634,0xFEB5),(0x635,0xFEB9),(0x636,0xFEBD),(0x637,0xFEC1),(0x638,0xFEC5),(0x639,0xFEC9),(0x63A,0xFECD),(0x641,0xFED1),(0x642,0xFED5),(0x643,0xFED9),(0x644,0xFEDD),(0x645,0xFEE1),(0x646,0xFEE5),(0x647,0xFEE9),(0x64A,0xFEF1),(0x67E,0xFB56),(0x686,0xFB7A),(0x6A4,0xFB6A),(0x6AF,0xFB92)]: dual(b,s)
D[0x621]=(0xFE80,None,None,None)
tbl=f["cmap"]
add=0
for b,forms in D.items():
    g=cm.get(b)
    if not g: continue
    for feat,cp in zip(("isol","fina","init","medi"),forms):
        if cp is None or cp in cm: continue
        gg=F[feat].get(g,g)
        for t in tbl.tables:
            if t.isUnicode(): t.cmap[cp]=gg
        add+=1
f.save(f"lib/fonts/cairo-ar-{w}.ttf")
print("added",add)
# ثم: python3 scripts/build_ar_font.py 700 && node scripts/og_fonts_b64.mjs
