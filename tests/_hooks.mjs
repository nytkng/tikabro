// خطّاف تحميل للاختبارات: ملفات lib تستورد بلا ".ts" (`./i18n`) وبـ `@/lib/...` كيما يحب Next،
// و node --experimental-strip-types ما يلقاهمش وحدو. هنا نزيدو ".ts" ونحوّلو "@/" لجذر المشروع.
import {existsSync} from "node:fs";
import {fileURLToPath,pathToFileURL} from "node:url";
const ROOT=new URL("../",import.meta.url);
export async function resolve(spec,ctx,next){
  let s=spec;
  if(s.startsWith("@/"))s=new URL(s.slice(2),ROOT).href;
  if((s.startsWith("./")||s.startsWith("../")||s.startsWith("file:"))&&!/\.[cm]?[jt]sx?$/.test(s)){
    const base=s.startsWith("file:")?new URL(s):new URL(s,ctx.parentURL);
    for(const ext of [".ts",".tsx","/index.ts"]){
      const p=fileURLToPath(base)+ext;
      if(existsSync(p))return next(pathToFileURL(p).href,ctx);
    }
  }
  return next(s,ctx);
}
