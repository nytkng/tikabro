import type { NextConfig } from "next";
const security=[
 {key:"X-Content-Type-Options",value:"nosniff"},
 {key:"X-Frame-Options",value:"DENY"},
 {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
 {key:"Strict-Transport-Security",value:"max-age=63072000; includeSubDomains"},
 {key:"Cross-Origin-Opener-Policy",value:"same-origin"},
 {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
];
const embedSecurity=security.filter(h=>h.key!=="X-Frame-Options");
const config: NextConfig = { poweredByHeader:false, async headers(){ return [
  {source:"/((?!embed/).*)",headers:security},
  {source:"/embed/:path*",headers:embedSecurity},
]; } };
export default config;
