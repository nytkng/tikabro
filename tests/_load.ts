// يسجّل خطّاف tests/_hooks.mjs قبل ما نستوردو ملفات lib اللي فيها imports بلا ".ts".
// الاستعمال: import "./_load.ts"; ثم const m=await import("../lib/x.ts");
import {register} from "node:module";
register("./_hooks.mjs",import.meta.url);
