// عدد الناس (لاعبين، أصوات، زوار) ما يبانش للعموم حتى يوصل PUBLIC_MIN: رقم صغير يبان «موقع فارغ» ويضر الثقة.
// النسب المئوية تبقى. نفس الرقم في public/s/vote.js و public/s/today.js (اختبار يتأكد).
export const PUBLIC_MIN=30;
export const showCount=(n:number|null|undefined)=>(n??0)>=PUBLIC_MIN;
