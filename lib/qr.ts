// كود QR كـ SVG (مكتبة qrcode-generator، MIT، بلا تبعيات). يخدم في السيرفر.
import qrcode from "qrcode-generator";
export function qrSvg(text:string,px=8,fg="#0B0C09",bg="#FFFFFF"):string{
  const q=qrcode(0,"M");q.addData(text);q.make();
  const n=q.getModuleCount(),m=2,s=(n+m*2)*px;let d="";
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${(c+m)*px} ${(r+m)*px}h${px}v${px}h-${px}z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${bg}"/><path d="${d}" fill="${fg}"/></svg>`;
}
