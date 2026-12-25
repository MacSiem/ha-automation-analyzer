/* HA Tools split — ha-automation-analyzer v5.3.6 — single-tool standalone repo */
(function() {
'use strict';

/* BEGIN LOCAL CHART.JS */
/*
The MIT License (MIT)

Copyright (c) 2014-2024 Chart.js Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

Includes @kurkle/color 0.3.4 under the same license: Copyright (c) 2018-2024 Jukka Kurkela
*/
const AAChart = (() => {
var AAChartLibrary=(()=>{var oi=Object.defineProperty;var go=Object.getOwnPropertyDescriptor;var po=Object.getOwnPropertyNames;var mo=Object.prototype.hasOwnProperty;var bo=(i,t)=>{for(var e in t)oi(i,e,{get:t[e],enumerable:!0})},xo=(i,t,e,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of po(t))!mo.call(i,n)&&n!==e&&oi(i,n,{get:()=>t[n],enumerable:!(s=go(t,n))||s.enumerable});return i};var _o=i=>xo(oi({},"__esModule",{value:!0}),i);var fc={};bo(fc,{default:()=>uc});/*!
 * @kurkle/color v0.3.4
 * https://github.com/kurkle/color#readme
 * (c) 2024 Jukka Kurkela
 * Released under the MIT License
 */function Gt(i){return i+.5|0}var ut=(i,t,e)=>Math.max(Math.min(i,e),t);function Kt(i){return ut(Gt(i*2.55),0,255)}function ft(i){return ut(Gt(i*255),0,255)}function rt(i){return ut(Gt(i/2.55)/100,0,1)}function hs(i){return ut(Gt(i*100),0,100)}var J={0:0,1:1,2:2,3:3,4:4,5:5,6:6,7:7,8:8,9:9,A:10,B:11,C:12,D:13,E:14,F:15,a:10,b:11,c:12,d:13,e:14,f:15},ri=[..."0123456789ABCDEF"],yo=i=>ri[i&15],vo=i=>ri[(i&240)>>4]+ri[i&15],me=i=>(i&240)>>4===(i&15),Mo=i=>me(i.r)&&me(i.g)&&me(i.b)&&me(i.a);function So(i){var t=i.length,e;return i[0]==="#"&&(t===4||t===5?e={r:255&J[i[1]]*17,g:255&J[i[2]]*17,b:255&J[i[3]]*17,a:t===5?J[i[4]]*17:255}:(t===7||t===9)&&(e={r:J[i[1]]<<4|J[i[2]],g:J[i[3]]<<4|J[i[4]],b:J[i[5]]<<4|J[i[6]],a:t===9?J[i[7]]<<4|J[i[8]]:255})),e}var wo=(i,t)=>i<255?t(i):"";function ko(i){var t=Mo(i)?yo:vo;return i?"#"+t(i.r)+t(i.g)+t(i.b)+wo(i.a,t):void 0}var Po=/^(hsla?|hwb|hsv)\(\s*([-+.e\d]+)(?:deg)?[\s,]+([-+.e\d]+)%[\s,]+([-+.e\d]+)%(?:[\s,]+([-+.e\d]+)(%)?)?\s*\)$/;function gs(i,t,e){let s=t*Math.min(e,1-e),n=(o,a=(o+i/30)%12)=>e-s*Math.max(Math.min(a-3,9-a,1),-1);return[n(0),n(8),n(4)]}function Do(i,t,e){let s=(n,o=(n+i/60)%6)=>e-e*t*Math.max(Math.min(o,4-o,1),0);return[s(5),s(3),s(1)]}function Co(i,t,e){let s=gs(i,1,.5),n;for(t+e>1&&(n=1/(t+e),t*=n,e*=n),n=0;n<3;n++)s[n]*=1-t-e,s[n]+=t;return s}function Oo(i,t,e,s,n){return i===n?(t-e)/s+(t<e?6:0):t===n?(e-i)/s+2:(i-t)/s+4}function li(i){let e=i.r/255,s=i.g/255,n=i.b/255,o=Math.max(e,s,n),a=Math.min(e,s,n),r=(o+a)/2,l,c,h;return o!==a&&(h=o-a,c=r>.5?h/(2-o-a):h/(o+a),l=Oo(e,s,n,h,o),l=l*60+.5),[l|0,c||0,r]}function ci(i,t,e,s){return(Array.isArray(t)?i(t[0],t[1],t[2]):i(t,e,s)).map(ft)}function hi(i,t,e){return ci(gs,i,t,e)}function Ao(i,t,e){return ci(Co,i,t,e)}function To(i,t,e){return ci(Do,i,t,e)}function ps(i){return(i%360+360)%360}function Ro(i){let t=Po.exec(i),e=255,s;if(!t)return;t[5]!==s&&(e=t[6]?Kt(+t[5]):ft(+t[5]));let n=ps(+t[2]),o=+t[3]/100,a=+t[4]/100;return t[1]==="hwb"?s=Ao(n,o,a):t[1]==="hsv"?s=To(n,o,a):s=hi(n,o,a),{r:s[0],g:s[1],b:s[2],a:e}}function Lo(i,t){var e=li(i);e[0]=ps(e[0]+t),e=hi(e),i.r=e[0],i.g=e[1],i.b=e[2]}function Eo(i){if(!i)return;let t=li(i),e=t[0],s=hs(t[1]),n=hs(t[2]);return i.a<255?`hsla(${e}, ${s}%, ${n}%, ${rt(i.a)})`:`hsl(${e}, ${s}%, ${n}%)`}var ds={x:"dark",Z:"light",Y:"re",X:"blu",W:"gr",V:"medium",U:"slate",A:"ee",T:"ol",S:"or",B:"ra",C:"lateg",D:"ights",R:"in",Q:"turquois",E:"hi",P:"ro",O:"al",N:"le",M:"de",L:"yello",F:"en",K:"ch",G:"arks",H:"ea",I:"ightg",J:"wh"},us={OiceXe:"f0f8ff",antiquewEte:"faebd7",aqua:"ffff",aquamarRe:"7fffd4",azuY:"f0ffff",beige:"f5f5dc",bisque:"ffe4c4",black:"0",blanKedOmond:"ffebcd",Xe:"ff",XeviTet:"8a2be2",bPwn:"a52a2a",burlywood:"deb887",caMtXe:"5f9ea0",KartYuse:"7fff00",KocTate:"d2691e",cSO:"ff7f50",cSnflowerXe:"6495ed",cSnsilk:"fff8dc",crimson:"dc143c",cyan:"ffff",xXe:"8b",xcyan:"8b8b",xgTMnPd:"b8860b",xWay:"a9a9a9",xgYF:"6400",xgYy:"a9a9a9",xkhaki:"bdb76b",xmagFta:"8b008b",xTivegYF:"556b2f",xSange:"ff8c00",xScEd:"9932cc",xYd:"8b0000",xsOmon:"e9967a",xsHgYF:"8fbc8f",xUXe:"483d8b",xUWay:"2f4f4f",xUgYy:"2f4f4f",xQe:"ced1",xviTet:"9400d3",dAppRk:"ff1493",dApskyXe:"bfff",dimWay:"696969",dimgYy:"696969",dodgerXe:"1e90ff",fiYbrick:"b22222",flSOwEte:"fffaf0",foYstWAn:"228b22",fuKsia:"ff00ff",gaRsbSo:"dcdcdc",ghostwEte:"f8f8ff",gTd:"ffd700",gTMnPd:"daa520",Way:"808080",gYF:"8000",gYFLw:"adff2f",gYy:"808080",honeyMw:"f0fff0",hotpRk:"ff69b4",RdianYd:"cd5c5c",Rdigo:"4b0082",ivSy:"fffff0",khaki:"f0e68c",lavFMr:"e6e6fa",lavFMrXsh:"fff0f5",lawngYF:"7cfc00",NmoncEffon:"fffacd",ZXe:"add8e6",ZcSO:"f08080",Zcyan:"e0ffff",ZgTMnPdLw:"fafad2",ZWay:"d3d3d3",ZgYF:"90ee90",ZgYy:"d3d3d3",ZpRk:"ffb6c1",ZsOmon:"ffa07a",ZsHgYF:"20b2aa",ZskyXe:"87cefa",ZUWay:"778899",ZUgYy:"778899",ZstAlXe:"b0c4de",ZLw:"ffffe0",lime:"ff00",limegYF:"32cd32",lRF:"faf0e6",magFta:"ff00ff",maPon:"800000",VaquamarRe:"66cdaa",VXe:"cd",VScEd:"ba55d3",VpurpN:"9370db",VsHgYF:"3cb371",VUXe:"7b68ee",VsprRggYF:"fa9a",VQe:"48d1cc",VviTetYd:"c71585",midnightXe:"191970",mRtcYam:"f5fffa",mistyPse:"ffe4e1",moccasR:"ffe4b5",navajowEte:"ffdead",navy:"80",Tdlace:"fdf5e6",Tive:"808000",TivedBb:"6b8e23",Sange:"ffa500",SangeYd:"ff4500",ScEd:"da70d6",pOegTMnPd:"eee8aa",pOegYF:"98fb98",pOeQe:"afeeee",pOeviTetYd:"db7093",papayawEp:"ffefd5",pHKpuff:"ffdab9",peru:"cd853f",pRk:"ffc0cb",plum:"dda0dd",powMrXe:"b0e0e6",purpN:"800080",YbeccapurpN:"663399",Yd:"ff0000",Psybrown:"bc8f8f",PyOXe:"4169e1",saddNbPwn:"8b4513",sOmon:"fa8072",sandybPwn:"f4a460",sHgYF:"2e8b57",sHshell:"fff5ee",siFna:"a0522d",silver:"c0c0c0",skyXe:"87ceeb",UXe:"6a5acd",UWay:"708090",UgYy:"708090",snow:"fffafa",sprRggYF:"ff7f",stAlXe:"4682b4",tan:"d2b48c",teO:"8080",tEstN:"d8bfd8",tomato:"ff6347",Qe:"40e0d0",viTet:"ee82ee",JHt:"f5deb3",wEte:"ffffff",wEtesmoke:"f5f5f5",Lw:"ffff00",LwgYF:"9acd32"};function Io(){let i={},t=Object.keys(us),e=Object.keys(ds),s,n,o,a,r;for(s=0;s<t.length;s++){for(a=r=t[s],n=0;n<e.length;n++)o=e[n],r=r.replace(o,ds[o]);o=parseInt(us[a],16),i[r]=[o>>16&255,o>>8&255,o&255]}return i}var be;function Fo(i){be||(be=Io(),be.transparent=[0,0,0,0]);let t=be[i.toLowerCase()];return t&&{r:t[0],g:t[1],b:t[2],a:t.length===4?t[3]:255}}var zo=/^rgba?\(\s*([-+.\d]+)(%)?[\s,]+([-+.e\d]+)(%)?[\s,]+([-+.e\d]+)(%)?(?:[\s,/]+([-+.e\d]+)(%)?)?\s*\)$/;function Bo(i){let t=zo.exec(i),e=255,s,n,o;if(t){if(t[7]!==s){let a=+t[7];e=t[8]?Kt(a):ut(a*255,0,255)}return s=+t[1],n=+t[3],o=+t[5],s=255&(t[2]?Kt(s):ut(s,0,255)),n=255&(t[4]?Kt(n):ut(n,0,255)),o=255&(t[6]?Kt(o):ut(o,0,255)),{r:s,g:n,b:o,a:e}}}function Wo(i){return i&&(i.a<255?`rgba(${i.r}, ${i.g}, ${i.b}, ${rt(i.a)})`:`rgb(${i.r}, ${i.g}, ${i.b})`)}var ai=i=>i<=.0031308?i*12.92:Math.pow(i,1/2.4)*1.055-.055,Lt=i=>i<=.04045?i/12.92:Math.pow((i+.055)/1.055,2.4);function Ho(i,t,e){let s=Lt(rt(i.r)),n=Lt(rt(i.g)),o=Lt(rt(i.b));return{r:ft(ai(s+e*(Lt(rt(t.r))-s))),g:ft(ai(n+e*(Lt(rt(t.g))-n))),b:ft(ai(o+e*(Lt(rt(t.b))-o))),a:i.a+e*(t.a-i.a)}}function xe(i,t,e){if(i){let s=li(i);s[t]=Math.max(0,Math.min(s[t]+s[t]*e,t===0?360:1)),s=hi(s),i.r=s[0],i.g=s[1],i.b=s[2]}}function ms(i,t){return i&&Object.assign(t||{},i)}function fs(i){var t={r:0,g:0,b:0,a:255};return Array.isArray(i)?i.length>=3&&(t={r:i[0],g:i[1],b:i[2],a:255},i.length>3&&(t.a=ft(i[3]))):(t=ms(i,{r:0,g:0,b:0,a:1}),t.a=ft(t.a)),t}function Vo(i){return i.charAt(0)==="r"?Bo(i):Ro(i)}var qt=class i{constructor(t){if(t instanceof i)return t;let e=typeof t,s;e==="object"?s=fs(t):e==="string"&&(s=So(t)||Fo(t)||Vo(t)),this._rgb=s,this._valid=!!s}get valid(){return this._valid}get rgb(){var t=ms(this._rgb);return t&&(t.a=rt(t.a)),t}set rgb(t){this._rgb=fs(t)}rgbString(){return this._valid?Wo(this._rgb):void 0}hexString(){return this._valid?ko(this._rgb):void 0}hslString(){return this._valid?Eo(this._rgb):void 0}mix(t,e){if(t){let s=this.rgb,n=t.rgb,o,a=e===o?.5:e,r=2*a-1,l=s.a-n.a,c=((r*l===-1?r:(r+l)/(1+r*l))+1)/2;o=1-c,s.r=255&c*s.r+o*n.r+.5,s.g=255&c*s.g+o*n.g+.5,s.b=255&c*s.b+o*n.b+.5,s.a=a*s.a+(1-a)*n.a,this.rgb=s}return this}interpolate(t,e){return t&&(this._rgb=Ho(this._rgb,t._rgb,e)),this}clone(){return new i(this.rgb)}alpha(t){return this._rgb.a=ft(t),this}clearer(t){let e=this._rgb;return e.a*=1-t,this}greyscale(){let t=this._rgb,e=Gt(t.r*.3+t.g*.59+t.b*.11);return t.r=t.g=t.b=e,this}opaquer(t){let e=this._rgb;return e.a*=1+t,this}negate(){let t=this._rgb;return t.r=255-t.r,t.g=255-t.g,t.b=255-t.b,this}lighten(t){return xe(this._rgb,2,t),this}darken(t){return xe(this._rgb,2,-t),this}saturate(t){return xe(this._rgb,1,t),this}desaturate(t){return xe(this._rgb,1,-t),this}rotate(t){return Lo(this._rgb,t),this}};/*!
 * Chart.js v4.5.1
 * https://www.chartjs.org
 * (c) 2025 Chart.js Contributors
 * Released under the MIT License
 */function it(){}var Ds=(()=>{let i=0;return()=>i++})();function T(i){return i==null}function H(i){if(Array.isArray&&Array.isArray(i))return!0;let t=Object.prototype.toString.call(i);return t.slice(0,7)==="[object"&&t.slice(-6)==="Array]"}function O(i){return i!==null&&Object.prototype.toString.call(i)==="[object Object]"}function U(i){return(typeof i=="number"||i instanceof Number)&&isFinite(+i)}function et(i,t){return U(i)?i:t}function P(i,t){return typeof i>"u"?t:i}var Cs=(i,t)=>typeof i=="string"&&i.endsWith("%")?parseFloat(i)/100:+i/t,gi=(i,t)=>typeof i=="string"&&i.endsWith("%")?parseFloat(i)/100*t:+i;function I(i,t,e){if(i&&typeof i.call=="function")return i.apply(e,t)}function R(i,t,e,s){let n,o,a;if(H(i))if(o=i.length,s)for(n=o-1;n>=0;n--)t.call(e,i[n],n);else for(n=0;n<o;n++)t.call(e,i[n],n);else if(O(i))for(a=Object.keys(i),o=a.length,n=0;n<o;n++)t.call(e,i[a[n]],a[n])}function Zt(i,t){let e,s,n,o;if(!i||!t||i.length!==t.length)return!1;for(e=0,s=i.length;e<s;++e)if(n=i[e],o=t[e],n.datasetIndex!==o.datasetIndex||n.index!==o.index)return!1;return!0}function Me(i){if(H(i))return i.map(Me);if(O(i)){let t=Object.create(null),e=Object.keys(i),s=e.length,n=0;for(;n<s;++n)t[e[n]]=Me(i[e[n]]);return t}return i}function Os(i){return["__proto__","prototype","constructor"].indexOf(i)===-1}function No(i,t,e,s){if(!Os(i))return;let n=t[i],o=e[i];O(n)&&O(o)?Ft(n,o,s):t[i]=Me(o)}function Ft(i,t,e){let s=H(t)?t:[t],n=s.length;if(!O(i))return i;e=e||{};let o=e.merger||No,a;for(let r=0;r<n;++r){if(a=s[r],!O(a))continue;let l=Object.keys(a);for(let c=0,h=l.length;c<h;++c)o(l[c],i,a,e)}return i}function Qt(i,t){return Ft(i,t,{merger:jo})}function jo(i,t,e){if(!Os(i))return;let s=t[i],n=e[i];O(s)&&O(n)?Qt(s,n):Object.prototype.hasOwnProperty.call(t,i)||(t[i]=Me(n))}var bs={"":i=>i,x:i=>i.x,y:i=>i.y};function $o(i){let t=i.split("."),e=[],s="";for(let n of t)s+=n,s.endsWith("\\")?s=s.slice(0,-1)+".":(e.push(s),s="");return e}function Yo(i){let t=$o(i);return e=>{for(let s of t){if(s==="")break;e=e&&e[s]}return e}}function mt(i,t){return(bs[t]||(bs[t]=Yo(t)))(i)}function De(i){return i.charAt(0).toUpperCase()+i.slice(1)}var Wt=i=>typeof i<"u",lt=i=>typeof i=="function",pi=(i,t)=>{if(i.size!==t.size)return!1;for(let e of i)if(!t.has(e))return!1;return!0};function As(i){return i.type==="mouseup"||i.type==="click"||i.type==="contextmenu"}var E=Math.PI,z=2*E,Xo=z+E,Se=Number.POSITIVE_INFINITY,Uo=E/180,V=E/2,kt=E/4,xs=E*2/3,we=Math.log10,tt=Math.sign;function Ht(i,t,e){return Math.abs(i-t)<e}function mi(i){let t=Math.round(i);i=Ht(i,t,i/1e3)?t:i;let e=Math.pow(10,Math.floor(we(i))),s=i/e;return(s<=1?1:s<=2?2:s<=5?5:10)*e}function Ts(i){let t=[],e=Math.sqrt(i),s;for(s=1;s<e;s++)i%s===0&&(t.push(s),t.push(i/s));return e===(e|0)&&t.push(e),t.sort((n,o)=>n-o).pop(),t}function Ko(i){return typeof i=="symbol"||typeof i=="object"&&i!==null&&!(Symbol.toPrimitive in i||"toString"in i||"valueOf"in i)}function Ce(i){return!Ko(i)&&!isNaN(parseFloat(i))&&isFinite(i)}function Rs(i,t){let e=Math.round(i);return e-t<=i&&e+t>=i}function Ls(i,t,e){let s,n,o;for(s=0,n=i.length;s<n;s++)o=i[s][e],isNaN(o)||(t.min=Math.min(t.min,o),t.max=Math.max(t.max,o))}function ct(i){return i*(E/180)}function Es(i){return i*(180/E)}function bi(i){if(!U(i))return;let t=1,e=0;for(;Math.round(i*t)/t!==i;)t*=10,e++;return e}function xi(i,t){let e=t.x-i.x,s=t.y-i.y,n=Math.sqrt(e*e+s*s),o=Math.atan2(s,e);return o<-.5*E&&(o+=z),{angle:o,distance:n}}function ke(i,t){return Math.sqrt(Math.pow(t.x-i.x,2)+Math.pow(t.y-i.y,2))}function qo(i,t){return(i-t+Xo)%z-E}function X(i){return(i%z+z)%z}function Vt(i,t,e,s){let n=X(i),o=X(t),a=X(e),r=X(o-n),l=X(a-n),c=X(n-o),h=X(n-a);return n===o||n===a||s&&o===a||r>l&&c<h}function $(i,t,e){return Math.max(t,Math.min(e,i))}function Is(i){return $(i,-32768,32767)}function st(i,t,e,s=1e-6){return i>=Math.min(t,e)-s&&i<=Math.max(t,e)+s}function _i(i,t,e){e=e||(a=>i[a]<t);let s=i.length-1,n=0,o;for(;s-n>1;)o=n+s>>1,e(o)?n=o:s=o;return{lo:n,hi:s}}var Et=(i,t,e,s)=>_i(i,e,s?n=>{let o=i[n][t];return o<e||o===e&&i[n+1][t]===e}:n=>i[n][t]<e),Fs=(i,t,e)=>_i(i,e,s=>i[s][t]>=e);var zs=["push","pop","shift","splice","unshift"];function Bs(i,t){if(i._chartjs){i._chartjs.listeners.push(t);return}Object.defineProperty(i,"_chartjs",{configurable:!0,enumerable:!1,value:{listeners:[t]}}),zs.forEach(e=>{let s="_onData"+De(e),n=i[e];Object.defineProperty(i,e,{configurable:!0,enumerable:!1,value(...o){let a=n.apply(this,o);return i._chartjs.listeners.forEach(r=>{typeof r[s]=="function"&&r[s](...o)}),a}})})}function yi(i,t){let e=i._chartjs;if(!e)return;let s=e.listeners,n=s.indexOf(t);n!==-1&&s.splice(n,1),!(s.length>0)&&(zs.forEach(o=>{delete i[o]}),delete i._chartjs)}function Ws(i){let t=new Set(i);return t.size===i.length?i:Array.from(t)}var vi=(function(){return typeof window>"u"?function(i){return i()}:window.requestAnimationFrame})();function Mi(i,t){let e=[],s=!1;return function(...n){e=n,s||(s=!0,vi.call(window,()=>{s=!1,i.apply(t,e)}))}}function Hs(i,t){let e;return function(...s){return t?(clearTimeout(e),e=setTimeout(i,t,s)):i.apply(this,s),t}}var Si=i=>i==="start"?"left":i==="end"?"right":"center",K=(i,t,e)=>i==="start"?t:i==="end"?e:(t+e)/2,Vs=(i,t,e,s)=>i===(s?"left":"right")?e:i==="center"?(t+e)/2:t;function Ns(i,t,e){let s=t.length,n=0,o=s;if(i._sorted){let{iScale:a,vScale:r,_parsed:l}=i,c=i.dataset&&i.dataset.options?i.dataset.options.spanGaps:null,h=a.axis,{min:d,max:u,minDefined:f,maxDefined:p}=a.getUserBounds();if(f){if(n=Math.min(Et(l,h,d).lo,e?s:Et(t,h,a.getPixelForValue(d)).lo),c){let g=l.slice(0,n+1).reverse().findIndex(m=>!T(m[r.axis]));n-=Math.max(0,g)}n=$(n,0,s-1)}if(p){let g=Math.max(Et(l,a.axis,u,!0).hi+1,e?0:Et(t,h,a.getPixelForValue(u),!0).hi+1);if(c){let m=l.slice(g-1).findIndex(b=>!T(b[r.axis]));g+=Math.max(0,m)}o=$(g,n,s)-n}else o=s-n}return{start:n,count:o}}function js(i){let{xScale:t,yScale:e,_scaleRanges:s}=i,n={xmin:t.min,xmax:t.max,ymin:e.min,ymax:e.max};if(!s)return i._scaleRanges=n,!0;let o=s.xmin!==t.min||s.xmax!==t.max||s.ymin!==e.min||s.ymax!==e.max;return Object.assign(s,n),o}var _e=i=>i===0||i===1,_s=(i,t,e)=>-(Math.pow(2,10*(i-=1))*Math.sin((i-t)*z/e)),ys=(i,t,e)=>Math.pow(2,-10*i)*Math.sin((i-t)*z/e)+1,It={linear:i=>i,easeInQuad:i=>i*i,easeOutQuad:i=>-i*(i-2),easeInOutQuad:i=>(i/=.5)<1?.5*i*i:-.5*(--i*(i-2)-1),easeInCubic:i=>i*i*i,easeOutCubic:i=>(i-=1)*i*i+1,easeInOutCubic:i=>(i/=.5)<1?.5*i*i*i:.5*((i-=2)*i*i+2),easeInQuart:i=>i*i*i*i,easeOutQuart:i=>-((i-=1)*i*i*i-1),easeInOutQuart:i=>(i/=.5)<1?.5*i*i*i*i:-.5*((i-=2)*i*i*i-2),easeInQuint:i=>i*i*i*i*i,easeOutQuint:i=>(i-=1)*i*i*i*i+1,easeInOutQuint:i=>(i/=.5)<1?.5*i*i*i*i*i:.5*((i-=2)*i*i*i*i+2),easeInSine:i=>-Math.cos(i*V)+1,easeOutSine:i=>Math.sin(i*V),easeInOutSine:i=>-.5*(Math.cos(E*i)-1),easeInExpo:i=>i===0?0:Math.pow(2,10*(i-1)),easeOutExpo:i=>i===1?1:-Math.pow(2,-10*i)+1,easeInOutExpo:i=>_e(i)?i:i<.5?.5*Math.pow(2,10*(i*2-1)):.5*(-Math.pow(2,-10*(i*2-1))+2),easeInCirc:i=>i>=1?i:-(Math.sqrt(1-i*i)-1),easeOutCirc:i=>Math.sqrt(1-(i-=1)*i),easeInOutCirc:i=>(i/=.5)<1?-.5*(Math.sqrt(1-i*i)-1):.5*(Math.sqrt(1-(i-=2)*i)+1),easeInElastic:i=>_e(i)?i:_s(i,.075,.3),easeOutElastic:i=>_e(i)?i:ys(i,.075,.3),easeInOutElastic(i){return _e(i)?i:i<.5?.5*_s(i*2,.1125,.45):.5+.5*ys(i*2-1,.1125,.45)},easeInBack(i){return i*i*((1.70158+1)*i-1.70158)},easeOutBack(i){return(i-=1)*i*((1.70158+1)*i+1.70158)+1},easeInOutBack(i){let t=1.70158;return(i/=.5)<1?.5*(i*i*(((t*=1.525)+1)*i-t)):.5*((i-=2)*i*(((t*=1.525)+1)*i+t)+2)},easeInBounce:i=>1-It.easeOutBounce(1-i),easeOutBounce(i){return i<1/2.75?7.5625*i*i:i<2/2.75?7.5625*(i-=1.5/2.75)*i+.75:i<2.5/2.75?7.5625*(i-=2.25/2.75)*i+.9375:7.5625*(i-=2.625/2.75)*i+.984375},easeInOutBounce:i=>i<.5?It.easeInBounce(i*2)*.5:It.easeOutBounce(i*2-1)*.5+.5};function wi(i){if(i&&typeof i=="object"){let t=i.toString();return t==="[object CanvasPattern]"||t==="[object CanvasGradient]"}return!1}function ki(i){return wi(i)?i:new qt(i)}function di(i){return wi(i)?i:new qt(i).saturate(.5).darken(.1).hexString()}var Go=["x","y","borderWidth","radius","tension"],Jo=["color","borderColor","backgroundColor"];function Zo(i){i.set("animation",{delay:void 0,duration:1e3,easing:"easeOutQuart",fn:void 0,from:void 0,loop:void 0,to:void 0,type:void 0}),i.describe("animation",{_fallback:!1,_indexable:!1,_scriptable:t=>t!=="onProgress"&&t!=="onComplete"&&t!=="fn"}),i.set("animations",{colors:{type:"color",properties:Jo},numbers:{type:"number",properties:Go}}),i.describe("animations",{_fallback:"animation"}),i.set("transitions",{active:{animation:{duration:400}},resize:{animation:{duration:0}},show:{animations:{colors:{from:"transparent"},visible:{type:"boolean",duration:0}}},hide:{animations:{colors:{to:"transparent"},visible:{type:"boolean",easing:"linear",fn:t=>t|0}}}})}function Qo(i){i.set("layout",{autoPadding:!0,padding:{top:0,right:0,bottom:0,left:0}})}var vs=new Map;function ta(i,t){t=t||{};let e=i+JSON.stringify(t),s=vs.get(e);return s||(s=new Intl.NumberFormat(i,t),vs.set(e,s)),s}function Oe(i,t,e){return ta(t,e).format(i)}var $s={values(i){return H(i)?i:""+i},numeric(i,t,e){if(i===0)return"0";let s=this.chart.options.locale,n,o=i;if(e.length>1){let c=Math.max(Math.abs(e[0].value),Math.abs(e[e.length-1].value));(c<1e-4||c>1e15)&&(n="scientific"),o=ea(i,e)}let a=we(Math.abs(o)),r=isNaN(a)?1:Math.max(Math.min(-1*Math.floor(a),20),0),l={notation:n,minimumFractionDigits:r,maximumFractionDigits:r};return Object.assign(l,this.options.ticks.format),Oe(i,s,l)},logarithmic(i,t,e){if(i===0)return"0";let s=e[t].significand||i/Math.pow(10,Math.floor(we(i)));return[1,2,3,5,10,15].includes(s)||t>.8*e.length?$s.numeric.call(this,i,t,e):""}};function ea(i,t){let e=t.length>3?t[2].value-t[1].value:t[1].value-t[0].value;return Math.abs(e)>=1&&i!==Math.floor(i)&&(e=i-Math.floor(i)),e}var Pi={formatters:$s};function ia(i){i.set("scale",{display:!0,offset:!1,reverse:!1,beginAtZero:!1,bounds:"ticks",clip:!0,grace:0,grid:{display:!0,lineWidth:1,drawOnChartArea:!0,drawTicks:!0,tickLength:8,tickWidth:(t,e)=>e.lineWidth,tickColor:(t,e)=>e.color,offset:!1},border:{display:!0,dash:[],dashOffset:0,width:1},title:{display:!1,text:"",padding:{top:4,bottom:4}},ticks:{minRotation:0,maxRotation:50,mirror:!1,textStrokeWidth:0,textStrokeColor:"",padding:3,display:!0,autoSkip:!0,autoSkipPadding:3,labelOffset:0,callback:Pi.formatters.values,minor:{},major:{},align:"center",crossAlign:"near",showLabelBackdrop:!1,backdropColor:"rgba(255, 255, 255, 0.75)",backdropPadding:2}}),i.route("scale.ticks","color","","color"),i.route("scale.grid","color","","borderColor"),i.route("scale.border","color","","borderColor"),i.route("scale.title","color","","color"),i.describe("scale",{_fallback:!1,_scriptable:t=>!t.startsWith("before")&&!t.startsWith("after")&&t!=="callback"&&t!=="parser",_indexable:t=>t!=="borderDash"&&t!=="tickBorderDash"&&t!=="dash"}),i.describe("scales",{_fallback:"scale"}),i.describe("scale.ticks",{_scriptable:t=>t!=="backdropPadding"&&t!=="callback",_indexable:t=>t!=="backdropPadding"})}var bt=Object.create(null),Ae=Object.create(null);function Jt(i,t){if(!t)return i;let e=t.split(".");for(let s=0,n=e.length;s<n;++s){let o=e[s];i=i[o]||(i[o]=Object.create(null))}return i}function ui(i,t,e){return typeof t=="string"?Ft(Jt(i,t),e):Ft(Jt(i,""),t)}var fi=class{constructor(t,e){this.animation=void 0,this.backgroundColor="rgba(0,0,0,0.1)",this.borderColor="rgba(0,0,0,0.1)",this.color="#666",this.datasets={},this.devicePixelRatio=s=>s.chart.platform.getDevicePixelRatio(),this.elements={},this.events=["mousemove","mouseout","click","touchstart","touchmove"],this.font={family:"'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",size:12,style:"normal",lineHeight:1.2,weight:null},this.hover={},this.hoverBackgroundColor=(s,n)=>di(n.backgroundColor),this.hoverBorderColor=(s,n)=>di(n.borderColor),this.hoverColor=(s,n)=>di(n.color),this.indexAxis="x",this.interaction={mode:"nearest",intersect:!0,includeInvisible:!1},this.maintainAspectRatio=!0,this.onHover=null,this.onClick=null,this.parsing=!0,this.plugins={},this.responsive=!0,this.scale=void 0,this.scales={},this.showLine=!0,this.drawActiveElementsOnTop=!0,this.describe(t),this.apply(e)}set(t,e){return ui(this,t,e)}get(t){return Jt(this,t)}describe(t,e){return ui(Ae,t,e)}override(t,e){return ui(bt,t,e)}route(t,e,s,n){let o=Jt(this,t),a=Jt(this,s),r="_"+e;Object.defineProperties(o,{[r]:{value:o[e],writable:!0},[e]:{enumerable:!0,get(){let l=this[r],c=a[n];return O(l)?Object.assign({},c,l):P(l,c)},set(l){this[r]=l}}})}apply(t){t.forEach(e=>e(this))}},B=new fi({_scriptable:i=>!i.startsWith("on"),_indexable:i=>i!=="events",hover:{_fallback:"interaction"},interaction:{_scriptable:!1,_indexable:!1}},[Zo,Qo,ia]);function sa(i){return!i||T(i.size)||T(i.family)?null:(i.style?i.style+" ":"")+(i.weight?i.weight+" ":"")+i.size+"px "+i.family}function Di(i,t,e,s,n){let o=t[n];return o||(o=t[n]=i.measureText(n).width,e.push(n)),o>s&&(s=o),s}function xt(i,t,e){let s=i.currentDevicePixelRatio,n=e!==0?Math.max(e/2,.5):0;return Math.round((t-n)*s)/s+n}function Ci(i,t){!t&&!i||(t=t||i.getContext("2d"),t.save(),t.resetTransform(),t.clearRect(0,0,i.width,i.height),t.restore())}function Te(i,t,e,s){Oi(i,t,e,s,null)}function Oi(i,t,e,s,n){let o,a,r,l,c,h,d,u,f=t.pointStyle,p=t.rotation,g=t.radius,m=(p||0)*Uo;if(f&&typeof f=="object"&&(o=f.toString(),o==="[object HTMLImageElement]"||o==="[object HTMLCanvasElement]")){i.save(),i.translate(e,s),i.rotate(m),i.drawImage(f,-f.width/2,-f.height/2,f.width,f.height),i.restore();return}if(!(isNaN(g)||g<=0)){switch(i.beginPath(),f){default:n?i.ellipse(e,s,n/2,g,0,0,z):i.arc(e,s,g,0,z),i.closePath();break;case"triangle":h=n?n/2:g,i.moveTo(e+Math.sin(m)*h,s-Math.cos(m)*g),m+=xs,i.lineTo(e+Math.sin(m)*h,s-Math.cos(m)*g),m+=xs,i.lineTo(e+Math.sin(m)*h,s-Math.cos(m)*g),i.closePath();break;case"rectRounded":c=g*.516,l=g-c,a=Math.cos(m+kt)*l,d=Math.cos(m+kt)*(n?n/2-c:l),r=Math.sin(m+kt)*l,u=Math.sin(m+kt)*(n?n/2-c:l),i.arc(e-d,s-r,c,m-E,m-V),i.arc(e+u,s-a,c,m-V,m),i.arc(e+d,s+r,c,m,m+V),i.arc(e-u,s+a,c,m+V,m+E),i.closePath();break;case"rect":if(!p){l=Math.SQRT1_2*g,h=n?n/2:l,i.rect(e-h,s-l,2*h,2*l);break}m+=kt;case"rectRot":d=Math.cos(m)*(n?n/2:g),a=Math.cos(m)*g,r=Math.sin(m)*g,u=Math.sin(m)*(n?n/2:g),i.moveTo(e-d,s-r),i.lineTo(e+u,s-a),i.lineTo(e+d,s+r),i.lineTo(e-u,s+a),i.closePath();break;case"crossRot":m+=kt;case"cross":d=Math.cos(m)*(n?n/2:g),a=Math.cos(m)*g,r=Math.sin(m)*g,u=Math.sin(m)*(n?n/2:g),i.moveTo(e-d,s-r),i.lineTo(e+d,s+r),i.moveTo(e+u,s-a),i.lineTo(e-u,s+a);break;case"star":d=Math.cos(m)*(n?n/2:g),a=Math.cos(m)*g,r=Math.sin(m)*g,u=Math.sin(m)*(n?n/2:g),i.moveTo(e-d,s-r),i.lineTo(e+d,s+r),i.moveTo(e+u,s-a),i.lineTo(e-u,s+a),m+=kt,d=Math.cos(m)*(n?n/2:g),a=Math.cos(m)*g,r=Math.sin(m)*g,u=Math.sin(m)*(n?n/2:g),i.moveTo(e-d,s-r),i.lineTo(e+d,s+r),i.moveTo(e+u,s-a),i.lineTo(e-u,s+a);break;case"line":a=n?n/2:Math.cos(m)*g,r=Math.sin(m)*g,i.moveTo(e-a,s-r),i.lineTo(e+a,s+r);break;case"dash":i.moveTo(e,s),i.lineTo(e+Math.cos(m)*(n?n/2:g),s+Math.sin(m)*g);break;case!1:i.closePath();break}i.fill(),t.borderWidth>0&&i.stroke()}}function zt(i,t,e){return e=e||.5,!t||i&&i.x>t.left-e&&i.x<t.right+e&&i.y>t.top-e&&i.y<t.bottom+e}function te(i,t){i.save(),i.beginPath(),i.rect(t.left,t.top,t.right-t.left,t.bottom-t.top),i.clip()}function ee(i){i.restore()}function Ys(i,t,e,s,n){if(!t)return i.lineTo(e.x,e.y);if(n==="middle"){let o=(t.x+e.x)/2;i.lineTo(o,t.y),i.lineTo(o,e.y)}else n==="after"!=!!s?i.lineTo(t.x,e.y):i.lineTo(e.x,t.y);i.lineTo(e.x,e.y)}function Xs(i,t,e,s){if(!t)return i.lineTo(e.x,e.y);i.bezierCurveTo(s?t.cp1x:t.cp2x,s?t.cp1y:t.cp2y,s?e.cp2x:e.cp1x,s?e.cp2y:e.cp1y,e.x,e.y)}function na(i,t){t.translation&&i.translate(t.translation[0],t.translation[1]),T(t.rotation)||i.rotate(t.rotation),t.color&&(i.fillStyle=t.color),t.textAlign&&(i.textAlign=t.textAlign),t.textBaseline&&(i.textBaseline=t.textBaseline)}function oa(i,t,e,s,n){if(n.strikethrough||n.underline){let o=i.measureText(s),a=t-o.actualBoundingBoxLeft,r=t+o.actualBoundingBoxRight,l=e-o.actualBoundingBoxAscent,c=e+o.actualBoundingBoxDescent,h=n.strikethrough?(l+c)/2:c;i.strokeStyle=i.fillStyle,i.beginPath(),i.lineWidth=n.decorationWidth||2,i.moveTo(a,h),i.lineTo(r,h),i.stroke()}}function aa(i,t){let e=i.fillStyle;i.fillStyle=t.color,i.fillRect(t.left,t.top,t.width,t.height),i.fillStyle=e}function ie(i,t,e,s,n,o={}){let a=H(t)?t:[t],r=o.strokeWidth>0&&o.strokeColor!=="",l,c;for(i.save(),i.font=n.string,na(i,o),l=0;l<a.length;++l)c=a[l],o.backdrop&&aa(i,o.backdrop),r&&(o.strokeColor&&(i.strokeStyle=o.strokeColor),T(o.strokeWidth)||(i.lineWidth=o.strokeWidth),i.strokeText(c,e,s,o.maxWidth)),i.fillText(c,e,s,o.maxWidth),oa(i,e,s,c,o),s+=Number(n.lineHeight);i.restore()}function se(i,t){let{x:e,y:s,w:n,h:o,radius:a}=t;i.arc(e+a.topLeft,s+a.topLeft,a.topLeft,1.5*E,E,!0),i.lineTo(e,s+o-a.bottomLeft),i.arc(e+a.bottomLeft,s+o-a.bottomLeft,a.bottomLeft,E,V,!0),i.lineTo(e+n-a.bottomRight,s+o),i.arc(e+n-a.bottomRight,s+o-a.bottomRight,a.bottomRight,V,0,!0),i.lineTo(e+n,s+a.topRight),i.arc(e+n-a.topRight,s+a.topRight,a.topRight,0,-V,!0),i.lineTo(e+a.topLeft,s)}var ra=/^(normal|(\d+(?:\.\d+)?)(px|em|%)?)$/,la=/^(normal|italic|initial|inherit|unset|(oblique( -?[0-9]?[0-9]deg)?))$/;function ca(i,t){let e=(""+i).match(ra);if(!e||e[1]==="normal")return t*1.2;switch(i=+e[2],e[3]){case"px":return i;case"%":i/=100;break}return t*i}var ha=i=>+i||0;function Re(i,t){let e={},s=O(t),n=s?Object.keys(t):t,o=O(i)?s?a=>P(i[a],i[t[a]]):a=>i[a]:()=>i;for(let a of n)e[a]=ha(o(a));return e}function Ai(i){return Re(i,{top:"y",right:"x",bottom:"y",left:"x"})}function Ct(i){return Re(i,["topLeft","topRight","bottomLeft","bottomRight"])}function Z(i){let t=Ai(i);return t.width=t.left+t.right,t.height=t.top+t.bottom,t}function Y(i,t){i=i||{},t=t||B.font;let e=P(i.size,t.size);typeof e=="string"&&(e=parseInt(e,10));let s=P(i.style,t.style);s&&!(""+s).match(la)&&(console.warn('Invalid font style specified: "'+s+'"'),s=void 0);let n={family:P(i.family,t.family),lineHeight:ca(P(i.lineHeight,t.lineHeight),e),size:e,style:s,weight:P(i.weight,t.weight),string:""};return n.string=sa(n),n}function ne(i,t,e,s){let n=!0,o,a,r;for(o=0,a=i.length;o<a;++o)if(r=i[o],r!==void 0&&(t!==void 0&&typeof r=="function"&&(r=r(t),n=!1),e!==void 0&&H(r)&&(r=r[e%r.length],n=!1),r!==void 0))return s&&!n&&(s.cacheable=!1),r}function Us(i,t,e){let{min:s,max:n}=i,o=gi(t,(n-s)/2),a=(r,l)=>e&&r===0?0:r+l;return{min:a(s,-Math.abs(o)),max:a(n,o)}}function _t(i,t){return Object.assign(Object.create(i),t)}function Le(i,t=[""],e,s,n=()=>i[0]){let o=e||i;typeof s>"u"&&(s=Gs("_fallback",i));let a={[Symbol.toStringTag]:"Object",_cacheable:!0,_scopes:i,_rootScopes:o,_fallback:s,_getTarget:n,override:r=>Le([r,...i],t,o,s)};return new Proxy(a,{deleteProperty(r,l){return delete r[l],delete r._keys,delete i[0][l],!0},get(r,l){return Ks(r,l,()=>xa(l,t,i,r))},getOwnPropertyDescriptor(r,l){return Reflect.getOwnPropertyDescriptor(r._scopes[0],l)},getPrototypeOf(){return Reflect.getPrototypeOf(i[0])},has(r,l){return Ss(r).includes(l)},ownKeys(r){return Ss(r)},set(r,l,c){let h=r._storage||(r._storage=n());return r[l]=h[l]=c,delete r._keys,!0}})}function Dt(i,t,e,s){let n={_cacheable:!1,_proxy:i,_context:t,_subProxy:e,_stack:new Set,_descriptors:Ti(i,s),setContext:o=>Dt(i,o,e,s),override:o=>Dt(i.override(o),t,e,s)};return new Proxy(n,{deleteProperty(o,a){return delete o[a],delete i[a],!0},get(o,a,r){return Ks(o,a,()=>ua(o,a,r))},getOwnPropertyDescriptor(o,a){return o._descriptors.allKeys?Reflect.has(i,a)?{enumerable:!0,configurable:!0}:void 0:Reflect.getOwnPropertyDescriptor(i,a)},getPrototypeOf(){return Reflect.getPrototypeOf(i)},has(o,a){return Reflect.has(i,a)},ownKeys(){return Reflect.ownKeys(i)},set(o,a,r){return i[a]=r,delete o[a],!0}})}function Ti(i,t={scriptable:!0,indexable:!0}){let{_scriptable:e=t.scriptable,_indexable:s=t.indexable,_allKeys:n=t.allKeys}=i;return{allKeys:n,scriptable:e,indexable:s,isScriptable:lt(e)?e:()=>e,isIndexable:lt(s)?s:()=>s}}var da=(i,t)=>i?i+De(t):t,Ri=(i,t)=>O(t)&&i!=="adapters"&&(Object.getPrototypeOf(t)===null||t.constructor===Object);function Ks(i,t,e){if(Object.prototype.hasOwnProperty.call(i,t)||t==="constructor")return i[t];let s=e();return i[t]=s,s}function ua(i,t,e){let{_proxy:s,_context:n,_subProxy:o,_descriptors:a}=i,r=s[t];return lt(r)&&a.isScriptable(t)&&(r=fa(t,r,i,e)),H(r)&&r.length&&(r=ga(t,r,i,a.isIndexable)),Ri(t,r)&&(r=Dt(r,n,o&&o[t],a)),r}function fa(i,t,e,s){let{_proxy:n,_context:o,_subProxy:a,_stack:r}=e;if(r.has(i))throw new Error("Recursion detected: "+Array.from(r).join("->")+"->"+i);r.add(i);let l=t(o,a||s);return r.delete(i),Ri(i,l)&&(l=Li(n._scopes,n,i,l)),l}function ga(i,t,e,s){let{_proxy:n,_context:o,_subProxy:a,_descriptors:r}=e;if(typeof o.index<"u"&&s(i))return t[o.index%t.length];if(O(t[0])){let l=t,c=n._scopes.filter(h=>h!==l);t=[];for(let h of l){let d=Li(c,n,i,h);t.push(Dt(d,o,a&&a[i],r))}}return t}function qs(i,t,e){return lt(i)?i(t,e):i}var pa=(i,t)=>i===!0?t:typeof i=="string"?mt(t,i):void 0;function ma(i,t,e,s,n){for(let o of t){let a=pa(e,o);if(a){i.add(a);let r=qs(a._fallback,e,n);if(typeof r<"u"&&r!==e&&r!==s)return r}else if(a===!1&&typeof s<"u"&&e!==s)return null}return!1}function Li(i,t,e,s){let n=t._rootScopes,o=qs(t._fallback,e,s),a=[...i,...n],r=new Set;r.add(s);let l=Ms(r,a,e,o||e,s);return l===null||typeof o<"u"&&o!==e&&(l=Ms(r,a,o,l,s),l===null)?!1:Le(Array.from(r),[""],n,o,()=>ba(t,e,s))}function Ms(i,t,e,s,n){for(;e;)e=ma(i,t,e,s,n);return e}function ba(i,t,e){let s=i._getTarget();t in s||(s[t]={});let n=s[t];return H(n)&&O(e)?e:n||{}}function xa(i,t,e,s){let n;for(let o of t)if(n=Gs(da(o,i),e),typeof n<"u")return Ri(i,n)?Li(e,s,i,n):n}function Gs(i,t){for(let e of t){if(!e)continue;let s=e[i];if(typeof s<"u")return s}}function Ss(i){let t=i._keys;return t||(t=i._keys=_a(i._scopes)),t}function _a(i){let t=new Set;for(let e of i)for(let s of Object.keys(e).filter(n=>!n.startsWith("_")))t.add(s);return Array.from(t)}var ya=Number.EPSILON||1e-14,Bt=(i,t)=>t<i.length&&!i[t].skip&&i[t],Js=i=>i==="x"?"y":"x";function va(i,t,e,s){let n=i.skip?t:i,o=t,a=e.skip?t:e,r=ke(o,n),l=ke(a,o),c=r/(r+l),h=l/(r+l);c=isNaN(c)?0:c,h=isNaN(h)?0:h;let d=s*c,u=s*h;return{previous:{x:o.x-d*(a.x-n.x),y:o.y-d*(a.y-n.y)},next:{x:o.x+u*(a.x-n.x),y:o.y+u*(a.y-n.y)}}}function Ma(i,t,e){let s=i.length,n,o,a,r,l,c=Bt(i,0);for(let h=0;h<s-1;++h)if(l=c,c=Bt(i,h+1),!(!l||!c)){if(Ht(t[h],0,ya)){e[h]=e[h+1]=0;continue}n=e[h]/t[h],o=e[h+1]/t[h],r=Math.pow(n,2)+Math.pow(o,2),!(r<=9)&&(a=3/Math.sqrt(r),e[h]=n*a*t[h],e[h+1]=o*a*t[h])}}function Sa(i,t,e="x"){let s=Js(e),n=i.length,o,a,r,l=Bt(i,0);for(let c=0;c<n;++c){if(a=r,r=l,l=Bt(i,c+1),!r)continue;let h=r[e],d=r[s];a&&(o=(h-a[e])/3,r[`cp1${e}`]=h-o,r[`cp1${s}`]=d-o*t[c]),l&&(o=(l[e]-h)/3,r[`cp2${e}`]=h+o,r[`cp2${s}`]=d+o*t[c])}}function wa(i,t="x"){let e=Js(t),s=i.length,n=Array(s).fill(0),o=Array(s),a,r,l,c=Bt(i,0);for(a=0;a<s;++a)if(r=l,l=c,c=Bt(i,a+1),!!l){if(c){let h=c[t]-l[t];n[a]=h!==0?(c[e]-l[e])/h:0}o[a]=r?c?tt(n[a-1])!==tt(n[a])?0:(n[a-1]+n[a])/2:n[a-1]:n[a]}Ma(i,n,o),Sa(i,o,t)}function ye(i,t,e){return Math.max(Math.min(i,e),t)}function ka(i,t){let e,s,n,o,a,r=zt(i[0],t);for(e=0,s=i.length;e<s;++e)a=o,o=r,r=e<s-1&&zt(i[e+1],t),o&&(n=i[e],a&&(n.cp1x=ye(n.cp1x,t.left,t.right),n.cp1y=ye(n.cp1y,t.top,t.bottom)),r&&(n.cp2x=ye(n.cp2x,t.left,t.right),n.cp2y=ye(n.cp2y,t.top,t.bottom)))}function Zs(i,t,e,s,n){let o,a,r,l;if(t.spanGaps&&(i=i.filter(c=>!c.skip)),t.cubicInterpolationMode==="monotone")wa(i,n);else{let c=s?i[i.length-1]:i[0];for(o=0,a=i.length;o<a;++o)r=i[o],l=va(c,r,i[Math.min(o+1,a-(s?0:1))%a],t.tension),r.cp1x=l.previous.x,r.cp1y=l.previous.y,r.cp2x=l.next.x,r.cp2y=l.next.y,c=r}t.capBezierPoints&&ka(i,e)}function Ee(){return typeof window<"u"&&typeof document<"u"}function Ie(i){let t=i.parentNode;return t&&t.toString()==="[object ShadowRoot]"&&(t=t.host),t}function Pe(i,t,e){let s;return typeof i=="string"?(s=parseInt(i,10),i.indexOf("%")!==-1&&(s=s/100*t.parentNode[e])):s=i,s}var Fe=i=>i.ownerDocument.defaultView.getComputedStyle(i,null);function Pa(i,t){return Fe(i).getPropertyValue(t)}var Da=["top","right","bottom","left"];function Pt(i,t,e){let s={};e=e?"-"+e:"";for(let n=0;n<4;n++){let o=Da[n];s[o]=parseFloat(i[t+"-"+o+e])||0}return s.width=s.left+s.right,s.height=s.top+s.bottom,s}var Ca=(i,t,e)=>(i>0||t>0)&&(!e||!e.shadowRoot);function Oa(i,t){let e=i.touches,s=e&&e.length?e[0]:i,{offsetX:n,offsetY:o}=s,a=!1,r,l;if(Ca(n,o,i.target))r=n,l=o;else{let c=t.getBoundingClientRect();r=s.clientX-c.left,l=s.clientY-c.top,a=!0}return{x:r,y:l,box:a}}function yt(i,t){if("native"in i)return i;let{canvas:e,currentDevicePixelRatio:s}=t,n=Fe(e),o=n.boxSizing==="border-box",a=Pt(n,"padding"),r=Pt(n,"border","width"),{x:l,y:c,box:h}=Oa(i,e),d=a.left+(h&&r.left),u=a.top+(h&&r.top),{width:f,height:p}=t;return o&&(f-=a.width+r.width,p-=a.height+r.height),{x:Math.round((l-d)/f*e.width/s),y:Math.round((c-u)/p*e.height/s)}}function Aa(i,t,e){let s,n;if(t===void 0||e===void 0){let o=i&&Ie(i);if(!o)t=i.clientWidth,e=i.clientHeight;else{let a=o.getBoundingClientRect(),r=Fe(o),l=Pt(r,"border","width"),c=Pt(r,"padding");t=a.width-c.width-l.width,e=a.height-c.height-l.height,s=Pe(r.maxWidth,o,"clientWidth"),n=Pe(r.maxHeight,o,"clientHeight")}}return{width:t,height:e,maxWidth:s||Se,maxHeight:n||Se}}var pt=i=>Math.round(i*10)/10;function Qs(i,t,e,s){let n=Fe(i),o=Pt(n,"margin"),a=Pe(n.maxWidth,i,"clientWidth")||Se,r=Pe(n.maxHeight,i,"clientHeight")||Se,l=Aa(i,t,e),{width:c,height:h}=l;if(n.boxSizing==="content-box"){let u=Pt(n,"border","width"),f=Pt(n,"padding");c-=f.width+u.width,h-=f.height+u.height}return c=Math.max(0,c-o.width),h=Math.max(0,s?c/s:h-o.height),c=pt(Math.min(c,a,l.maxWidth)),h=pt(Math.min(h,r,l.maxHeight)),c&&!h&&(h=pt(c/2)),(t!==void 0||e!==void 0)&&s&&l.height&&h>l.height&&(h=l.height,c=pt(Math.floor(h*s))),{width:c,height:h}}function Ei(i,t,e){let s=t||1,n=pt(i.height*s),o=pt(i.width*s);i.height=pt(i.height),i.width=pt(i.width);let a=i.canvas;return a.style&&(e||!a.style.height&&!a.style.width)&&(a.style.height=`${i.height}px`,a.style.width=`${i.width}px`),i.currentDevicePixelRatio!==s||a.height!==n||a.width!==o?(i.currentDevicePixelRatio=s,a.height=n,a.width=o,i.ctx.setTransform(s,0,0,s,0,0),!0):!1}var tn=(function(){let i=!1;try{let t={get passive(){return i=!0,!1}};Ee()&&(window.addEventListener("test",null,t),window.removeEventListener("test",null,t))}catch{}return i})();function Ii(i,t){let e=Pa(i,t),s=e&&e.match(/^(\d+)(\.\d+)?px$/);return s?+s[1]:void 0}function gt(i,t,e,s){return{x:i.x+e*(t.x-i.x),y:i.y+e*(t.y-i.y)}}function en(i,t,e,s){return{x:i.x+e*(t.x-i.x),y:s==="middle"?e<.5?i.y:t.y:s==="after"?e<1?i.y:t.y:e>0?t.y:i.y}}function sn(i,t,e,s){let n={x:i.cp2x,y:i.cp2y},o={x:t.cp1x,y:t.cp1y},a=gt(i,n,e),r=gt(n,o,e),l=gt(o,t,e),c=gt(a,r,e),h=gt(r,l,e);return gt(c,h,e)}var Ta=function(i,t){return{x(e){return i+i+t-e},setWidth(e){t=e},textAlign(e){return e==="center"?e:e==="right"?"left":"right"},xPlus(e,s){return e-s},leftForLtr(e,s){return e-s}}},Ra=function(){return{x(i){return i},setWidth(i){},textAlign(i){return i},xPlus(i,t){return i+t},leftForLtr(i,t){return i}}};function Ot(i,t,e){return i?Ta(t,e):Ra()}function Fi(i,t){let e,s;(t==="ltr"||t==="rtl")&&(e=i.canvas.style,s=[e.getPropertyValue("direction"),e.getPropertyPriority("direction")],e.setProperty("direction",t,"important"),i.prevTextDirection=s)}function zi(i,t){t!==void 0&&(delete i.prevTextDirection,i.canvas.style.setProperty("direction",t[0],t[1]))}function nn(i){return i==="angle"?{between:Vt,compare:qo,normalize:X}:{between:st,compare:(t,e)=>t-e,normalize:t=>t}}function ws({start:i,end:t,count:e,loop:s,style:n}){return{start:i%e,end:t%e,loop:s&&(t-i+1)%e===0,style:n}}function La(i,t,e){let{property:s,start:n,end:o}=e,{between:a,normalize:r}=nn(s),l=t.length,{start:c,end:h,loop:d}=i,u,f;if(d){for(c+=l,h+=l,u=0,f=l;u<f&&a(r(t[c%l][s]),n,o);++u)c--,h--;c%=l,h%=l}return h<c&&(h+=l),{start:c,end:h,loop:d,style:i.style}}function Bi(i,t,e){if(!e)return[i];let{property:s,start:n,end:o}=e,a=t.length,{compare:r,between:l,normalize:c}=nn(s),{start:h,end:d,loop:u,style:f}=La(i,t,e),p=[],g=!1,m=null,b,x,y,v=()=>l(n,y,b)&&r(n,y)!==0,_=()=>r(o,b)===0||l(o,y,b),S=()=>g||v(),w=()=>!g||_();for(let M=h,k=h;M<=d;++M)x=t[M%a],!x.skip&&(b=c(x[s]),b!==y&&(g=l(b,n,o),m===null&&S()&&(m=r(b,n)===0?M:k),m!==null&&w()&&(p.push(ws({start:m,end:M,loop:u,count:a,style:f})),m=null),k=M,y=b));return m!==null&&p.push(ws({start:m,end:d,loop:u,count:a,style:f})),p}function Wi(i,t){let e=[],s=i.segments;for(let n=0;n<s.length;n++){let o=Bi(s[n],i.points,t);o.length&&e.push(...o)}return e}function Ea(i,t,e,s){let n=0,o=t-1;if(e&&!s)for(;n<t&&!i[n].skip;)n++;for(;n<t&&i[n].skip;)n++;for(n%=t,e&&(o+=n);o>n&&i[o%t].skip;)o--;return o%=t,{start:n,end:o}}function Ia(i,t,e,s){let n=i.length,o=[],a=t,r=i[t],l;for(l=t+1;l<=e;++l){let c=i[l%n];c.skip||c.stop?r.skip||(s=!1,o.push({start:t%n,end:(l-1)%n,loop:s}),t=a=c.stop?l:null):(a=l,r.skip&&(t=l)),r=c}return a!==null&&o.push({start:t%n,end:a%n,loop:s}),o}function on(i,t){let e=i.points,s=i.options.spanGaps,n=e.length;if(!n)return[];let o=!!i._loop,{start:a,end:r}=Ea(e,n,o,s);if(s===!0)return ks(i,[{start:a,end:r,loop:o}],e,t);let l=r<a?r+n:r,c=!!i._fullLoop&&a===0&&r===n-1;return ks(i,Ia(e,a,l,c),e,t)}function ks(i,t,e,s){return!s||!s.setContext||!e?t:Fa(i,t,e,s)}function Fa(i,t,e,s){let n=i._chart.getContext(),o=Ps(i.options),{_datasetIndex:a,options:{spanGaps:r}}=i,l=e.length,c=[],h=o,d=t[0].start,u=d;function f(p,g,m,b){let x=r?-1:1;if(p!==g){for(p+=l;e[p%l].skip;)p-=x;for(;e[g%l].skip;)g+=x;p%l!==g%l&&(c.push({start:p%l,end:g%l,loop:m,style:b}),h=b,d=g%l)}}for(let p of t){d=r?d:p.start;let g=e[d%l],m;for(u=d+1;u<=p.end;u++){let b=e[u%l];m=Ps(s.setContext(_t(n,{type:"segment",p0:g,p1:b,p0DataIndex:(u-1)%l,p1DataIndex:u%l,datasetIndex:a}))),za(m,h)&&f(d,u-1,p.loop,h),g=b,h=m}d<u-1&&f(d,u-1,p.loop,h)}return c}function Ps(i){return{backgroundColor:i.backgroundColor,borderCapStyle:i.borderCapStyle,borderDash:i.borderDash,borderDashOffset:i.borderDashOffset,borderJoinStyle:i.borderJoinStyle,borderWidth:i.borderWidth,borderColor:i.borderColor}}function za(i,t){if(!t)return!1;let e=[],s=function(n,o){return wi(o)?(e.includes(o)||e.push(o),e.indexOf(o)):o};return JSON.stringify(i,s)!==JSON.stringify(t,s)}function ve(i,t,e){return i.options.clip?i[e]:t[e]}function Ba(i,t){let{xScale:e,yScale:s}=i;return e&&s?{left:ve(e,t,"left"),right:ve(e,t,"right"),top:ve(s,t,"top"),bottom:ve(s,t,"bottom")}:t}function Hi(i,t){let e=t._clip;if(e.disabled)return!1;let s=Ba(t,i.chartArea);return{left:e.left===!1?0:s.left-(e.left===!0?0:e.left),right:e.right===!1?i.width:s.right+(e.right===!0?0:e.right),top:e.top===!1?0:s.top-(e.top===!0?0:e.top),bottom:e.bottom===!1?i.height:s.bottom+(e.bottom===!0?0:e.bottom)}}/*!
 * Chart.js v4.5.1
 * https://www.chartjs.org
 * (c) 2025 Chart.js Contributors
 * Released under the MIT License
 */var Zi=class{constructor(){this._request=null,this._charts=new Map,this._running=!1,this._lastDate=void 0}_notify(t,e,s,n){let o=e.listeners[n],a=e.duration;o.forEach(r=>r({chart:t,initial:e.initial,numSteps:a,currentStep:Math.min(s-e.start,a)}))}_refresh(){this._request||(this._running=!0,this._request=vi.call(window,()=>{this._update(),this._request=null,this._running&&this._refresh()}))}_update(t=Date.now()){let e=0;this._charts.forEach((s,n)=>{if(!s.running||!s.items.length)return;let o=s.items,a=o.length-1,r=!1,l;for(;a>=0;--a)l=o[a],l._active?(l._total>s.duration&&(s.duration=l._total),l.tick(t),r=!0):(o[a]=o[o.length-1],o.pop());r&&(n.draw(),this._notify(n,s,t,"progress")),o.length||(s.running=!1,this._notify(n,s,t,"complete"),s.initial=!1),e+=o.length}),this._lastDate=t,e===0&&(this._running=!1)}_getAnims(t){let e=this._charts,s=e.get(t);return s||(s={running:!1,initial:!0,items:[],listeners:{complete:[],progress:[]}},e.set(t,s)),s}listen(t,e,s){this._getAnims(t).listeners[e].push(s)}add(t,e){!e||!e.length||this._getAnims(t).items.push(...e)}has(t){return this._getAnims(t).items.length>0}start(t){let e=this._charts.get(t);e&&(e.running=!0,e.start=Date.now(),e.duration=e.items.reduce((s,n)=>Math.max(s,n._duration),0),this._refresh())}running(t){if(!this._running)return!1;let e=this._charts.get(t);return!(!e||!e.running||!e.items.length)}stop(t){let e=this._charts.get(t);if(!e||!e.items.length)return;let s=e.items,n=s.length-1;for(;n>=0;--n)s[n].cancel();e.items=[],this._notify(t,e,Date.now(),"complete")}remove(t){return this._charts.delete(t)}},ht=new Zi,an="transparent",Wa={boolean(i,t,e){return e>.5?t:i},color(i,t,e){let s=ki(i||an),n=s.valid&&ki(t||an);return n&&n.valid?n.mix(s,e).hexString():t},number(i,t,e){return i+(t-i)*e}},Qi=class{constructor(t,e,s,n){let o=e[s];n=ne([t.to,n,o,t.from]);let a=ne([t.from,o,n]);this._active=!0,this._fn=t.fn||Wa[t.type||typeof a],this._easing=It[t.easing]||It.linear,this._start=Math.floor(Date.now()+(t.delay||0)),this._duration=this._total=Math.floor(t.duration),this._loop=!!t.loop,this._target=e,this._prop=s,this._from=a,this._to=n,this._promises=void 0}active(){return this._active}update(t,e,s){if(this._active){this._notify(!1);let n=this._target[this._prop],o=s-this._start,a=this._duration-o;this._start=s,this._duration=Math.floor(Math.max(a,t.duration)),this._total+=o,this._loop=!!t.loop,this._to=ne([t.to,e,n,t.from]),this._from=ne([t.from,n,e])}}cancel(){this._active&&(this.tick(Date.now()),this._active=!1,this._notify(!1))}tick(t){let e=t-this._start,s=this._duration,n=this._prop,o=this._from,a=this._loop,r=this._to,l;if(this._active=o!==r&&(a||e<s),!this._active){this._target[n]=r,this._notify(!0);return}if(e<0){this._target[n]=o;return}l=e/s%2,l=a&&l>1?2-l:l,l=this._easing(Math.min(1,Math.max(0,l))),this._target[n]=this._fn(o,r,l)}wait(){let t=this._promises||(this._promises=[]);return new Promise((e,s)=>{t.push({res:e,rej:s})})}_notify(t){let e=t?"res":"rej",s=this._promises||[];for(let n=0;n<s.length;n++)s[n][e]()}},je=class{constructor(t,e){this._chart=t,this._properties=new Map,this.configure(e)}configure(t){if(!O(t))return;let e=Object.keys(B.animation),s=this._properties;Object.getOwnPropertyNames(t).forEach(n=>{let o=t[n];if(!O(o))return;let a={};for(let r of e)a[r]=o[r];(H(o.properties)&&o.properties||[n]).forEach(r=>{(r===n||!s.has(r))&&s.set(r,a)})})}_animateOptions(t,e){let s=e.options,n=Va(t,s);if(!n)return[];let o=this._createAnimations(n,s);return s.$shared&&Ha(t.options.$animations,s).then(()=>{t.options=s},()=>{}),o}_createAnimations(t,e){let s=this._properties,n=[],o=t.$animations||(t.$animations={}),a=Object.keys(e),r=Date.now(),l;for(l=a.length-1;l>=0;--l){let c=a[l];if(c.charAt(0)==="$")continue;if(c==="options"){n.push(...this._animateOptions(t,e));continue}let h=e[c],d=o[c],u=s.get(c);if(d)if(u&&d.active()){d.update(u,h,r);continue}else d.cancel();if(!u||!u.duration){t[c]=h;continue}o[c]=d=new Qi(u,t,c,h),n.push(d)}return n}update(t,e){if(this._properties.size===0){Object.assign(t,e);return}let s=this._createAnimations(t,e);if(s.length)return ht.add(this._chart,s),!0}};function Ha(i,t){let e=[],s=Object.keys(t);for(let n=0;n<s.length;n++){let o=i[s[n]];o&&o.active()&&e.push(o.wait())}return Promise.all(e)}function Va(i,t){if(!t)return;let e=i.options;if(!e){i.options=t;return}return e.$shared&&(i.options=e=Object.assign({},e,{$shared:!1,$animations:{}})),e}function rn(i,t){let e=i&&i.options||{},s=e.reverse,n=e.min===void 0?t:0,o=e.max===void 0?t:0;return{start:s?o:n,end:s?n:o}}function Na(i,t,e){if(e===!1)return!1;let s=rn(i,e),n=rn(t,e);return{top:n.end,right:s.end,bottom:n.start,left:s.start}}function ja(i){let t,e,s,n;return O(i)?(t=i.top,e=i.right,s=i.bottom,n=i.left):t=e=s=n=i,{top:t,right:e,bottom:s,left:n,disabled:i===!1}}function Kn(i,t){let e=[],s=i._getSortedDatasetMetas(t),n,o;for(n=0,o=s.length;n<o;++n)e.push(s[n].index);return e}function ln(i,t,e,s={}){let n=i.keys,o=s.mode==="single",a,r,l,c;if(t===null)return;let h=!1;for(a=0,r=n.length;a<r;++a){if(l=+n[a],l===e){if(h=!0,s.all)continue;break}c=i.values[l],U(c)&&(o||t===0||tt(t)===tt(c))&&(t+=c)}return!h&&!s.all?0:t}function $a(i,t){let{iScale:e,vScale:s}=t,n=e.axis==="x"?"x":"y",o=s.axis==="x"?"x":"y",a=Object.keys(i),r=new Array(a.length),l,c,h;for(l=0,c=a.length;l<c;++l)h=a[l],r[l]={[n]:h,[o]:i[h]};return r}function Vi(i,t){let e=i&&i.options.stacked;return e||e===void 0&&t.stack!==void 0}function Ya(i,t,e){return`${i.id}.${t.id}.${e.stack||e.type}`}function Xa(i){let{min:t,max:e,minDefined:s,maxDefined:n}=i.getUserBounds();return{min:s?t:Number.NEGATIVE_INFINITY,max:n?e:Number.POSITIVE_INFINITY}}function Ua(i,t,e){let s=i[t]||(i[t]={});return s[e]||(s[e]={})}function cn(i,t,e,s){for(let n of t.getMatchingVisibleMetas(s).reverse()){let o=i[n.index];if(e&&o>0||!e&&o<0)return n.index}return null}function hn(i,t){let{chart:e,_cachedMeta:s}=i,n=e._stacks||(e._stacks={}),{iScale:o,vScale:a,index:r}=s,l=o.axis,c=a.axis,h=Ya(o,a,s),d=t.length,u;for(let f=0;f<d;++f){let p=t[f],{[l]:g,[c]:m}=p,b=p._stacks||(p._stacks={});u=b[c]=Ua(n,h,g),u[r]=m,u._top=cn(u,a,!0,s.type),u._bottom=cn(u,a,!1,s.type);let x=u._visualValues||(u._visualValues={});x[r]=m}}function Ni(i,t){let e=i.scales;return Object.keys(e).filter(s=>e[s].axis===t).shift()}function Ka(i,t){return _t(i,{active:!1,dataset:void 0,datasetIndex:t,index:t,mode:"default",type:"dataset"})}function qa(i,t,e){return _t(i,{active:!1,dataIndex:t,parsed:void 0,raw:void 0,element:e,index:t,mode:"default",type:"data"})}function oe(i,t){let e=i.controller.index,s=i.vScale&&i.vScale.axis;if(s){t=t||i._parsed;for(let n of t){let o=n._stacks;if(!o||o[s]===void 0||o[s][e]===void 0)return;delete o[s][e],o[s]._visualValues!==void 0&&o[s]._visualValues[e]!==void 0&&delete o[s]._visualValues[e]}}}var ji=i=>i==="reset"||i==="none",dn=(i,t)=>t?i:Object.assign({},i),Ga=(i,t,e)=>i&&!t.hidden&&t._stacked&&{keys:Kn(e,!0),values:null},$t=class{static defaults={};static datasetElementType=null;static dataElementType=null;constructor(t,e){this.chart=t,this._ctx=t.ctx,this.index=e,this._cachedDataOpts={},this._cachedMeta=this.getMeta(),this._type=this._cachedMeta.type,this.options=void 0,this._parsing=!1,this._data=void 0,this._objectData=void 0,this._sharedOptions=void 0,this._drawStart=void 0,this._drawCount=void 0,this.enableOptionSharing=!1,this.supportsDecimation=!1,this.$context=void 0,this._syncList=[],this.datasetElementType=new.target.datasetElementType,this.dataElementType=new.target.dataElementType,this.initialize()}initialize(){let t=this._cachedMeta;this.configure(),this.linkScales(),t._stacked=Vi(t.vScale,t),this.addElements(),this.options.fill&&!this.chart.isPluginEnabled("filler")&&console.warn("Tried to use the 'fill' option without the 'Filler' plugin enabled. Please import and register the 'Filler' plugin and make sure it is not disabled in the options")}updateIndex(t){this.index!==t&&oe(this._cachedMeta),this.index=t}linkScales(){let t=this.chart,e=this._cachedMeta,s=this.getDataset(),n=(d,u,f,p)=>d==="x"?u:d==="r"?p:f,o=e.xAxisID=P(s.xAxisID,Ni(t,"x")),a=e.yAxisID=P(s.yAxisID,Ni(t,"y")),r=e.rAxisID=P(s.rAxisID,Ni(t,"r")),l=e.indexAxis,c=e.iAxisID=n(l,o,a,r),h=e.vAxisID=n(l,a,o,r);e.xScale=this.getScaleForId(o),e.yScale=this.getScaleForId(a),e.rScale=this.getScaleForId(r),e.iScale=this.getScaleForId(c),e.vScale=this.getScaleForId(h)}getDataset(){return this.chart.data.datasets[this.index]}getMeta(){return this.chart.getDatasetMeta(this.index)}getScaleForId(t){return this.chart.scales[t]}_getOtherScale(t){let e=this._cachedMeta;return t===e.iScale?e.vScale:e.iScale}reset(){this._update("reset")}_destroy(){let t=this._cachedMeta;this._data&&yi(this._data,this),t._stacked&&oe(t)}_dataCheck(){let t=this.getDataset(),e=t.data||(t.data=[]),s=this._data;if(O(e)){let n=this._cachedMeta;this._data=$a(e,n)}else if(s!==e){if(s){yi(s,this);let n=this._cachedMeta;oe(n),n._parsed=[]}e&&Object.isExtensible(e)&&Bs(e,this),this._syncList=[],this._data=e}}addElements(){let t=this._cachedMeta;this._dataCheck(),this.datasetElementType&&(t.dataset=new this.datasetElementType)}buildOrUpdateElements(t){let e=this._cachedMeta,s=this.getDataset(),n=!1;this._dataCheck();let o=e._stacked;e._stacked=Vi(e.vScale,e),e.stack!==s.stack&&(n=!0,oe(e),e.stack=s.stack),this._resyncElements(t),(n||o!==e._stacked)&&(hn(this,e._parsed),e._stacked=Vi(e.vScale,e))}configure(){let t=this.chart.config,e=t.datasetScopeKeys(this._type),s=t.getOptionScopes(this.getDataset(),e,!0);this.options=t.createResolver(s,this.getContext()),this._parsing=this.options.parsing,this._cachedDataOpts={}}parse(t,e){let{_cachedMeta:s,_data:n}=this,{iScale:o,_stacked:a}=s,r=o.axis,l=t===0&&e===n.length?!0:s._sorted,c=t>0&&s._parsed[t-1],h,d,u;if(this._parsing===!1)s._parsed=n,s._sorted=!0,u=n;else{H(n[t])?u=this.parseArrayData(s,n,t,e):O(n[t])?u=this.parseObjectData(s,n,t,e):u=this.parsePrimitiveData(s,n,t,e);let f=()=>d[r]===null||c&&d[r]<c[r];for(h=0;h<e;++h)s._parsed[h+t]=d=u[h],l&&(f()&&(l=!1),c=d);s._sorted=l}a&&hn(this,u)}parsePrimitiveData(t,e,s,n){let{iScale:o,vScale:a}=t,r=o.axis,l=a.axis,c=o.getLabels(),h=o===a,d=new Array(n),u,f,p;for(u=0,f=n;u<f;++u)p=u+s,d[u]={[r]:h||o.parse(c[p],p),[l]:a.parse(e[p],p)};return d}parseArrayData(t,e,s,n){let{xScale:o,yScale:a}=t,r=new Array(n),l,c,h,d;for(l=0,c=n;l<c;++l)h=l+s,d=e[h],r[l]={x:o.parse(d[0],h),y:a.parse(d[1],h)};return r}parseObjectData(t,e,s,n){let{xScale:o,yScale:a}=t,{xAxisKey:r="x",yAxisKey:l="y"}=this._parsing,c=new Array(n),h,d,u,f;for(h=0,d=n;h<d;++h)u=h+s,f=e[u],c[h]={x:o.parse(mt(f,r),u),y:a.parse(mt(f,l),u)};return c}getParsed(t){return this._cachedMeta._parsed[t]}getDataElement(t){return this._cachedMeta.data[t]}applyStack(t,e,s){let n=this.chart,o=this._cachedMeta,a=e[t.axis],r={keys:Kn(n,!0),values:e._stacks[t.axis]._visualValues};return ln(r,a,o.index,{mode:s})}updateRangeFromParsed(t,e,s,n){let o=s[e.axis],a=o===null?NaN:o,r=n&&s._stacks[e.axis];n&&r&&(n.values=r,a=ln(n,o,this._cachedMeta.index)),t.min=Math.min(t.min,a),t.max=Math.max(t.max,a)}getMinMax(t,e){let s=this._cachedMeta,n=s._parsed,o=s._sorted&&t===s.iScale,a=n.length,r=this._getOtherScale(t),l=Ga(e,s,this.chart),c={min:Number.POSITIVE_INFINITY,max:Number.NEGATIVE_INFINITY},{min:h,max:d}=Xa(r),u,f;function p(){f=n[u];let g=f[r.axis];return!U(f[t.axis])||h>g||d<g}for(u=0;u<a&&!(!p()&&(this.updateRangeFromParsed(c,t,f,l),o));++u);if(o){for(u=a-1;u>=0;--u)if(!p()){this.updateRangeFromParsed(c,t,f,l);break}}return c}getAllParsedValues(t){let e=this._cachedMeta._parsed,s=[],n,o,a;for(n=0,o=e.length;n<o;++n)a=e[n][t.axis],U(a)&&s.push(a);return s}getMaxOverflow(){return!1}getLabelAndValue(t){let e=this._cachedMeta,s=e.iScale,n=e.vScale,o=this.getParsed(t);return{label:s?""+s.getLabelForValue(o[s.axis]):"",value:n?""+n.getLabelForValue(o[n.axis]):""}}_update(t){let e=this._cachedMeta;this.update(t||"default"),e._clip=ja(P(this.options.clip,Na(e.xScale,e.yScale,this.getMaxOverflow())))}update(t){}draw(){let t=this._ctx,e=this.chart,s=this._cachedMeta,n=s.data||[],o=e.chartArea,a=[],r=this._drawStart||0,l=this._drawCount||n.length-r,c=this.options.drawActiveElementsOnTop,h;for(s.dataset&&s.dataset.draw(t,o,r,l),h=r;h<r+l;++h){let d=n[h];d.hidden||(d.active&&c?a.push(d):d.draw(t,o))}for(h=0;h<a.length;++h)a[h].draw(t,o)}getStyle(t,e){let s=e?"active":"default";return t===void 0&&this._cachedMeta.dataset?this.resolveDatasetElementOptions(s):this.resolveDataElementOptions(t||0,s)}getContext(t,e,s){let n=this.getDataset(),o;if(t>=0&&t<this._cachedMeta.data.length){let a=this._cachedMeta.data[t];o=a.$context||(a.$context=qa(this.getContext(),t,a)),o.parsed=this.getParsed(t),o.raw=n.data[t],o.index=o.dataIndex=t}else o=this.$context||(this.$context=Ka(this.chart.getContext(),this.index)),o.dataset=n,o.index=o.datasetIndex=this.index;return o.active=!!e,o.mode=s,o}resolveDatasetElementOptions(t){return this._resolveElementOptions(this.datasetElementType.id,t)}resolveDataElementOptions(t,e){return this._resolveElementOptions(this.dataElementType.id,e,t)}_resolveElementOptions(t,e="default",s){let n=e==="active",o=this._cachedDataOpts,a=t+"-"+e,r=o[a],l=this.enableOptionSharing&&Wt(s);if(r)return dn(r,l);let c=this.chart.config,h=c.datasetElementScopeKeys(this._type,t),d=n?[`${t}Hover`,"hover",t,""]:[t,""],u=c.getOptionScopes(this.getDataset(),h),f=Object.keys(B.elements[t]),p=()=>this.getContext(s,n,e),g=c.resolveNamedOptions(u,f,p,d);return g.$shared&&(g.$shared=l,o[a]=Object.freeze(dn(g,l))),g}_resolveAnimations(t,e,s){let n=this.chart,o=this._cachedDataOpts,a=`animation-${e}`,r=o[a];if(r)return r;let l;if(n.options.animation!==!1){let h=this.chart.config,d=h.datasetAnimationScopeKeys(this._type,e),u=h.getOptionScopes(this.getDataset(),d);l=h.createResolver(u,this.getContext(t,s,e))}let c=new je(n,l&&l.animations);return l&&l._cacheable&&(o[a]=Object.freeze(c)),c}getSharedOptions(t){if(t.$shared)return this._sharedOptions||(this._sharedOptions=Object.assign({},t))}includeOptions(t,e){return!e||ji(t)||this.chart._animationsDisabled}_getSharedOptions(t,e){let s=this.resolveDataElementOptions(t,e),n=this._sharedOptions,o=this.getSharedOptions(s),a=this.includeOptions(e,o)||o!==n;return this.updateSharedOptions(o,e,s),{sharedOptions:o,includeOptions:a}}updateElement(t,e,s,n){ji(n)?Object.assign(t,s):this._resolveAnimations(e,n).update(t,s)}updateSharedOptions(t,e,s){t&&!ji(e)&&this._resolveAnimations(void 0,e).update(t,s)}_setStyle(t,e,s,n){t.active=n;let o=this.getStyle(e,n);this._resolveAnimations(e,s,n).update(t,{options:!n&&this.getSharedOptions(o)||o})}removeHoverStyle(t,e,s){this._setStyle(t,s,"active",!1)}setHoverStyle(t,e,s){this._setStyle(t,s,"active",!0)}_removeDatasetHoverStyle(){let t=this._cachedMeta.dataset;t&&this._setStyle(t,void 0,"active",!1)}_setDatasetHoverStyle(){let t=this._cachedMeta.dataset;t&&this._setStyle(t,void 0,"active",!0)}_resyncElements(t){let e=this._data,s=this._cachedMeta.data;for(let[r,l,c]of this._syncList)this[r](l,c);this._syncList=[];let n=s.length,o=e.length,a=Math.min(o,n);a&&this.parse(0,a),o>n?this._insertElements(n,o-n,t):o<n&&this._removeElements(o,n-o)}_insertElements(t,e,s=!0){let n=this._cachedMeta,o=n.data,a=t+e,r,l=c=>{for(c.length+=e,r=c.length-1;r>=a;r--)c[r]=c[r-e]};for(l(o),r=t;r<a;++r)o[r]=new this.dataElementType;this._parsing&&l(n._parsed),this.parse(t,e),s&&this.updateElements(o,t,e,"reset")}updateElements(t,e,s,n){}_removeElements(t,e){let s=this._cachedMeta;if(this._parsing){let n=s._parsed.splice(t,e);s._stacked&&oe(s,n)}s.data.splice(t,e)}_sync(t){if(this._parsing)this._syncList.push(t);else{let[e,s,n]=t;this[e](s,n)}this.chart._dataChanges.push([this.index,...t])}_onDataPush(){let t=arguments.length;this._sync(["_insertElements",this.getDataset().data.length-t,t])}_onDataPop(){this._sync(["_removeElements",this._cachedMeta.data.length-1,1])}_onDataShift(){this._sync(["_removeElements",0,1])}_onDataSplice(t,e){e&&this._sync(["_removeElements",t,e]);let s=arguments.length-2;s&&this._sync(["_insertElements",t,s])}_onDataUnshift(){this._sync(["_insertElements",0,arguments.length])}};function Ja(i,t){if(!i._cache.$bar){let e=i.getMatchingVisibleMetas(t),s=[];for(let n=0,o=e.length;n<o;n++)s=s.concat(e[n].controller.getAllParsedValues(i));i._cache.$bar=Ws(s.sort((n,o)=>n-o))}return i._cache.$bar}function Za(i){let t=i.iScale,e=Ja(t,i.type),s=t._length,n,o,a,r,l=()=>{a===32767||a===-32768||(Wt(r)&&(s=Math.min(s,Math.abs(a-r)||s)),r=a)};for(n=0,o=e.length;n<o;++n)a=t.getPixelForValue(e[n]),l();for(r=void 0,n=0,o=t.ticks.length;n<o;++n)a=t.getPixelForTick(n),l();return s}function Qa(i,t,e,s){let n=e.barThickness,o,a;return T(n)?(o=t.min*e.categoryPercentage,a=e.barPercentage):(o=n*s,a=1),{chunk:o/s,ratio:a,start:t.pixels[i]-o/2}}function tr(i,t,e,s){let n=t.pixels,o=n[i],a=i>0?n[i-1]:null,r=i<n.length-1?n[i+1]:null,l=e.categoryPercentage;a===null&&(a=o-(r===null?t.end-t.start:r-o)),r===null&&(r=o+o-a);let c=o-(o-Math.min(a,r))/2*l;return{chunk:Math.abs(r-a)/2*l/s,ratio:e.barPercentage,start:c}}function er(i,t,e,s){let n=e.parse(i[0],s),o=e.parse(i[1],s),a=Math.min(n,o),r=Math.max(n,o),l=a,c=r;Math.abs(a)>Math.abs(r)&&(l=r,c=a),t[e.axis]=c,t._custom={barStart:l,barEnd:c,start:n,end:o,min:a,max:r}}function qn(i,t,e,s){return H(i)?er(i,t,e,s):t[e.axis]=e.parse(i,s),t}function un(i,t,e,s){let n=i.iScale,o=i.vScale,a=n.getLabels(),r=n===o,l=[],c,h,d,u;for(c=e,h=e+s;c<h;++c)u=t[c],d={},d[n.axis]=r||n.parse(a[c],c),l.push(qn(u,d,o,c));return l}function $i(i){return i&&i.barStart!==void 0&&i.barEnd!==void 0}function ir(i,t,e){return i!==0?tt(i):(t.isHorizontal()?1:-1)*(t.min>=e?1:-1)}function sr(i){let t,e,s,n,o;return i.horizontal?(t=i.base>i.x,e="left",s="right"):(t=i.base<i.y,e="bottom",s="top"),t?(n="end",o="start"):(n="start",o="end"),{start:e,end:s,reverse:t,top:n,bottom:o}}function nr(i,t,e,s){let n=t.borderSkipped,o={};if(!n){i.borderSkipped=o;return}if(n===!0){i.borderSkipped={top:!0,right:!0,bottom:!0,left:!0};return}let{start:a,end:r,reverse:l,top:c,bottom:h}=sr(i);n==="middle"&&e&&(i.enableBorderRadius=!0,(e._top||0)===s?n=c:(e._bottom||0)===s?n=h:(o[fn(h,a,r,l)]=!0,n=c)),o[fn(n,a,r,l)]=!0,i.borderSkipped=o}function fn(i,t,e,s){return s?(i=or(i,t,e),i=gn(i,e,t)):i=gn(i,t,e),i}function or(i,t,e){return i===t?e:i===e?t:i}function gn(i,t,e){return i==="start"?t:i==="end"?e:i}function ar(i,{inflateAmount:t},e){i.inflateAmount=t==="auto"?e===1?.33:0:t}var $e=class extends $t{static id="bar";static defaults={datasetElementType:!1,dataElementType:"bar",categoryPercentage:.8,barPercentage:.9,grouped:!0,animations:{numbers:{type:"number",properties:["x","y","base","width","height"]}}};static overrides={scales:{_index_:{type:"category",offset:!0,grid:{offset:!0}},_value_:{type:"linear",beginAtZero:!0}}};parsePrimitiveData(t,e,s,n){return un(t,e,s,n)}parseArrayData(t,e,s,n){return un(t,e,s,n)}parseObjectData(t,e,s,n){let{iScale:o,vScale:a}=t,{xAxisKey:r="x",yAxisKey:l="y"}=this._parsing,c=o.axis==="x"?r:l,h=a.axis==="x"?r:l,d=[],u,f,p,g;for(u=s,f=s+n;u<f;++u)g=e[u],p={},p[o.axis]=o.parse(mt(g,c),u),d.push(qn(mt(g,h),p,a,u));return d}updateRangeFromParsed(t,e,s,n){super.updateRangeFromParsed(t,e,s,n);let o=s._custom;o&&e===this._cachedMeta.vScale&&(t.min=Math.min(t.min,o.min),t.max=Math.max(t.max,o.max))}getMaxOverflow(){return 0}getLabelAndValue(t){let e=this._cachedMeta,{iScale:s,vScale:n}=e,o=this.getParsed(t),a=o._custom,r=$i(a)?"["+a.start+", "+a.end+"]":""+n.getLabelForValue(o[n.axis]);return{label:""+s.getLabelForValue(o[s.axis]),value:r}}initialize(){this.enableOptionSharing=!0,super.initialize();let t=this._cachedMeta;t.stack=this.getDataset().stack}update(t){let e=this._cachedMeta;this.updateElements(e.data,0,e.data.length,t)}updateElements(t,e,s,n){let o=n==="reset",{index:a,_cachedMeta:{vScale:r}}=this,l=r.getBasePixel(),c=r.isHorizontal(),h=this._getRuler(),{sharedOptions:d,includeOptions:u}=this._getSharedOptions(e,n);for(let f=e;f<e+s;f++){let p=this.getParsed(f),g=o||T(p[r.axis])?{base:l,head:l}:this._calculateBarValuePixels(f),m=this._calculateBarIndexPixels(f,h),b=(p._stacks||{})[r.axis],x={horizontal:c,base:g.base,enableBorderRadius:!b||$i(p._custom)||a===b._top||a===b._bottom,x:c?g.head:m.center,y:c?m.center:g.head,height:c?m.size:Math.abs(g.size),width:c?Math.abs(g.size):m.size};u&&(x.options=d||this.resolveDataElementOptions(f,t[f].active?"active":n));let y=x.options||t[f].options;nr(x,y,b,a),ar(x,y,h.ratio),this.updateElement(t[f],f,x,n)}}_getStacks(t,e){let{iScale:s}=this._cachedMeta,n=s.getMatchingVisibleMetas(this._type).filter(h=>h.controller.options.grouped),o=s.options.stacked,a=[],r=this._cachedMeta.controller.getParsed(e),l=r&&r[s.axis],c=h=>{let d=h._parsed.find(f=>f[s.axis]===l),u=d&&d[h.vScale.axis];if(T(u)||isNaN(u))return!0};for(let h of n)if(!(e!==void 0&&c(h))&&((o===!1||a.indexOf(h.stack)===-1||o===void 0&&h.stack===void 0)&&a.push(h.stack),h.index===t))break;return a.length||a.push(void 0),a}_getStackCount(t){return this._getStacks(void 0,t).length}_getAxisCount(){return this._getAxis().length}getFirstScaleIdForIndexAxis(){let t=this.chart.scales,e=this.chart.options.indexAxis;return Object.keys(t).filter(s=>t[s].axis===e).shift()}_getAxis(){let t={},e=this.getFirstScaleIdForIndexAxis();for(let s of this.chart.data.datasets)t[P(this.chart.options.indexAxis==="x"?s.xAxisID:s.yAxisID,e)]=!0;return Object.keys(t)}_getStackIndex(t,e,s){let n=this._getStacks(t,s),o=e!==void 0?n.indexOf(e):-1;return o===-1?n.length-1:o}_getRuler(){let t=this.options,e=this._cachedMeta,s=e.iScale,n=[],o,a;for(o=0,a=e.data.length;o<a;++o)n.push(s.getPixelForValue(this.getParsed(o)[s.axis],o));let r=t.barThickness;return{min:r||Za(e),pixels:n,start:s._startPixel,end:s._endPixel,stackCount:this._getStackCount(),scale:s,grouped:t.grouped,ratio:r?1:t.categoryPercentage*t.barPercentage}}_calculateBarValuePixels(t){let{_cachedMeta:{vScale:e,_stacked:s,index:n},options:{base:o,minBarLength:a}}=this,r=o||0,l=this.getParsed(t),c=l._custom,h=$i(c),d=l[e.axis],u=0,f=s?this.applyStack(e,l,s):d,p,g;f!==d&&(u=f-d,f=d),h&&(d=c.barStart,f=c.barEnd-c.barStart,d!==0&&tt(d)!==tt(c.barEnd)&&(u=0),u+=d);let m=!T(o)&&!h?o:u,b=e.getPixelForValue(m);if(this.chart.getDataVisibility(t)?p=e.getPixelForValue(u+f):p=b,g=p-b,Math.abs(g)<a){g=ir(g,e,r)*a,d===r&&(b-=g/2);let x=e.getPixelForDecimal(0),y=e.getPixelForDecimal(1),v=Math.min(x,y),_=Math.max(x,y);b=Math.max(Math.min(b,_),v),p=b+g,s&&!h&&(l._stacks[e.axis]._visualValues[n]=e.getValueForPixel(p)-e.getValueForPixel(b))}if(b===e.getPixelForValue(r)){let x=tt(g)*e.getLineWidthForValue(r)/2;b+=x,g-=x}return{size:g,base:b,head:p,center:p+g/2}}_calculateBarIndexPixels(t,e){let s=e.scale,n=this.options,o=n.skipNull,a=P(n.maxBarThickness,1/0),r,l,c=this._getAxisCount();if(e.grouped){let h=o?this._getStackCount(t):e.stackCount,d=n.barThickness==="flex"?tr(t,e,n,h*c):Qa(t,e,n,h*c),u=this.chart.options.indexAxis==="x"?this.getDataset().xAxisID:this.getDataset().yAxisID,f=this._getAxis().indexOf(P(u,this.getFirstScaleIdForIndexAxis())),p=this._getStackIndex(this.index,this._cachedMeta.stack,o?t:void 0)+f;r=d.start+d.chunk*p+d.chunk/2,l=Math.min(a,d.chunk*d.ratio)}else r=s.getPixelForValue(this.getParsed(t)[s.axis],t),l=Math.min(a,e.min*e.ratio);return{base:r-l/2,head:r+l/2,center:r,size:l}}draw(){let t=this._cachedMeta,e=t.vScale,s=t.data,n=s.length,o=0;for(;o<n;++o)this.getParsed(o)[e.axis]!==null&&!s[o].hidden&&s[o].draw(this._ctx)}};function rr(i,t,e){let s=1,n=1,o=0,a=0;if(t<z){let r=i,l=r+t,c=Math.cos(r),h=Math.sin(r),d=Math.cos(l),u=Math.sin(l),f=(y,v,_)=>Vt(y,r,l,!0)?1:Math.max(v,v*e,_,_*e),p=(y,v,_)=>Vt(y,r,l,!0)?-1:Math.min(v,v*e,_,_*e),g=f(0,c,d),m=f(V,h,u),b=p(E,c,d),x=p(E+V,h,u);s=(g-b)/2,n=(m-x)/2,o=-(g+b)/2,a=-(m+x)/2}return{ratioX:s,ratioY:n,offsetX:o,offsetY:a}}var Ye=class extends $t{static id="doughnut";static defaults={datasetElementType:!1,dataElementType:"arc",animation:{animateRotate:!0,animateScale:!1},animations:{numbers:{type:"number",properties:["circumference","endAngle","innerRadius","outerRadius","startAngle","x","y","offset","borderWidth","spacing"]}},cutout:"50%",rotation:0,circumference:360,radius:"100%",spacing:0,indexAxis:"r"};static descriptors={_scriptable:t=>t!=="spacing",_indexable:t=>t!=="spacing"&&!t.startsWith("borderDash")&&!t.startsWith("hoverBorderDash")};static overrides={aspectRatio:1,plugins:{legend:{labels:{generateLabels(t){let e=t.data,{labels:{pointStyle:s,textAlign:n,color:o,useBorderRadius:a,borderRadius:r}}=t.legend.options;return e.labels.length&&e.datasets.length?e.labels.map((l,c)=>{let d=t.getDatasetMeta(0).controller.getStyle(c);return{text:l,fillStyle:d.backgroundColor,fontColor:o,hidden:!t.getDataVisibility(c),lineDash:d.borderDash,lineDashOffset:d.borderDashOffset,lineJoin:d.borderJoinStyle,lineWidth:d.borderWidth,strokeStyle:d.borderColor,textAlign:n,pointStyle:s,borderRadius:a&&(r||d.borderRadius),index:c}}):[]}},onClick(t,e,s){s.chart.toggleDataVisibility(e.index),s.chart.update()}}}};constructor(t,e){super(t,e),this.enableOptionSharing=!0,this.innerRadius=void 0,this.outerRadius=void 0,this.offsetX=void 0,this.offsetY=void 0}linkScales(){}parse(t,e){let s=this.getDataset().data,n=this._cachedMeta;if(this._parsing===!1)n._parsed=s;else{let o=l=>+s[l];if(O(s[t])){let{key:l="value"}=this._parsing;o=c=>+mt(s[c],l)}let a,r;for(a=t,r=t+e;a<r;++a)n._parsed[a]=o(a)}}_getRotation(){return ct(this.options.rotation-90)}_getCircumference(){return ct(this.options.circumference)}_getRotationExtents(){let t=z,e=-z;for(let s=0;s<this.chart.data.datasets.length;++s)if(this.chart.isDatasetVisible(s)&&this.chart.getDatasetMeta(s).type===this._type){let n=this.chart.getDatasetMeta(s).controller,o=n._getRotation(),a=n._getCircumference();t=Math.min(t,o),e=Math.max(e,o+a)}return{rotation:t,circumference:e-t}}update(t){let e=this.chart,{chartArea:s}=e,n=this._cachedMeta,o=n.data,a=this.getMaxBorderWidth()+this.getMaxOffset(o)+this.options.spacing,r=Math.max((Math.min(s.width,s.height)-a)/2,0),l=Math.min(Cs(this.options.cutout,r),1),c=this._getRingWeight(this.index),{circumference:h,rotation:d}=this._getRotationExtents(),{ratioX:u,ratioY:f,offsetX:p,offsetY:g}=rr(d,h,l),m=(s.width-a)/u,b=(s.height-a)/f,x=Math.max(Math.min(m,b)/2,0),y=gi(this.options.radius,x),v=Math.max(y*l,0),_=(y-v)/this._getVisibleDatasetWeightTotal();this.offsetX=p*y,this.offsetY=g*y,n.total=this.calculateTotal(),this.outerRadius=y-_*this._getRingWeightOffset(this.index),this.innerRadius=Math.max(this.outerRadius-_*c,0),this.updateElements(o,0,o.length,t)}_circumference(t,e){let s=this.options,n=this._cachedMeta,o=this._getCircumference();return e&&s.animation.animateRotate||!this.chart.getDataVisibility(t)||n._parsed[t]===null||n.data[t].hidden?0:this.calculateCircumference(n._parsed[t]*o/z)}updateElements(t,e,s,n){let o=n==="reset",a=this.chart,r=a.chartArea,c=a.options.animation,h=(r.left+r.right)/2,d=(r.top+r.bottom)/2,u=o&&c.animateScale,f=u?0:this.innerRadius,p=u?0:this.outerRadius,{sharedOptions:g,includeOptions:m}=this._getSharedOptions(e,n),b=this._getRotation(),x;for(x=0;x<e;++x)b+=this._circumference(x,o);for(x=e;x<e+s;++x){let y=this._circumference(x,o),v=t[x],_={x:h+this.offsetX,y:d+this.offsetY,startAngle:b,endAngle:b+y,circumference:y,outerRadius:p,innerRadius:f};m&&(_.options=g||this.resolveDataElementOptions(x,v.active?"active":n)),b+=y,this.updateElement(v,x,_,n)}}calculateTotal(){let t=this._cachedMeta,e=t.data,s=0,n;for(n=0;n<e.length;n++){let o=t._parsed[n];o!==null&&!isNaN(o)&&this.chart.getDataVisibility(n)&&!e[n].hidden&&(s+=Math.abs(o))}return s}calculateCircumference(t){let e=this._cachedMeta.total;return e>0&&!isNaN(t)?z*(Math.abs(t)/e):0}getLabelAndValue(t){let e=this._cachedMeta,s=this.chart,n=s.data.labels||[],o=Oe(e._parsed[t],s.options.locale);return{label:n[t]||"",value:o}}getMaxBorderWidth(t){let e=0,s=this.chart,n,o,a,r,l;if(!t){for(n=0,o=s.data.datasets.length;n<o;++n)if(s.isDatasetVisible(n)){a=s.getDatasetMeta(n),t=a.data,r=a.controller;break}}if(!t)return 0;for(n=0,o=t.length;n<o;++n)l=r.resolveDataElementOptions(n),l.borderAlign!=="inner"&&(e=Math.max(e,l.borderWidth||0,l.hoverBorderWidth||0));return e}getMaxOffset(t){let e=0;for(let s=0,n=t.length;s<n;++s){let o=this.resolveDataElementOptions(s);e=Math.max(e,o.offset||0,o.hoverOffset||0)}return e}_getRingWeightOffset(t){let e=0;for(let s=0;s<t;++s)this.chart.isDatasetVisible(s)&&(e+=this._getRingWeight(s));return e}_getRingWeight(t){return Math.max(P(this.chart.data.datasets[t].weight,1),0)}_getVisibleDatasetWeightTotal(){return this._getRingWeightOffset(this.chart.data.datasets.length)||1}},Xe=class extends $t{static id="line";static defaults={datasetElementType:"line",dataElementType:"point",showLine:!0,spanGaps:!1};static overrides={scales:{_index_:{type:"category"},_value_:{type:"linear"}}};initialize(){this.enableOptionSharing=!0,this.supportsDecimation=!0,super.initialize()}update(t){let e=this._cachedMeta,{dataset:s,data:n=[],_dataset:o}=e,a=this.chart._animationsDisabled,{start:r,count:l}=Ns(e,n,a);this._drawStart=r,this._drawCount=l,js(e)&&(r=0,l=n.length),s._chart=this.chart,s._datasetIndex=this.index,s._decimated=!!o._decimated,s.points=n;let c=this.resolveDatasetElementOptions(t);this.options.showLine||(c.borderWidth=0),c.segment=this.options.segment,this.updateElement(s,void 0,{animated:!a,options:c},t),this.updateElements(n,r,l,t)}updateElements(t,e,s,n){let o=n==="reset",{iScale:a,vScale:r,_stacked:l,_dataset:c}=this._cachedMeta,{sharedOptions:h,includeOptions:d}=this._getSharedOptions(e,n),u=a.axis,f=r.axis,{spanGaps:p,segment:g}=this.options,m=Ce(p)?p:Number.POSITIVE_INFINITY,b=this.chart._animationsDisabled||o||n==="none",x=e+s,y=t.length,v=e>0&&this.getParsed(e-1);for(let _=0;_<y;++_){let S=t[_],w=b?S:{};if(_<e||_>=x){w.skip=!0;continue}let M=this.getParsed(_),k=T(M[f]),C=w[u]=a.getPixelForValue(M[u],_),D=w[f]=o||k?r.getBasePixel():r.getPixelForValue(l?this.applyStack(r,M,l):M[f],_);w.skip=isNaN(C)||isNaN(D)||k,w.stop=_>0&&Math.abs(M[u]-v[u])>m,g&&(w.parsed=M,w.raw=c.data[_]),d&&(w.options=h||this.resolveDataElementOptions(_,S.active?"active":n)),b||this.updateElement(S,_,w,n),v=M}}getMaxOverflow(){let t=this._cachedMeta,e=t.dataset,s=e.options&&e.options.borderWidth||0,n=t.data||[];if(!n.length)return s;let o=n[0].size(this.resolveDataElementOptions(0)),a=n[n.length-1].size(this.resolveDataElementOptions(n.length-1));return Math.max(s,o,a)/2}draw(){let t=this._cachedMeta;t.dataset.updateControlPoints(this.chart.chartArea,t.iScale.axis),super.draw()}};function lr(i,t,e,s){let{controller:n,data:o,_sorted:a}=i,r=n._cachedMeta.iScale,l=i.dataset&&i.dataset.options?i.dataset.options.spanGaps:null;if(r&&t===r.axis&&t!=="r"&&a&&o.length){let c=r._reversePixels?Fs:Et;if(s){if(n._sharedOptions){let h=o[0],d=typeof h.getRange=="function"&&h.getRange(t);if(d){let u=c(o,t,e-d),f=c(o,t,e+d);return{lo:u.lo,hi:f.hi}}}}else{let h=c(o,t,e);if(l){let{vScale:d}=n._cachedMeta,{_parsed:u}=i,f=u.slice(0,h.lo+1).reverse().findIndex(g=>!T(g[d.axis]));h.lo-=Math.max(0,f);let p=u.slice(h.hi).findIndex(g=>!T(g[d.axis]));h.hi+=Math.max(0,p)}return h}}return{lo:0,hi:o.length-1}}function ge(i,t,e,s,n){let o=i.getSortedVisibleDatasetMetas(),a=e[t];for(let r=0,l=o.length;r<l;++r){let{index:c,data:h}=o[r],{lo:d,hi:u}=lr(o[r],t,a,n);for(let f=d;f<=u;++f){let p=h[f];p.skip||s(p,c,f)}}}function cr(i){let t=i.indexOf("x")!==-1,e=i.indexOf("y")!==-1;return function(s,n){let o=t?Math.abs(s.x-n.x):0,a=e?Math.abs(s.y-n.y):0;return Math.sqrt(Math.pow(o,2)+Math.pow(a,2))}}function Yi(i,t,e,s,n){let o=[];return!n&&!i.isPointInArea(t)||ge(i,e,t,function(r,l,c){!n&&!zt(r,i.chartArea,0)||r.inRange(t.x,t.y,s)&&o.push({element:r,datasetIndex:l,index:c})},!0),o}function hr(i,t,e,s){let n=[];function o(a,r,l){let{startAngle:c,endAngle:h}=a.getProps(["startAngle","endAngle"],s),{angle:d}=xi(a,{x:t.x,y:t.y});Vt(d,c,h)&&n.push({element:a,datasetIndex:r,index:l})}return ge(i,e,t,o),n}function dr(i,t,e,s,n,o){let a=[],r=cr(e),l=Number.POSITIVE_INFINITY;function c(h,d,u){let f=h.inRange(t.x,t.y,n);if(s&&!f)return;let p=h.getCenterPoint(n);if(!(!!o||i.isPointInArea(p))&&!f)return;let m=r(t,p);m<l?(a=[{element:h,datasetIndex:d,index:u}],l=m):m===l&&a.push({element:h,datasetIndex:d,index:u})}return ge(i,e,t,c),a}function Xi(i,t,e,s,n,o){return!o&&!i.isPointInArea(t)?[]:e==="r"&&!s?hr(i,t,e,n):dr(i,t,e,s,n,o)}function pn(i,t,e,s,n){let o=[],a=e==="x"?"inXRange":"inYRange",r=!1;return ge(i,e,t,(l,c,h)=>{l[a]&&l[a](t[e],n)&&(o.push({element:l,datasetIndex:c,index:h}),r=r||l.inRange(t.x,t.y,n))}),s&&!r?[]:o}var ur={evaluateInteractionItems:ge,modes:{index(i,t,e,s){let n=yt(t,i),o=e.axis||"x",a=e.includeInvisible||!1,r=e.intersect?Yi(i,n,o,s,a):Xi(i,n,o,!1,s,a),l=[];return r.length?(i.getSortedVisibleDatasetMetas().forEach(c=>{let h=r[0].index,d=c.data[h];d&&!d.skip&&l.push({element:d,datasetIndex:c.index,index:h})}),l):[]},dataset(i,t,e,s){let n=yt(t,i),o=e.axis||"xy",a=e.includeInvisible||!1,r=e.intersect?Yi(i,n,o,s,a):Xi(i,n,o,!1,s,a);if(r.length>0){let l=r[0].datasetIndex,c=i.getDatasetMeta(l).data;r=[];for(let h=0;h<c.length;++h)r.push({element:c[h],datasetIndex:l,index:h})}return r},point(i,t,e,s){let n=yt(t,i),o=e.axis||"xy",a=e.includeInvisible||!1;return Yi(i,n,o,s,a)},nearest(i,t,e,s){let n=yt(t,i),o=e.axis||"xy",a=e.includeInvisible||!1;return Xi(i,n,o,e.intersect,s,a)},x(i,t,e,s){let n=yt(t,i);return pn(i,n,"x",e.intersect,s)},y(i,t,e,s){let n=yt(t,i);return pn(i,n,"y",e.intersect,s)}}},Gn=["left","top","right","bottom"];function ae(i,t){return i.filter(e=>e.pos===t)}function mn(i,t){return i.filter(e=>Gn.indexOf(e.pos)===-1&&e.box.axis===t)}function re(i,t){return i.sort((e,s)=>{let n=t?s:e,o=t?e:s;return n.weight===o.weight?n.index-o.index:n.weight-o.weight})}function fr(i){let t=[],e,s,n,o,a,r;for(e=0,s=(i||[]).length;e<s;++e)n=i[e],{position:o,options:{stack:a,stackWeight:r=1}}=n,t.push({index:e,box:n,pos:o,horizontal:n.isHorizontal(),weight:n.weight,stack:a&&o+a,stackWeight:r});return t}function gr(i){let t={};for(let e of i){let{stack:s,pos:n,stackWeight:o}=e;if(!s||!Gn.includes(n))continue;let a=t[s]||(t[s]={count:0,placed:0,weight:0,size:0});a.count++,a.weight+=o}return t}function pr(i,t){let e=gr(i),{vBoxMaxWidth:s,hBoxMaxHeight:n}=t,o,a,r;for(o=0,a=i.length;o<a;++o){r=i[o];let{fullSize:l}=r.box,c=e[r.stack],h=c&&r.stackWeight/c.weight;r.horizontal?(r.width=h?h*s:l&&t.availableWidth,r.height=n):(r.width=s,r.height=h?h*n:l&&t.availableHeight)}return e}function mr(i){let t=fr(i),e=re(t.filter(c=>c.box.fullSize),!0),s=re(ae(t,"left"),!0),n=re(ae(t,"right")),o=re(ae(t,"top"),!0),a=re(ae(t,"bottom")),r=mn(t,"x"),l=mn(t,"y");return{fullSize:e,leftAndTop:s.concat(o),rightAndBottom:n.concat(l).concat(a).concat(r),chartArea:ae(t,"chartArea"),vertical:s.concat(n).concat(l),horizontal:o.concat(a).concat(r)}}function bn(i,t,e,s){return Math.max(i[e],t[e])+Math.max(i[s],t[s])}function Jn(i,t){i.top=Math.max(i.top,t.top),i.left=Math.max(i.left,t.left),i.bottom=Math.max(i.bottom,t.bottom),i.right=Math.max(i.right,t.right)}function br(i,t,e,s){let{pos:n,box:o}=e,a=i.maxPadding;if(!O(n)){e.size&&(i[n]-=e.size);let d=s[e.stack]||{size:0,count:1};d.size=Math.max(d.size,e.horizontal?o.height:o.width),e.size=d.size/d.count,i[n]+=e.size}o.getPadding&&Jn(a,o.getPadding());let r=Math.max(0,t.outerWidth-bn(a,i,"left","right")),l=Math.max(0,t.outerHeight-bn(a,i,"top","bottom")),c=r!==i.w,h=l!==i.h;return i.w=r,i.h=l,e.horizontal?{same:c,other:h}:{same:h,other:c}}function xr(i){let t=i.maxPadding;function e(s){let n=Math.max(t[s]-i[s],0);return i[s]+=n,n}i.y+=e("top"),i.x+=e("left"),e("right"),e("bottom")}function _r(i,t){let e=t.maxPadding;function s(n){let o={left:0,top:0,right:0,bottom:0};return n.forEach(a=>{o[a]=Math.max(t[a],e[a])}),o}return s(i?["left","right"]:["top","bottom"])}function he(i,t,e,s){let n=[],o,a,r,l,c,h;for(o=0,a=i.length,c=0;o<a;++o){r=i[o],l=r.box,l.update(r.width||t.w,r.height||t.h,_r(r.horizontal,t));let{same:d,other:u}=br(t,e,r,s);c|=d&&n.length,h=h||u,l.fullSize||n.push(r)}return c&&he(n,t,e,s)||h}function ze(i,t,e,s,n){i.top=e,i.left=t,i.right=t+s,i.bottom=e+n,i.width=s,i.height=n}function xn(i,t,e,s){let n=e.padding,{x:o,y:a}=t;for(let r of i){let l=r.box,c=s[r.stack]||{count:1,placed:0,weight:1},h=r.stackWeight/c.weight||1;if(r.horizontal){let d=t.w*h,u=c.size||l.height;Wt(c.start)&&(a=c.start),l.fullSize?ze(l,n.left,a,e.outerWidth-n.right-n.left,u):ze(l,t.left+c.placed,a,d,u),c.start=a,c.placed+=d,a=l.bottom}else{let d=t.h*h,u=c.size||l.width;Wt(c.start)&&(o=c.start),l.fullSize?ze(l,o,n.top,u,e.outerHeight-n.bottom-n.top):ze(l,o,t.top+c.placed,u,d),c.start=o,c.placed+=d,o=l.right}}t.x=o,t.y=a}var vt={addBox(i,t){i.boxes||(i.boxes=[]),t.fullSize=t.fullSize||!1,t.position=t.position||"top",t.weight=t.weight||0,t._layers=t._layers||function(){return[{z:0,draw(e){t.draw(e)}}]},i.boxes.push(t)},removeBox(i,t){let e=i.boxes?i.boxes.indexOf(t):-1;e!==-1&&i.boxes.splice(e,1)},configure(i,t,e){t.fullSize=e.fullSize,t.position=e.position,t.weight=e.weight},update(i,t,e,s){if(!i)return;let n=Z(i.options.layout.padding),o=Math.max(t-n.width,0),a=Math.max(e-n.height,0),r=mr(i.boxes),l=r.vertical,c=r.horizontal;R(i.boxes,g=>{typeof g.beforeLayout=="function"&&g.beforeLayout()});let h=l.reduce((g,m)=>m.box.options&&m.box.options.display===!1?g:g+1,0)||1,d=Object.freeze({outerWidth:t,outerHeight:e,padding:n,availableWidth:o,availableHeight:a,vBoxMaxWidth:o/2/h,hBoxMaxHeight:a/2}),u=Object.assign({},n);Jn(u,Z(s));let f=Object.assign({maxPadding:u,w:o,h:a,x:n.left,y:n.top},n),p=pr(l.concat(c),d);he(r.fullSize,f,d,p),he(l,f,d,p),he(c,f,d,p)&&he(l,f,d,p),xr(f),xn(r.leftAndTop,f,d,p),f.x+=f.w,f.y+=f.h,xn(r.rightAndBottom,f,d,p),i.chartArea={left:f.left,top:f.top,right:f.left+f.w,bottom:f.top+f.h,height:f.h,width:f.w},R(r.chartArea,g=>{let m=g.box;Object.assign(m,i.chartArea),m.update(f.w,f.h,{left:0,top:0,right:0,bottom:0})})}},Ue=class{acquireContext(t,e){}releaseContext(t){return!1}addEventListener(t,e,s){}removeEventListener(t,e,s){}getDevicePixelRatio(){return 1}getMaximumSize(t,e,s,n){return e=Math.max(0,e||t.width),s=s||t.height,{width:e,height:Math.max(0,n?Math.floor(e/n):s)}}isAttached(t){return!0}updateConfig(t){}},ts=class extends Ue{acquireContext(t){return t&&t.getContext&&t.getContext("2d")||null}updateConfig(t){t.options.animation=!1}},Ve="$chartjs",yr={touchstart:"mousedown",touchmove:"mousemove",touchend:"mouseup",pointerenter:"mouseenter",pointerdown:"mousedown",pointermove:"mousemove",pointerup:"mouseup",pointerleave:"mouseout",pointerout:"mouseout"},_n=i=>i===null||i==="";function vr(i,t){let e=i.style,s=i.getAttribute("height"),n=i.getAttribute("width");if(i[Ve]={initial:{height:s,width:n,style:{display:e.display,height:e.height,width:e.width}}},e.display=e.display||"block",e.boxSizing=e.boxSizing||"border-box",_n(n)){let o=Ii(i,"width");o!==void 0&&(i.width=o)}if(_n(s))if(i.style.height==="")i.height=i.width/(t||2);else{let o=Ii(i,"height");o!==void 0&&(i.height=o)}return i}var Zn=tn?{passive:!0}:!1;function Mr(i,t,e){i&&i.addEventListener(t,e,Zn)}function Sr(i,t,e){i&&i.canvas&&i.canvas.removeEventListener(t,e,Zn)}function wr(i,t){let e=yr[i.type]||i.type,{x:s,y:n}=yt(i,t);return{type:e,chart:t,native:i,x:s!==void 0?s:null,y:n!==void 0?n:null}}function Ke(i,t){for(let e of i)if(e===t||e.contains(t))return!0}function kr(i,t,e){let s=i.canvas,n=new MutationObserver(o=>{let a=!1;for(let r of o)a=a||Ke(r.addedNodes,s),a=a&&!Ke(r.removedNodes,s);a&&e()});return n.observe(document,{childList:!0,subtree:!0}),n}function Pr(i,t,e){let s=i.canvas,n=new MutationObserver(o=>{let a=!1;for(let r of o)a=a||Ke(r.removedNodes,s),a=a&&!Ke(r.addedNodes,s);a&&e()});return n.observe(document,{childList:!0,subtree:!0}),n}var ue=new Map,yn=0;function Qn(){let i=window.devicePixelRatio;i!==yn&&(yn=i,ue.forEach((t,e)=>{e.currentDevicePixelRatio!==i&&t()}))}function Dr(i,t){ue.size||window.addEventListener("resize",Qn),ue.set(i,t)}function Cr(i){ue.delete(i),ue.size||window.removeEventListener("resize",Qn)}function Or(i,t,e){let s=i.canvas,n=s&&Ie(s);if(!n)return;let o=Mi((r,l)=>{let c=n.clientWidth;e(r,l),c<n.clientWidth&&e()},window),a=new ResizeObserver(r=>{let l=r[0],c=l.contentRect.width,h=l.contentRect.height;c===0&&h===0||o(c,h)});return a.observe(n),Dr(i,o),a}function Ui(i,t,e){e&&e.disconnect(),t==="resize"&&Cr(i)}function Ar(i,t,e){let s=i.canvas,n=Mi(o=>{i.ctx!==null&&e(wr(o,i))},i);return Mr(s,t,n),n}var es=class extends Ue{acquireContext(t,e){let s=t&&t.getContext&&t.getContext("2d");return s&&s.canvas===t?(vr(t,e),s):null}releaseContext(t){let e=t.canvas;if(!e[Ve])return!1;let s=e[Ve].initial;["height","width"].forEach(o=>{let a=s[o];T(a)?e.removeAttribute(o):e.setAttribute(o,a)});let n=s.style||{};return Object.keys(n).forEach(o=>{e.style[o]=n[o]}),e.width=e.width,delete e[Ve],!0}addEventListener(t,e,s){this.removeEventListener(t,e);let n=t.$proxies||(t.$proxies={}),a={attach:kr,detach:Pr,resize:Or}[e]||Ar;n[e]=a(t,e,s)}removeEventListener(t,e){let s=t.$proxies||(t.$proxies={}),n=s[e];if(!n)return;({attach:Ui,detach:Ui,resize:Ui}[e]||Sr)(t,e,n),s[e]=void 0}getDevicePixelRatio(){return window.devicePixelRatio}getMaximumSize(t,e,s,n){return Qs(t,e,s,n)}isAttached(t){let e=t&&Ie(t);return!!(e&&e.isConnected)}};function Tr(i){return!Ee()||typeof OffscreenCanvas<"u"&&i instanceof OffscreenCanvas?ts:es}var at=class{static defaults={};static defaultRoutes=void 0;x;y;active=!1;options;$animations;tooltipPosition(t){let{x:e,y:s}=this.getProps(["x","y"],t);return{x:e,y:s}}hasValue(){return Ce(this.x)&&Ce(this.y)}getProps(t,e){let s=this.$animations;if(!e||!s)return this;let n={};return t.forEach(o=>{n[o]=s[o]&&s[o].active()?s[o]._to:this[o]}),n}};function Rr(i,t){let e=i.options.ticks,s=Lr(i),n=Math.min(e.maxTicksLimit||s,s),o=e.major.enabled?Ir(t):[],a=o.length,r=o[0],l=o[a-1],c=[];if(a>n)return Fr(t,c,o,a/n),c;let h=Er(o,t,n);if(a>0){let d,u,f=a>1?Math.round((l-r)/(a-1)):null;for(Be(t,c,h,T(f)?0:r-f,r),d=0,u=a-1;d<u;d++)Be(t,c,h,o[d],o[d+1]);return Be(t,c,h,l,T(f)?t.length:l+f),c}return Be(t,c,h),c}function Lr(i){let t=i.options.offset,e=i._tickSize(),s=i._length/e+(t?0:1),n=i._maxLength/e;return Math.floor(Math.min(s,n))}function Er(i,t,e){let s=zr(i),n=t.length/e;if(!s)return Math.max(n,1);let o=Ts(s);for(let a=0,r=o.length-1;a<r;a++){let l=o[a];if(l>n)return l}return Math.max(n,1)}function Ir(i){let t=[],e,s;for(e=0,s=i.length;e<s;e++)i[e].major&&t.push(e);return t}function Fr(i,t,e,s){let n=0,o=e[0],a;for(s=Math.ceil(s),a=0;a<i.length;a++)a===o&&(t.push(i[a]),n++,o=e[n*s])}function Be(i,t,e,s,n){let o=P(s,0),a=Math.min(P(n,i.length),i.length),r=0,l,c,h;for(e=Math.ceil(e),n&&(l=n-s,e=l/Math.floor(l/e)),h=o;h<0;)r++,h=Math.round(o+r*e);for(c=Math.max(o,0);c<a;c++)c===h&&(t.push(i[c]),r++,h=Math.round(o+r*e))}function zr(i){let t=i.length,e,s;if(t<2)return!1;for(s=i[0],e=1;e<t;++e)if(i[e]-i[e-1]!==s)return!1;return s}var Br=i=>i==="left"?"right":i==="right"?"left":i,vn=(i,t,e)=>t==="top"||t==="left"?i[t]+e:i[t]-e,Mn=(i,t)=>Math.min(t||i,i);function Sn(i,t){let e=[],s=i.length/t,n=i.length,o=0;for(;o<n;o+=s)e.push(i[Math.floor(o)]);return e}function Wr(i,t,e){let s=i.ticks.length,n=Math.min(t,s-1),o=i._startPixel,a=i._endPixel,r=1e-6,l=i.getPixelForTick(n),c;if(!(e&&(s===1?c=Math.max(l-o,a-l):t===0?c=(i.getPixelForTick(1)-l)/2:c=(l-i.getPixelForTick(n-1))/2,l+=n<t?c:-c,l<o-r||l>a+r)))return l}function Hr(i,t){R(i,e=>{let s=e.gc,n=s.length/2,o;if(n>t){for(o=0;o<n;++o)delete e.data[s[o]];s.splice(0,n)}})}function le(i){return i.drawTicks?i.tickLength:0}function wn(i,t){if(!i.display)return 0;let e=Y(i.font,t),s=Z(i.padding);return(H(i.text)?i.text.length:1)*e.lineHeight+s.height}function Vr(i,t){return _t(i,{scale:t,type:"scale"})}function Nr(i,t,e){return _t(i,{tick:e,index:t,type:"tick"})}function jr(i,t,e){let s=Si(i);return(e&&t!=="right"||!e&&t==="right")&&(s=Br(s)),s}function $r(i,t,e,s){let{top:n,left:o,bottom:a,right:r,chart:l}=i,{chartArea:c,scales:h}=l,d=0,u,f,p,g=a-n,m=r-o;if(i.isHorizontal()){if(f=K(s,o,r),O(e)){let b=Object.keys(e)[0],x=e[b];p=h[b].getPixelForValue(x)+g-t}else e==="center"?p=(c.bottom+c.top)/2+g-t:p=vn(i,e,t);u=r-o}else{if(O(e)){let b=Object.keys(e)[0],x=e[b];f=h[b].getPixelForValue(x)-m+t}else e==="center"?f=(c.left+c.right)/2-m+t:f=vn(i,e,t);p=K(s,a,n),d=e==="left"?-V:V}return{titleX:f,titleY:p,maxWidth:u,rotation:d}}var fe=class i extends at{constructor(t){super(),this.id=t.id,this.type=t.type,this.options=void 0,this.ctx=t.ctx,this.chart=t.chart,this.top=void 0,this.bottom=void 0,this.left=void 0,this.right=void 0,this.width=void 0,this.height=void 0,this._margins={left:0,right:0,top:0,bottom:0},this.maxWidth=void 0,this.maxHeight=void 0,this.paddingTop=void 0,this.paddingBottom=void 0,this.paddingLeft=void 0,this.paddingRight=void 0,this.axis=void 0,this.labelRotation=void 0,this.min=void 0,this.max=void 0,this._range=void 0,this.ticks=[],this._gridLineItems=null,this._labelItems=null,this._labelSizes=null,this._length=0,this._maxLength=0,this._longestTextCache={},this._startPixel=void 0,this._endPixel=void 0,this._reversePixels=!1,this._userMax=void 0,this._userMin=void 0,this._suggestedMax=void 0,this._suggestedMin=void 0,this._ticksLength=0,this._borderValue=0,this._cache={},this._dataLimitsCached=!1,this.$context=void 0}init(t){this.options=t.setContext(this.getContext()),this.axis=t.axis,this._userMin=this.parse(t.min),this._userMax=this.parse(t.max),this._suggestedMin=this.parse(t.suggestedMin),this._suggestedMax=this.parse(t.suggestedMax)}parse(t,e){return t}getUserBounds(){let{_userMin:t,_userMax:e,_suggestedMin:s,_suggestedMax:n}=this;return t=et(t,Number.POSITIVE_INFINITY),e=et(e,Number.NEGATIVE_INFINITY),s=et(s,Number.POSITIVE_INFINITY),n=et(n,Number.NEGATIVE_INFINITY),{min:et(t,s),max:et(e,n),minDefined:U(t),maxDefined:U(e)}}getMinMax(t){let{min:e,max:s,minDefined:n,maxDefined:o}=this.getUserBounds(),a;if(n&&o)return{min:e,max:s};let r=this.getMatchingVisibleMetas();for(let l=0,c=r.length;l<c;++l)a=r[l].controller.getMinMax(this,t),n||(e=Math.min(e,a.min)),o||(s=Math.max(s,a.max));return e=o&&e>s?s:e,s=n&&e>s?e:s,{min:et(e,et(s,e)),max:et(s,et(e,s))}}getPadding(){return{left:this.paddingLeft||0,top:this.paddingTop||0,right:this.paddingRight||0,bottom:this.paddingBottom||0}}getTicks(){return this.ticks}getLabels(){let t=this.chart.data;return this.options.labels||(this.isHorizontal()?t.xLabels:t.yLabels)||t.labels||[]}getLabelItems(t=this.chart.chartArea){return this._labelItems||(this._labelItems=this._computeLabelItems(t))}beforeLayout(){this._cache={},this._dataLimitsCached=!1}beforeUpdate(){I(this.options.beforeUpdate,[this])}update(t,e,s){let{beginAtZero:n,grace:o,ticks:a}=this.options,r=a.sampleSize;this.beforeUpdate(),this.maxWidth=t,this.maxHeight=e,this._margins=s=Object.assign({left:0,right:0,top:0,bottom:0},s),this.ticks=null,this._labelSizes=null,this._gridLineItems=null,this._labelItems=null,this.beforeSetDimensions(),this.setDimensions(),this.afterSetDimensions(),this._maxLength=this.isHorizontal()?this.width+s.left+s.right:this.height+s.top+s.bottom,this._dataLimitsCached||(this.beforeDataLimits(),this.determineDataLimits(),this.afterDataLimits(),this._range=Us(this,o,n),this._dataLimitsCached=!0),this.beforeBuildTicks(),this.ticks=this.buildTicks()||[],this.afterBuildTicks();let l=r<this.ticks.length;this._convertTicksToLabels(l?Sn(this.ticks,r):this.ticks),this.configure(),this.beforeCalculateLabelRotation(),this.calculateLabelRotation(),this.afterCalculateLabelRotation(),a.display&&(a.autoSkip||a.source==="auto")&&(this.ticks=Rr(this,this.ticks),this._labelSizes=null,this.afterAutoSkip()),l&&this._convertTicksToLabels(this.ticks),this.beforeFit(),this.fit(),this.afterFit(),this.afterUpdate()}configure(){let t=this.options.reverse,e,s;this.isHorizontal()?(e=this.left,s=this.right):(e=this.top,s=this.bottom,t=!t),this._startPixel=e,this._endPixel=s,this._reversePixels=t,this._length=s-e,this._alignToPixels=this.options.alignToPixels}afterUpdate(){I(this.options.afterUpdate,[this])}beforeSetDimensions(){I(this.options.beforeSetDimensions,[this])}setDimensions(){this.isHorizontal()?(this.width=this.maxWidth,this.left=0,this.right=this.width):(this.height=this.maxHeight,this.top=0,this.bottom=this.height),this.paddingLeft=0,this.paddingTop=0,this.paddingRight=0,this.paddingBottom=0}afterSetDimensions(){I(this.options.afterSetDimensions,[this])}_callHooks(t){this.chart.notifyPlugins(t,this.getContext()),I(this.options[t],[this])}beforeDataLimits(){this._callHooks("beforeDataLimits")}determineDataLimits(){}afterDataLimits(){this._callHooks("afterDataLimits")}beforeBuildTicks(){this._callHooks("beforeBuildTicks")}buildTicks(){return[]}afterBuildTicks(){this._callHooks("afterBuildTicks")}beforeTickToLabelConversion(){I(this.options.beforeTickToLabelConversion,[this])}generateTickLabels(t){let e=this.options.ticks,s,n,o;for(s=0,n=t.length;s<n;s++)o=t[s],o.label=I(e.callback,[o.value,s,t],this)}afterTickToLabelConversion(){I(this.options.afterTickToLabelConversion,[this])}beforeCalculateLabelRotation(){I(this.options.beforeCalculateLabelRotation,[this])}calculateLabelRotation(){let t=this.options,e=t.ticks,s=Mn(this.ticks.length,t.ticks.maxTicksLimit),n=e.minRotation||0,o=e.maxRotation,a=n,r,l,c;if(!this._isVisible()||!e.display||n>=o||s<=1||!this.isHorizontal()){this.labelRotation=n;return}let h=this._getLabelSizes(),d=h.widest.width,u=h.highest.height,f=$(this.chart.width-d,0,this.maxWidth);r=t.offset?this.maxWidth/s:f/(s-1),d+6>r&&(r=f/(s-(t.offset?.5:1)),l=this.maxHeight-le(t.grid)-e.padding-wn(t.title,this.chart.options.font),c=Math.sqrt(d*d+u*u),a=Es(Math.min(Math.asin($((h.highest.height+6)/r,-1,1)),Math.asin($(l/c,-1,1))-Math.asin($(u/c,-1,1)))),a=Math.max(n,Math.min(o,a))),this.labelRotation=a}afterCalculateLabelRotation(){I(this.options.afterCalculateLabelRotation,[this])}afterAutoSkip(){}beforeFit(){I(this.options.beforeFit,[this])}fit(){let t={width:0,height:0},{chart:e,options:{ticks:s,title:n,grid:o}}=this,a=this._isVisible(),r=this.isHorizontal();if(a){let l=wn(n,e.options.font);if(r?(t.width=this.maxWidth,t.height=le(o)+l):(t.height=this.maxHeight,t.width=le(o)+l),s.display&&this.ticks.length){let{first:c,last:h,widest:d,highest:u}=this._getLabelSizes(),f=s.padding*2,p=ct(this.labelRotation),g=Math.cos(p),m=Math.sin(p);if(r){let b=s.mirror?0:m*d.width+g*u.height;t.height=Math.min(this.maxHeight,t.height+b+f)}else{let b=s.mirror?0:g*d.width+m*u.height;t.width=Math.min(this.maxWidth,t.width+b+f)}this._calculatePadding(c,h,m,g)}}this._handleMargins(),r?(this.width=this._length=e.width-this._margins.left-this._margins.right,this.height=t.height):(this.width=t.width,this.height=this._length=e.height-this._margins.top-this._margins.bottom)}_calculatePadding(t,e,s,n){let{ticks:{align:o,padding:a},position:r}=this.options,l=this.labelRotation!==0,c=r!=="top"&&this.axis==="x";if(this.isHorizontal()){let h=this.getPixelForTick(0)-this.left,d=this.right-this.getPixelForTick(this.ticks.length-1),u=0,f=0;l?c?(u=n*t.width,f=s*e.height):(u=s*t.height,f=n*e.width):o==="start"?f=e.width:o==="end"?u=t.width:o!=="inner"&&(u=t.width/2,f=e.width/2),this.paddingLeft=Math.max((u-h+a)*this.width/(this.width-h),0),this.paddingRight=Math.max((f-d+a)*this.width/(this.width-d),0)}else{let h=e.height/2,d=t.height/2;o==="start"?(h=0,d=t.height):o==="end"&&(h=e.height,d=0),this.paddingTop=h+a,this.paddingBottom=d+a}}_handleMargins(){this._margins&&(this._margins.left=Math.max(this.paddingLeft,this._margins.left),this._margins.top=Math.max(this.paddingTop,this._margins.top),this._margins.right=Math.max(this.paddingRight,this._margins.right),this._margins.bottom=Math.max(this.paddingBottom,this._margins.bottom))}afterFit(){I(this.options.afterFit,[this])}isHorizontal(){let{axis:t,position:e}=this.options;return e==="top"||e==="bottom"||t==="x"}isFullSize(){return this.options.fullSize}_convertTicksToLabels(t){this.beforeTickToLabelConversion(),this.generateTickLabels(t);let e,s;for(e=0,s=t.length;e<s;e++)T(t[e].label)&&(t.splice(e,1),s--,e--);this.afterTickToLabelConversion()}_getLabelSizes(){let t=this._labelSizes;if(!t){let e=this.options.ticks.sampleSize,s=this.ticks;e<s.length&&(s=Sn(s,e)),this._labelSizes=t=this._computeLabelSizes(s,s.length,this.options.ticks.maxTicksLimit)}return t}_computeLabelSizes(t,e,s){let{ctx:n,_longestTextCache:o}=this,a=[],r=[],l=Math.floor(e/Mn(e,s)),c=0,h=0,d,u,f,p,g,m,b,x,y,v,_;for(d=0;d<e;d+=l){if(p=t[d].label,g=this._resolveTickFontOptions(d),n.font=m=g.string,b=o[m]=o[m]||{data:{},gc:[]},x=g.lineHeight,y=v=0,!T(p)&&!H(p))y=Di(n,b.data,b.gc,y,p),v=x;else if(H(p))for(u=0,f=p.length;u<f;++u)_=p[u],!T(_)&&!H(_)&&(y=Di(n,b.data,b.gc,y,_),v+=x);a.push(y),r.push(v),c=Math.max(y,c),h=Math.max(v,h)}Hr(o,e);let S=a.indexOf(c),w=r.indexOf(h),M=k=>({width:a[k]||0,height:r[k]||0});return{first:M(0),last:M(e-1),widest:M(S),highest:M(w),widths:a,heights:r}}getLabelForValue(t){return t}getPixelForValue(t,e){return NaN}getValueForPixel(t){}getPixelForTick(t){let e=this.ticks;return t<0||t>e.length-1?null:this.getPixelForValue(e[t].value)}getPixelForDecimal(t){this._reversePixels&&(t=1-t);let e=this._startPixel+t*this._length;return Is(this._alignToPixels?xt(this.chart,e,0):e)}getDecimalForPixel(t){let e=(t-this._startPixel)/this._length;return this._reversePixels?1-e:e}getBasePixel(){return this.getPixelForValue(this.getBaseValue())}getBaseValue(){let{min:t,max:e}=this;return t<0&&e<0?e:t>0&&e>0?t:0}getContext(t){let e=this.ticks||[];if(t>=0&&t<e.length){let s=e[t];return s.$context||(s.$context=Nr(this.getContext(),t,s))}return this.$context||(this.$context=Vr(this.chart.getContext(),this))}_tickSize(){let t=this.options.ticks,e=ct(this.labelRotation),s=Math.abs(Math.cos(e)),n=Math.abs(Math.sin(e)),o=this._getLabelSizes(),a=t.autoSkipPadding||0,r=o?o.widest.width+a:0,l=o?o.highest.height+a:0;return this.isHorizontal()?l*s>r*n?r/s:l/n:l*n<r*s?l/s:r/n}_isVisible(){let t=this.options.display;return t!=="auto"?!!t:this.getMatchingVisibleMetas().length>0}_computeGridLineItems(t){let e=this.axis,s=this.chart,n=this.options,{grid:o,position:a,border:r}=n,l=o.offset,c=this.isHorizontal(),d=this.ticks.length+(l?1:0),u=le(o),f=[],p=r.setContext(this.getContext()),g=p.display?p.width:0,m=g/2,b=function(F){return xt(s,F,g)},x,y,v,_,S,w,M,k,C,D,A,N;if(a==="top")x=b(this.bottom),w=this.bottom-u,k=x-m,D=b(t.top)+m,N=t.bottom;else if(a==="bottom")x=b(this.top),D=t.top,N=b(t.bottom)-m,w=x+m,k=this.top+u;else if(a==="left")x=b(this.right),S=this.right-u,M=x-m,C=b(t.left)+m,A=t.right;else if(a==="right")x=b(this.left),C=t.left,A=b(t.right)-m,S=x+m,M=this.left+u;else if(e==="x"){if(a==="center")x=b((t.top+t.bottom)/2+.5);else if(O(a)){let F=Object.keys(a)[0],W=a[F];x=b(this.chart.scales[F].getPixelForValue(W))}D=t.top,N=t.bottom,w=x+m,k=w+u}else if(e==="y"){if(a==="center")x=b((t.left+t.right)/2);else if(O(a)){let F=Object.keys(a)[0],W=a[F];x=b(this.chart.scales[F].getPixelForValue(W))}S=x-m,M=S-u,C=t.left,A=t.right}let G=P(n.ticks.maxTicksLimit,d),L=Math.max(1,Math.ceil(d/G));for(y=0;y<d;y+=L){let F=this.getContext(y),W=o.setContext(F),Q=r.setContext(F),j=W.lineWidth,Tt=W.color,pe=Q.dash||[],Rt=Q.dashOffset,Xt=W.tickWidth,St=W.tickColor,Ut=W.tickBorderDash||[],wt=W.tickBorderDashOffset;v=Wr(this,y,l),v!==void 0&&(_=xt(s,v,j),c?S=M=C=A=_:w=k=D=N=_,f.push({tx1:S,ty1:w,tx2:M,ty2:k,x1:C,y1:D,x2:A,y2:N,width:j,color:Tt,borderDash:pe,borderDashOffset:Rt,tickWidth:Xt,tickColor:St,tickBorderDash:Ut,tickBorderDashOffset:wt}))}return this._ticksLength=d,this._borderValue=x,f}_computeLabelItems(t){let e=this.axis,s=this.options,{position:n,ticks:o}=s,a=this.isHorizontal(),r=this.ticks,{align:l,crossAlign:c,padding:h,mirror:d}=o,u=le(s.grid),f=u+h,p=d?-h:f,g=-ct(this.labelRotation),m=[],b,x,y,v,_,S,w,M,k,C,D,A,N="middle";if(n==="top")S=this.bottom-p,w=this._getXAxisLabelAlignment();else if(n==="bottom")S=this.top+p,w=this._getXAxisLabelAlignment();else if(n==="left"){let L=this._getYAxisLabelAlignment(u);w=L.textAlign,_=L.x}else if(n==="right"){let L=this._getYAxisLabelAlignment(u);w=L.textAlign,_=L.x}else if(e==="x"){if(n==="center")S=(t.top+t.bottom)/2+f;else if(O(n)){let L=Object.keys(n)[0],F=n[L];S=this.chart.scales[L].getPixelForValue(F)+f}w=this._getXAxisLabelAlignment()}else if(e==="y"){if(n==="center")_=(t.left+t.right)/2-f;else if(O(n)){let L=Object.keys(n)[0],F=n[L];_=this.chart.scales[L].getPixelForValue(F)}w=this._getYAxisLabelAlignment(u).textAlign}e==="y"&&(l==="start"?N="top":l==="end"&&(N="bottom"));let G=this._getLabelSizes();for(b=0,x=r.length;b<x;++b){y=r[b],v=y.label;let L=o.setContext(this.getContext(b));M=this.getPixelForTick(b)+o.labelOffset,k=this._resolveTickFontOptions(b),C=k.lineHeight,D=H(v)?v.length:1;let F=D/2,W=L.color,Q=L.textStrokeColor,j=L.textStrokeWidth,Tt=w;a?(_=M,w==="inner"&&(b===x-1?Tt=this.options.reverse?"left":"right":b===0?Tt=this.options.reverse?"right":"left":Tt="center"),n==="top"?c==="near"||g!==0?A=-D*C+C/2:c==="center"?A=-G.highest.height/2-F*C+C:A=-G.highest.height+C/2:c==="near"||g!==0?A=C/2:c==="center"?A=G.highest.height/2-F*C:A=G.highest.height-D*C,d&&(A*=-1),g!==0&&!L.showLabelBackdrop&&(_+=C/2*Math.sin(g))):(S=M,A=(1-D)*C/2);let pe;if(L.showLabelBackdrop){let Rt=Z(L.backdropPadding),Xt=G.heights[b],St=G.widths[b],Ut=A-Rt.top,wt=0-Rt.left;switch(N){case"middle":Ut-=Xt/2;break;case"bottom":Ut-=Xt;break}switch(w){case"center":wt-=St/2;break;case"right":wt-=St;break;case"inner":b===x-1?wt-=St:b>0&&(wt-=St/2);break}pe={left:wt,top:Ut,width:St+Rt.width,height:Xt+Rt.height,color:L.backdropColor}}m.push({label:v,font:k,textOffset:A,options:{rotation:g,color:W,strokeColor:Q,strokeWidth:j,textAlign:Tt,textBaseline:N,translation:[_,S],backdrop:pe}})}return m}_getXAxisLabelAlignment(){let{position:t,ticks:e}=this.options;if(-ct(this.labelRotation))return t==="top"?"left":"right";let n="center";return e.align==="start"?n="left":e.align==="end"?n="right":e.align==="inner"&&(n="inner"),n}_getYAxisLabelAlignment(t){let{position:e,ticks:{crossAlign:s,mirror:n,padding:o}}=this.options,a=this._getLabelSizes(),r=t+o,l=a.widest.width,c,h;return e==="left"?n?(h=this.right+o,s==="near"?c="left":s==="center"?(c="center",h+=l/2):(c="right",h+=l)):(h=this.right-r,s==="near"?c="right":s==="center"?(c="center",h-=l/2):(c="left",h=this.left)):e==="right"?n?(h=this.left+o,s==="near"?c="right":s==="center"?(c="center",h-=l/2):(c="left",h-=l)):(h=this.left+r,s==="near"?c="left":s==="center"?(c="center",h+=l/2):(c="right",h=this.right)):c="right",{textAlign:c,x:h}}_computeLabelArea(){if(this.options.ticks.mirror)return;let t=this.chart,e=this.options.position;if(e==="left"||e==="right")return{top:0,left:this.left,bottom:t.height,right:this.right};if(e==="top"||e==="bottom")return{top:this.top,left:0,bottom:this.bottom,right:t.width}}drawBackground(){let{ctx:t,options:{backgroundColor:e},left:s,top:n,width:o,height:a}=this;e&&(t.save(),t.fillStyle=e,t.fillRect(s,n,o,a),t.restore())}getLineWidthForValue(t){let e=this.options.grid;if(!this._isVisible()||!e.display)return 0;let n=this.ticks.findIndex(o=>o.value===t);return n>=0?e.setContext(this.getContext(n)).lineWidth:0}drawGrid(t){let e=this.options.grid,s=this.ctx,n=this._gridLineItems||(this._gridLineItems=this._computeGridLineItems(t)),o,a,r=(l,c,h)=>{!h.width||!h.color||(s.save(),s.lineWidth=h.width,s.strokeStyle=h.color,s.setLineDash(h.borderDash||[]),s.lineDashOffset=h.borderDashOffset,s.beginPath(),s.moveTo(l.x,l.y),s.lineTo(c.x,c.y),s.stroke(),s.restore())};if(e.display)for(o=0,a=n.length;o<a;++o){let l=n[o];e.drawOnChartArea&&r({x:l.x1,y:l.y1},{x:l.x2,y:l.y2},l),e.drawTicks&&r({x:l.tx1,y:l.ty1},{x:l.tx2,y:l.ty2},{color:l.tickColor,width:l.tickWidth,borderDash:l.tickBorderDash,borderDashOffset:l.tickBorderDashOffset})}}drawBorder(){let{chart:t,ctx:e,options:{border:s,grid:n}}=this,o=s.setContext(this.getContext()),a=s.display?o.width:0;if(!a)return;let r=n.setContext(this.getContext(0)).lineWidth,l=this._borderValue,c,h,d,u;this.isHorizontal()?(c=xt(t,this.left,a)-a/2,h=xt(t,this.right,r)+r/2,d=u=l):(d=xt(t,this.top,a)-a/2,u=xt(t,this.bottom,r)+r/2,c=h=l),e.save(),e.lineWidth=o.width,e.strokeStyle=o.color,e.beginPath(),e.moveTo(c,d),e.lineTo(h,u),e.stroke(),e.restore()}drawLabels(t){if(!this.options.ticks.display)return;let s=this.ctx,n=this._computeLabelArea();n&&te(s,n);let o=this.getLabelItems(t);for(let a of o){let r=a.options,l=a.font,c=a.label,h=a.textOffset;ie(s,c,0,h,l,r)}n&&ee(s)}drawTitle(){let{ctx:t,options:{position:e,title:s,reverse:n}}=this;if(!s.display)return;let o=Y(s.font),a=Z(s.padding),r=s.align,l=o.lineHeight/2;e==="bottom"||e==="center"||O(e)?(l+=a.bottom,H(s.text)&&(l+=o.lineHeight*(s.text.length-1))):l+=a.top;let{titleX:c,titleY:h,maxWidth:d,rotation:u}=$r(this,l,e,r);ie(t,s.text,0,0,o,{color:s.color,maxWidth:d,rotation:u,textAlign:jr(r,e,n),textBaseline:"middle",translation:[c,h]})}draw(t){this._isVisible()&&(this.drawBackground(),this.drawGrid(t),this.drawBorder(),this.drawTitle(),this.drawLabels(t))}_layers(){let t=this.options,e=t.ticks&&t.ticks.z||0,s=P(t.grid&&t.grid.z,-1),n=P(t.border&&t.border.z,0);return!this._isVisible()||this.draw!==i.prototype.draw?[{z:e,draw:o=>{this.draw(o)}}]:[{z:s,draw:o=>{this.drawBackground(),this.drawGrid(o),this.drawTitle()}},{z:n,draw:()=>{this.drawBorder()}},{z:e,draw:o=>{this.drawLabels(o)}}]}getMatchingVisibleMetas(t){let e=this.chart.getSortedVisibleDatasetMetas(),s=this.axis+"AxisID",n=[],o,a;for(o=0,a=e.length;o<a;++o){let r=e[o];r[s]===this.id&&(!t||r.type===t)&&n.push(r)}return n}_resolveTickFontOptions(t){let e=this.options.ticks.setContext(this.getContext(t));return Y(e.font)}_maxDigits(){let t=this._resolveTickFontOptions(0).lineHeight;return(this.isHorizontal()?this.width:this.height)/t}},jt=class{constructor(t,e,s){this.type=t,this.scope=e,this.override=s,this.items=Object.create(null)}isForType(t){return Object.prototype.isPrototypeOf.call(this.type.prototype,t.prototype)}register(t){let e=Object.getPrototypeOf(t),s;Ur(e)&&(s=this.register(e));let n=this.items,o=t.id,a=this.scope+"."+o;if(!o)throw new Error("class does not have id: "+t);return o in n||(n[o]=t,Yr(t,a,s),this.override&&B.override(t.id,t.overrides)),a}get(t){return this.items[t]}unregister(t){let e=this.items,s=t.id,n=this.scope;s in e&&delete e[s],n&&s in B[n]&&(delete B[n][s],this.override&&delete bt[s])}};function Yr(i,t,e){let s=Ft(Object.create(null),[e?B.get(e):{},B.get(t),i.defaults]);B.set(t,s),i.defaultRoutes&&Xr(t,i.defaultRoutes),i.descriptors&&B.describe(t,i.descriptors)}function Xr(i,t){Object.keys(t).forEach(e=>{let s=e.split("."),n=s.pop(),o=[i].concat(s).join("."),a=t[e].split("."),r=a.pop(),l=a.join(".");B.route(o,n,l,r)})}function Ur(i){return"id"in i&&"defaults"in i}var is=class{constructor(){this.controllers=new jt($t,"datasets",!0),this.elements=new jt(at,"elements"),this.plugins=new jt(Object,"plugins"),this.scales=new jt(fe,"scales"),this._typedRegistries=[this.controllers,this.scales,this.elements]}add(...t){this._each("register",t)}remove(...t){this._each("unregister",t)}addControllers(...t){this._each("register",t,this.controllers)}addElements(...t){this._each("register",t,this.elements)}addPlugins(...t){this._each("register",t,this.plugins)}addScales(...t){this._each("register",t,this.scales)}getController(t){return this._get(t,this.controllers,"controller")}getElement(t){return this._get(t,this.elements,"element")}getPlugin(t){return this._get(t,this.plugins,"plugin")}getScale(t){return this._get(t,this.scales,"scale")}removeControllers(...t){this._each("unregister",t,this.controllers)}removeElements(...t){this._each("unregister",t,this.elements)}removePlugins(...t){this._each("unregister",t,this.plugins)}removeScales(...t){this._each("unregister",t,this.scales)}_each(t,e,s){[...e].forEach(n=>{let o=s||this._getRegistryForType(n);s||o.isForType(n)||o===this.plugins&&n.id?this._exec(t,o,n):R(n,a=>{let r=s||this._getRegistryForType(a);this._exec(t,r,a)})})}_exec(t,e,s){let n=De(t);I(s["before"+n],[],s),e[t](s),I(s["after"+n],[],s)}_getRegistryForType(t){for(let e=0;e<this._typedRegistries.length;e++){let s=this._typedRegistries[e];if(s.isForType(t))return s}return this.plugins}_get(t,e,s){let n=e.get(t);if(n===void 0)throw new Error('"'+t+'" is not a registered '+s+".");return n}},ot=new is,ss=class{constructor(){this._init=void 0}notify(t,e,s,n){if(e==="beforeInit"&&(this._init=this._createDescriptors(t,!0),this._notify(this._init,t,"install")),this._init===void 0)return;let o=n?this._descriptors(t).filter(n):this._descriptors(t),a=this._notify(o,t,e,s);return e==="afterDestroy"&&(this._notify(o,t,"stop"),this._notify(this._init,t,"uninstall"),this._init=void 0),a}_notify(t,e,s,n){n=n||{};for(let o of t){let a=o.plugin,r=a[s],l=[e,n,o.options];if(I(r,l,a)===!1&&n.cancelable)return!1}return!0}invalidate(){T(this._cache)||(this._oldCache=this._cache,this._cache=void 0)}_descriptors(t){if(this._cache)return this._cache;let e=this._cache=this._createDescriptors(t);return this._notifyStateChanges(t),e}_createDescriptors(t,e){let s=t&&t.config,n=P(s.options&&s.options.plugins,{}),o=Kr(s);return n===!1&&!e?[]:Gr(t,o,n,e)}_notifyStateChanges(t){let e=this._oldCache||[],s=this._cache,n=(o,a)=>o.filter(r=>!a.some(l=>r.plugin.id===l.plugin.id));this._notify(n(e,s),t,"stop"),this._notify(n(s,e),t,"start")}};function Kr(i){let t={},e=[],s=Object.keys(ot.plugins.items);for(let o=0;o<s.length;o++)e.push(ot.getPlugin(s[o]));let n=i.plugins||[];for(let o=0;o<n.length;o++){let a=n[o];e.indexOf(a)===-1&&(e.push(a),t[a.id]=!0)}return{plugins:e,localIds:t}}function qr(i,t){return!t&&i===!1?null:i===!0?{}:i}function Gr(i,{plugins:t,localIds:e},s,n){let o=[],a=i.getContext();for(let r of t){let l=r.id,c=qr(s[l],n);c!==null&&o.push({plugin:r,options:Jr(i.config,{plugin:r,local:e[l]},c,a)})}return o}function Jr(i,{plugin:t,local:e},s,n){let o=i.pluginScopeKeys(t),a=i.getOptionScopes(s,o);return e&&t.defaults&&a.push(t.defaults),i.createResolver(a,n,[""],{scriptable:!1,indexable:!1,allKeys:!0})}function ns(i,t){let e=B.datasets[i]||{};return((t.datasets||{})[i]||{}).indexAxis||t.indexAxis||e.indexAxis||"x"}function Zr(i,t){let e=i;return i==="_index_"?e=t:i==="_value_"&&(e=t==="x"?"y":"x"),e}function Qr(i,t){return i===t?"_index_":"_value_"}function kn(i){if(i==="x"||i==="y"||i==="r")return i}function tl(i){if(i==="top"||i==="bottom")return"x";if(i==="left"||i==="right")return"y"}function os(i,...t){if(kn(i))return i;for(let e of t){let s=e.axis||tl(e.position)||i.length>1&&kn(i[0].toLowerCase());if(s)return s}throw new Error(`Cannot determine type of '${i}' axis. Please provide 'axis' or 'position' option.`)}function Pn(i,t,e){if(e[t+"AxisID"]===i)return{axis:t}}function el(i,t){if(t.data&&t.data.datasets){let e=t.data.datasets.filter(s=>s.xAxisID===i||s.yAxisID===i);if(e.length)return Pn(i,"x",e[0])||Pn(i,"y",e[0])}return{}}function il(i,t){let e=bt[i.type]||{scales:{}},s=t.scales||{},n=ns(i.type,t),o=Object.create(null);return Object.keys(s).forEach(a=>{let r=s[a];if(!O(r))return console.error(`Invalid scale configuration for scale: ${a}`);if(r._proxy)return console.warn(`Ignoring resolver passed as options for scale: ${a}`);let l=os(a,r,el(a,i),B.scales[r.type]),c=Qr(l,n),h=e.scales||{};o[a]=Qt(Object.create(null),[{axis:l},r,h[l],h[c]])}),i.data.datasets.forEach(a=>{let r=a.type||i.type,l=a.indexAxis||ns(r,t),h=(bt[r]||{}).scales||{};Object.keys(h).forEach(d=>{let u=Zr(d,l),f=a[u+"AxisID"]||u;o[f]=o[f]||Object.create(null),Qt(o[f],[{axis:u},s[f],h[d]])})}),Object.keys(o).forEach(a=>{let r=o[a];Qt(r,[B.scales[r.type],B.scale])}),o}function to(i){let t=i.options||(i.options={});t.plugins=P(t.plugins,{}),t.scales=il(i,t)}function eo(i){return i=i||{},i.datasets=i.datasets||[],i.labels=i.labels||[],i}function sl(i){return i=i||{},i.data=eo(i.data),to(i),i}var Dn=new Map,io=new Set;function We(i,t){let e=Dn.get(i);return e||(e=t(),Dn.set(i,e),io.add(e)),e}var ce=(i,t,e)=>{let s=mt(t,e);s!==void 0&&i.add(s)},as=class{constructor(t){this._config=sl(t),this._scopeCache=new Map,this._resolverCache=new Map}get platform(){return this._config.platform}get type(){return this._config.type}set type(t){this._config.type=t}get data(){return this._config.data}set data(t){this._config.data=eo(t)}get options(){return this._config.options}set options(t){this._config.options=t}get plugins(){return this._config.plugins}update(){let t=this._config;this.clearCache(),to(t)}clearCache(){this._scopeCache.clear(),this._resolverCache.clear()}datasetScopeKeys(t){return We(t,()=>[[`datasets.${t}`,""]])}datasetAnimationScopeKeys(t,e){return We(`${t}.transition.${e}`,()=>[[`datasets.${t}.transitions.${e}`,`transitions.${e}`],[`datasets.${t}`,""]])}datasetElementScopeKeys(t,e){return We(`${t}-${e}`,()=>[[`datasets.${t}.elements.${e}`,`datasets.${t}`,`elements.${e}`,""]])}pluginScopeKeys(t){let e=t.id,s=this.type;return We(`${s}-plugin-${e}`,()=>[[`plugins.${e}`,...t.additionalOptionScopes||[]]])}_cachedScopes(t,e){let s=this._scopeCache,n=s.get(t);return(!n||e)&&(n=new Map,s.set(t,n)),n}getOptionScopes(t,e,s){let{options:n,type:o}=this,a=this._cachedScopes(t,s),r=a.get(e);if(r)return r;let l=new Set;e.forEach(h=>{t&&(l.add(t),h.forEach(d=>ce(l,t,d))),h.forEach(d=>ce(l,n,d)),h.forEach(d=>ce(l,bt[o]||{},d)),h.forEach(d=>ce(l,B,d)),h.forEach(d=>ce(l,Ae,d))});let c=Array.from(l);return c.length===0&&c.push(Object.create(null)),io.has(e)&&a.set(e,c),c}chartOptionScopes(){let{options:t,type:e}=this;return[t,bt[e]||{},B.datasets[e]||{},{type:e},B,Ae]}resolveNamedOptions(t,e,s,n=[""]){let o={$shared:!0},{resolver:a,subPrefixes:r}=Cn(this._resolverCache,t,n),l=a;if(ol(a,e)){o.$shared=!1,s=lt(s)?s():s;let c=this.createResolver(t,s,r);l=Dt(a,s,c)}for(let c of e)o[c]=l[c];return o}createResolver(t,e,s=[""],n){let{resolver:o}=Cn(this._resolverCache,t,s);return O(e)?Dt(o,e,void 0,n):o}};function Cn(i,t,e){let s=i.get(t);s||(s=new Map,i.set(t,s));let n=e.join(),o=s.get(n);return o||(o={resolver:Le(t,e),subPrefixes:e.filter(r=>!r.toLowerCase().includes("hover"))},s.set(n,o)),o}var nl=i=>O(i)&&Object.getOwnPropertyNames(i).some(t=>lt(i[t]));function ol(i,t){let{isScriptable:e,isIndexable:s}=Ti(i);for(let n of t){let o=e(n),a=s(n),r=(a||o)&&i[n];if(o&&(lt(r)||nl(r))||a&&H(r))return!0}return!1}var al="4.5.1",rl=["top","bottom","left","right","chartArea"];function On(i,t){return i==="top"||i==="bottom"||rl.indexOf(i)===-1&&t==="x"}function An(i,t){return function(e,s){return e[i]===s[i]?e[t]-s[t]:e[i]-s[i]}}function Tn(i){let t=i.chart,e=t.options.animation;t.notifyPlugins("afterRender"),I(e&&e.onComplete,[i],t)}function ll(i){let t=i.chart,e=t.options.animation;I(e&&e.onProgress,[i],t)}function so(i){return Ee()&&typeof i=="string"?i=document.getElementById(i):i&&i.length&&(i=i[0]),i&&i.canvas&&(i=i.canvas),i}var Ne={},Rn=i=>{let t=so(i);return Object.values(Ne).filter(e=>e.canvas===t).pop()};function cl(i,t,e){let s=Object.keys(i);for(let n of s){let o=+n;if(o>=t){let a=i[n];delete i[n],(e>0||o>t)&&(i[o+e]=a)}}}function hl(i,t,e,s){return!e||i.type==="mouseout"?null:s?t:i}var Yt=class{static defaults=B;static instances=Ne;static overrides=bt;static registry=ot;static version=al;static getChart=Rn;static register(...t){ot.add(...t),Ln()}static unregister(...t){ot.remove(...t),Ln()}constructor(t,e){let s=this.config=new as(e),n=so(t),o=Rn(n);if(o)throw new Error("Canvas is already in use. Chart with ID '"+o.id+"' must be destroyed before the canvas with ID '"+o.canvas.id+"' can be reused.");let a=s.createResolver(s.chartOptionScopes(),this.getContext());this.platform=new(s.platform||Tr(n)),this.platform.updateConfig(s);let r=this.platform.acquireContext(n,a.aspectRatio),l=r&&r.canvas,c=l&&l.height,h=l&&l.width;if(this.id=Ds(),this.ctx=r,this.canvas=l,this.width=h,this.height=c,this._options=a,this._aspectRatio=this.aspectRatio,this._layers=[],this._metasets=[],this._stacks=void 0,this.boxes=[],this.currentDevicePixelRatio=void 0,this.chartArea=void 0,this._active=[],this._lastEvent=void 0,this._listeners={},this._responsiveListeners=void 0,this._sortedMetasets=[],this.scales={},this._plugins=new ss,this.$proxies={},this._hiddenIndices={},this.attached=!1,this._animationsDisabled=void 0,this.$context=void 0,this._doResize=Hs(d=>this.update(d),a.resizeDelay||0),this._dataChanges=[],Ne[this.id]=this,!r||!l){console.error("Failed to create chart: can't acquire context from the given item");return}ht.listen(this,"complete",Tn),ht.listen(this,"progress",ll),this._initialize(),this.attached&&this.update()}get aspectRatio(){let{options:{aspectRatio:t,maintainAspectRatio:e},width:s,height:n,_aspectRatio:o}=this;return T(t)?e&&o?o:n?s/n:null:t}get data(){return this.config.data}set data(t){this.config.data=t}get options(){return this._options}set options(t){this.config.options=t}get registry(){return ot}_initialize(){return this.notifyPlugins("beforeInit"),this.options.responsive?this.resize():Ei(this,this.options.devicePixelRatio),this.bindEvents(),this.notifyPlugins("afterInit"),this}clear(){return Ci(this.canvas,this.ctx),this}stop(){return ht.stop(this),this}resize(t,e){ht.running(this)?this._resizeBeforeDraw={width:t,height:e}:this._resize(t,e)}_resize(t,e){let s=this.options,n=this.canvas,o=s.maintainAspectRatio&&this.aspectRatio,a=this.platform.getMaximumSize(n,t,e,o),r=s.devicePixelRatio||this.platform.getDevicePixelRatio(),l=this.width?"resize":"attach";this.width=a.width,this.height=a.height,this._aspectRatio=this.aspectRatio,Ei(this,r,!0)&&(this.notifyPlugins("resize",{size:a}),I(s.onResize,[this,a],this),this.attached&&this._doResize(l)&&this.render())}ensureScalesHaveIDs(){let e=this.options.scales||{};R(e,(s,n)=>{s.id=n})}buildOrUpdateScales(){let t=this.options,e=t.scales,s=this.scales,n=Object.keys(s).reduce((a,r)=>(a[r]=!1,a),{}),o=[];e&&(o=o.concat(Object.keys(e).map(a=>{let r=e[a],l=os(a,r),c=l==="r",h=l==="x";return{options:r,dposition:c?"chartArea":h?"bottom":"left",dtype:c?"radialLinear":h?"category":"linear"}}))),R(o,a=>{let r=a.options,l=r.id,c=os(l,r),h=P(r.type,a.dtype);(r.position===void 0||On(r.position,c)!==On(a.dposition))&&(r.position=a.dposition),n[l]=!0;let d=null;if(l in s&&s[l].type===h)d=s[l];else{let u=ot.getScale(h);d=new u({id:l,type:h,ctx:this.ctx,chart:this}),s[d.id]=d}d.init(r,t)}),R(n,(a,r)=>{a||delete s[r]}),R(s,a=>{vt.configure(this,a,a.options),vt.addBox(this,a)})}_updateMetasets(){let t=this._metasets,e=this.data.datasets.length,s=t.length;if(t.sort((n,o)=>n.index-o.index),s>e){for(let n=e;n<s;++n)this._destroyDatasetMeta(n);t.splice(e,s-e)}this._sortedMetasets=t.slice(0).sort(An("order","index"))}_removeUnreferencedMetasets(){let{_metasets:t,data:{datasets:e}}=this;t.length>e.length&&delete this._stacks,t.forEach((s,n)=>{e.filter(o=>o===s._dataset).length===0&&this._destroyDatasetMeta(n)})}buildOrUpdateControllers(){let t=[],e=this.data.datasets,s,n;for(this._removeUnreferencedMetasets(),s=0,n=e.length;s<n;s++){let o=e[s],a=this.getDatasetMeta(s),r=o.type||this.config.type;if(a.type&&a.type!==r&&(this._destroyDatasetMeta(s),a=this.getDatasetMeta(s)),a.type=r,a.indexAxis=o.indexAxis||ns(r,this.options),a.order=o.order||0,a.index=s,a.label=""+o.label,a.visible=this.isDatasetVisible(s),a.controller)a.controller.updateIndex(s),a.controller.linkScales();else{let l=ot.getController(r),{datasetElementType:c,dataElementType:h}=B.datasets[r];Object.assign(l,{dataElementType:ot.getElement(h),datasetElementType:c&&ot.getElement(c)}),a.controller=new l(this,s),t.push(a.controller)}}return this._updateMetasets(),t}_resetElements(){R(this.data.datasets,(t,e)=>{this.getDatasetMeta(e).controller.reset()},this)}reset(){this._resetElements(),this.notifyPlugins("reset")}update(t){let e=this.config;e.update();let s=this._options=e.createResolver(e.chartOptionScopes(),this.getContext()),n=this._animationsDisabled=!s.animation;if(this._updateScales(),this._checkEventBindings(),this._updateHiddenIndices(),this._plugins.invalidate(),this.notifyPlugins("beforeUpdate",{mode:t,cancelable:!0})===!1)return;let o=this.buildOrUpdateControllers();this.notifyPlugins("beforeElementsUpdate");let a=0;for(let c=0,h=this.data.datasets.length;c<h;c++){let{controller:d}=this.getDatasetMeta(c),u=!n&&o.indexOf(d)===-1;d.buildOrUpdateElements(u),a=Math.max(+d.getMaxOverflow(),a)}a=this._minPadding=s.layout.autoPadding?a:0,this._updateLayout(a),n||R(o,c=>{c.reset()}),this._updateDatasets(t),this.notifyPlugins("afterUpdate",{mode:t}),this._layers.sort(An("z","_idx"));let{_active:r,_lastEvent:l}=this;l?this._eventHandler(l,!0):r.length&&this._updateHoverStyles(r,r,!0),this.render()}_updateScales(){R(this.scales,t=>{vt.removeBox(this,t)}),this.ensureScalesHaveIDs(),this.buildOrUpdateScales()}_checkEventBindings(){let t=this.options,e=new Set(Object.keys(this._listeners)),s=new Set(t.events);(!pi(e,s)||!!this._responsiveListeners!==t.responsive)&&(this.unbindEvents(),this.bindEvents())}_updateHiddenIndices(){let{_hiddenIndices:t}=this,e=this._getUniformDataChanges()||[];for(let{method:s,start:n,count:o}of e){let a=s==="_removeElements"?-o:o;cl(t,n,a)}}_getUniformDataChanges(){let t=this._dataChanges;if(!t||!t.length)return;this._dataChanges=[];let e=this.data.datasets.length,s=o=>new Set(t.filter(a=>a[0]===o).map((a,r)=>r+","+a.splice(1).join(","))),n=s(0);for(let o=1;o<e;o++)if(!pi(n,s(o)))return;return Array.from(n).map(o=>o.split(",")).map(o=>({method:o[1],start:+o[2],count:+o[3]}))}_updateLayout(t){if(this.notifyPlugins("beforeLayout",{cancelable:!0})===!1)return;vt.update(this,this.width,this.height,t);let e=this.chartArea,s=e.width<=0||e.height<=0;this._layers=[],R(this.boxes,n=>{s&&n.position==="chartArea"||(n.configure&&n.configure(),this._layers.push(...n._layers()))},this),this._layers.forEach((n,o)=>{n._idx=o}),this.notifyPlugins("afterLayout")}_updateDatasets(t){if(this.notifyPlugins("beforeDatasetsUpdate",{mode:t,cancelable:!0})!==!1){for(let e=0,s=this.data.datasets.length;e<s;++e)this.getDatasetMeta(e).controller.configure();for(let e=0,s=this.data.datasets.length;e<s;++e)this._updateDataset(e,lt(t)?t({datasetIndex:e}):t);this.notifyPlugins("afterDatasetsUpdate",{mode:t})}}_updateDataset(t,e){let s=this.getDatasetMeta(t),n={meta:s,index:t,mode:e,cancelable:!0};this.notifyPlugins("beforeDatasetUpdate",n)!==!1&&(s.controller._update(e),n.cancelable=!1,this.notifyPlugins("afterDatasetUpdate",n))}render(){this.notifyPlugins("beforeRender",{cancelable:!0})!==!1&&(ht.has(this)?this.attached&&!ht.running(this)&&ht.start(this):(this.draw(),Tn({chart:this})))}draw(){let t;if(this._resizeBeforeDraw){let{width:s,height:n}=this._resizeBeforeDraw;this._resizeBeforeDraw=null,this._resize(s,n)}if(this.clear(),this.width<=0||this.height<=0||this.notifyPlugins("beforeDraw",{cancelable:!0})===!1)return;let e=this._layers;for(t=0;t<e.length&&e[t].z<=0;++t)e[t].draw(this.chartArea);for(this._drawDatasets();t<e.length;++t)e[t].draw(this.chartArea);this.notifyPlugins("afterDraw")}_getSortedDatasetMetas(t){let e=this._sortedMetasets,s=[],n,o;for(n=0,o=e.length;n<o;++n){let a=e[n];(!t||a.visible)&&s.push(a)}return s}getSortedVisibleDatasetMetas(){return this._getSortedDatasetMetas(!0)}_drawDatasets(){if(this.notifyPlugins("beforeDatasetsDraw",{cancelable:!0})===!1)return;let t=this.getSortedVisibleDatasetMetas();for(let e=t.length-1;e>=0;--e)this._drawDataset(t[e]);this.notifyPlugins("afterDatasetsDraw")}_drawDataset(t){let e=this.ctx,s={meta:t,index:t.index,cancelable:!0},n=Hi(this,t);this.notifyPlugins("beforeDatasetDraw",s)!==!1&&(n&&te(e,n),t.controller.draw(),n&&ee(e),s.cancelable=!1,this.notifyPlugins("afterDatasetDraw",s))}isPointInArea(t){return zt(t,this.chartArea,this._minPadding)}getElementsAtEventForMode(t,e,s,n){let o=ur.modes[e];return typeof o=="function"?o(this,t,s,n):[]}getDatasetMeta(t){let e=this.data.datasets[t],s=this._metasets,n=s.filter(o=>o&&o._dataset===e).pop();return n||(n={type:null,data:[],dataset:null,controller:null,hidden:null,xAxisID:null,yAxisID:null,order:e&&e.order||0,index:t,_dataset:e,_parsed:[],_sorted:!1},s.push(n)),n}getContext(){return this.$context||(this.$context=_t(null,{chart:this,type:"chart"}))}getVisibleDatasetCount(){return this.getSortedVisibleDatasetMetas().length}isDatasetVisible(t){let e=this.data.datasets[t];if(!e)return!1;let s=this.getDatasetMeta(t);return typeof s.hidden=="boolean"?!s.hidden:!e.hidden}setDatasetVisibility(t,e){let s=this.getDatasetMeta(t);s.hidden=!e}toggleDataVisibility(t){this._hiddenIndices[t]=!this._hiddenIndices[t]}getDataVisibility(t){return!this._hiddenIndices[t]}_updateVisibility(t,e,s){let n=s?"show":"hide",o=this.getDatasetMeta(t),a=o.controller._resolveAnimations(void 0,n);Wt(e)?(o.data[e].hidden=!s,this.update()):(this.setDatasetVisibility(t,s),a.update(o,{visible:s}),this.update(r=>r.datasetIndex===t?n:void 0))}hide(t,e){this._updateVisibility(t,e,!1)}show(t,e){this._updateVisibility(t,e,!0)}_destroyDatasetMeta(t){let e=this._metasets[t];e&&e.controller&&e.controller._destroy(),delete this._metasets[t]}_stop(){let t,e;for(this.stop(),ht.remove(this),t=0,e=this.data.datasets.length;t<e;++t)this._destroyDatasetMeta(t)}destroy(){this.notifyPlugins("beforeDestroy");let{canvas:t,ctx:e}=this;this._stop(),this.config.clearCache(),t&&(this.unbindEvents(),Ci(t,e),this.platform.releaseContext(e),this.canvas=null,this.ctx=null),delete Ne[this.id],this.notifyPlugins("afterDestroy")}toBase64Image(...t){return this.canvas.toDataURL(...t)}bindEvents(){this.bindUserEvents(),this.options.responsive?this.bindResponsiveEvents():this.attached=!0}bindUserEvents(){let t=this._listeners,e=this.platform,s=(o,a)=>{e.addEventListener(this,o,a),t[o]=a},n=(o,a,r)=>{o.offsetX=a,o.offsetY=r,this._eventHandler(o)};R(this.options.events,o=>s(o,n))}bindResponsiveEvents(){this._responsiveListeners||(this._responsiveListeners={});let t=this._responsiveListeners,e=this.platform,s=(l,c)=>{e.addEventListener(this,l,c),t[l]=c},n=(l,c)=>{t[l]&&(e.removeEventListener(this,l,c),delete t[l])},o=(l,c)=>{this.canvas&&this.resize(l,c)},a,r=()=>{n("attach",r),this.attached=!0,this.resize(),s("resize",o),s("detach",a)};a=()=>{this.attached=!1,n("resize",o),this._stop(),this._resize(0,0),s("attach",r)},e.isAttached(this.canvas)?r():a()}unbindEvents(){R(this._listeners,(t,e)=>{this.platform.removeEventListener(this,e,t)}),this._listeners={},R(this._responsiveListeners,(t,e)=>{this.platform.removeEventListener(this,e,t)}),this._responsiveListeners=void 0}updateHoverStyle(t,e,s){let n=s?"set":"remove",o,a,r,l;for(e==="dataset"&&(o=this.getDatasetMeta(t[0].datasetIndex),o.controller["_"+n+"DatasetHoverStyle"]()),r=0,l=t.length;r<l;++r){a=t[r];let c=a&&this.getDatasetMeta(a.datasetIndex).controller;c&&c[n+"HoverStyle"](a.element,a.datasetIndex,a.index)}}getActiveElements(){return this._active||[]}setActiveElements(t){let e=this._active||[],s=t.map(({datasetIndex:o,index:a})=>{let r=this.getDatasetMeta(o);if(!r)throw new Error("No dataset found at index "+o);return{datasetIndex:o,element:r.data[a],index:a}});!Zt(s,e)&&(this._active=s,this._lastEvent=null,this._updateHoverStyles(s,e))}notifyPlugins(t,e,s){return this._plugins.notify(this,t,e,s)}isPluginEnabled(t){return this._plugins._cache.filter(e=>e.plugin.id===t).length===1}_updateHoverStyles(t,e,s){let n=this.options.hover,o=(l,c)=>l.filter(h=>!c.some(d=>h.datasetIndex===d.datasetIndex&&h.index===d.index)),a=o(e,t),r=s?t:o(t,e);a.length&&this.updateHoverStyle(a,n.mode,!1),r.length&&n.mode&&this.updateHoverStyle(r,n.mode,!0)}_eventHandler(t,e){let s={event:t,replay:e,cancelable:!0,inChartArea:this.isPointInArea(t)},n=a=>(a.options.events||this.options.events).includes(t.native.type);if(this.notifyPlugins("beforeEvent",s,n)===!1)return;let o=this._handleEvent(t,e,s.inChartArea);return s.cancelable=!1,this.notifyPlugins("afterEvent",s,n),(o||s.changed)&&this.render(),this}_handleEvent(t,e,s){let{_active:n=[],options:o}=this,a=e,r=this._getActiveElements(t,n,s,a),l=As(t),c=hl(t,this._lastEvent,s,l);s&&(this._lastEvent=null,I(o.onHover,[t,r,this],this),l&&I(o.onClick,[t,r,this],this));let h=!Zt(r,n);return(h||e)&&(this._active=r,this._updateHoverStyles(r,n,e)),this._lastEvent=c,h}_getActiveElements(t,e,s,n){if(t.type==="mouseout")return[];if(!s)return e;let o=this.options.hover;return this.getElementsAtEventForMode(t,o.mode,o,n)}};function Ln(){return R(Yt.instances,i=>i._plugins.invalidate())}function dl(i,t,e){let{startAngle:s,x:n,y:o,outerRadius:a,innerRadius:r,options:l}=t,{borderWidth:c,borderJoinStyle:h}=l,d=Math.min(c/a,X(s-e));if(i.beginPath(),i.arc(n,o,a-c/2,s+d/2,e-d/2),r>0){let u=Math.min(c/r,X(s-e));i.arc(n,o,r+c/2,e-u/2,s+u/2,!0)}else{let u=Math.min(c/2,a*X(s-e));if(h==="round")i.arc(n,o,u,e-E/2,s+E/2,!0);else if(h==="bevel"){let f=2*u*u,p=-f*Math.cos(e+E/2)+n,g=-f*Math.sin(e+E/2)+o,m=f*Math.cos(s+E/2)+n,b=f*Math.sin(s+E/2)+o;i.lineTo(p,g),i.lineTo(m,b)}}i.closePath(),i.moveTo(0,0),i.rect(0,0,i.canvas.width,i.canvas.height),i.clip("evenodd")}function ul(i,t,e){let{startAngle:s,pixelMargin:n,x:o,y:a,outerRadius:r,innerRadius:l}=t,c=n/r;i.beginPath(),i.arc(o,a,r,s-c,e+c),l>n?(c=n/l,i.arc(o,a,l,e+c,s-c,!0)):i.arc(o,a,n,e+V,s-V),i.closePath(),i.clip()}function fl(i){return Re(i,["outerStart","outerEnd","innerStart","innerEnd"])}function gl(i,t,e,s){let n=fl(i.options.borderRadius),o=(e-t)/2,a=Math.min(o,s*t/2),r=l=>{let c=(e-Math.min(o,l))*s/2;return $(l,0,Math.min(o,c))};return{outerStart:r(n.outerStart),outerEnd:r(n.outerEnd),innerStart:$(n.innerStart,0,a),innerEnd:$(n.innerEnd,0,a)}}function Nt(i,t,e,s){return{x:e+i*Math.cos(t),y:s+i*Math.sin(t)}}function qe(i,t,e,s,n,o){let{x:a,y:r,startAngle:l,pixelMargin:c,innerRadius:h}=t,d=Math.max(t.outerRadius+s+e-c,0),u=h>0?h+s+e+c:0,f=0,p=n-l;if(s){let L=h>0?h-s:0,F=d>0?d-s:0,W=(L+F)/2,Q=W!==0?p*W/(W+s):p;f=(p-Q)/2}let g=Math.max(.001,p*d-e/E)/d,m=(p-g)/2,b=l+m+f,x=n-m-f,{outerStart:y,outerEnd:v,innerStart:_,innerEnd:S}=gl(t,u,d,x-b),w=d-y,M=d-v,k=b+y/w,C=x-v/M,D=u+_,A=u+S,N=b+_/D,G=x-S/A;if(i.beginPath(),o){let L=(k+C)/2;if(i.arc(a,r,d,k,L),i.arc(a,r,d,L,C),v>0){let j=Nt(M,C,a,r);i.arc(j.x,j.y,v,C,x+V)}let F=Nt(A,x,a,r);if(i.lineTo(F.x,F.y),S>0){let j=Nt(A,G,a,r);i.arc(j.x,j.y,S,x+V,G+Math.PI)}let W=(x-S/u+(b+_/u))/2;if(i.arc(a,r,u,x-S/u,W,!0),i.arc(a,r,u,W,b+_/u,!0),_>0){let j=Nt(D,N,a,r);i.arc(j.x,j.y,_,N+Math.PI,b-V)}let Q=Nt(w,b,a,r);if(i.lineTo(Q.x,Q.y),y>0){let j=Nt(w,k,a,r);i.arc(j.x,j.y,y,b-V,k)}}else{i.moveTo(a,r);let L=Math.cos(k)*d+a,F=Math.sin(k)*d+r;i.lineTo(L,F);let W=Math.cos(C)*d+a,Q=Math.sin(C)*d+r;i.lineTo(W,Q)}i.closePath()}function pl(i,t,e,s,n){let{fullCircles:o,startAngle:a,circumference:r}=t,l=t.endAngle;if(o){qe(i,t,e,s,l,n);for(let c=0;c<o;++c)i.fill();isNaN(r)||(l=a+(r%z||z))}return qe(i,t,e,s,l,n),i.fill(),l}function ml(i,t,e,s,n){let{fullCircles:o,startAngle:a,circumference:r,options:l}=t,{borderWidth:c,borderJoinStyle:h,borderDash:d,borderDashOffset:u,borderRadius:f}=l,p=l.borderAlign==="inner";if(!c)return;i.setLineDash(d||[]),i.lineDashOffset=u,p?(i.lineWidth=c*2,i.lineJoin=h||"round"):(i.lineWidth=c,i.lineJoin=h||"bevel");let g=t.endAngle;if(o){qe(i,t,e,s,g,n);for(let m=0;m<o;++m)i.stroke();isNaN(r)||(g=a+(r%z||z))}p&&ul(i,t,g),l.selfJoin&&g-a>=E&&f===0&&h!=="miter"&&dl(i,t,g),o||(qe(i,t,e,s,g,n),i.stroke())}var Ge=class extends at{static id="arc";static defaults={borderAlign:"center",borderColor:"#fff",borderDash:[],borderDashOffset:0,borderJoinStyle:void 0,borderRadius:0,borderWidth:2,offset:0,spacing:0,angle:void 0,circular:!0,selfJoin:!1};static defaultRoutes={backgroundColor:"backgroundColor"};static descriptors={_scriptable:!0,_indexable:t=>t!=="borderDash"};circumference;endAngle;fullCircles;innerRadius;outerRadius;pixelMargin;startAngle;constructor(t){super(),this.options=void 0,this.circumference=void 0,this.startAngle=void 0,this.endAngle=void 0,this.innerRadius=void 0,this.outerRadius=void 0,this.pixelMargin=0,this.fullCircles=0,t&&Object.assign(this,t)}inRange(t,e,s){let n=this.getProps(["x","y"],s),{angle:o,distance:a}=xi(n,{x:t,y:e}),{startAngle:r,endAngle:l,innerRadius:c,outerRadius:h,circumference:d}=this.getProps(["startAngle","endAngle","innerRadius","outerRadius","circumference"],s),u=(this.options.spacing+this.options.borderWidth)/2,f=P(d,l-r),p=Vt(o,r,l)&&r!==l,g=f>=z||p,m=st(a,c+u,h+u);return g&&m}getCenterPoint(t){let{x:e,y:s,startAngle:n,endAngle:o,innerRadius:a,outerRadius:r}=this.getProps(["x","y","startAngle","endAngle","innerRadius","outerRadius"],t),{offset:l,spacing:c}=this.options,h=(n+o)/2,d=(a+r+c+l)/2;return{x:e+Math.cos(h)*d,y:s+Math.sin(h)*d}}tooltipPosition(t){return this.getCenterPoint(t)}draw(t){let{options:e,circumference:s}=this,n=(e.offset||0)/4,o=(e.spacing||0)/2,a=e.circular;if(this.pixelMargin=e.borderAlign==="inner"?.33:0,this.fullCircles=s>z?Math.floor(s/z):0,s===0||this.innerRadius<0||this.outerRadius<0)return;t.save();let r=(this.startAngle+this.endAngle)/2;t.translate(Math.cos(r)*n,Math.sin(r)*n);let l=1-Math.sin(Math.min(E,s||0)),c=n*l;t.fillStyle=e.backgroundColor,t.strokeStyle=e.borderColor,pl(t,this,c,o,a),ml(t,this,c,o,a),t.restore()}};function no(i,t,e=t){i.lineCap=P(e.borderCapStyle,t.borderCapStyle),i.setLineDash(P(e.borderDash,t.borderDash)),i.lineDashOffset=P(e.borderDashOffset,t.borderDashOffset),i.lineJoin=P(e.borderJoinStyle,t.borderJoinStyle),i.lineWidth=P(e.borderWidth,t.borderWidth),i.strokeStyle=P(e.borderColor,t.borderColor)}function bl(i,t,e){i.lineTo(e.x,e.y)}function xl(i){return i.stepped?Ys:i.tension||i.cubicInterpolationMode==="monotone"?Xs:bl}function oo(i,t,e={}){let s=i.length,{start:n=0,end:o=s-1}=e,{start:a,end:r}=t,l=Math.max(n,a),c=Math.min(o,r),h=n<a&&o<a||n>r&&o>r;return{count:s,start:l,loop:t.loop,ilen:c<l&&!h?s+c-l:c-l}}function _l(i,t,e,s){let{points:n,options:o}=t,{count:a,start:r,loop:l,ilen:c}=oo(n,e,s),h=xl(o),{move:d=!0,reverse:u}=s||{},f,p,g;for(f=0;f<=c;++f)p=n[(r+(u?c-f:f))%a],!p.skip&&(d?(i.moveTo(p.x,p.y),d=!1):h(i,g,p,u,o.stepped),g=p);return l&&(p=n[(r+(u?c:0))%a],h(i,g,p,u,o.stepped)),!!l}function yl(i,t,e,s){let n=t.points,{count:o,start:a,ilen:r}=oo(n,e,s),{move:l=!0,reverse:c}=s||{},h=0,d=0,u,f,p,g,m,b,x=v=>(a+(c?r-v:v))%o,y=()=>{g!==m&&(i.lineTo(h,m),i.lineTo(h,g),i.lineTo(h,b))};for(l&&(f=n[x(0)],i.moveTo(f.x,f.y)),u=0;u<=r;++u){if(f=n[x(u)],f.skip)continue;let v=f.x,_=f.y,S=v|0;S===p?(_<g?g=_:_>m&&(m=_),h=(d*h+v)/++d):(y(),i.lineTo(v,_),p=S,d=0,g=m=_),b=_}y()}function rs(i){let t=i.options,e=t.borderDash&&t.borderDash.length;return!i._decimated&&!i._loop&&!t.tension&&t.cubicInterpolationMode!=="monotone"&&!t.stepped&&!e?yl:_l}function vl(i){return i.stepped?en:i.tension||i.cubicInterpolationMode==="monotone"?sn:gt}function Ml(i,t,e,s){let n=t._path;n||(n=t._path=new Path2D,t.path(n,e,s)&&n.closePath()),no(i,t.options),i.stroke(n)}function Sl(i,t,e,s){let{segments:n,options:o}=t,a=rs(t);for(let r of n)no(i,o,r.style),i.beginPath(),a(i,t,r,{start:e,end:e+s-1})&&i.closePath(),i.stroke()}var wl=typeof Path2D=="function";function kl(i,t,e,s){wl&&!t.options.segment?Ml(i,t,e,s):Sl(i,t,e,s)}var At=class extends at{static id="line";static defaults={borderCapStyle:"butt",borderDash:[],borderDashOffset:0,borderJoinStyle:"miter",borderWidth:3,capBezierPoints:!0,cubicInterpolationMode:"default",fill:!1,spanGaps:!1,stepped:!1,tension:0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};static descriptors={_scriptable:!0,_indexable:t=>t!=="borderDash"&&t!=="fill"};constructor(t){super(),this.animated=!0,this.options=void 0,this._chart=void 0,this._loop=void 0,this._fullLoop=void 0,this._path=void 0,this._points=void 0,this._segments=void 0,this._decimated=!1,this._pointsUpdated=!1,this._datasetIndex=void 0,t&&Object.assign(this,t)}updateControlPoints(t,e){let s=this.options;if((s.tension||s.cubicInterpolationMode==="monotone")&&!s.stepped&&!this._pointsUpdated){let n=s.spanGaps?this._loop:this._fullLoop;Zs(this._points,s,t,n,e),this._pointsUpdated=!0}}set points(t){this._points=t,delete this._segments,delete this._path,this._pointsUpdated=!1}get points(){return this._points}get segments(){return this._segments||(this._segments=on(this,this.options.segment))}first(){let t=this.segments,e=this.points;return t.length&&e[t[0].start]}last(){let t=this.segments,e=this.points,s=t.length;return s&&e[t[s-1].end]}interpolate(t,e){let s=this.options,n=t[e],o=this.points,a=Wi(this,{property:e,start:n,end:n});if(!a.length)return;let r=[],l=vl(s),c,h;for(c=0,h=a.length;c<h;++c){let{start:d,end:u}=a[c],f=o[d],p=o[u];if(f===p){r.push(f);continue}let g=Math.abs((n-f[e])/(p[e]-f[e])),m=l(f,p,g,s.stepped);m[e]=t[e],r.push(m)}return r.length===1?r[0]:r}pathSegment(t,e,s){return rs(this)(t,this,e,s)}path(t,e,s){let n=this.segments,o=rs(this),a=this._loop;e=e||0,s=s||this.points.length-e;for(let r of n)a&=o(t,this,r,{start:e,end:e+s-1});return!!a}draw(t,e,s,n){let o=this.options||{};(this.points||[]).length&&o.borderWidth&&(t.save(),kl(t,this,s,n),t.restore()),this.animated&&(this._pointsUpdated=!1,this._path=void 0)}};function En(i,t,e,s){let n=i.options,{[e]:o}=i.getProps([e],s);return Math.abs(t-o)<n.radius+n.hitRadius}var Je=class extends at{static id="point";parsed;skip;stop;static defaults={borderWidth:1,hitRadius:1,hoverBorderWidth:1,hoverRadius:4,pointStyle:"circle",radius:3,rotation:0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};constructor(t){super(),this.options=void 0,this.parsed=void 0,this.skip=void 0,this.stop=void 0,t&&Object.assign(this,t)}inRange(t,e,s){let n=this.options,{x:o,y:a}=this.getProps(["x","y"],s);return Math.pow(t-o,2)+Math.pow(e-a,2)<Math.pow(n.hitRadius+n.radius,2)}inXRange(t,e){return En(this,t,"x",e)}inYRange(t,e){return En(this,t,"y",e)}getCenterPoint(t){let{x:e,y:s}=this.getProps(["x","y"],t);return{x:e,y:s}}size(t){t=t||this.options||{};let e=t.radius||0;e=Math.max(e,e&&t.hoverRadius||0);let s=e&&t.borderWidth||0;return(e+s)*2}draw(t,e){let s=this.options;this.skip||s.radius<.1||!zt(this,e,this.size(s)/2)||(t.strokeStyle=s.borderColor,t.lineWidth=s.borderWidth,t.fillStyle=s.backgroundColor,Te(t,s,this.x,this.y))}getRange(){let t=this.options||{};return t.radius+t.hitRadius}};function ao(i,t){let{x:e,y:s,base:n,width:o,height:a}=i.getProps(["x","y","base","width","height"],t),r,l,c,h,d;return i.horizontal?(d=a/2,r=Math.min(e,n),l=Math.max(e,n),c=s-d,h=s+d):(d=o/2,r=e-d,l=e+d,c=Math.min(s,n),h=Math.max(s,n)),{left:r,top:c,right:l,bottom:h}}function Mt(i,t,e,s){return i?0:$(t,e,s)}function Pl(i,t,e){let s=i.options.borderWidth,n=i.borderSkipped,o=Ai(s);return{t:Mt(n.top,o.top,0,e),r:Mt(n.right,o.right,0,t),b:Mt(n.bottom,o.bottom,0,e),l:Mt(n.left,o.left,0,t)}}function Dl(i,t,e){let{enableBorderRadius:s}=i.getProps(["enableBorderRadius"]),n=i.options.borderRadius,o=Ct(n),a=Math.min(t,e),r=i.borderSkipped,l=s||O(n);return{topLeft:Mt(!l||r.top||r.left,o.topLeft,0,a),topRight:Mt(!l||r.top||r.right,o.topRight,0,a),bottomLeft:Mt(!l||r.bottom||r.left,o.bottomLeft,0,a),bottomRight:Mt(!l||r.bottom||r.right,o.bottomRight,0,a)}}function Cl(i){let t=ao(i),e=t.right-t.left,s=t.bottom-t.top,n=Pl(i,e/2,s/2),o=Dl(i,e/2,s/2);return{outer:{x:t.left,y:t.top,w:e,h:s,radius:o},inner:{x:t.left+n.l,y:t.top+n.t,w:e-n.l-n.r,h:s-n.t-n.b,radius:{topLeft:Math.max(0,o.topLeft-Math.max(n.t,n.l)),topRight:Math.max(0,o.topRight-Math.max(n.t,n.r)),bottomLeft:Math.max(0,o.bottomLeft-Math.max(n.b,n.l)),bottomRight:Math.max(0,o.bottomRight-Math.max(n.b,n.r))}}}}function Ki(i,t,e,s){let n=t===null,o=e===null,r=i&&!(n&&o)&&ao(i,s);return r&&(n||st(t,r.left,r.right))&&(o||st(e,r.top,r.bottom))}function Ol(i){return i.topLeft||i.topRight||i.bottomLeft||i.bottomRight}function Al(i,t){i.rect(t.x,t.y,t.w,t.h)}function qi(i,t,e={}){let s=i.x!==e.x?-t:0,n=i.y!==e.y?-t:0,o=(i.x+i.w!==e.x+e.w?t:0)-s,a=(i.y+i.h!==e.y+e.h?t:0)-n;return{x:i.x+s,y:i.y+n,w:i.w+o,h:i.h+a,radius:i.radius}}var Ze=class extends at{static id="bar";static defaults={borderSkipped:"start",borderWidth:0,borderRadius:0,inflateAmount:"auto",pointStyle:void 0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};constructor(t){super(),this.options=void 0,this.horizontal=void 0,this.base=void 0,this.width=void 0,this.height=void 0,this.inflateAmount=void 0,t&&Object.assign(this,t)}draw(t){let{inflateAmount:e,options:{borderColor:s,backgroundColor:n}}=this,{inner:o,outer:a}=Cl(this),r=Ol(a.radius)?se:Al;t.save(),(a.w!==o.w||a.h!==o.h)&&(t.beginPath(),r(t,qi(a,e,o)),t.clip(),r(t,qi(o,-e,a)),t.fillStyle=s,t.fill("evenodd")),t.beginPath(),r(t,qi(o,e)),t.fillStyle=n,t.fill(),t.restore()}inRange(t,e,s){return Ki(this,t,e,s)}inXRange(t,e){return Ki(this,t,null,e)}inYRange(t,e){return Ki(this,null,t,e)}getCenterPoint(t){let{x:e,y:s,base:n,horizontal:o}=this.getProps(["x","y","base","horizontal"],t);return{x:o?(e+n)/2:e,y:o?s:(s+n)/2}}getRange(t){return t==="x"?this.width/2:this.height/2}};function Tl(i,t,e){let s=i.segments,n=i.points,o=t.points,a=[];for(let r of s){let{start:l,end:c}=r;c=ni(l,c,n);let h=ls(e,n[l],n[c],r.loop);if(!t.segments){a.push({source:r,target:h,start:n[l],end:n[c]});continue}let d=Wi(t,h);for(let u of d){let f=ls(e,o[u.start],o[u.end],u.loop),p=Bi(r,n,f);for(let g of p)a.push({source:g,target:u,start:{[e]:In(h,f,"start",Math.max)},end:{[e]:In(h,f,"end",Math.min)}})}}return a}function ls(i,t,e,s){if(s)return;let n=t[i],o=e[i];return i==="angle"&&(n=X(n),o=X(o)),{property:i,start:n,end:o}}function Rl(i,t){let{x:e=null,y:s=null}=i||{},n=t.points,o=[];return t.segments.forEach(({start:a,end:r})=>{r=ni(a,r,n);let l=n[a],c=n[r];s!==null?(o.push({x:l.x,y:s}),o.push({x:c.x,y:s})):e!==null&&(o.push({x:e,y:l.y}),o.push({x:e,y:c.y}))}),o}function ni(i,t,e){for(;t>i;t--){let s=e[t];if(!isNaN(s.x)&&!isNaN(s.y))break}return t}function In(i,t,e,s){return i&&t?s(i[e],t[e]):i?i[e]:t?t[e]:0}function ro(i,t){let e=[],s=!1;return H(i)?(s=!0,e=i):e=Rl(i,t),e.length?new At({points:e,options:{tension:0},_loop:s,_fullLoop:s}):null}function Fn(i){return i&&i.fill!==!1}function Ll(i,t,e){let n=i[t].fill,o=[t],a;if(!e)return n;for(;n!==!1&&o.indexOf(n)===-1;){if(!U(n))return n;if(a=i[n],!a)return!1;if(a.visible)return n;o.push(n),n=a.fill}return!1}function El(i,t,e){let s=Bl(i);if(O(s))return isNaN(s.value)?!1:s;let n=parseFloat(s);return U(n)&&Math.floor(n)===n?Il(s[0],t,n,e):["origin","start","end","stack","shape"].indexOf(s)>=0&&s}function Il(i,t,e,s){return(i==="-"||i==="+")&&(e=t+e),e===t||e<0||e>=s?!1:e}function Fl(i,t){let e=null;return i==="start"?e=t.bottom:i==="end"?e=t.top:O(i)?e=t.getPixelForValue(i.value):t.getBasePixel&&(e=t.getBasePixel()),e}function zl(i,t,e){let s;return i==="start"?s=e:i==="end"?s=t.options.reverse?t.min:t.max:O(i)?s=i.value:s=t.getBaseValue(),s}function Bl(i){let t=i.options,e=t.fill,s=P(e&&e.target,e);return s===void 0&&(s=!!t.backgroundColor),s===!1||s===null?!1:s===!0?"origin":s}function Wl(i){let{scale:t,index:e,line:s}=i,n=[],o=s.segments,a=s.points,r=Hl(t,e);r.push(ro({x:null,y:t.bottom},s));for(let l=0;l<o.length;l++){let c=o[l];for(let h=c.start;h<=c.end;h++)Vl(n,a[h],r)}return new At({points:n,options:{}})}function Hl(i,t){let e=[],s=i.getMatchingVisibleMetas("line");for(let n=0;n<s.length;n++){let o=s[n];if(o.index===t)break;o.hidden||e.unshift(o.dataset)}return e}function Vl(i,t,e){let s=[];for(let n=0;n<e.length;n++){let o=e[n],{first:a,last:r,point:l}=Nl(o,t,"x");if(!(!l||a&&r)){if(a)s.unshift(l);else if(i.push(l),!r)break}}i.push(...s)}function Nl(i,t,e){let s=i.interpolate(t,e);if(!s)return{};let n=s[e],o=i.segments,a=i.points,r=!1,l=!1;for(let c=0;c<o.length;c++){let h=o[c],d=a[h.start][e],u=a[h.end][e];if(st(n,d,u)){r=n===d,l=n===u;break}}return{first:r,last:l,point:s}}var Qe=class{constructor(t){this.x=t.x,this.y=t.y,this.radius=t.radius}pathSegment(t,e,s){let{x:n,y:o,radius:a}=this;return e=e||{start:0,end:z},t.arc(n,o,a,e.end,e.start,!0),!s.bounds}interpolate(t){let{x:e,y:s,radius:n}=this,o=t.angle;return{x:e+Math.cos(o)*n,y:s+Math.sin(o)*n,angle:o}}};function jl(i){let{chart:t,fill:e,line:s}=i;if(U(e))return $l(t,e);if(e==="stack")return Wl(i);if(e==="shape")return!0;let n=Yl(i);return n instanceof Qe?n:ro(n,s)}function $l(i,t){let e=i.getDatasetMeta(t);return e&&i.isDatasetVisible(t)?e.dataset:null}function Yl(i){return(i.scale||{}).getPointPositionForValue?Ul(i):Xl(i)}function Xl(i){let{scale:t={},fill:e}=i,s=Fl(e,t);if(U(s)){let n=t.isHorizontal();return{x:n?s:null,y:n?null:s}}return null}function Ul(i){let{scale:t,fill:e}=i,s=t.options,n=t.getLabels().length,o=s.reverse?t.max:t.min,a=zl(e,t,o),r=[];if(s.grid.circular){let l=t.getPointPositionForValue(0,o);return new Qe({x:l.x,y:l.y,radius:t.getDistanceFromCenterForValue(a)})}for(let l=0;l<n;++l)r.push(t.getPointPositionForValue(l,a));return r}function Gi(i,t,e){let s=jl(t),{chart:n,index:o,line:a,scale:r,axis:l}=t,c=a.options,h=c.fill,d=c.backgroundColor,{above:u=d,below:f=d}=h||{},p=n.getDatasetMeta(o),g=Hi(n,p);s&&a.points.length&&(te(i,e),Kl(i,{line:a,target:s,above:u,below:f,area:e,scale:r,axis:l,clip:g}),ee(i))}function Kl(i,t){let{line:e,target:s,above:n,below:o,area:a,scale:r,clip:l}=t,c=e._loop?"angle":t.axis;i.save();let h=o;o!==n&&(c==="x"?(zn(i,s,a.top),Ji(i,{line:e,target:s,color:n,scale:r,property:c,clip:l}),i.restore(),i.save(),zn(i,s,a.bottom)):c==="y"&&(Bn(i,s,a.left),Ji(i,{line:e,target:s,color:o,scale:r,property:c,clip:l}),i.restore(),i.save(),Bn(i,s,a.right),h=n)),Ji(i,{line:e,target:s,color:h,scale:r,property:c,clip:l}),i.restore()}function zn(i,t,e){let{segments:s,points:n}=t,o=!0,a=!1;i.beginPath();for(let r of s){let{start:l,end:c}=r,h=n[l],d=n[ni(l,c,n)];o?(i.moveTo(h.x,h.y),o=!1):(i.lineTo(h.x,e),i.lineTo(h.x,h.y)),a=!!t.pathSegment(i,r,{move:a}),a?i.closePath():i.lineTo(d.x,e)}i.lineTo(t.first().x,e),i.closePath(),i.clip()}function Bn(i,t,e){let{segments:s,points:n}=t,o=!0,a=!1;i.beginPath();for(let r of s){let{start:l,end:c}=r,h=n[l],d=n[ni(l,c,n)];o?(i.moveTo(h.x,h.y),o=!1):(i.lineTo(e,h.y),i.lineTo(h.x,h.y)),a=!!t.pathSegment(i,r,{move:a}),a?i.closePath():i.lineTo(e,d.y)}i.lineTo(e,t.first().y),i.closePath(),i.clip()}function Ji(i,t){let{line:e,target:s,property:n,color:o,scale:a,clip:r}=t,l=Tl(e,s,n);for(let{source:c,target:h,start:d,end:u}of l){let{style:{backgroundColor:f=o}={}}=c,p=s!==!0;i.save(),i.fillStyle=f,ql(i,a,r,p&&ls(n,d,u)),i.beginPath();let g=!!e.pathSegment(i,c),m;if(p){g?i.closePath():Wn(i,s,u,n);let b=!!s.pathSegment(i,h,{move:g,reverse:!0});m=g&&b,m||Wn(i,s,d,n)}i.closePath(),i.fill(m?"evenodd":"nonzero"),i.restore()}}function ql(i,t,e,s){let n=t.chart.chartArea,{property:o,start:a,end:r}=s||{};if(o==="x"||o==="y"){let l,c,h,d;o==="x"?(l=a,c=n.top,h=r,d=n.bottom):(l=n.left,c=a,h=n.right,d=r),i.beginPath(),e&&(l=Math.max(l,e.left),h=Math.min(h,e.right),c=Math.max(c,e.top),d=Math.min(d,e.bottom)),i.rect(l,c,h-l,d-c),i.clip()}}function Wn(i,t,e,s){let n=t.interpolate(e,s);n&&i.lineTo(n.x,n.y)}var lo={id:"filler",afterDatasetsUpdate(i,t,e){let s=(i.data.datasets||[]).length,n=[],o,a,r,l;for(a=0;a<s;++a)o=i.getDatasetMeta(a),r=o.dataset,l=null,r&&r.options&&r instanceof At&&(l={visible:i.isDatasetVisible(a),index:a,fill:El(r,a,s),chart:i,axis:o.controller.options.indexAxis,scale:o.vScale,line:r}),o.$filler=l,n.push(l);for(a=0;a<s;++a)l=n[a],!(!l||l.fill===!1)&&(l.fill=Ll(n,a,e.propagate))},beforeDraw(i,t,e){let s=e.drawTime==="beforeDraw",n=i.getSortedVisibleDatasetMetas(),o=i.chartArea;for(let a=n.length-1;a>=0;--a){let r=n[a].$filler;r&&(r.line.updateControlPoints(o,r.axis),s&&r.fill&&Gi(i.ctx,r,o))}},beforeDatasetsDraw(i,t,e){if(e.drawTime!=="beforeDatasetsDraw")return;let s=i.getSortedVisibleDatasetMetas();for(let n=s.length-1;n>=0;--n){let o=s[n].$filler;Fn(o)&&Gi(i.ctx,o,i.chartArea)}},beforeDatasetDraw(i,t,e){let s=t.meta.$filler;!Fn(s)||e.drawTime!=="beforeDatasetDraw"||Gi(i.ctx,s,i.chartArea)},defaults:{propagate:!0,drawTime:"beforeDatasetDraw"}},Hn=(i,t)=>{let{boxHeight:e=t,boxWidth:s=t}=i;return i.usePointStyle&&(e=Math.min(e,t),s=i.pointStyleWidth||Math.min(s,t)),{boxWidth:s,boxHeight:e,itemHeight:Math.max(t,e)}},Gl=(i,t)=>i!==null&&t!==null&&i.datasetIndex===t.datasetIndex&&i.index===t.index,ti=class extends at{constructor(t){super(),this._added=!1,this.legendHitBoxes=[],this._hoveredItem=null,this.doughnutMode=!1,this.chart=t.chart,this.options=t.options,this.ctx=t.ctx,this.legendItems=void 0,this.columnSizes=void 0,this.lineWidths=void 0,this.maxHeight=void 0,this.maxWidth=void 0,this.top=void 0,this.bottom=void 0,this.left=void 0,this.right=void 0,this.height=void 0,this.width=void 0,this._margins=void 0,this.position=void 0,this.weight=void 0,this.fullSize=void 0}update(t,e,s){this.maxWidth=t,this.maxHeight=e,this._margins=s,this.setDimensions(),this.buildLabels(),this.fit()}setDimensions(){this.isHorizontal()?(this.width=this.maxWidth,this.left=this._margins.left,this.right=this.width):(this.height=this.maxHeight,this.top=this._margins.top,this.bottom=this.height)}buildLabels(){let t=this.options.labels||{},e=I(t.generateLabels,[this.chart],this)||[];t.filter&&(e=e.filter(s=>t.filter(s,this.chart.data))),t.sort&&(e=e.sort((s,n)=>t.sort(s,n,this.chart.data))),this.options.reverse&&e.reverse(),this.legendItems=e}fit(){let{options:t,ctx:e}=this;if(!t.display){this.width=this.height=0;return}let s=t.labels,n=Y(s.font),o=n.size,a=this._computeTitleHeight(),{boxWidth:r,itemHeight:l}=Hn(s,o),c,h;e.font=n.string,this.isHorizontal()?(c=this.maxWidth,h=this._fitRows(a,o,r,l)+10):(h=this.maxHeight,c=this._fitCols(a,n,r,l)+10),this.width=Math.min(c,t.maxWidth||this.maxWidth),this.height=Math.min(h,t.maxHeight||this.maxHeight)}_fitRows(t,e,s,n){let{ctx:o,maxWidth:a,options:{labels:{padding:r}}}=this,l=this.legendHitBoxes=[],c=this.lineWidths=[0],h=n+r,d=t;o.textAlign="left",o.textBaseline="middle";let u=-1,f=-h;return this.legendItems.forEach((p,g)=>{let m=s+e/2+o.measureText(p.text).width;(g===0||c[c.length-1]+m+2*r>a)&&(d+=h,c[c.length-(g>0?0:1)]=0,f+=h,u++),l[g]={left:0,top:f,row:u,width:m,height:n},c[c.length-1]+=m+r}),d}_fitCols(t,e,s,n){let{ctx:o,maxHeight:a,options:{labels:{padding:r}}}=this,l=this.legendHitBoxes=[],c=this.columnSizes=[],h=a-t,d=r,u=0,f=0,p=0,g=0;return this.legendItems.forEach((m,b)=>{let{itemWidth:x,itemHeight:y}=Jl(s,e,o,m,n);b>0&&f+y+2*r>h&&(d+=u+r,c.push({width:u,height:f}),p+=u+r,g++,u=f=0),l[b]={left:p,top:f,col:g,width:x,height:y},u=Math.max(u,x),f+=y+r}),d+=u,c.push({width:u,height:f}),d}adjustHitBoxes(){if(!this.options.display)return;let t=this._computeTitleHeight(),{legendHitBoxes:e,options:{align:s,labels:{padding:n},rtl:o}}=this,a=Ot(o,this.left,this.width);if(this.isHorizontal()){let r=0,l=K(s,this.left+n,this.right-this.lineWidths[r]);for(let c of e)r!==c.row&&(r=c.row,l=K(s,this.left+n,this.right-this.lineWidths[r])),c.top+=this.top+t+n,c.left=a.leftForLtr(a.x(l),c.width),l+=c.width+n}else{let r=0,l=K(s,this.top+t+n,this.bottom-this.columnSizes[r].height);for(let c of e)c.col!==r&&(r=c.col,l=K(s,this.top+t+n,this.bottom-this.columnSizes[r].height)),c.top=l,c.left+=this.left+n,c.left=a.leftForLtr(a.x(c.left),c.width),l+=c.height+n}}isHorizontal(){return this.options.position==="top"||this.options.position==="bottom"}draw(){if(this.options.display){let t=this.ctx;te(t,this),this._draw(),ee(t)}}_draw(){let{options:t,columnSizes:e,lineWidths:s,ctx:n}=this,{align:o,labels:a}=t,r=B.color,l=Ot(t.rtl,this.left,this.width),c=Y(a.font),{padding:h}=a,d=c.size,u=d/2,f;this.drawTitle(),n.textAlign=l.textAlign("left"),n.textBaseline="middle",n.lineWidth=.5,n.font=c.string;let{boxWidth:p,boxHeight:g,itemHeight:m}=Hn(a,d),b=function(S,w,M){if(isNaN(p)||p<=0||isNaN(g)||g<0)return;n.save();let k=P(M.lineWidth,1);if(n.fillStyle=P(M.fillStyle,r),n.lineCap=P(M.lineCap,"butt"),n.lineDashOffset=P(M.lineDashOffset,0),n.lineJoin=P(M.lineJoin,"miter"),n.lineWidth=k,n.strokeStyle=P(M.strokeStyle,r),n.setLineDash(P(M.lineDash,[])),a.usePointStyle){let C={radius:g*Math.SQRT2/2,pointStyle:M.pointStyle,rotation:M.rotation,borderWidth:k},D=l.xPlus(S,p/2),A=w+u;Oi(n,C,D,A,a.pointStyleWidth&&p)}else{let C=w+Math.max((d-g)/2,0),D=l.leftForLtr(S,p),A=Ct(M.borderRadius);n.beginPath(),Object.values(A).some(N=>N!==0)?se(n,{x:D,y:C,w:p,h:g,radius:A}):n.rect(D,C,p,g),n.fill(),k!==0&&n.stroke()}n.restore()},x=function(S,w,M){ie(n,M.text,S,w+m/2,c,{strikethrough:M.hidden,textAlign:l.textAlign(M.textAlign)})},y=this.isHorizontal(),v=this._computeTitleHeight();y?f={x:K(o,this.left+h,this.right-s[0]),y:this.top+h+v,line:0}:f={x:this.left+h,y:K(o,this.top+v+h,this.bottom-e[0].height),line:0},Fi(this.ctx,t.textDirection);let _=m+h;this.legendItems.forEach((S,w)=>{n.strokeStyle=S.fontColor,n.fillStyle=S.fontColor;let M=n.measureText(S.text).width,k=l.textAlign(S.textAlign||(S.textAlign=a.textAlign)),C=p+u+M,D=f.x,A=f.y;l.setWidth(this.width),y?w>0&&D+C+h>this.right&&(A=f.y+=_,f.line++,D=f.x=K(o,this.left+h,this.right-s[f.line])):w>0&&A+_>this.bottom&&(D=f.x=D+e[f.line].width+h,f.line++,A=f.y=K(o,this.top+v+h,this.bottom-e[f.line].height));let N=l.x(D);if(b(N,A,S),D=Vs(k,D+p+u,y?D+C:this.right,t.rtl),x(l.x(D),A,S),y)f.x+=C+h;else if(typeof S.text!="string"){let G=c.lineHeight;f.y+=co(S,G)+h}else f.y+=_}),zi(this.ctx,t.textDirection)}drawTitle(){let t=this.options,e=t.title,s=Y(e.font),n=Z(e.padding);if(!e.display)return;let o=Ot(t.rtl,this.left,this.width),a=this.ctx,r=e.position,l=s.size/2,c=n.top+l,h,d=this.left,u=this.width;if(this.isHorizontal())u=Math.max(...this.lineWidths),h=this.top+c,d=K(t.align,d,this.right-u);else{let p=this.columnSizes.reduce((g,m)=>Math.max(g,m.height),0);h=c+K(t.align,this.top,this.bottom-p-t.labels.padding-this._computeTitleHeight())}let f=K(r,d,d+u);a.textAlign=o.textAlign(Si(r)),a.textBaseline="middle",a.strokeStyle=e.color,a.fillStyle=e.color,a.font=s.string,ie(a,e.text,f,h,s)}_computeTitleHeight(){let t=this.options.title,e=Y(t.font),s=Z(t.padding);return t.display?e.lineHeight+s.height:0}_getLegendItemAt(t,e){let s,n,o;if(st(t,this.left,this.right)&&st(e,this.top,this.bottom)){for(o=this.legendHitBoxes,s=0;s<o.length;++s)if(n=o[s],st(t,n.left,n.left+n.width)&&st(e,n.top,n.top+n.height))return this.legendItems[s]}return null}handleEvent(t){let e=this.options;if(!tc(t.type,e))return;let s=this._getLegendItemAt(t.x,t.y);if(t.type==="mousemove"||t.type==="mouseout"){let n=this._hoveredItem,o=Gl(n,s);n&&!o&&I(e.onLeave,[t,n,this],this),this._hoveredItem=s,s&&!o&&I(e.onHover,[t,s,this],this)}else s&&I(e.onClick,[t,s,this],this)}};function Jl(i,t,e,s,n){let o=Zl(s,i,t,e),a=Ql(n,s,t.lineHeight);return{itemWidth:o,itemHeight:a}}function Zl(i,t,e,s){let n=i.text;return n&&typeof n!="string"&&(n=n.reduce((o,a)=>o.length>a.length?o:a)),t+e.size/2+s.measureText(n).width}function Ql(i,t,e){let s=i;return typeof t.text!="string"&&(s=co(t,e)),s}function co(i,t){let e=i.text?i.text.length:0;return t*e}function tc(i,t){return!!((i==="mousemove"||i==="mouseout")&&(t.onHover||t.onLeave)||t.onClick&&(i==="click"||i==="mouseup"))}var ho={id:"legend",_element:ti,start(i,t,e){let s=i.legend=new ti({ctx:i.ctx,options:e,chart:i});vt.configure(i,s,e),vt.addBox(i,s)},stop(i){vt.removeBox(i,i.legend),delete i.legend},beforeUpdate(i,t,e){let s=i.legend;vt.configure(i,s,e),s.options=e},afterUpdate(i){let t=i.legend;t.buildLabels(),t.adjustHitBoxes()},afterEvent(i,t){t.replay||i.legend.handleEvent(t.event)},defaults:{display:!0,position:"top",align:"center",fullSize:!0,reverse:!1,weight:1e3,onClick(i,t,e){let s=t.datasetIndex,n=e.chart;n.isDatasetVisible(s)?(n.hide(s),t.hidden=!0):(n.show(s),t.hidden=!1)},onHover:null,onLeave:null,labels:{color:i=>i.chart.options.color,boxWidth:40,padding:10,generateLabels(i){let t=i.data.datasets,{labels:{usePointStyle:e,pointStyle:s,textAlign:n,color:o,useBorderRadius:a,borderRadius:r}}=i.legend.options;return i._getSortedDatasetMetas().map(l=>{let c=l.controller.getStyle(e?0:void 0),h=Z(c.borderWidth);return{text:t[l.index].label,fillStyle:c.backgroundColor,fontColor:o,hidden:!l.visible,lineCap:c.borderCapStyle,lineDash:c.borderDash,lineDashOffset:c.borderDashOffset,lineJoin:c.borderJoinStyle,lineWidth:(h.width+h.height)/4,strokeStyle:c.borderColor,pointStyle:s||c.pointStyle,rotation:c.rotation,textAlign:n||c.textAlign,borderRadius:a&&(r||c.borderRadius),datasetIndex:l.index}},this)}},title:{color:i=>i.chart.options.color,display:!1,position:"center",text:""}},descriptors:{_scriptable:i=>!i.startsWith("on"),labels:{_scriptable:i=>!["generateLabels","filter","sort"].includes(i)}}};var de={average(i){if(!i.length)return!1;let t,e,s=new Set,n=0,o=0;for(t=0,e=i.length;t<e;++t){let r=i[t].element;if(r&&r.hasValue()){let l=r.tooltipPosition();s.add(l.x),n+=l.y,++o}}return o===0||s.size===0?!1:{x:[...s].reduce((r,l)=>r+l)/s.size,y:n/o}},nearest(i,t){if(!i.length)return!1;let e=t.x,s=t.y,n=Number.POSITIVE_INFINITY,o,a,r;for(o=0,a=i.length;o<a;++o){let l=i[o].element;if(l&&l.hasValue()){let c=l.getCenterPoint(),h=ke(t,c);h<n&&(n=h,r=l)}}if(r){let l=r.tooltipPosition();e=l.x,s=l.y}return{x:e,y:s}}};function nt(i,t){return t&&(H(t)?Array.prototype.push.apply(i,t):i.push(t)),i}function dt(i){return(typeof i=="string"||i instanceof String)&&i.indexOf(`
`)>-1?i.split(`
`):i}function ec(i,t){let{element:e,datasetIndex:s,index:n}=t,o=i.getDatasetMeta(s).controller,{label:a,value:r}=o.getLabelAndValue(n);return{chart:i,label:a,parsed:o.getParsed(n),raw:i.data.datasets[s].data[n],formattedValue:r,dataset:o.getDataset(),dataIndex:n,datasetIndex:s,element:e}}function Vn(i,t){let e=i.chart.ctx,{body:s,footer:n,title:o}=i,{boxWidth:a,boxHeight:r}=t,l=Y(t.bodyFont),c=Y(t.titleFont),h=Y(t.footerFont),d=o.length,u=n.length,f=s.length,p=Z(t.padding),g=p.height,m=0,b=s.reduce((v,_)=>v+_.before.length+_.lines.length+_.after.length,0);if(b+=i.beforeBody.length+i.afterBody.length,d&&(g+=d*c.lineHeight+(d-1)*t.titleSpacing+t.titleMarginBottom),b){let v=t.displayColors?Math.max(r,l.lineHeight):l.lineHeight;g+=f*v+(b-f)*l.lineHeight+(b-1)*t.bodySpacing}u&&(g+=t.footerMarginTop+u*h.lineHeight+(u-1)*t.footerSpacing);let x=0,y=function(v){m=Math.max(m,e.measureText(v).width+x)};return e.save(),e.font=c.string,R(i.title,y),e.font=l.string,R(i.beforeBody.concat(i.afterBody),y),x=t.displayColors?a+2+t.boxPadding:0,R(s,v=>{R(v.before,y),R(v.lines,y),R(v.after,y)}),x=0,e.font=h.string,R(i.footer,y),e.restore(),m+=p.width,{width:m,height:g}}function ic(i,t){let{y:e,height:s}=t;return e<s/2?"top":e>i.height-s/2?"bottom":"center"}function sc(i,t,e,s){let{x:n,width:o}=s,a=e.caretSize+e.caretPadding;if(i==="left"&&n+o+a>t.width||i==="right"&&n-o-a<0)return!0}function nc(i,t,e,s){let{x:n,width:o}=e,{width:a,chartArea:{left:r,right:l}}=i,c="center";return s==="center"?c=n<=(r+l)/2?"left":"right":n<=o/2?c="left":n>=a-o/2&&(c="right"),sc(c,i,t,e)&&(c="center"),c}function Nn(i,t,e){let s=e.yAlign||t.yAlign||ic(i,e);return{xAlign:e.xAlign||t.xAlign||nc(i,t,e,s),yAlign:s}}function oc(i,t){let{x:e,width:s}=i;return t==="right"?e-=s:t==="center"&&(e-=s/2),e}function ac(i,t,e){let{y:s,height:n}=i;return t==="top"?s+=e:t==="bottom"?s-=n+e:s-=n/2,s}function jn(i,t,e,s){let{caretSize:n,caretPadding:o,cornerRadius:a}=i,{xAlign:r,yAlign:l}=e,c=n+o,{topLeft:h,topRight:d,bottomLeft:u,bottomRight:f}=Ct(a),p=oc(t,r),g=ac(t,l,c);return l==="center"?r==="left"?p+=c:r==="right"&&(p-=c):r==="left"?p-=Math.max(h,u)+n:r==="right"&&(p+=Math.max(d,f)+n),{x:$(p,0,s.width-t.width),y:$(g,0,s.height-t.height)}}function He(i,t,e){let s=Z(e.padding);return t==="center"?i.x+i.width/2:t==="right"?i.x+i.width-s.right:i.x+s.left}function $n(i){return nt([],dt(i))}function rc(i,t,e){return _t(i,{tooltip:t,tooltipItems:e,type:"tooltip"})}function Yn(i,t){let e=t&&t.dataset&&t.dataset.tooltip&&t.dataset.tooltip.callbacks;return e?i.override(e):i}var uo={beforeTitle:it,title(i){if(i.length>0){let t=i[0],e=t.chart.data.labels,s=e?e.length:0;if(this&&this.options&&this.options.mode==="dataset")return t.dataset.label||"";if(t.label)return t.label;if(s>0&&t.dataIndex<s)return e[t.dataIndex]}return""},afterTitle:it,beforeBody:it,beforeLabel:it,label(i){if(this&&this.options&&this.options.mode==="dataset")return i.label+": "+i.formattedValue||i.formattedValue;let t=i.dataset.label||"";t&&(t+=": ");let e=i.formattedValue;return T(e)||(t+=e),t},labelColor(i){let e=i.chart.getDatasetMeta(i.datasetIndex).controller.getStyle(i.dataIndex);return{borderColor:e.borderColor,backgroundColor:e.backgroundColor,borderWidth:e.borderWidth,borderDash:e.borderDash,borderDashOffset:e.borderDashOffset,borderRadius:0}},labelTextColor(){return this.options.bodyColor},labelPointStyle(i){let e=i.chart.getDatasetMeta(i.datasetIndex).controller.getStyle(i.dataIndex);return{pointStyle:e.pointStyle,rotation:e.rotation}},afterLabel:it,afterBody:it,beforeFooter:it,footer:it,afterFooter:it};function q(i,t,e,s){let n=i[t].call(e,s);return typeof n>"u"?uo[t].call(e,s):n}var ei=class extends at{static positioners=de;constructor(t){super(),this.opacity=0,this._active=[],this._eventPosition=void 0,this._size=void 0,this._cachedAnimations=void 0,this._tooltipItems=[],this.$animations=void 0,this.$context=void 0,this.chart=t.chart,this.options=t.options,this.dataPoints=void 0,this.title=void 0,this.beforeBody=void 0,this.body=void 0,this.afterBody=void 0,this.footer=void 0,this.xAlign=void 0,this.yAlign=void 0,this.x=void 0,this.y=void 0,this.height=void 0,this.width=void 0,this.caretX=void 0,this.caretY=void 0,this.labelColors=void 0,this.labelPointStyles=void 0,this.labelTextColors=void 0}initialize(t){this.options=t,this._cachedAnimations=void 0,this.$context=void 0}_resolveAnimations(){let t=this._cachedAnimations;if(t)return t;let e=this.chart,s=this.options.setContext(this.getContext()),n=s.enabled&&e.options.animation&&s.animations,o=new je(this.chart,n);return n._cacheable&&(this._cachedAnimations=Object.freeze(o)),o}getContext(){return this.$context||(this.$context=rc(this.chart.getContext(),this,this._tooltipItems))}getTitle(t,e){let{callbacks:s}=e,n=q(s,"beforeTitle",this,t),o=q(s,"title",this,t),a=q(s,"afterTitle",this,t),r=[];return r=nt(r,dt(n)),r=nt(r,dt(o)),r=nt(r,dt(a)),r}getBeforeBody(t,e){return $n(q(e.callbacks,"beforeBody",this,t))}getBody(t,e){let{callbacks:s}=e,n=[];return R(t,o=>{let a={before:[],lines:[],after:[]},r=Yn(s,o);nt(a.before,dt(q(r,"beforeLabel",this,o))),nt(a.lines,q(r,"label",this,o)),nt(a.after,dt(q(r,"afterLabel",this,o))),n.push(a)}),n}getAfterBody(t,e){return $n(q(e.callbacks,"afterBody",this,t))}getFooter(t,e){let{callbacks:s}=e,n=q(s,"beforeFooter",this,t),o=q(s,"footer",this,t),a=q(s,"afterFooter",this,t),r=[];return r=nt(r,dt(n)),r=nt(r,dt(o)),r=nt(r,dt(a)),r}_createItems(t){let e=this._active,s=this.chart.data,n=[],o=[],a=[],r=[],l,c;for(l=0,c=e.length;l<c;++l)r.push(ec(this.chart,e[l]));return t.filter&&(r=r.filter((h,d,u)=>t.filter(h,d,u,s))),t.itemSort&&(r=r.sort((h,d)=>t.itemSort(h,d,s))),R(r,h=>{let d=Yn(t.callbacks,h);n.push(q(d,"labelColor",this,h)),o.push(q(d,"labelPointStyle",this,h)),a.push(q(d,"labelTextColor",this,h))}),this.labelColors=n,this.labelPointStyles=o,this.labelTextColors=a,this.dataPoints=r,r}update(t,e){let s=this.options.setContext(this.getContext()),n=this._active,o,a=[];if(!n.length)this.opacity!==0&&(o={opacity:0});else{let r=de[s.position].call(this,n,this._eventPosition);a=this._createItems(s),this.title=this.getTitle(a,s),this.beforeBody=this.getBeforeBody(a,s),this.body=this.getBody(a,s),this.afterBody=this.getAfterBody(a,s),this.footer=this.getFooter(a,s);let l=this._size=Vn(this,s),c=Object.assign({},r,l),h=Nn(this.chart,s,c),d=jn(s,c,h,this.chart);this.xAlign=h.xAlign,this.yAlign=h.yAlign,o={opacity:1,x:d.x,y:d.y,width:l.width,height:l.height,caretX:r.x,caretY:r.y}}this._tooltipItems=a,this.$context=void 0,o&&this._resolveAnimations().update(this,o),t&&s.external&&s.external.call(this,{chart:this.chart,tooltip:this,replay:e})}drawCaret(t,e,s,n){let o=this.getCaretPosition(t,s,n);e.lineTo(o.x1,o.y1),e.lineTo(o.x2,o.y2),e.lineTo(o.x3,o.y3)}getCaretPosition(t,e,s){let{xAlign:n,yAlign:o}=this,{caretSize:a,cornerRadius:r}=s,{topLeft:l,topRight:c,bottomLeft:h,bottomRight:d}=Ct(r),{x:u,y:f}=t,{width:p,height:g}=e,m,b,x,y,v,_;return o==="center"?(v=f+g/2,n==="left"?(m=u,b=m-a,y=v+a,_=v-a):(m=u+p,b=m+a,y=v-a,_=v+a),x=m):(n==="left"?b=u+Math.max(l,h)+a:n==="right"?b=u+p-Math.max(c,d)-a:b=this.caretX,o==="top"?(y=f,v=y-a,m=b-a,x=b+a):(y=f+g,v=y+a,m=b+a,x=b-a),_=y),{x1:m,x2:b,x3:x,y1:y,y2:v,y3:_}}drawTitle(t,e,s){let n=this.title,o=n.length,a,r,l;if(o){let c=Ot(s.rtl,this.x,this.width);for(t.x=He(this,s.titleAlign,s),e.textAlign=c.textAlign(s.titleAlign),e.textBaseline="middle",a=Y(s.titleFont),r=s.titleSpacing,e.fillStyle=s.titleColor,e.font=a.string,l=0;l<o;++l)e.fillText(n[l],c.x(t.x),t.y+a.lineHeight/2),t.y+=a.lineHeight+r,l+1===o&&(t.y+=s.titleMarginBottom-r)}}_drawColorBox(t,e,s,n,o){let a=this.labelColors[s],r=this.labelPointStyles[s],{boxHeight:l,boxWidth:c}=o,h=Y(o.bodyFont),d=He(this,"left",o),u=n.x(d),f=l<h.lineHeight?(h.lineHeight-l)/2:0,p=e.y+f;if(o.usePointStyle){let g={radius:Math.min(c,l)/2,pointStyle:r.pointStyle,rotation:r.rotation,borderWidth:1},m=n.leftForLtr(u,c)+c/2,b=p+l/2;t.strokeStyle=o.multiKeyBackground,t.fillStyle=o.multiKeyBackground,Te(t,g,m,b),t.strokeStyle=a.borderColor,t.fillStyle=a.backgroundColor,Te(t,g,m,b)}else{t.lineWidth=O(a.borderWidth)?Math.max(...Object.values(a.borderWidth)):a.borderWidth||1,t.strokeStyle=a.borderColor,t.setLineDash(a.borderDash||[]),t.lineDashOffset=a.borderDashOffset||0;let g=n.leftForLtr(u,c),m=n.leftForLtr(n.xPlus(u,1),c-2),b=Ct(a.borderRadius);Object.values(b).some(x=>x!==0)?(t.beginPath(),t.fillStyle=o.multiKeyBackground,se(t,{x:g,y:p,w:c,h:l,radius:b}),t.fill(),t.stroke(),t.fillStyle=a.backgroundColor,t.beginPath(),se(t,{x:m,y:p+1,w:c-2,h:l-2,radius:b}),t.fill()):(t.fillStyle=o.multiKeyBackground,t.fillRect(g,p,c,l),t.strokeRect(g,p,c,l),t.fillStyle=a.backgroundColor,t.fillRect(m,p+1,c-2,l-2))}t.fillStyle=this.labelTextColors[s]}drawBody(t,e,s){let{body:n}=this,{bodySpacing:o,bodyAlign:a,displayColors:r,boxHeight:l,boxWidth:c,boxPadding:h}=s,d=Y(s.bodyFont),u=d.lineHeight,f=0,p=Ot(s.rtl,this.x,this.width),g=function(M){e.fillText(M,p.x(t.x+f),t.y+u/2),t.y+=u+o},m=p.textAlign(a),b,x,y,v,_,S,w;for(e.textAlign=a,e.textBaseline="middle",e.font=d.string,t.x=He(this,m,s),e.fillStyle=s.bodyColor,R(this.beforeBody,g),f=r&&m!=="right"?a==="center"?c/2+h:c+2+h:0,v=0,S=n.length;v<S;++v){for(b=n[v],x=this.labelTextColors[v],e.fillStyle=x,R(b.before,g),y=b.lines,r&&y.length&&(this._drawColorBox(e,t,v,p,s),u=Math.max(d.lineHeight,l)),_=0,w=y.length;_<w;++_)g(y[_]),u=d.lineHeight;R(b.after,g)}f=0,u=d.lineHeight,R(this.afterBody,g),t.y-=o}drawFooter(t,e,s){let n=this.footer,o=n.length,a,r;if(o){let l=Ot(s.rtl,this.x,this.width);for(t.x=He(this,s.footerAlign,s),t.y+=s.footerMarginTop,e.textAlign=l.textAlign(s.footerAlign),e.textBaseline="middle",a=Y(s.footerFont),e.fillStyle=s.footerColor,e.font=a.string,r=0;r<o;++r)e.fillText(n[r],l.x(t.x),t.y+a.lineHeight/2),t.y+=a.lineHeight+s.footerSpacing}}drawBackground(t,e,s,n){let{xAlign:o,yAlign:a}=this,{x:r,y:l}=t,{width:c,height:h}=s,{topLeft:d,topRight:u,bottomLeft:f,bottomRight:p}=Ct(n.cornerRadius);e.fillStyle=n.backgroundColor,e.strokeStyle=n.borderColor,e.lineWidth=n.borderWidth,e.beginPath(),e.moveTo(r+d,l),a==="top"&&this.drawCaret(t,e,s,n),e.lineTo(r+c-u,l),e.quadraticCurveTo(r+c,l,r+c,l+u),a==="center"&&o==="right"&&this.drawCaret(t,e,s,n),e.lineTo(r+c,l+h-p),e.quadraticCurveTo(r+c,l+h,r+c-p,l+h),a==="bottom"&&this.drawCaret(t,e,s,n),e.lineTo(r+f,l+h),e.quadraticCurveTo(r,l+h,r,l+h-f),a==="center"&&o==="left"&&this.drawCaret(t,e,s,n),e.lineTo(r,l+d),e.quadraticCurveTo(r,l,r+d,l),e.closePath(),e.fill(),n.borderWidth>0&&e.stroke()}_updateAnimationTarget(t){let e=this.chart,s=this.$animations,n=s&&s.x,o=s&&s.y;if(n||o){let a=de[t.position].call(this,this._active,this._eventPosition);if(!a)return;let r=this._size=Vn(this,t),l=Object.assign({},a,this._size),c=Nn(e,t,l),h=jn(t,l,c,e);(n._to!==h.x||o._to!==h.y)&&(this.xAlign=c.xAlign,this.yAlign=c.yAlign,this.width=r.width,this.height=r.height,this.caretX=a.x,this.caretY=a.y,this._resolveAnimations().update(this,h))}}_willRender(){return!!this.opacity}draw(t){let e=this.options.setContext(this.getContext()),s=this.opacity;if(!s)return;this._updateAnimationTarget(e);let n={width:this.width,height:this.height},o={x:this.x,y:this.y};s=Math.abs(s)<.001?0:s;let a=Z(e.padding),r=this.title.length||this.beforeBody.length||this.body.length||this.afterBody.length||this.footer.length;e.enabled&&r&&(t.save(),t.globalAlpha=s,this.drawBackground(o,t,n,e),Fi(t,e.textDirection),o.y+=a.top,this.drawTitle(o,t,e),this.drawBody(o,t,e),this.drawFooter(o,t,e),zi(t,e.textDirection),t.restore())}getActiveElements(){return this._active||[]}setActiveElements(t,e){let s=this._active,n=t.map(({datasetIndex:r,index:l})=>{let c=this.chart.getDatasetMeta(r);if(!c)throw new Error("Cannot find a dataset at index "+r);return{datasetIndex:r,element:c.data[l],index:l}}),o=!Zt(s,n),a=this._positionChanged(n,e);(o||a)&&(this._active=n,this._eventPosition=e,this._ignoreReplayEvents=!0,this.update(!0))}handleEvent(t,e,s=!0){if(e&&this._ignoreReplayEvents)return!1;this._ignoreReplayEvents=!1;let n=this.options,o=this._active||[],a=this._getActiveElements(t,o,e,s),r=this._positionChanged(a,t),l=e||!Zt(a,o)||r;return l&&(this._active=a,(n.enabled||n.external)&&(this._eventPosition={x:t.x,y:t.y},this.update(!0,e))),l}_getActiveElements(t,e,s,n){let o=this.options;if(t.type==="mouseout")return[];if(!n)return e.filter(r=>this.chart.data.datasets[r.datasetIndex]&&this.chart.getDatasetMeta(r.datasetIndex).controller.getParsed(r.index)!==void 0);let a=this.chart.getElementsAtEventForMode(t,o.mode,o,s);return o.reverse&&a.reverse(),a}_positionChanged(t,e){let{caretX:s,caretY:n,options:o}=this,a=de[o.position].call(this,t,e);return a!==!1&&(s!==a.x||n!==a.y)}},fo={id:"tooltip",_element:ei,positioners:de,afterInit(i,t,e){e&&(i.tooltip=new ei({chart:i,options:e}))},beforeUpdate(i,t,e){i.tooltip&&i.tooltip.initialize(e)},reset(i,t,e){i.tooltip&&i.tooltip.initialize(e)},afterDraw(i){let t=i.tooltip;if(t&&t._willRender()){let e={tooltip:t};if(i.notifyPlugins("beforeTooltipDraw",{...e,cancelable:!0})===!1)return;t.draw(i.ctx),i.notifyPlugins("afterTooltipDraw",e)}},afterEvent(i,t){if(i.tooltip){let e=t.replay;i.tooltip.handleEvent(t.event,e,t.inChartArea)&&(t.changed=!0)}},defaults:{enabled:!0,external:null,position:"average",backgroundColor:"rgba(0,0,0,0.8)",titleColor:"#fff",titleFont:{weight:"bold"},titleSpacing:2,titleMarginBottom:6,titleAlign:"left",bodyColor:"#fff",bodySpacing:2,bodyFont:{},bodyAlign:"left",footerColor:"#fff",footerSpacing:2,footerMarginTop:6,footerFont:{weight:"bold"},footerAlign:"left",padding:6,caretPadding:2,caretSize:5,cornerRadius:6,boxHeight:(i,t)=>t.bodyFont.size,boxWidth:(i,t)=>t.bodyFont.size,multiKeyBackground:"#fff",displayColors:!0,boxPadding:0,borderColor:"rgba(0,0,0,0)",borderWidth:0,animation:{duration:400,easing:"easeOutQuart"},animations:{numbers:{type:"number",properties:["x","y","width","height","caretX","caretY"]},opacity:{easing:"linear",duration:200}},callbacks:uo},defaultRoutes:{bodyFont:"font",footerFont:"font",titleFont:"font"},descriptors:{_scriptable:i=>i!=="filter"&&i!=="itemSort"&&i!=="external",_indexable:!1,callbacks:{_scriptable:!1,_indexable:!1},animation:{_fallback:!1},animations:{_fallback:"animation"}},additionalOptionScopes:["interaction"]};var lc=(i,t,e,s)=>(typeof t=="string"?(e=i.push(t)-1,s.unshift({index:e,label:t})):isNaN(t)&&(e=null),e);function cc(i,t,e,s){let n=i.indexOf(t);if(n===-1)return lc(i,t,e,s);let o=i.lastIndexOf(t);return n!==o?e:n}var hc=(i,t)=>i===null?null:$(Math.round(i),0,t);function Xn(i){let t=this.getLabels();return i>=0&&i<t.length?t[i]:i}var ii=class extends fe{static id="category";static defaults={ticks:{callback:Xn}};constructor(t){super(t),this._startValue=void 0,this._valueRange=0,this._addedLabels=[]}init(t){let e=this._addedLabels;if(e.length){let s=this.getLabels();for(let{index:n,label:o}of e)s[n]===o&&s.splice(n,1);this._addedLabels=[]}super.init(t)}parse(t,e){if(T(t))return null;let s=this.getLabels();return e=isFinite(e)&&s[e]===t?e:cc(s,t,P(e,t),this._addedLabels),hc(e,s.length-1)}determineDataLimits(){let{minDefined:t,maxDefined:e}=this.getUserBounds(),{min:s,max:n}=this.getMinMax(!0);this.options.bounds==="ticks"&&(t||(s=0),e||(n=this.getLabels().length-1)),this.min=s,this.max=n}buildTicks(){let t=this.min,e=this.max,s=this.options.offset,n=[],o=this.getLabels();o=t===0&&e===o.length-1?o:o.slice(t,e+1),this._valueRange=Math.max(o.length-(s?0:1),1),this._startValue=this.min-(s?.5:0);for(let a=t;a<=e;a++)n.push({value:a});return n}getLabelForValue(t){return Xn.call(this,t)}configure(){super.configure(),this.isHorizontal()||(this._reversePixels=!this._reversePixels)}getPixelForValue(t){return typeof t!="number"&&(t=this.parse(t)),t===null?NaN:this.getPixelForDecimal((t-this._startValue)/this._valueRange)}getPixelForTick(t){let e=this.ticks;return t<0||t>e.length-1?null:this.getPixelForValue(e[t].value)}getValueForPixel(t){return Math.round(this._startValue+this.getDecimalForPixel(t)*this._valueRange)}getBasePixel(){return this.bottom}};function dc(i,t){let e=[],{bounds:n,step:o,min:a,max:r,precision:l,count:c,maxTicks:h,maxDigits:d,includeBounds:u}=i,f=o||1,p=h-1,{min:g,max:m}=t,b=!T(a),x=!T(r),y=!T(c),v=(m-g)/(d+1),_=mi((m-g)/p/f)*f,S,w,M,k;if(_<1e-14&&!b&&!x)return[{value:g},{value:m}];k=Math.ceil(m/_)-Math.floor(g/_),k>p&&(_=mi(k*_/p/f)*f),T(l)||(S=Math.pow(10,l),_=Math.ceil(_*S)/S),n==="ticks"?(w=Math.floor(g/_)*_,M=Math.ceil(m/_)*_):(w=g,M=m),b&&x&&o&&Rs((r-a)/o,_/1e3)?(k=Math.round(Math.min((r-a)/_,h)),_=(r-a)/k,w=a,M=r):y?(w=b?a:w,M=x?r:M,k=c-1,_=(M-w)/k):(k=(M-w)/_,Ht(k,Math.round(k),_/1e3)?k=Math.round(k):k=Math.ceil(k));let C=Math.max(bi(_),bi(w));S=Math.pow(10,T(l)?C:l),w=Math.round(w*S)/S,M=Math.round(M*S)/S;let D=0;for(b&&(u&&w!==a?(e.push({value:a}),w<a&&D++,Ht(Math.round((w+D*_)*S)/S,a,Un(a,v,i))&&D++):w<a&&D++);D<k;++D){let A=Math.round((w+D*_)*S)/S;if(x&&A>r)break;e.push({value:A})}return x&&u&&M!==r?e.length&&Ht(e[e.length-1].value,r,Un(r,v,i))?e[e.length-1].value=r:e.push({value:r}):(!x||M===r)&&e.push({value:M}),e}function Un(i,t,{horizontal:e,minRotation:s}){let n=ct(s),o=(e?Math.sin(n):Math.cos(n))||.001,a=.75*t*(""+i).length;return Math.min(t/o,a)}var cs=class extends fe{constructor(t){super(t),this.start=void 0,this.end=void 0,this._startValue=void 0,this._endValue=void 0,this._valueRange=0}parse(t,e){return T(t)||(typeof t=="number"||t instanceof Number)&&!isFinite(+t)?null:+t}handleTickRangeOptions(){let{beginAtZero:t}=this.options,{minDefined:e,maxDefined:s}=this.getUserBounds(),{min:n,max:o}=this,a=l=>n=e?n:l,r=l=>o=s?o:l;if(t){let l=tt(n),c=tt(o);l<0&&c<0?r(0):l>0&&c>0&&a(0)}if(n===o){let l=o===0?1:Math.abs(o*.05);r(o+l),t||a(n-l)}this.min=n,this.max=o}getTickLimit(){let t=this.options.ticks,{maxTicksLimit:e,stepSize:s}=t,n;return s?(n=Math.ceil(this.max/s)-Math.floor(this.min/s)+1,n>1e3&&(console.warn(`scales.${this.id}.ticks.stepSize: ${s} would result generating up to ${n} ticks. Limiting to 1000.`),n=1e3)):(n=this.computeTickLimit(),e=e||11),e&&(n=Math.min(e,n)),n}computeTickLimit(){return Number.POSITIVE_INFINITY}buildTicks(){let t=this.options,e=t.ticks,s=this.getTickLimit();s=Math.max(2,s);let n={maxTicks:s,bounds:t.bounds,min:t.min,max:t.max,precision:e.precision,step:e.stepSize,count:e.count,maxDigits:this._maxDigits(),horizontal:this.isHorizontal(),minRotation:e.minRotation||0,includeBounds:e.includeBounds!==!1},o=this._range||this,a=dc(n,o);return t.bounds==="ticks"&&Ls(a,this,"value"),t.reverse?(a.reverse(),this.start=this.max,this.end=this.min):(this.start=this.min,this.end=this.max),a}configure(){let t=this.ticks,e=this.min,s=this.max;if(super.configure(),this.options.offset&&t.length){let n=(s-e)/Math.max(t.length-1,1)/2;e-=n,s+=n}this._startValue=e,this._endValue=s,this._valueRange=s-e}getLabelForValue(t){return Oe(t,this.chart.options.locale,this.options.ticks.format)}},si=class extends cs{static id="linear";static defaults={ticks:{callback:Pi.formatters.numeric}};determineDataLimits(){let{min:t,max:e}=this.getMinMax(!0);this.min=U(t)?t:0,this.max=U(e)?e:1,this.handleTickRangeOptions()}computeTickLimit(){let t=this.isHorizontal(),e=t?this.width:this.height,s=ct(this.options.ticks.minRotation),n=(t?Math.sin(s):Math.cos(s))||.001,o=this._resolveTickFontOptions(0);return Math.ceil(e/Math.min(40,o.lineHeight/n))}getPixelForValue(t){return t===null?NaN:this.getPixelForDecimal((t-this._startValue)/this._valueRange)}getValueForPixel(t){return this._startValue+this.getDecimalForPixel(t)*this._valueRange}};Yt.register($e,Ye,Xe,Ge,Ze,At,Je,ii,si,lo,ho,fo);var uc=Yt;return _o(fc);})();
return AAChartLibrary.default;
})();
/* END LOCAL CHART.JS */
// BEGIN HA TOOLS UI V3 source-sha256=029c06206e55abad9aa09dfcf65bb13027ec24ce6a0bfacc45a938891b27254e
// HA Tools v3: vendored inside each consumer's own closure, never a window API.
function createUiV3({ language = 'en' } = {}) {
  const pl = String(language).startsWith('pl');
  const states = {
    success: ['Success', 'Sukces', '✓'],
    partial: ['Partial', 'Częściowo', '½'],
    unconfirmed: ['Unconfirmed', 'Niepotwierdzony', '?'],
    error: ['Error', 'Błąd', '✕'],
    not_checked: ['Not checked', 'Nie sprawdzono', '–'],
    no_data: ['No data', 'Brak danych', '∅'],
  };
  const status = (value) => {
    const code = typeof value === 'string' && Object.hasOwn(states, value) ? value : 'not_checked';
    const row = states[code];
    return { code, label: row[pl ? 1 : 0], icon: row[2], countsAsSuccess: code === 'success' };
  };
  const statusHtml = (value) => {
    const result = status(value);
    return `<span class="ht-result-state ht-result-state--${result.code}" data-result-state="${result.code}"><span aria-hidden="true">${result.icon}</span> ${result.label}</span>`;
  };
  const css = `
.ht-result-state { display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border:1px solid currentColor;border-radius:6px;font-size:12px;line-height:1.4;white-space:normal; }
.ht-result-state--success { color:#237b3d;background:rgba(35,123,61,.10); }
.ht-result-state--partial { color:#966400;background:rgba(150,100,0,.10); }
.ht-result-state--unconfirmed { color:#ad5200;background:rgba(173,82,0,.10); }
.ht-result-state--error { color:#c32b2b;background:rgba(195,43,43,.10); }
.ht-result-state--not_checked,.ht-result-state--no_data { color:var(--secondary-text-color,#666);background:transparent; }
.ht-result-state--no_data { border-style:dashed; }
:host(.bento-dark) .ht-result-state--success { color:#81cf99; }
:host(.bento-dark) .ht-result-state--partial { color:#efd080; }
:host(.bento-dark) .ht-result-state--unconfirmed { color:#ffb97b; }
:host(.bento-dark) .ht-result-state--error { color:#ff9999; }
`;
  return { status, statusHtml, css };
}
// END HA TOOLS UI V3
// BEGIN HA TOOLS EXPORT V3 source-sha256=bae4197cb254a7e24affbf90f029833127c5ba09b5b96f876a6fd8112f816a3d
/**
 * W6 export dialog. Pure ES module; vendor this factory INSIDE each consumer's
 * own IIFE (remove only the `export` keyword). Never attach it to window.
 * Construction is inert. open() appends only its own container to root.
 *
 * Required dependency injection:
 * root: Element/ShadowRoot; getLanguage(): 'pl'|'en'; createUiV3: existing W4 factory.
 * getContext(): {role,userId,connectionId,datasetId,revision,connected,canExport,
 *                sourceConfirmed}. Identities/revision are nonempty scalar values;
 * bump revision monotonically for source/filter/selection/identity changes,
 * including a restored source; never reuse an old revision. Never return tokens or data.
 * policy: {id,allowlistedFields:string[],neverInclude:[tokens,users,addresses,raw_config]}.
 * formats: explicit subset of ['json','csv','txt']; defaults must be explicit valid choices.
 * buildPayload({context,draft,policy,signal}): read-only, Promise or sync result:
 * {serialized:string,confirmed:true,sourceConfirmed:true,status:'success'|'partial',
 *  included:string[],excluded:string[],sourceLimit:string}.
 * Included/Excluded/sourceLimit describe the REVIEWED CONSUMER policy and actual
 * source limitations in the current language. The consumer MUST explicitly select
 * allowed fields, exclude tokens/users/addresses/raw configuration under EVERY
 * private opt-in, and sanitize CSV formula cells where applicable. A generic
 * recursive export/redactor of arbitrary raw state/config is NOT a valid consumer.
 * This factory cannot inspect or truthfully sanitize an unknown arbitrary schema.
 * For partial reports the consumer also encodes the partial status, inclusion
 * scope and source limitations IN its allowlisted file schema, not only UI text.
 * performDownload({serialized,blob,filename,format,context,signal}): explicit Save
 * only. Return {outcome:'initiated'|'saved'|'unknown'}; 'saved' requires actual
 * adapter confirmation, never infer disk persistence from an anchor click.
 * Optional clock(): monotonic milliseconds; setTimer(fn,ms), clearTimer(handle).
 *
 * Returned API: open({opener}), cancel(), contextChanged(), destroy(). Every open
 * resets private consent. contextChanged() discards bytes/consent immediately;
 * owner also calls cancel/destroy on disconnect. Save ALWAYS rechecks context.
 * One preview on open, explicit Refresh thereafter; bounded 10s, no automatic
 * retries/downloads/persistence. AbortSignal is advisory; late results are ignored.
 */
function createExportDialog(options) {
  const { root, getContext, getLanguage, createUiV3, buildPayload, performDownload,
    clock = () => globalThis.performance.now(), setTimer = (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimer = id => globalThis.clearTimeout(id), defaultFormat, defaultFilename } = options || {};
  const allowedFormats = ['json', 'csv', 'txt', 'yaml'];
  const excludedCategories = ['tokens', 'users', 'addresses', 'raw_config'];
  const strings = value => Array.isArray(value) && value.length > 0 && value.every(v => typeof v === 'string' && v.trim());
  if (!root?.append || !root.ownerDocument || [getContext, getLanguage, createUiV3, buildPayload, performDownload, clock, setTimer, clearTimer].some(fn => typeof fn !== 'function')) {
    throw new TypeError('root and injected getContext/getLanguage/createUiV3/buildPayload/performDownload/clock/timers are required');
  }
  const suppliedPolicy = options.policy;
  if (!suppliedPolicy || typeof suppliedPolicy.id !== 'string' || !suppliedPolicy.id.trim() || !strings(suppliedPolicy.allowlistedFields) || !strings(suppliedPolicy.neverInclude) || excludedCategories.some(key => !suppliedPolicy.neverInclude.includes(key))) {
    throw new TypeError('Explicit reviewed consumer policy with allowlistedFields and neverInclude is required');
  }
  const policy = Object.freeze({ id: suppliedPolicy.id, allowlistedFields: Object.freeze([...suppliedPolicy.allowlistedFields]), neverInclude: Object.freeze([...suppliedPolicy.neverInclude]) });
  if (!strings(options.formats) || options.formats.some(f => !allowedFormats.includes(f)) || new Set(options.formats).size !== options.formats.length || !options.formats.includes(defaultFormat) || typeof defaultFilename !== 'string') {
    throw new TypeError('Explicit formats/defaultFormat/defaultFilename are required');
  }
  const formats = Object.freeze([...options.formats]);
  const doc = root.ownerDocument;
  const mime = { json: 'application/json;charset=utf-8', csv: 'text/csv;charset=utf-8', txt: 'text/plain;charset=utf-8', yaml: 'application/yaml;charset=utf-8' };
  const copy = {
    en: { title: 'Export', filename: 'Filename', format: 'Format', private: 'Include reviewed private fields (this export only)', included: 'Included in the file', excluded: 'Excluded from the file', source: 'Source and limits', preview: 'Exact file content', save: 'Save', refresh: 'Refresh preview', cancel: 'Cancel', busy: 'Building preview… Save waits for confirmed bytes.', changed: 'Choices changed. Refresh preview before Save.', context: 'Source or access changed. Review the source and refresh preview.', unavailable: 'Source unavailable or unconfirmed. Reconnect or confirm the source, then refresh.', invalidFormat: 'Choose an allowed format: JSON, CSV, TXT or YAML as offered.', invalidName: 'Use a basename of 1–128 characters: no paths, control characters, reserved names or leading/trailing spaces.', extension: 'Filename must end with the selected extension. Edit the filename, then refresh.', timeout: 'Preview exceeded 10 seconds. Check the source and explicitly refresh.', buildError: 'Could not build a confirmed preview. Check the source and refresh.', unconfirmed: 'Bytes or source metadata are unconfirmed. Confirm the source and refresh.', noData: 'No confirmed file content. Select available data and refresh.', saving: 'Handing off the confirmed preview… Wait for the adapter result.', initiated: 'Download initiated. Saving to the filesystem is not confirmed. Refresh only for a new export intent.', saved: 'Save confirmed by the download adapter.', unknown: 'Download result unconfirmed. Check the previous attempt before explicitly refreshing for a new export intent.' },
    pl: { title: 'Eksport', filename: 'Nazwa pliku', format: 'Format', private: 'Dołącz sprawdzone pola prywatne (tylko ten eksport)', included: 'W pliku jest', excluded: 'W pliku nie ma', source: 'Źródło i ograniczenia', preview: 'Dokładna zawartość pliku', save: 'Zapisz', refresh: 'Odśwież podgląd', cancel: 'Anuluj', busy: 'Przygotowywanie podglądu… Zapis wymaga potwierdzonej zawartości.', changed: 'Wybór zmieniony. Odśwież podgląd przed zapisem.', context: 'Źródło lub uprawnienia zmienione. Sprawdź źródło i odśwież podgląd.', unavailable: 'Źródło niedostępne lub niepotwierdzone. Połącz lub potwierdź źródło i odśwież.', invalidFormat: 'Wybierz dostępny format: JSON, CSV, TXT lub YAML z listy.', invalidName: 'Użyj nazwy pliku o długości 1–128 znaków: bez ścieżek, znaków sterujących, nazw zastrzeżonych i skrajnych spacji.', extension: 'Nazwa pliku musi mieć rozszerzenie wybranego formatu. Popraw nazwę i odśwież.', timeout: 'Podgląd przekroczył 10 sekund. Sprawdź źródło i jawnie odśwież.', buildError: 'Nie udało się przygotować potwierdzonego podglądu. Sprawdź źródło i odśwież.', unconfirmed: 'Zawartość lub opis źródła niepotwierdzony. Potwierdź źródło i odśwież.', noData: 'Brak potwierdzonej zawartości pliku. Wybierz dostępne dane i odśwież.', saving: 'Przekazywanie potwierdzonego podglądu… Poczekaj na wynik zapisu.', initiated: 'Pobieranie rozpoczęte. Zapis na dysku nie jest potwierdzony. Odśwież tylko dla nowej próby eksportu.', saved: 'Adapter pobierania potwierdził zapis.', unknown: 'Wynik pobierania niepotwierdzony. Sprawdź poprzednią próbę przed jawnym odświeżeniem dla nowego eksportu.' },
  };
  const css = `
[data-ha-tools-export] { min-width:0;max-width:100%;color:var(--primary-text-color,#1e293b);font:inherit; }
[data-ha-tools-export] * { box-sizing:border-box; }
[data-ha-tools-export] dialog { width:min(520px,calc(100vw - 32px));max-width:none;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);min-width:0;margin:auto;padding:0;border:1px solid var(--divider-color,#e2e8f0);border-radius:18px;background:var(--card-background-color,#fff);color:inherit;font:inherit;box-shadow:0 24px 64px #0f172a33;overflow:hidden; }
[data-ha-tools-export] dialog[open] { display:flex;flex-direction:column; }
[data-ha-tools-export] dialog::backdrop { background:#0f172a66; }
[data-ha-tools-export] .ht-export-body { min-height:0;overflow:auto;overscroll-behavior:contain;padding:24px; }
[data-ha-tools-export] h2,[data-ha-tools-export] h3,[data-ha-tools-export] p,[data-ha-tools-export] li { overflow-wrap:anywhere;white-space:normal; }
[data-ha-tools-export] h2 { margin:0 0 16px;font-size:1.25em;line-height:1.4; }
[data-ha-tools-export] h3 { margin:16px 0 6px;font-size:1em;line-height:1.5; }
[data-ha-tools-export] p { line-height:1.5; }
[data-ha-tools-export] .ht-export-fields { display:grid;grid-template-columns:minmax(0,1fr);gap:12px; }
[data-ha-tools-export] label { display:flex;flex-direction:column;gap:6px;min-width:0;overflow-wrap:anywhere; }
[data-ha-tools-export] .ht-export-format { margin-top:16px; }
[data-ha-tools-export] .ht-export-private { flex-direction:row;align-items:center;min-height:44px;margin-top:12px; }
[data-ha-tools-export] input:not([type=checkbox]),[data-ha-tools-export] select,[data-ha-tools-export] button { font:inherit;min-width:44px;min-height:44px;max-width:100%; }
[data-ha-tools-export] input:not([type=checkbox]),[data-ha-tools-export] select { width:100%;color:inherit;background:var(--ht-export-field-bg,#f8fafc);border:1px solid var(--divider-color,#cbd5e1);border-radius:8px;padding:8px 12px; }
[data-ha-tools-export] input[type=checkbox] { width:24px;height:24px;flex:none;margin:10px; }
[data-ha-tools-export] [data-export-scope] { padding:12px 14px;border-radius:10px;margin-top:14px; }
[data-ha-tools-export] [data-export-scope] h3 { margin:0 0 6px; }
[data-ha-tools-export] [data-export-scope=included] { background:var(--ht-export-included-bg,#ecfdf3);color:var(--ht-export-included-text,#166534); }
[data-ha-tools-export] [data-export-scope=excluded] { background:var(--ht-export-excluded-bg,#fff1f2);color:var(--ht-export-excluded-text,#9f1239); }
[data-ha-tools-export] ul { padding:0;margin:0;list-style:none; }
[data-ha-tools-export] li { display:flex;gap:6px;line-height:1.5; }
[data-ha-tools-export] li + li { margin-top:4px; }
[data-ha-tools-export] [data-export-scope=included] li::before { content:'✓';flex:none; }
[data-ha-tools-export] [data-export-scope=excluded] li::before { content:'×';flex:none; }
[data-ha-tools-export] button { padding:8px 12px;white-space:normal;overflow-wrap:anywhere;cursor:pointer;border:1px solid transparent;border-radius:8px;color:var(--ht-export-accent,#0369a1);background:transparent; }
[data-ha-tools-export] [data-export=save] { color:var(--ht-export-save-text,#fff);background:var(--ht-export-accent,#0369a1); }
[data-ha-tools-export] :focus-visible { outline:3px solid var(--ht-export-accent,#0369a1);outline-offset:2px; }
[data-ha-tools-export] button:disabled { cursor:default;opacity:.6; }
[data-ha-tools-export] .ht-export-actions { display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;flex:none;padding:12px 24px;border-top:1px solid var(--divider-color,#e2e8f0);background:var(--card-background-color,#fff); }
[data-ha-tools-export] pre { max-width:100%;min-width:0;max-height:260px;overflow:auto;white-space:pre;margin:0;padding:12px;border:1px solid var(--divider-color,#cbd5e1);border-radius:8px;background:var(--ht-export-field-bg,#f8fafc); }
:host(.bento-dark) { --ht-export-field-bg:#0f172a;--ht-export-included-bg:#103827;--ht-export-included-text:#bbf7d0;--ht-export-excluded-bg:#43212a;--ht-export-excluded-text:#fda4af;--ht-export-accent:#7dd3fc;--ht-export-save-text:#0f172a; }
@media (max-width:399px) { [data-ha-tools-export] .ht-export-body { padding:16px; } [data-ha-tools-export] .ht-export-actions { padding:12px 16px;gap:6px; } }
@media (max-width:319px) { [data-ha-tools-export] dialog { width:calc(100vw - 16px); } [data-ha-tools-export] .ht-export-actions button { flex:1 1 auto; } }
`;  let container, nodes, L, ui, opener, alive = false, destroyed = false, serial = 0;
  let pending = null, handoff = null, ready = null, observed = null;
  const listeners = [];
  const on = (target, event, handler, capture = false) => {
    target.addEventListener(event, handler, capture);
    listeners.push(() => target.removeEventListener(event, handler, capture));
  };
  const contextKeys = ['role', 'userId', 'connectionId', 'datasetId', 'revision'];
  function readContext() {
    try {
      const value = getContext();
      if (!value || contextKeys.some(k => !['string', 'number'].includes(typeof value[k]) || String(value[k]).trim() === '' || (typeof value[k] === 'number' && !Number.isFinite(value[k])))) return null;
      return Object.freeze(Object.fromEntries([...contextKeys, 'connected', 'canExport', 'sourceConfirmed'].map(k => [k, value[k]])));
    } catch { return null; }
  }
  const same = (a, b) => !!a && !!b && [...contextKeys, 'connected', 'canExport', 'sourceConfirmed'].every(k => a[k] === b[k]);
  const available = c => !!c && c.connected === true && c.canExport === true && c.sourceConfirmed === true;
  const draft = () => Object.freeze({ filename: nodes.filename.value, format: nodes.format.value, includePrivate: nodes.private.checked });
  const sameDraft = (a, b) => a.filename === b.filename && a.format === b.format && a.includePrivate === b.includePrivate;
  function validation(value) {
    if (!formats.includes(value.format)) return 'invalidFormat';
    const name = value.filename;
    if (!name || [...name].length > 128 || name !== name.trim() || /[\p{Cc}\p{Cf}/\\<>:"|?*]/u.test(name) || /[. ]$/.test(name) || /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(?:\.|$)/i.test(name)) return 'invalidName';
    if (!name.endsWith(`.${value.format}`) || name.length <= value.format.length + 1) return 'extension';
    return null;
  }
  function status(code, message) {
    if (!alive) return;
    const result = ui.status(code); // exact existing W4 labels/icons/codes
    nodes.status.className = `ht-result-state ht-result-state--${result.code}`;
    nodes.status.dataset.resultState = result.code;
    nodes.status.replaceChildren();
    const icon = doc.createElement('span'); icon.setAttribute('aria-hidden', 'true'); icon.textContent = result.icon;
    nodes.status.append(icon, doc.createTextNode(` ${result.label}`));
    nodes.message.textContent = ` ${L[message]}`;
    nodes.save.disabled = !ready || !!pending || !!handoff;
    nodes.refresh.disabled = !!pending || !!handoff;
  }
  function stop(job) {
    if (!job) return;
    if (job.timer !== null) clearTimer(job.timer);
    job.timer = null; job.controller.abort();
  }
  function discard(resetPrivate = false) {
    serial++; stop(pending); pending = null; ready = null;
    if (alive) {
      nodes.preview.textContent = ''; nodes.included.replaceChildren(); nodes.excluded.replaceChildren(); nodes['source-limit'].textContent = '';
      if (resetPrivate) nodes.private.checked = false;
    }
  }
  function contextChanged() {
    if (!alive) return;
    observed = readContext(); discard(true);
    // Once a handoff began we cannot retract a browser download. Ignore its late
    // callback and retain the prohibition on a second write until it settles.
    if (handoff) handoff.controller.abort();
    status(root.isConnected && available(observed) ? 'unconfirmed' : 'no_data', 'context');
  }
  function validContext(original) {
    const current = readContext();
    if (!root.isConnected || !same(original, current) || !available(current)) { contextChanged(); return false; }
    return true;
  }
  function changeDraft() {
    if (!alive) return;
    if (!same(observed, readContext())) { contextChanged(); return; }
    discard();
    const error = validation(draft()); status(error ? 'error' : 'not_checked', error || 'changed');
  }
  function fillList(node, items) {
    node.replaceChildren(...items.map(text => { const li = doc.createElement('li'); li.textContent = text; return li; }));
  }
  async function refresh() {
    if (!alive || pending || handoff) return;
    const current = readContext();
    if (!same(observed, current)) { observed = current; discard(true); }
    const value = draft(), error = validation(value);
    discard();
    if (error) { status('error', error); return; }
    if (!root.isConnected || !available(current)) { status(!root.isConnected || current?.connected === false ? 'no_data' : 'unconfirmed', 'unavailable'); return; }
    observed = current;
    const job = { id: serial, context: current, draft: value, started: clock(), controller: new globalThis.AbortController(), timer: null };
    pending = job; status('not_checked', 'busy');
    const timeout = () => {
      if (!alive || pending !== job) return;
      discard(); status('unconfirmed', 'timeout');
    };
    job.timer = setTimer(timeout, 10000);
    try {
      const payload = await buildPayload(Object.freeze({ context: current, draft: value, policy, signal: job.controller.signal }));
      if (!alive || pending !== job || job.id !== serial) return;
      if (clock() - job.started >= 10000) { timeout(); return; }
      if (!validContext(current)) return;
      clearTimer(job.timer); job.timer = null;
      if (!sameDraft(value, draft())) { changeDraft(); return; }
      const { serialized, confirmed, sourceConfirmed, status: resultState, included, excluded, sourceLimit } = payload || {};
      if (resultState === 'no_data' || serialized === '') { pending = null; status('no_data', 'noData'); return; }
      if (confirmed !== true || sourceConfirmed !== true || !['success', 'partial'].includes(resultState) || typeof serialized !== 'string' || !strings(included) || !strings(excluded) || typeof sourceLimit !== 'string' || !sourceLimit.trim()) {
        pending = null; status('unconfirmed', 'unconfirmed'); return;
      }
      // Freeze the only serialized bytes and build the only Blob NOW; Save never
      // re-runs serialization or builds a second payload from potentially newer data.
      ready = Object.freeze({ serialized, blob: new globalThis.Blob([serialized], { type: mime[value.format] }), context: current, draft: value });
      nodes.preview.textContent = ready.serialized;
      fillList(nodes.included, [...included]); fillList(nodes.excluded, [...excluded]);
      nodes['source-limit'].textContent = sourceLimit;
      pending = null; status(resultState, 'changed'); nodes.message.textContent = '';
    } catch {
      if (!alive || pending !== job || job.id !== serial) return;
      if (clock() - job.started >= 10000) { timeout(); return; }
      if (!validContext(current)) return;
      discard(); status('error', 'buildError');
    }
  }
  async function save() {
    if (!alive || !ready || pending || handoff) return;
    if (!validContext(ready.context)) return;
    const value = draft(), error = validation(value);
    if (error || !sameDraft(value, ready.draft) || nodes.preview.textContent !== ready.serialized) {
      discard(); status(error ? 'error' : 'unconfirmed', error || 'changed'); return;
    }
    const snapshot = ready; ready = null; // consume intent BEFORE invoking adapter
    const job = { id: serial, context: snapshot.context, controller: new globalThis.AbortController() };
    handoff = job; status('unconfirmed', 'saving');
    // choices cannot initiate another preview while the adapter result is unknown
    for (const key of ['filename', 'format', 'private']) nodes[key].disabled = true;
    try {
      const result = await performDownload(Object.freeze({ serialized: snapshot.serialized, blob: snapshot.blob, filename: snapshot.draft.filename, format: snapshot.draft.format, context: snapshot.context, signal: job.controller.signal }));
      if (!alive || handoff !== job || job.id !== serial || !validContext(job.context)) return;
      status(result?.outcome === 'saved' ? 'success' : 'unconfirmed', result?.outcome === 'saved' ? 'saved' : result?.outcome === 'initiated' ? 'initiated' : 'unknown');
    } catch {
      if (alive && handoff === job && job.id === serial && validContext(job.context)) status('unconfirmed', 'unknown');
    } finally {
      if (handoff === job) {
        handoff = null;
        if (alive) {
          for (const key of ['filename', 'format', 'private']) nodes[key].disabled = false;
          nodes.refresh.disabled = false; nodes.save.disabled = true;
          if (job.id !== serial) status('unconfirmed', 'unknown');
        }
      }
    }
  }
  function focusable() {
    return Array.from(nodes.dialog.querySelectorAll('input,select,button,[tabindex="0"]')).filter(el => !el.disabled);
  }
  function keydown(event) {
    if (!alive) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancel(); }
    if (event.key === 'Tab') {
      const items = focusable(), first = items[0], last = items.at(-1);
      const active = nodes.dialog.getRootNode().activeElement || root.activeElement || doc.activeElement;
      if (event.shiftKey && (active === first || !nodes.dialog.contains(active))) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (active === last || !nodes.dialog.contains(active))) { event.preventDefault(); first?.focus(); }
    }
  }
  function cancel() {
    if (!alive) return;
    discard(true); if (handoff) handoff.controller.abort();
    alive = false; listeners.splice(0).forEach(off => off());
    if (nodes.dialog.open) nodes.dialog.close();
    container.remove();
    container = null; nodes = null; observed = null;
    // A pending handoff remains latched until settled: reopening never repeats it.
    if (opener?.isConnected && typeof opener.focus === 'function') opener.focus();
    opener = null;
  }
  function open({ opener: target } = {}) {
    if (destroyed) throw new Error('Export dialog destroyed');
    if (alive) return;
    const language = String(getLanguage());
    L = copy[language.startsWith('pl') ? 'pl' : 'en'];
    ui = createUiV3({ language });
    opener = target || root.activeElement || doc.activeElement;
    container = doc.createElement('div'); container.setAttribute('data-ha-tools-export', '');
    // The own shadow boundary contains CSS and local IDs; adjacent W4 status
    // elements retain their existing styling. Consumers can query this open root.
    const shadow = container.attachShadow({ mode: 'open' });
    if (root.host?.classList.contains('bento-dark')) container.classList.add('bento-dark');
    const style = doc.createElement('style'); style.textContent = ':host{display:block;min-width:0;max-width:100%;}' + css + '\n' + ui.css;
    shadow.append(style);
    const shell = doc.createElement('div'); shell.setAttribute('data-ha-tools-export', ''); shadow.append(shell);
    nodes = {};
    const make = (tag, key, parent, text) => { const node = doc.createElement(tag); if (key) { node.dataset.export = key; nodes[key] = node; } if (text) node.textContent = text; parent.append(node); return node; };
    const dialog = make('dialog', 'dialog', shell); dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true');
    const body = make('div', null, dialog); body.className = 'ht-export-body';
    const title = make('h2', 'title', body, L.title);
    // Locally unique IDs, no random or global counters/persistent state.
    const prefix = `ht-export-${String(clock()).replace(/\W/g, '')}`;
    title.id = prefix + '-title'; dialog.setAttribute('aria-labelledby', title.id);
    const fields = make('div', null, body); fields.className = 'ht-export-fields';
    const filenameLabel = make('label', null, fields); make('span', null, filenameLabel, L.filename);
    const filename = make('input', 'filename', filenameLabel); filename.type = 'text'; filename.value = defaultFilename; filename.autocomplete = 'off';
    for (const key of ['included', 'excluded']) {
      const scope = make('section', null, body); scope.dataset.exportScope = key;
      make('h3', null, scope, L[key]); make('ul', key, scope);
    }
    const formatLabel = make('label', null, body); formatLabel.className = 'ht-export-format'; make('span', null, formatLabel, L.format);
    const format = make('select', 'format', formatLabel);
    formats.forEach(value => { const option = make('option', null, format, value.toUpperCase()); option.value = value; }); format.value = defaultFormat;
    const privateLabel = make('label', null, body); privateLabel.className = 'ht-export-private';
    const privateInput = make('input', 'private', privateLabel); privateInput.type = 'checkbox'; privateInput.checked = false; make('span', null, privateLabel, L.private);
    const statusLine = make('p', null, body); statusLine.setAttribute('role', 'status'); statusLine.setAttribute('aria-live', 'polite');
    make('span', 'status', statusLine); make('span', 'message', statusLine);
    make('h3', null, body, L.source); make('p', 'source-limit', body);
    const previewHeading = make('h3', null, body, L.preview); previewHeading.id = prefix + '-preview';
    const preview = make('pre', 'preview', body); preview.tabIndex = 0; preview.setAttribute('aria-labelledby', previewHeading.id);
    const actions = make('div', null, dialog); actions.className = 'ht-export-actions';
    for (const key of ['refresh', 'save', 'cancel']) { const button = make('button', key, actions, L[key]); button.type = 'button'; }
    root.append(container); alive = true; observed = readContext();
    for (const [key, event] of [['filename', 'input'], ['format', 'change'], ['private', 'change']]) on(nodes[key], event, changeDraft);
    on(nodes.refresh, 'click', refresh); on(nodes.save, 'click', save); on(nodes.cancel, 'click', cancel);
    on(dialog, 'keydown', keydown);
    on(dialog, 'cancel', event => { event.preventDefault(); cancel(); });
    on(dialog, 'close', () => { if (alive && nodes?.dialog === dialog) cancel(); });
    try {
      if (typeof dialog.showModal !== 'function') throw new Error('Native export dialog is unavailable');
      dialog.showModal();
    } catch (error) {
      cancel();
      throw error;
    }
    // The consumer supplies exact opener even when its shadow DOM hides activeElement.
    filename.focus();
    if (handoff) {
      for (const key of ['filename', 'format', 'private']) nodes[key].disabled = true;
      preview.focus();
      status('unconfirmed', 'saving');
    } else { status('not_checked', 'changed'); void refresh(); }
  }
  function destroy() { cancel(); destroyed = true; }
  return Object.freeze({ open, cancel, contextChanged, destroy });
}
// END HA TOOLS EXPORT V3

// Component-local XSS protection: never reads from or publishes a global helper.
const _esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

// Provenance: ha-tools-shared shared/ha-tools-card-layout.js 1.0.4 SHA256 d20f816edec8c73720bcc5c4726f1997be417d1387d1d00f165248f4156010bd
// HA_CARD_LAYOUT_START
// HA Tools card layout DB1 1.0.4 (ha-tools-shared shared/ha-tools-card-layout.js):
// variants, sections grid, appearance, tap/hold/double actions, small-card
// summary rendering, full-card dialog, ha-form editor schema and guarded
// registration. Vendored inside each consumer's closure, never a window API.
//
// Contract for consumers (one card):
//   const L = createCardLayoutV1();
//   setConfig(raw)      { this._raw = raw; this._layout = L.normalizeCardLayoutConfig(raw, SPEC); }
//   getGridOptions()    { return L.cardGridOptions(this._layout, SPEC); }
//   getCardSize()       { return L.cardSize(this._layout, SPEC); }
//   render small        root.innerHTML = `<style>${L.layoutCss}</style>` +
//                         L.renderSummary(this._layout, SPEC.summary(hass, this._layout), esc);
//                       L.bindCardActions(root.querySelector('[data-hat-open]'), {
//                         tap: () => L.fireTapAction(this, L.tapAction(this._layout), {tagName, config: L.fullConfigFor(this._raw), hass}),
//                         hold: ..., doubleTap: ... });
//   full card         reads showTitle(config): false inside the full-card dialog, where
//                       only the card's own title text is hidden (actions, status stay).
//   `variant` absent (normalized.variant === null) means the tool's own legacy
//   rendering and SPEC.fullGrid: existing YAML must render exactly as before.
//   Persist the raw config; the normalized object is runtime-only.
//
// State colours (1.0.4, one rule for the portfolio): ok and idle colour only
// the icon. warn and error also tint the card background with the theme's
// --warning-color / --error-color at STATE_TINT % over the card background
// (a translucent layer, so `flat` tints whatever is behind it the same way);
// text on a tinted card keeps >= 4.5:1 in HA's light and dark themes.
// accent: theme opts out (theme colour instead of state colour). Themes and
// card-mod override the layer with --ha-tools-warn-tint / --ha-tools-error-tint.
// Tools must not add their own state background on top of it.
// Compact (1.0.4): its height does not depend on width or the user's role.
// Every line is one line with an ellipsis and its full text in `title`;
// action buttons never wrap; when quick actions are configured but none is
// offered to this user (e.g. administrator-only actions for a household
// member) the empty action row keeps its height. The one exception is a
// notice (summary.notice, e.g. a missing entity): it wraps below the lines,
// because a warning cut by an ellipsis hides what to do.
// Missing entities (1.0.4): entityRefs / missingEntities / missingEntityNotice
// name an entity of the card's own YAML that no longer exists, with the
// editor's label of its field (never the raw key such as `tap_entity`).
function createCardLayoutV1() {
  // Not named VERSION: frontend publish checks take a plugin's own version from
  // a version constant of that name in the asset, and this module is vendored into plugins.
  const LAYOUT_VERSION = '1.0.4';
  const VARIANTS = ['button', 'tile', 'compact', 'full'];
  const TAP_KINDS = ['full', 'more-info', 'navigate'];
  const GESTURE_KINDS = ['none', 'full', 'more-info', 'navigate'];
  const APPEARANCES = ['card', 'flat', 'pill'];
  const ACCENTS = ['state', 'theme'];
  const STATES = ['ok', 'warn', 'error', 'idle'];
  const BOOLEANS = ['show_header', 'show_help', 'show_support', 'show_icon', 'show_name', 'show_state'];
  const MAX_QUICK_ACTIONS = 3;
  const BASE_DEFAULTS = {show_header:true, show_help:true, show_support:true, show_icon:true, show_name:true,
    show_state:true, appearance:'card', accent:'state', tap_target:'full', hold_action:'none', double_tap_action:'none'};
  const GRID = {
    button: {columns:6, rows:1, min_columns:3, min_rows:1, max_rows:1},
    tile: {columns:6, rows:1, min_columns:3, min_rows:1, max_rows:2},
    compact: {columns:12, rows:'auto', min_rows:2, min_columns:6},
  };
  const DEFAULT_FULL_GRID = {columns:12, min_rows:3, min_columns:6};
  // Shared by layoutCss and estimateRows: every text line is nowrap+ellipsis
  // and actions never wrap, so heights do not depend on the card width.
  const METRICS = {row:56, gap:8, pad:8, icon:36, line:20, small:16, action:36, lineGap:4};
  // Button and tile wider than 140 px follow Bubble Card's button (measured on
  // a live dashboard): 42 px icon circle, 24 px glyph, 10 px to the text, 13/18
  // name, 12/18 state at 70 % opacity, 16 px after the text.
  const BUTTON = {icon:42, glyph:24, textGap:10, name:13, state:12, line:18, end:16, stateOpacity:0.7};
  // Background tint of warn and error cards, in % of the state colour.
  const STATE_TINT = 16;
  const ENTITY_ID = /^[a-z0-9_]+\.[a-z0-9_]+$/;
  const ICON = /^[a-z0-9-]+:[a-z0-9-]+$/;
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const copy = value => Array.isArray(value) ? value.map(copy) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, copy(v)])) : value;
  const label = (value, language) => {
    if (value && typeof value === 'object') return String(String(language).startsWith('pl') ? value.pl ?? value.en ?? '' : value.en ?? value.pl ?? '');
    return value == null ? '' : String(value);
  };
  const validPath = value => typeof value === 'string' && value.length <= 512 && /^\/(?!\/)[^\s\\\u0000-\u001f\u007f]*$/.test(value);

  // ---- spec ---------------------------------------------------------------
  function checkSpec(spec = {}) {
    if (!spec || typeof spec !== 'object') throw new TypeError('card layout spec must be an object');
    const tabs = spec.tabs || [];
    if (!Array.isArray(tabs) || new Set(tabs).size !== tabs.length || tabs.some(id => typeof id !== 'string' || !id)) throw new TypeError('spec.tabs must be unique tab ids');
    if (spec.defaultTab !== undefined && !tabs.includes(spec.defaultTab)) throw new TypeError('spec.defaultTab must be one of spec.tabs');
    const variants = spec.variants || VARIANTS;
    if (!Array.isArray(variants) || !variants.length || variants.some(v => !VARIANTS.includes(v))) throw new TypeError('spec.variants must be a subset of ' + VARIANTS.join(', '));
    const quick = spec.quickActions || [];
    if (!Array.isArray(quick) || new Set(quick.map(a => a?.id)).size !== quick.length || quick.some(a => typeof a?.id !== 'string' || !a.id)) throw new TypeError('spec.quickActions must have unique ids');
    for (const [key, scope] of Object.entries(spec.scope || {})) {
      if (!['entity', 'area', 'select', 'text'].includes(scope?.selector)) throw new TypeError(`spec.scope.${key}.selector must be entity / area / select / text`);
      if (scope.selector === 'select' && !Array.isArray(scope.options)) throw new TypeError(`spec.scope.${key}.options must be a list`);
    }
    return {tabs, variants, quick, defaults:{...BASE_DEFAULTS, ...(spec.defaults || {})}, lenient:new Set(spec.lenientKeys || [])};
  }
  const defaultQuickActions = s => s.quick.filter(a => a.default === true).map(a => a.id).slice(0, MAX_QUICK_ACTIONS);
  const defaultTabFor = (spec, visible) => spec.defaultTab !== undefined && visible.includes(spec.defaultTab) ? spec.defaultTab : visible[0];

  // ---- normalization ------------------------------------------------------
  // Throws only for keys this module introduces. Keys listed in
  // spec.lenientKeys existed in the tool before DB1: an invalid value falls
  // back to the default exactly as the tool tolerated it. `title` never throws.
  function normalizeCardLayoutConfig(config, spec = {}) {
    if (config === undefined) config = {};
    if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Invalid configuration: expected an object');
    const s = checkSpec(spec);
    const out = {...config};
    const fail = (key, message) => { if (!s.lenient.has(key)) throw new Error(`${key}: ${message}`); return undefined; };
    const given = key => own(config, key) && config[key] !== undefined;

    // Variant. compact:true is the legacy flag; spec.legacyCompact keeps the
    // tool's old compact rendering (variant stays null, config.compact passes through).
    let variant = null;
    if (given('variant')) {
      variant = s.variants.includes(config.variant) ? config.variant : fail('variant', `expected one of ${s.variants.join(' / ')}`) ?? null;
    } else if (config.compact === true && !spec.legacyCompact && s.variants.includes('compact')) variant = 'compact';
    out.variant = variant;

    for (const key of BOOLEANS) out[key] = given(key) ? (typeof config[key] === 'boolean' ? config[key] : fail(key, 'expected true or false') ?? s.defaults[key]) : s.defaults[key];
    out.appearance = given('appearance') ? (APPEARANCES.includes(config.appearance) ? config.appearance : fail('appearance', 'expected card / flat / pill') ?? s.defaults.appearance) : s.defaults.appearance;
    out.accent = given('accent') ? (ACCENTS.includes(config.accent) ? config.accent : fail('accent', 'expected state / theme') ?? s.defaults.accent) : s.defaults.accent;
    if (given('icon') && !(typeof config.icon === 'string' && ICON.test(config.icon))) { fail('icon', 'expected an icon such as mdi:shield'); delete out.icon; }
    if (given('name') && typeof config.name !== 'string') { fail('name', 'expected text'); delete out.name; }
    if (given('title') && typeof config.title !== 'string' && typeof config.title !== 'number') delete out.title;

    // Entity and path used by tap/hold/double. spec.entityKey names a legacy
    // key (EO: `entity`) read when tap_entity is absent.
    const entity = given('tap_entity') ? config.tap_entity : spec.entityKey && given(spec.entityKey) ? config[spec.entityKey] : undefined;
    out.tap_entity = null;
    if (entity !== undefined) {
      if (typeof entity === 'string' && ENTITY_ID.test(entity)) out.tap_entity = entity;
      else if (given('tap_entity')) fail('tap_entity', 'expected an entity id such as sensor.example');
    }
    out.navigation_path = null;
    if (given('navigation_path')) {
      if (validPath(config.navigation_path)) out.navigation_path = config.navigation_path;
      else fail('navigation_path', 'expected a Home Assistant path starting with a single /');
    }
    const gesture = (key, kinds) => {
      if (!given(key)) return s.defaults[key];
      let value = config[key];
      if (typeof value === 'string' && value.startsWith('/') && kinds === TAP_KINDS) {
        // DH/Baby shipped `tap_target: /panel` before DB1.
        return validPath(value) ? {action:'navigate', navigation_path:value} : fail(key, 'path must start with a single /') ?? s.defaults[key];
      }
      if (typeof value === 'string' && spec.tapAliases && own(spec.tapAliases, value)) value = spec.tapAliases[value];
      if (typeof value === 'string') return kinds.includes(value) ? value : fail(key, `expected one of ${kinds.join(' / ')}`) ?? s.defaults[key];
      if (value && typeof value === 'object' && !Array.isArray(value) && kinds.includes(value.action)) {
        if (value.entity !== undefined && !(typeof value.entity === 'string' && ENTITY_ID.test(value.entity))) return fail(key, 'entity must be an entity id') ?? s.defaults[key];
        if (value.navigation_path !== undefined && !validPath(value.navigation_path)) return fail(key, 'navigation_path must start with a single /') ?? s.defaults[key];
        return {...value};
      }
      return fail(key, `expected one of ${kinds.join(' / ')}`) ?? s.defaults[key];
    };
    out.tap_target = gesture('tap_target', TAP_KINDS);
    out.hold_action = gesture('hold_action', GESTURE_KINDS);
    out.double_tap_action = gesture('double_tap_action', GESTURE_KINDS);
    for (const key of ['tap_target', 'hold_action', 'double_tap_action']) {
      const kind = typeof out[key] === 'string' ? out[key] : out[key].action;
      if (kind === 'more-info' && !(out[key].entity || out.tap_entity)) fail(key, 'more-info needs tap_entity');
      if (kind === 'navigate' && !(out[key].navigation_path || out.navigation_path)) fail(key, 'navigate needs navigation_path');
    }

    // Tabs exist only for tools that declare them; otherwise the keys pass through.
    if (s.tabs.length) {
      let visible = s.tabs;
      if (given('tabs')) {
        const tabs = config.tabs;
        if (Array.isArray(tabs) && tabs.length && new Set(tabs).size === tabs.length && tabs.every(id => s.tabs.includes(id))) visible = [...tabs];
        else fail('tabs', `expected a non-empty list of unique tabs from ${s.tabs.join(', ')}`);
      }
      out.tabs = visible;
      out.default_tab = defaultTabFor(spec, visible);
      if (given('default_tab')) {
        if (visible.includes(config.default_tab)) out.default_tab = config.default_tab;
        else fail('default_tab', `must be one of the visible tabs (${visible.join(', ')})`);
      }
    }

    if (s.quick.length) {
      out.quick_actions = defaultQuickActions(s);
      if (given('quick_actions')) {
        const ids = config.quick_actions, known = s.quick.map(a => a.id);
        if (Array.isArray(ids) && ids.length <= MAX_QUICK_ACTIONS && new Set(ids).size === ids.length && ids.every(id => known.includes(id))) out.quick_actions = [...ids];
        else fail('quick_actions', `expected up to ${MAX_QUICK_ACTIONS} unique actions from ${known.join(', ')}`);
      }
    }

    for (const [key, scope] of Object.entries(spec.scope || {})) {
      if (!given(key)) continue;
      const value = config[key], list = Array.isArray(value) ? value : [value];
      const ok = (scope.multiple ? Array.isArray(value) : !Array.isArray(value)) && list.every(item =>
        scope.selector === 'entity' ? typeof item === 'string' && ENTITY_ID.test(item) && (!scope.domain || item.startsWith(scope.domain + '.'))
          : scope.selector === 'select' ? scope.options.some(option => (option?.value ?? option) === item)
            : typeof item === 'string' && item.length > 0);
      // A lenient (pre-DB1) scope key keeps the tool's own handling of its value.
      if (!ok) fail(key, `invalid ${scope.selector}${scope.multiple ? ' list' : ''}`);
    }
    return out;
  }

  // ---- grid ---------------------------------------------------------------
  function cardGridOptions(normalized, spec = {}, state = {}) {
    const variant = normalized?.variant ?? null;
    if (state.expanded !== true && GRID[variant]) return {...GRID[variant]};
    if (variant === null && normalized?.compact === true && spec.legacyCompact?.grid) return {...spec.legacyCompact.grid};
    return {...(spec.fullGrid || DEFAULT_FULL_GRID)};
  }
  function cardSize(normalized, spec = {}, state = {}) {
    const variant = normalized?.variant ?? null;
    if (state.expanded !== true && (variant === 'button' || variant === 'tile')) return 1;
    if (state.expanded !== true && variant === 'compact') return spec.compactCardSize ?? 3;
    if (variant === null && normalized?.compact === true && spec.legacyCompact?.cardSize) return spec.legacyCompact.cardSize;
    return spec.fullCardSize ?? 6;
  }
  // Rows the small variant needs in a sections grid (56 px rows, 8 px gaps).
  function estimateRows(variant, shape = {}) {
    const m = METRICS;
    let height;
    if (variant === 'button' || variant === 'tile') height = m.row;
    else if (variant === 'compact') {
      height = m.pad * 2 + m.icon;
      if (shape.secondary) height += m.lineGap + m.line;
      if (Math.min(shape.actions || 0, MAX_QUICK_ACTIONS) > 0) height += m.lineGap + m.action;
    } else return null;
    return Math.max(1, Math.ceil((height + m.gap) / (m.row + m.gap)));
  }

  // ---- actions ------------------------------------------------------------
  // Descriptor: {kind:'open-full'|'more-info'|'navigate'|'none', entityId?, path?}
  function tapAction(normalized, which = 'tap') {
    const key = which === 'hold' ? 'hold_action' : which === 'double_tap' ? 'double_tap_action' : 'tap_target';
    const value = normalized?.[key] ?? (key === 'tap_target' ? 'full' : 'none');
    const kind = typeof value === 'string' ? value : value?.action;
    if (kind === 'more-info') {
      const entityId = value?.entity || normalized.tap_entity;
      return entityId ? {kind:'more-info', entityId} : {kind:'none'};
    }
    if (kind === 'navigate') {
      const path = value?.navigation_path || normalized.navigation_path;
      return validPath(path) ? {kind:'navigate', path} : {kind:'none'};
    }
    if (kind === 'full') return {kind:'open-full'};
    return {kind:'none'};
  }
  // Dispatches HA's own frontend events; never calls services. Returns true
  // when handled. 'open-full' needs fullCard = {tagName, config, hass?, title?, language?};
  // the dialog title is the small card's name, title or tool name (displayNameFor).
  function fireTapAction(host, descriptor, fullCard) {
    const win = host?.ownerDocument?.defaultView || (typeof window !== 'undefined' ? window : null);
    if (!win || !descriptor) return false;
    const Custom = win.CustomEvent || (typeof CustomEvent !== 'undefined' ? CustomEvent : null);
    if (descriptor.kind === 'more-info' && typeof descriptor.entityId === 'string' && ENTITY_ID.test(descriptor.entityId)) {
      host.dispatchEvent(new Custom('hass-more-info', {detail:{entityId:descriptor.entityId}, bubbles:true, composed:true}));
      return true;
    }
    if (descriptor.kind === 'navigate' && validPath(descriptor.path)) {
      win.history.pushState(null, '', descriptor.path);
      win.dispatchEvent(new Custom('location-changed', {detail:{replace:false}}));
      return true;
    }
    if (descriptor.kind === 'open-full' && fullCard?.tagName) return !!openFullCardDialog(host, fullCard.tagName, fullCard.config, fullCard);
    return false;
  }
  // Pointer, click and keyboard (Enter/Space) on the [data-hat-open] element.
  // Without a doubleTap handler a tap fires immediately.
  function bindCardActions(element, handlers = {}, options = {}) {
    const holdMs = options.holdMs ?? 500, doubleMs = options.doubleMs ?? 250;
    let holdTimer = null, tapTimer = null, held = false;
    const clearHold = () => { if (holdTimer !== null) clearTimeout(holdTimer); holdTimer = null; };
    const tap = () => {
      if (!handlers.doubleTap) { handlers.tap?.(); return; }
      if (tapTimer !== null) { clearTimeout(tapTimer); tapTimer = null; handlers.doubleTap(); return; }
      tapTimer = setTimeout(() => { tapTimer = null; handlers.tap?.(); }, doubleMs);
    };
    const down = event => {
      if (!handlers.hold || (event.button !== undefined && event.button !== 0)) return;
      held = false; clearHold();
      holdTimer = setTimeout(() => { holdTimer = null; held = true; handlers.hold(); }, holdMs);
    };
    const click = event => { clearHold(); if (held) { held = false; event.preventDefault?.(); return; } tap(); };
    const key = event => {
      if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault?.(); handlers.tap?.();
    };
    const menu = event => { if (handlers.hold) event.preventDefault?.(); };
    const listeners = [['pointerdown', down], ['pointerup', clearHold], ['pointercancel', clearHold], ['pointerleave', clearHold], ['click', click], ['keydown', key], ['contextmenu', menu]];
    for (const [type, fn] of listeners) element.addEventListener(type, fn);
    return () => { clearHold(); if (tapTimer !== null) clearTimeout(tapTimer); tapTimer = null; for (const [type, fn] of listeners) element.removeEventListener(type, fn); };
  }
  // The config given to the full card inside the dialog: same tool settings,
  // full layout, no small-card keys (prevents a dialog opening a dialog).
  // The dialog header already shows the title, so show_title: false asks the
  // card to hide only its own title text; its header actions and status stay.
  // show_header is never set here: an explicit value in the YAML passes through.
  // A card that ignores show_title shows the title twice, which is harmless.
  function fullConfigFor(config = {}) {
    const out = copy(config);
    for (const key of ['compact', 'tap_target', 'tap_entity', 'navigation_path', 'hold_action', 'double_tap_action', 'appearance', 'accent', 'show_icon', 'show_name', 'show_state', 'icon', 'name', 'quick_actions']) delete out[key];
    out.variant = 'full';
    out.show_title = config?.show_title === true;
    return out;
  }
  // Whether a card shows its own title text (false only for show_title: false).
  const showTitle = config => config?.show_title !== false;
  // The full-card dialog title of a small card: its `name`, then its `title`,
  // then the tool's name, as renderSummary writes it on the [data-hat-open]
  // element; '' when absent.
  function displayNameFor(host) {
    const el = host?.shadowRoot?.querySelector?.('[data-hat-open][data-hat-name]');
    return el ? el.getAttribute('data-hat-name') || '' : '';
  }

  // ---- full card dialog ---------------------------------------------------
  const DIALOG_TAG = 'ha-tools-full-card-dialog-v1';
  // Behaviour revision of the dialog element. A window defines the element
  // once; when an older bundle defined it first, this copy uses its own tag
  // (DIALOG_TAG-r<revision>) instead of the older behaviour.
  const DIALOG_REVISION = 2;
  const DIALOG_CSS = `:host{position:fixed;inset:0;z-index:8;pointer-events:none}
dialog{pointer-events:auto;box-sizing:border-box;inline-size:min(calc(100vw - 32px),960px);max-inline-size:none;max-block-size:calc(100dvh - 32px);padding:0;border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--divider-color,#e0e0e0));border-radius:var(--ha-dialog-border-radius,var(--ha-card-border-radius,12px));background:var(--ha-dialog-surface-background,var(--card-background-color,#fff));color:var(--primary-text-color,#212121);overflow:hidden;display:flex;flex-direction:column}
dialog:not([open]){display:none}
dialog::backdrop{background:var(--ha-dialog-scrim-color,var(--dialog-backdrop-color,rgba(0,0,0,.32)))}
header{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border-block-end:1px solid var(--divider-color,#e0e0e0)}
h2{flex:1;min-inline-size:0;margin:0;font-size:18px;line-height:24px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
button{display:grid;place-items:center;inline-size:44px;block-size:44px;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;font:inherit;cursor:pointer}
button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
.body{overflow:auto;overscroll-behavior:contain;padding:8px;min-block-size:0}
[data-hat-guard]{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;opacity:0}
@media (max-width:599px){dialog{inline-size:100vw;block-size:100dvh;max-block-size:100dvh;margin:0;border:0;border-radius:0}}`;
  // Sequential focus order of a subtree, across open shadow roots and slots
  // (flat tree order). Hidden, disabled and inert elements are skipped.
  function tabbableElements(root) {
    const out = [];
    const visible = el => typeof el.checkVisibility === 'function' ? el.checkVisibility({visibilityProperty:true, checkVisibilityCSS:true}) : el.getClientRects?.().length > 0;
    const tabbable = el => el.tabIndex >= 0 && el.disabled !== true && !el.matches?.(':disabled') && !el.inert && !el.hasAttribute?.('data-hat-guard') && visible(el);
    const children = node => {
      if (node.shadowRoot) return [...node.shadowRoot.children];
      if (node.localName === 'slot' && typeof node.assignedElements === 'function') {
        const assigned = node.assignedElements({flatten:true});
        if (assigned.length) return assigned;
      }
      return [...(node.children || [])];
    };
    const visit = node => { for (const el of children(node)) { if (el.inert) continue; if (tabbable(el)) out.push(el); visit(el); } };
    visit(root);
    return out;
  }
  // Where Tab / Shift+Tab must move focus so it never leaves the modal dialog;
  // null lets the browser move it. `inside` = focus is in the dialog,
  // `active` = the deepest focused element, `list` = tabbableElements(dialog).
  function tabTrapTarget({shift = false, inside = true, active = null, list = []} = {}) {
    if (!list.length) return null;
    const first = list[0], last = list[list.length - 1];
    if (!inside) return shift ? last : first;
    if (!shift && active === last) return first;
    if (shift && active === first) return last;
    return null;
  }
  // Where focus goes when the dialog closes: the opener while it is still in
  // the page; after the small card re-rendered (opener replaced), the
  // [data-hat-open] element of the same card, then the card itself.
  function returnTarget(opener, host) {
    if (opener?.isConnected) return opener;
    if (!host?.isConnected) return null;
    const open = host.shadowRoot?.querySelector?.('[data-hat-open]');
    return open?.isConnected ? open : host;
  }
  // Focused elements from the document down through open shadow roots.
  function activeChain(doc) {
    const chain = [];
    for (let a = doc.activeElement; a; a = a.shadowRoot?.activeElement) chain.push(a);
    return chain;
  }
  // True when `el` sits inside an open modal <dialog> other than `own`.
  function inOtherModal(el, own) {
    for (let n = el; n; n = n.parentNode || n.host) if (n !== own && n.localName === 'dialog' && n.matches?.(':modal')) return true;
    return false;
  }
  // Defined once per window, whichever bundle loads first.
  function defineFullCardDialog(win) {
    const existing = win.customElements.get(DIALOG_TAG);
    if (existing && (existing.haToolsRevision || 0) >= DIALOG_REVISION) return DIALOG_TAG;
    const tag = existing ? `${DIALOG_TAG}-r${DIALOG_REVISION}` : DIALOG_TAG;
    if (win.customElements.get(tag)) return tag;
    win.customElements.define(tag, class extends win.HTMLElement {
      static get haToolsRevision() { return DIALOG_REVISION; }
      open({tagName, config, hass, title, language, opener, host}) {
        const doc = this.ownerDocument, view = doc.defaultView, pl = String(language || '').startsWith('pl');
        const root = this.shadowRoot || this.attachShadow({mode:'open'});
        root.innerHTML = `<style>${DIALOG_CSS}</style><dialog aria-labelledby="t" aria-modal="true"><header><h2 id="t"></h2><button type="button" data-close autofocus><ha-icon icon="mdi:close" aria-hidden="true"></ha-icon></button></header><div class="body"></div><span data-hat-guard tabindex="0" aria-hidden="true"></span></dialog>`;
        root.querySelector('h2').textContent = title ? String(title) : '';
        const close = root.querySelector('[data-close]');
        close.setAttribute('aria-label', pl ? 'Zamknij' : 'Close');
        const card = doc.createElement(tagName);
        card.setConfig(copy(config || {}));
        if (hass) card.hass = hass;
        root.querySelector('.body').append(card);
        this._card = card; this._opener = opener || null; this._host = host || null;
        this._id = Math.random().toString(36).slice(2);
        this._popstate = () => { if (view.history.state?.haToolsFullCard !== this._id) this.close(true); };
        const dialog = root.querySelector('dialog');
        dialog.addEventListener('cancel', event => { event.preventDefault(); this.close(); });
        close.addEventListener('click', () => this.close());
        // Focus trap: Tab after the last control and Shift+Tab before the close
        // button wrap around, so focus never reaches the page or browser chrome.
        // A dialog Home Assistant opens on top (more-info from a row in the
        // full card) keeps its own focus; ours resumes when it closes.
        this._keydown = event => {
          if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
          const chain = activeChain(doc), active = chain[chain.length - 1] || null, inside = chain.includes(this);
          if (!inside && inOtherModal(active, dialog)) return;
          const target = tabTrapTarget({shift:event.shiftKey, inside, active, list:tabbableElements(dialog)});
          if (target) { event.preventDefault(); target.focus(); }
        };
        this._lastFocus = null;
        dialog.addEventListener('focusin', event => { this._lastFocus = event.composedPath()[0] || null; });
        this._dialogClosed = () => setTimeout(() => {
          if (!this._id) return;
          const chain = activeChain(doc), active = chain[chain.length - 1] || null;
          if (chain.includes(this) || inOtherModal(active, dialog)) return;
          (this._lastFocus?.isConnected ? this._lastFocus : close).focus({preventScroll:true});
        }, 0);
        // Navigation from inside the full card leaves the dialog behind.
        this._href = view.location.href;
        this._location = () => { if (view.location.href !== this._href) this.close(true); };
        root.querySelector('[data-hat-guard]').addEventListener('focus', () => close.focus());
        doc.addEventListener('keydown', this._keydown, true);
        view.history.pushState({...(view.history.state || {}), haToolsFullCard:this._id}, '', view.location.href);
        view.addEventListener('popstate', this._popstate);
        view.addEventListener('location-changed', this._location);
        view.addEventListener('dialog-closed', this._dialogClosed);
        dialog.showModal();
        this._setBackground(true);
        if (root.activeElement !== close) close.focus();
        return this;
      }
      // The page behind the modal is inert and hidden from assistive technology
      // while it is open; only what this dialog changed is restored. Mounted in
      // Home Assistant's root, that is the branch holding the page and the
      // opener plus the other body children; HA's own dialogs mounted beside
      // it stay usable, so more-info opened from the full card works.
      _backgroundTargets() {
        const doc = this.ownerDocument, mount = this.parentNode;
        const skip = el => el === this || el.inert || ['script', 'style', 'link', 'template', 'meta'].includes(el.localName);
        if (!mount || mount === doc.body) return [...doc.body.children].filter(el => !skip(el));
        let branch = null;
        for (let n = this._opener; n; n = n.parentNode || n.host) if (n.parentNode === mount) { branch = n; break; }
        return [...[...mount.children].filter(el => !skip(el) && (el === branch || el.localName === 'home-assistant-main')),
          ...[...doc.body.children].filter(el => el !== mount.host && !skip(el))];
      }
      _setBackground(hidden) {
        if (hidden) {
          this._background = [];
          for (const el of this._backgroundTargets()) {
            this._background.push([el, el.getAttribute('aria-hidden')]);
            el.inert = true; el.setAttribute('aria-hidden', 'true');
          }
          return;
        }
        for (const [el, aria] of this._background || []) {
          el.inert = false;
          if (aria === null) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', aria);
        }
        this._background = [];
      }
      set hass(value) { if (this._card) this._card.hass = value; }
      get card() { return this._card || null; }
      disconnectedCallback() { if (this._id) this.close(true); }
      close(fromHistory = false) {
        if (!this._id) return;
        const doc = this.ownerDocument, view = doc.defaultView, id = this._id;
        this._id = null;
        view.removeEventListener('popstate', this._popstate);
        view.removeEventListener('location-changed', this._location);
        view.removeEventListener('dialog-closed', this._dialogClosed);
        doc.removeEventListener('keydown', this._keydown, true);
        this._setBackground(false);
        this.shadowRoot?.querySelector('dialog')?.close();
        if (!fromHistory && view.history.state?.haToolsFullCard === id) view.history.back();
        this.remove();
        returnTarget(this._opener, this._host)?.focus({preventScroll:true});
        this.dispatchEvent(new view.CustomEvent('closed'));
      }
    });
    return tag;
  }
  const openDialogs = new WeakMap();
  // Native <dialog>.showModal() plus a focus trap and an inert page behind it:
  // Tab wraps inside, Esc and browser back close it, focus returns to the
  // opener, full-screen sheet below 600 px. Forward hass with handle.hass = hass.
  // Mounted where Home Assistant mounts its own dialogs (the home-assistant
  // shadow root; document.body elsewhere), so the frontend events of the full
  // card (hass-more-info, hass-action, show-dialog, hass-notification,
  // context-request ...) reach HA's root listeners on their normal path.
  // The title is the small card's name, then its title, then the tool's name
  // (displayNameFor), then options.title, then the config's title.
  function openFullCardDialog(host, tagName, fullConfig, options = {}) {
    const doc = host.ownerDocument, win = doc.defaultView;
    const current = openDialogs.get(host);
    if (current?.isConnected) return current;
    const element = doc.createElement(defineFullCardDialog(win));
    const ha = doc.querySelector('home-assistant');
    (ha?.shadowRoot || doc.body).append(element);
    const opener = options.opener || host.shadowRoot?.activeElement || host;
    try {
      element.open({tagName, config:fullConfig, hass:options.hass ?? host.hass ?? host._hass,
        title:displayNameFor(host) || options.title || fullConfig?.title, language:options.language ?? (host.hass ?? host._hass)?.language, opener, host});
    } catch (error) { element.remove(); throw error; }
    openDialogs.set(host, element);
    element.addEventListener('closed', () => { if (openDialogs.get(host) === element) openDialogs.delete(host); });
    return element;
  }

  // ---- appearance and small-card rendering --------------------------------
  // Inline custom properties for the .hat-l root. Theme and card-mod users
  // override --ha-tools-* on the card host; defaults produce no overrides.
  function appearanceVars(normalized = {}) {
    const vars = {};
    if (normalized.appearance === 'pill') vars['--hat-l-radius'] = 'var(--ha-tools-card-radius,999px)';
    if (normalized.appearance === 'flat') {
      vars['--hat-l-bg'] = 'var(--ha-tools-card-background,transparent)';
      vars['--hat-l-border'] = 'var(--ha-tools-card-border,none)';
      vars['--hat-l-shadow'] = 'var(--ha-tools-card-box-shadow,none)';
    }
    if (normalized.accent === 'theme') {
      vars['--hat-l-accent'] = 'var(--ha-tools-accent,var(--primary-color,#03a9f4))';
      vars['--hat-l-glyph'] = 'var(--hat-l-accent)';
      vars['--hat-l-tint'] = 'transparent';
    }
    return vars;
  }
  const styleAttr = vars => Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';');
  const m = METRICS, b = BUTTON;
  const layoutCss = `.hat-l{container-type:inline-size;box-sizing:border-box;min-inline-size:0;block-size:100%;overflow:hidden;font:inherit;color:var(--primary-text-color,#212121);
--hat-l-state:var(--secondary-text-color,#727272);
--hat-l-bg:var(--ha-tools-card-background,var(--ha-card-background,var(--card-background-color,#fff)));
--hat-l-border:var(--ha-tools-card-border,var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--divider-color,#e0e0e0)));
--hat-l-radius:var(--ha-tools-card-radius,var(--ha-card-border-radius,12px));
--hat-l-shadow:var(--ha-tools-card-box-shadow,var(--bubble-button-box-shadow,var(--bubble-box-shadow,var(--ha-card-box-shadow,none))));
--hat-l-pill-h:var(--ha-tools-pill-height,${m.row}px);
--hat-l-accent:var(--ha-tools-accent,var(--hat-l-state));
--hat-l-icon-bg:var(--ha-tools-icon-background,var(--bubble-button-icon-background-color,var(--bubble-icon-background-color,var(--secondary-background-color,#e5e5e5))));
--hat-l-glyph:var(--ha-tools-icon-color,var(--bubble-icon-color,var(--primary-text-color,#212121)));
background:var(--hat-l-bg);border:var(--hat-l-border);border-radius:var(--hat-l-radius);box-shadow:var(--hat-l-shadow);display:flex;align-items:center;gap:8px;padding:0 ${m.pad}px}
.hat-l[data-state=ok]{--hat-l-state:var(--success-color,#43a047)}
.hat-l[data-state=warn]{--hat-l-state:var(--warning-color,#ffa600)}
.hat-l[data-state=error]{--hat-l-state:var(--error-color,#db4437)}
.hat-l[data-state=idle]{--hat-l-state:var(--disabled-text-color,var(--secondary-text-color,#727272))}
.hat-l[data-state=warn],.hat-l[data-state=error]{--hat-l-glyph:var(--hat-l-accent)}
.hat-l[data-state=warn]{--hat-l-tint:var(--ha-tools-warn-tint,color-mix(in srgb,var(--hat-l-state) ${STATE_TINT}%,transparent))}
.hat-l[data-state=error]{--hat-l-tint:var(--ha-tools-error-tint,color-mix(in srgb,var(--hat-l-state) ${STATE_TINT}%,transparent))}
.hat-l[data-state=warn],.hat-l[data-state=error]{background:linear-gradient(var(--hat-l-tint),var(--hat-l-tint)),var(--hat-l-bg)}
.hat-l[data-variant=compact][data-state=warn] .hat-l-line,.hat-l[data-variant=compact][data-state=error] .hat-l-line,.hat-l[data-state=warn] .hat-l-summary,.hat-l[data-state=error] .hat-l-summary{color:color-mix(in srgb,var(--primary-text-color,#212121) 80%,transparent)}
.hat-l[data-variant=button]{block-size:var(--hat-l-pill-h)}
.hat-l-main{flex:1 1 auto;min-inline-size:0;display:flex;align-items:center;gap:${b.textGap}px;align-self:stretch;cursor:pointer;border-radius:inherit;outline:none;-webkit-tap-highlight-color:transparent;user-select:none}
.hat-l-main:focus-visible,.hat-l button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}
.hat-l-icon{flex:none;display:grid;place-items:center;inline-size:${m.icon}px;block-size:${m.icon}px;border-radius:50%;color:var(--hat-l-accent);background:color-mix(in srgb,var(--hat-l-accent) 18%,transparent);--mdc-icon-size:22px}
.hat-l-text{flex:1 1 auto;min-inline-size:0;display:grid}
.hat-l-name,.hat-l-line,.hat-l-secondary{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-inline-size:0}
.hat-l-name{font-size:14px;line-height:${m.line}px;font-weight:500}
.hat-l-line{font-size:12px;line-height:${m.small}px;color:var(--secondary-text-color,#727272)}
.hat-l-value{font-weight:600;color:var(--primary-text-color,#212121)}
.hat-l[data-variant=button] .hat-l-icon,.hat-l[data-variant=tile] .hat-l-icon{inline-size:${b.icon}px;block-size:${b.icon}px;--mdc-icon-size:${b.glyph}px;color:var(--hat-l-glyph);background:var(--hat-l-icon-bg)}
.hat-l[data-variant=button] .hat-l-text,.hat-l[data-variant=tile] .hat-l-text{padding-inline-end:${b.end - m.pad}px}
.hat-l[data-variant=button] .hat-l-name,.hat-l[data-variant=tile] .hat-l-name{font-size:${b.name}px;line-height:${b.line}px;font-weight:600}
.hat-l[data-variant=button] .hat-l-line,.hat-l[data-variant=tile] .hat-l-line{font-size:${b.state}px;line-height:${b.line}px;color:var(--primary-text-color,#212121);opacity:${b.stateOpacity}}
.hat-l[data-variant=button] .hat-l-value,.hat-l[data-variant=tile] .hat-l-value{font-weight:400;color:inherit}
.hat-l-line .hat-l-secondary::before{content:" · "}
.hat-l-actions{flex:none;display:flex;flex-wrap:nowrap;gap:4px;min-inline-size:0}
.hat-l-actions button{display:inline-flex;align-items:center;justify-content:center;gap:6px;block-size:${m.action}px;min-inline-size:${m.action}px;padding:0 8px;border:0;border-radius:var(--ha-tools-action-radius,999px);background:color-mix(in srgb,var(--hat-l-accent) 14%,transparent);color:var(--primary-text-color,#212121);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;--mdc-icon-size:20px}
.hat-l-actions button:disabled{opacity:.5;cursor:default}
.hat-l[data-variant=button] .hat-l-actions button{padding:0;inline-size:${m.action}px;border-radius:50%}
.hat-l[data-variant=button] .hat-l-action-label{display:none}
.hat-l[data-variant=compact]{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:${m.lineGap}px;padding:${m.pad}px}
.hat-l[data-variant=compact] .hat-l-main{align-self:auto;block-size:${m.icon}px}
.hat-l[data-variant=compact] .hat-l-text{grid-template-columns:minmax(0,1fr) auto;column-gap:8px;align-items:baseline}
.hat-l[data-variant=compact] .hat-l-line{font-size:14px;line-height:${m.line}px;text-align:end}
.hat-l-summary{font-size:13px;line-height:${m.line}px;color:var(--secondary-text-color,#727272);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hat-l-notice{margin:0;font-size:13px;line-height:${m.line}px;color:var(--primary-text-color,#212121);white-space:normal;overflow-wrap:anywhere;min-inline-size:0}
.hat-l[data-variant=compact] .hat-l-actions button{flex:1 1 0;min-inline-size:0}
.hat-l[data-variant=compact] .hat-l-actions[data-hat-reserved]{block-size:${m.action}px}
@container (max-width:239px){.hat-l[data-variant=button] .hat-l-actions,.hat-l[data-variant=tile] .hat-l-actions,.hat-l[data-variant=button] .hat-l-line .hat-l-secondary,.hat-l[data-variant=tile] .hat-l-line .hat-l-secondary{display:none}.hat-l-action-label{display:none}}
@container (max-width:140px){.hat-l-name,.hat-l-line .hat-l-secondary,.hat-l[data-variant=button] .hat-l-actions,.hat-l[data-variant=tile] .hat-l-actions{display:none}.hat-l-main{gap:6px}.hat-l[data-variant=button] .hat-l-icon,.hat-l[data-variant=tile] .hat-l-icon{inline-size:${m.icon}px;block-size:${m.icon}px;--mdc-icon-size:22px}.hat-l[data-variant=button] .hat-l-text,.hat-l[data-variant=tile] .hat-l-text{padding-inline-end:0}.hat-l[data-variant=button] .hat-l-line,.hat-l[data-variant=tile] .hat-l-line{line-height:${m.small}px}}
@container (max-width:90px){.hat-l-icon{display:none}}`;

  function sanitizeSummary(summary = {}) {
    const text = value => value == null ? '' : typeof value === 'string' ? value : typeof value === 'number' && Number.isFinite(value) ? String(value) : '';
    return {
      icon: typeof summary.icon === 'string' && ICON.test(summary.icon) ? summary.icon : 'mdi:information-outline',
      name: text(summary.name), value: text(summary.value), secondary: text(summary.secondary), notice: text(summary.notice),
      state: STATES.includes(summary.state) ? summary.state : 'idle',
      actions: (Array.isArray(summary.actions) ? summary.actions : []).filter(a => a && typeof a.id === 'string' && a.id)
        .map(a => ({id:a.id, label:text(a.label) || a.id, icon:typeof a.icon === 'string' && ICON.test(a.icon) ? a.icon : '', disabled:a.disabled === true})),
    };
  }
  // Renders the button / tile / compact surface from one tool summary.
  // `esc` must escape & < > " ' (the tool's own HTML escaper). The
  // [data-hat-open] element is role=button tabindex=0: the consumer binds
  // bindCardActions() (click, hold, double tap, Enter and Space) to it, and
  // delegated clicks on [data-hat-action] buttons run quick actions.
  function renderSummary(normalized, summary, esc) {
    if (typeof esc !== 'function') throw new TypeError('renderSummary needs an HTML escape function');
    const n = normalized || {}, s = sanitizeSummary(summary);
    const variant = ['button', 'tile', 'compact'].includes(n.variant) ? n.variant : 'tile';
    const icon = typeof n.icon === 'string' && ICON.test(n.icon) ? n.icon : s.icon;
    const name = typeof n.name === 'string' && n.name ? n.name : s.name;
    // Dialog title: the card's name, then its title, then the tool's name.
    const title = (typeof n.title === 'string' || typeof n.title === 'number') ? String(n.title) : '';
    const dialogName = typeof n.name === 'string' && n.name ? n.name : title || s.name;
    const showIcon = n.show_icon !== false, showName = n.show_name !== false, showState = n.show_state !== false;
    const limit = variant === 'tile' ? 1 : MAX_QUICK_ACTIONS;
    const allowed = Array.isArray(n.quick_actions) ? n.quick_actions : null;
    const actions = (allowed ? allowed.map(id => s.actions.find(a => a.id === id)).filter(Boolean) : s.actions).slice(0, limit);
    const spoken = [name, s.value, s.secondary].filter(Boolean).join(', ');
    const style = styleAttr(appearanceVars(n));
    const compact = variant === 'compact', tip = text => compact && text ? ` title="${esc(text)}"` : '';
    const line = showState && (s.value || s.secondary) ? `<span class="hat-l-line"${tip(s.value)}>${s.value ? `<span class="hat-l-value">${esc(s.value)}</span>` : ''}${s.secondary && variant !== 'compact' ? `<span class="hat-l-secondary">${esc(s.secondary)}</span>` : ''}</span>` : '';
    const main = `<div class="hat-l-main" role="button" tabindex="0" data-hat-open data-hat-name="${esc(dialogName)}" aria-label="${esc(spoken || name || icon)}">`
      + (showIcon ? `<span class="hat-l-icon" aria-hidden="true"><ha-icon icon="${esc(icon)}"></ha-icon></span>` : '')
      + `<span class="hat-l-text">${showName && name ? `<span class="hat-l-name" title="${esc(name)}">${esc(name)}</span>` : ''}${line}</span></div>`;
    const summaryRow = variant === 'compact' && showState && s.secondary ? `<div class="hat-l-summary"${tip(s.secondary)}>${esc(s.secondary)}</div>` : '';
    // Compact only: the notice wraps (whole text visible); button and tile keep it in the tool's tooltip.
    const noticeRow = compact && s.notice ? `<p class="hat-l-notice" role="status">${esc(s.notice)}</p>` : '';
    const buttons = actions.length ? `<div class="hat-l-actions">${actions.map(a => `<button type="button" data-hat-action="${esc(a.id)}" aria-label="${esc(a.label)}"${variant === 'button' || compact ? ` title="${esc(a.label)}"` : ''}${a.disabled ? ' disabled' : ''}>${a.icon ? `<ha-icon icon="${esc(a.icon)}" aria-hidden="true"></ha-icon>` : ''}<span class="hat-l-action-label">${esc(a.label)}</span></button>`).join('')}</div>`
      : compact && Array.isArray(n.quick_actions) && n.quick_actions.length ? '<div class="hat-l-actions" data-hat-reserved aria-hidden="true"></div>' : '';
    return `<div class="hat-l" data-variant="${variant}" data-appearance="${esc(APPEARANCES.includes(n.appearance) ? n.appearance : 'card')}" data-state="${s.state}"${style ? ` style="${esc(style)}"` : ''}>${main}${summaryRow}${noticeRow}${buttons}</div>`;
  }
  // The original DB1 tile API: one value, one secondary line, one action.
  function tileMarkup({icon, name, value, secondary, state, actionLabel} = {}, esc) {
    return renderSummary({variant:'tile'}, {icon, name, value, secondary, state, actions:actionLabel ? [{id:'primary', label:actionLabel}] : []}, esc);
  }
  // Calls spec.summary(hass, normalized) and renders it; a throwing summary
  // renders an idle surface instead of breaking the dashboard.
  function renderCardSummary(spec, hass, normalized, esc) {
    let summary;
    try { summary = typeof spec?.summary === 'function' ? spec.summary(hass, normalized) : null; } catch (_) { summary = null; }
    return renderSummary(normalized, summary || {state:'idle'}, esc);
  }

  // ---- editor ---------------------------------------------------------------
  const LABELS = {
    title:['Title', 'Tytuł'], variant:['Card size', 'Rozmiar karty'], appearance_group:['Appearance', 'Wygląd'],
    interactions_group:['Interactions', 'Interakcje'], content_group:['Content', 'Zawartość'],
    appearance:['Style', 'Styl'], accent:['Colour', 'Kolor'], icon:['Icon', 'Ikona'], name:['Name', 'Nazwa'],
    show_icon:['Show icon', 'Pokaż ikonę'], show_name:['Show name', 'Pokaż nazwę'], show_state:['Show state', 'Pokaż stan'],
    show_header:['Show header', 'Pokaż nagłówek'], show_help:['Show help', 'Pokaż pomoc'], show_support:['Show support (administrator)', 'Pokaż wsparcie (administrator)'],
    tap_target:['Tap action', 'Akcja dotknięcia'], hold_action:['Hold action', 'Akcja przytrzymania'], double_tap_action:['Double tap action', 'Akcja podwójnego dotknięcia'],
    tap_entity:['Entity for details', 'Encja do szczegółów'], navigation_path:['Navigation path', 'Ścieżka widoku'],
    tabs:['Visible tabs', 'Widoczne zakładki'], default_tab:['First tab', 'Pierwsza zakładka'], quick_actions:['Quick actions (max 3)', 'Szybkie akcje (maks. 3)'],
  };
  const OPTION_LABELS = {
    button:['Button', 'Przycisk'], tile:['Tile', 'Kafelek'], compact:['Compact', 'Kompaktowa'], full:['Full', 'Pełna'],
    card:['Card', 'Karta'], flat:['Flat (no background)', 'Płaska (bez tła)'], pill:['Pill', 'Pigułka'],
    state:['By state', 'Według stanu'], theme:['Theme colour', 'Kolor motywu'],
    none:['Nothing', 'Nic'], 'more-info':['Entity details', 'Szczegóły encji'], navigate:['Open view', 'Otwórz widok'],
  };
  const OPTION_LABEL_FULL_ACTION = ['Open full card', 'Otwórz pełną kartę'];
  function editorLabels(language = 'en') {
    const i = String(language).startsWith('pl') ? 1 : 0;
    return Object.fromEntries(Object.entries(LABELS).map(([k, v]) => [k, v[i]]));
  }
  // ha-form schema. Pass {config} to hide fields that do not apply (entity
  // only for more-info, path only for navigate); omit it for the full list.
  function editorSchema(spec = {}, options = {}) {
    const s = checkSpec(spec), language = options.language || 'en', i = String(language).startsWith('pl') ? 1 : 0;
    const config = options.config, opt = id => ({value:id, label:OPTION_LABELS[id][i]});
    const action = id => id === 'full' ? {value:'full', label:OPTION_LABEL_FULL_ACTION[i]} : opt(id);
    const select = (ids, make = opt, extra = {}) => ({select:{mode:'dropdown', options:ids.map(make), ...extra}});
    const kinds = config ? ['tap_target', 'hold_action', 'double_tap_action'].map(k => typeof config[k] === 'string' ? config[k] : config[k]?.action) : null;
    const content = [{name:'title', selector:{text:{}}}];
    if (s.tabs.length) {
      const tabOptions = s.tabs.map(id => ({value:id, label:label(spec.tabLabels?.[id] ?? id, language)}));
      const visible = config && Array.isArray(config.tabs) && config.tabs.length ? tabOptions.filter(o => config.tabs.includes(o.value)) : tabOptions;
      content.push({name:'tabs', selector:{select:{multiple:true, mode:'list', options:tabOptions}}}, {name:'default_tab', selector:{select:{mode:'dropdown', options:visible}}});
    }
    for (const [key, scope] of Object.entries(spec.scope || {})) {
      const selector = scope.selector === 'entity' ? {entity:{multiple:!!scope.multiple, ...(scope.domain ? {filter:{domain:scope.domain}} : {})}}
        : scope.selector === 'area' ? {area:{multiple:!!scope.multiple}}
          : scope.selector === 'select' ? {select:{multiple:!!scope.multiple, mode:'dropdown', options:scope.options.map(o => typeof o === 'object' ? {value:o.value, label:label(o.label ?? o.value, language)} : {value:o, label:String(o)})}}
            : {text:{}};
      content.push({name:key, selector});
    }
    if (s.quick.length) content.push({name:'quick_actions', selector:{select:{multiple:true, mode:'list', options:s.quick.map(a => ({value:a.id, label:label(a.label ?? a.id, language)}))}}});
    content.push({name:'show_header', selector:{boolean:{}}}, {name:'show_help', selector:{boolean:{}}}, {name:'show_support', selector:{boolean:{}}});
    const appearance = [
      {name:'appearance', selector:select(APPEARANCES)}, {name:'accent', selector:select(ACCENTS)},
      {name:'icon', selector:{icon:{}}}, {name:'name', selector:{text:{}}},
      {name:'show_icon', selector:{boolean:{}}}, {name:'show_name', selector:{boolean:{}}}, {name:'show_state', selector:{boolean:{}}},
    ];
    const interactions = [
      {name:'tap_target', selector:select(TAP_KINDS, action)},
      {name:'hold_action', selector:select(GESTURE_KINDS, action)},
      {name:'double_tap_action', selector:select(GESTURE_KINDS, action)},
    ];
    if (!kinds || kinds.includes('more-info')) interactions.push({name:'tap_entity', selector:{entity:{}}});
    if (!kinds || kinds.includes('navigate')) interactions.push({name:'navigation_path', selector:{navigation:{}}});
    return [
      {name:'variant', selector:select(s.variants)},
      {name:'content_group', type:'expandable', flatten:true, schema:content},
      {name:'appearance_group', type:'expandable', flatten:true, schema:appearance},
      {name:'interactions_group', type:'expandable', flatten:true, schema:interactions},
    ];
  }
  const fieldNames = schema => schema.flatMap(item => item.type === 'expandable' ? fieldNames(item.schema) : [item.name]);
  // HA getConfigForm() result (HA 2025.2+): {schema, computeLabel, assertConfig}.
  function configForm(spec = {}, options = {}) {
    const labels = editorLabels(options.language);
    return {schema:editorSchema(spec, options), computeLabel:item => labels[item.name] ?? item.name,
      assertConfig:config => { normalizeCardLayoutConfig(config, spec); }};
  }
  // Applies an ha-form value-changed value to the stored config and removes
  // every DB1 key that equals its default, so YAML stays minimal. Keys the
  // form does not own (type, tool options, unknown legacy keys) are kept.
  function mergeEditorValue(config = {}, value = {}, spec = {}) {
    const s = checkSpec(spec), out = {...config}, owned = fieldNames(editorSchema(spec));
    for (const key of owned) {
      if (own(value, key) && value[key] !== undefined && value[key] !== null && value[key] !== '') out[key] = copy(value[key]);
      else delete out[key];
    }
    for (const [key, item] of Object.entries(value)) if (!owned.includes(key) && item !== undefined) out[key] = copy(item);
    // A chosen size wins over legacy compact:true at render time, so compact is kept:
    // clearing the size brings the card back to its earlier layout. Only a pure
    // alias (variant compact on a tool without legacy compact rendering) is dropped.
    if (out.variant === 'compact' && !spec.legacyCompact) delete out.compact;
    for (const key of [...BOOLEANS, 'appearance', 'accent', 'tap_target', 'hold_action', 'double_tap_action']) if (own(out, key) && out[key] === s.defaults[key]) delete out[key];
    const kinds = ['tap_target', 'hold_action', 'double_tap_action'].map(k => typeof out[k] === 'string' ? out[k] : out[k]?.action ?? (k === 'tap_target' ? 'full' : 'none'));
    if (!kinds.includes('more-info')) delete out.tap_entity;
    if (!kinds.includes('navigate')) delete out.navigation_path;
    if (s.tabs.length) {
      const visible = Array.isArray(out.tabs) && out.tabs.length ? out.tabs : s.tabs;
      if (Array.isArray(out.tabs) && (!out.tabs.length || (out.tabs.length === s.tabs.length && out.tabs.every((id, n) => id === s.tabs[n])))) delete out.tabs;
      if (own(out, 'default_tab') && (out.default_tab === defaultTabFor(spec, visible) || !visible.includes(out.default_tab))) delete out.default_tab;
    }
    if (Array.isArray(out.quick_actions)) {
      const fallback = defaultQuickActions(s);
      if (out.quick_actions.length === fallback.length && out.quick_actions.every((id, n) => id === fallback[n])) delete out.quick_actions;
    }
    for (const key of Object.keys(spec.scope || {})) if (Array.isArray(out[key]) && !out[key].length) delete out[key];
    return out;
  }

  // ---- missing entities -----------------------------------------------------
  // Entities named in the card's own YAML: tap_entity and the entity of a
  // more-info tap, hold or double tap. Statistic ids and tool options are the
  // tool's business. Keys are config paths ('tap_entity', 'hold_action.entity').
  const ENTITY_REF_LABEL = {tap_entity:'tap_entity', 'tap_target.entity':'tap_target', 'hold_action.entity':'hold_action', 'double_tap_action.entity':'double_tap_action'};
  function entityRefs(raw) {
    const out = [], c = raw && typeof raw === 'object' ? raw : {};
    const add = (key, id) => { id = typeof id === 'string' ? id.trim() : ''; if (ENTITY_ID.test(id) && !out.some(ref => ref.id === id)) out.push({key, id}); };
    add('tap_entity', c.tap_entity);
    for (const key of ['tap_target', 'hold_action', 'double_tap_action']) if (c[key] && typeof c[key] === 'object' && !Array.isArray(c[key])) add(`${key}.entity`, c[key].entity);
    return out;
  }
  // Nothing is reported before Home Assistant has sent its states.
  function missingEntities(raw, hass) {
    const states = hass?.states;
    if (!states || typeof states !== 'object') return [];
    let loaded = false; for (const _ in states) { loaded = true; break; }
    return loaded ? entityRefs(raw).filter(ref => !own(states, ref.id)) : [];
  }
  // {short, line, long}: short heading, line for a button or tile, long text for
  // the tooltip, the spoken label, Compact's notice and the full card. Each id is
  // followed by the editor's label of its field in the user's language.
  function missingEntityNotice(missing, options = {}) {
    const list = Array.isArray(missing) ? missing.filter(ref => ref && typeof ref.id === 'string') : [];
    const i = String(options.language || 'en').startsWith('pl') ? 1 : 0, t = (en, pl) => i ? pl : en;
    const many = list.length > 1;
    const short = many ? t('Entities not found', 'Nie znaleziono encji') : t('Entity not found', 'Nie znaleziono encji');
    const line = many ? t('Missing entities', 'Brak encji') : t('Missing entity', 'Brak encji');
    const field = key => { const text = LABELS[ENTITY_REF_LABEL[key]]?.[i]; return text ? text.charAt(0).toLocaleLowerCase(i ? 'pl' : 'en') + text.slice(1) : ''; };
    const names = list.map(ref => field(ref.key) ? `${ref.id} (${field(ref.key)})` : ref.id).join(', ');
    const help = options.admin === true
      ? t('Edit this card and choose an existing entity in the visual editor, or correct the entity id in YAML.', 'Edytuj tę kartę i wybierz istniejącą encję w edytorze wizualnym albo popraw identyfikator encji w YAML.')
      : t('Ask an administrator to update this card.', 'Poproś administratora o aktualizację tej karty.');
    return {short, line, long:`${short}: ${names}. ${many ? t('They may have been renamed or removed.', 'Mogły zostać przemianowane lub usunięte.') : t('It may have been renamed or removed.', 'Mogła zostać przemianowana lub usunięta.')} ${help}`};
  }

  // ---- registration -------------------------------------------------------
  // A resource loaded twice (HACS + manual, two dashboards) must not throw.
  function registerCardOnce(win, tag, ctor, customCardEntry) {
    let defined = false, listed = false;
    if (!win.customElements.get(tag)) { win.customElements.define(tag, ctor); defined = true; }
    if (customCardEntry) {
      if (!Array.isArray(win.customCards)) win.customCards = [];
      if (!win.customCards.some(card => card && card.type === customCardEntry.type)) { win.customCards.push({...customCardEntry}); listed = true; }
    }
    return {defined, listed};
  }

  return {
    VERSION:LAYOUT_VERSION, VARIANTS, METRICS, BUTTON_METRICS:copy(BUTTON), GRID:copy(GRID), DIALOG_TAG, DIALOG_REVISION, layoutCss, tileCss:layoutCss,
    normalizeCardLayoutConfig, cardGridOptions, cardSize, estimateRows,
    tapAction, fireTapAction, bindCardActions, fullConfigFor, showTitle, displayNameFor, defineFullCardDialog, openFullCardDialog, tabbableElements, tabTrapTarget, returnTarget,
    appearanceVars, renderSummary, renderCardSummary, tileMarkup,
    editorSchema, editorLabels, configForm, mergeEditorValue, registerCardOnce,
    entityRefs, missingEntities, missingEntityNotice,
  };
}
// HA_CARD_LAYOUT_END

/* ===== Versioned, privacy-safe Home Assistant trace contract ===== */
const AA_TRACE_SOURCE = 'home_assistant.trace_ws_v1';
// Real traces hold long messages, entities with hundreds of attributes and
// deeply nested actions; the limits only stop what could hang the page (5.3.6).
const AA_TRACE_MAX_BYTES = 32 * 1024 * 1024;
const AA_TRACE_MAX_DEPTH = 200;
const AA_TRACE_MAX_STRING_BYTES = AA_TRACE_MAX_BYTES;
const AA_TRACE_MAX_OBJECT_FIELDS = 10000;
const AA_TRACE_MAX_ARRAY = 50000;
const AA_TRACE_MAX_PATHS = 5000;
const AA_TRACE_MAX_ELEMENTS = 20000;
const AA_TRACE_MAX_SELECTED_RUNS = 5000;
const AA_TRACE_MAX_GLOBAL_RUNS = 5000;
const AA_TRACE_BANNED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const AA_TRACE_LIST_FIELDS = new Set([
  'last_step', 'run_id', 'state', 'script_execution', 'timestamp', 'domain',
  'item_id', 'not_triggered', 'error', 'trigger'
]);
const AA_TRACE_FULL_FIELDS = new Set([
  ...AA_TRACE_LIST_FIELDS, 'trace', 'config', 'blueprint_inputs', 'context'
]);
const AA_TRACE_LEGACY_FIELDS = new Set([
  'last_step', 'run_id', 'state', 'script_execution', 'timestamp', 'domain',
  'item_id', 'not_triggered', 'error', 'trigger', 'path'
]);
const AA_TRACE_ELEMENT_FIELDS = new Set([
  'path', 'timestamp', 'child_id', 'changed_variables', 'error',
  'template_errors', 'result'
]);
const AA_TRACE_PATH_PATTERN = /^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/;
const AA_TRACE_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;

function _aaTraceObservedAt(value) {
  if (_aaParseTimestamp(value) !== null) return value;
  return new Date().toISOString();
}

function _aaTraceCapability(status, observedAt, evidence, data) {
  const result = {
    status,
    source: AA_TRACE_SOURCE,
    observed_at: _aaTraceObservedAt(observedAt),
    evidence: evidence || {}
  };
  if (data !== undefined) result.data = data;
  return result;
}

function _aaMalformed(observedAt, endpoint, error_code = 'malformed') {
  return _aaTraceCapability('malformed', observedAt, { endpoint, error_code });
}

function _aaUtf8Bytes(value, maxBytes = Infinity) {
  let bytes = 0;
  for (let index = 0; index < value.length; index += 1) {
    const codeUnit = value.charCodeAt(index);
    if (codeUnit <= 0x7f) bytes += 1;
    else if (codeUnit <= 0x7ff) bytes += 2;
    else if (codeUnit >= 0xd800 && codeUnit <= 0xdbff) {
      const low = value.charCodeAt(index + 1);
      if (!(low >= 0xdc00 && low <= 0xdfff)) return Infinity;
      bytes += 4;
      index += 1;
    } else if (codeUnit >= 0xdc00 && codeUnit <= 0xdfff) {
      return Infinity;
    } else bytes += 3;
    if (bytes > maxBytes) return Infinity;
  }
  return bytes;
}

function _aaIsPlainObject(value) {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const proto = Reflect.getPrototypeOf(value);
    if (proto === null) return true;
    if (Reflect.getPrototypeOf(proto) !== null) return false;
    const constructorDescriptor = Reflect.getOwnPropertyDescriptor(proto, 'constructor');
    return Boolean(
      constructorDescriptor && 'value' in constructorDescriptor
      && typeof constructorDescriptor.value === 'function'
      && constructorDescriptor.value.name === 'Object'
    );
  } catch (_error) {
    return false;
  }
}

function _aaInspectTracePayload(value, options = {}) {
  const maxBytes = options.maxBytes || AA_TRACE_MAX_BYTES;
  const maxRootArray = options.maxRootArray || AA_TRACE_MAX_ARRAY;
  const wideObject = options.wideObject || null;
  const wideObjectMaxFields = options.wideObjectMaxFields || AA_TRACE_MAX_OBJECT_FIELDS;
  let bytes = 0;
  const seen = new WeakSet();

  const addBytes = amount => {
    bytes += amount;
    if (!Number.isFinite(bytes) || bytes > maxBytes) throw new Error('trace_payload_limit');
  };

  const visit = (current, depth) => {
    if (depth > AA_TRACE_MAX_DEPTH) throw new Error('trace_depth_limit');
    if (current === null) { addBytes(4); return; }
    if (typeof current === 'string') {
      const length = _aaUtf8Bytes(current, AA_TRACE_MAX_STRING_BYTES);
      if (length > AA_TRACE_MAX_STRING_BYTES) throw new Error('trace_string_limit');
      addBytes(length + 2);
      return;
    }
    if (typeof current === 'number') {
      if (!Number.isFinite(current)) throw new Error('trace_non_finite_number');
      addBytes(16);
      return;
    }
    if (typeof current === 'boolean') { addBytes(5); return; }
    if (typeof current !== 'object') throw new Error('trace_invalid_type');
    if (seen.has(current)) throw new Error('trace_cycle');
    seen.add(current);

    if (Array.isArray(current)) {
      const arrayLimit = depth === 0 ? maxRootArray : AA_TRACE_MAX_ARRAY;
      if (current.length > arrayLimit) throw new Error('trace_array_limit');
      const ownKeys = Reflect.ownKeys(current);
      for (const key of ownKeys) {
        if (key === 'length') continue;
        if (typeof key !== 'string' || !/^\d+$/.test(key)) throw new Error('trace_array_property');
        const descriptor = Reflect.getOwnPropertyDescriptor(current, key);
        if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) throw new Error('trace_accessor');
      }
      addBytes(2);
      for (let index = 0; index < current.length; index += 1) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, String(index));
        if (!descriptor || !('value' in descriptor)) throw new Error('trace_sparse_array');
        visit(descriptor.value, depth + 1);
      }
      seen.delete(current);
      return;
    }

    if (!_aaIsPlainObject(current)) throw new Error('trace_non_plain_object');
    const ownKeys = Reflect.ownKeys(current);
    const objectLimit = current === wideObject ? wideObjectMaxFields : AA_TRACE_MAX_OBJECT_FIELDS;
    if (ownKeys.length > objectLimit) throw new Error('trace_object_fields_limit');
    addBytes(2);
    for (const key of ownKeys) {
      if (typeof key !== 'string' || AA_TRACE_BANNED_KEYS.has(key)) throw new Error('trace_banned_key');
      const keyBytes = _aaUtf8Bytes(key, AA_TRACE_MAX_STRING_BYTES);
      if (keyBytes > AA_TRACE_MAX_STRING_BYTES) throw new Error('trace_key_limit');
      addBytes(keyBytes + 2);
      const descriptor = Reflect.getOwnPropertyDescriptor(current, key);
      if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) throw new Error('trace_accessor');
      visit(descriptor.value, depth + 1);
    }
    seen.delete(current);
  };

  try {
    visit(value, 0);
    return { ok: true, bytes };
  } catch (_error) {
    return { ok: false, bytes };
  }
}

function _aaHasOnlyFields(value, allowed) {
  return Reflect.ownKeys(value).every(key => typeof key === 'string' && allowed.has(key));
}

function _aaParseTimestamp(value) {
  if (typeof value !== 'string' || !AA_TRACE_TIMESTAMP_PATTERN.test(value)) return null;
  const milliseconds = Date.parse(value);
  return Number.isFinite(milliseconds) ? milliseconds : null;
}

function _aaCompareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function _aaValidateRunTimestamp(timestamp, state) {
  if (!_aaIsPlainObject(timestamp) || !_aaHasOnlyFields(timestamp, new Set(['start', 'finish']))) return null;
  const start = _aaParseTimestamp(timestamp.start);
  const finish = timestamp.finish === null ? null : _aaParseTimestamp(timestamp.finish);
  if (start === null || (timestamp.finish !== null && finish === null)) return null;
  if (state === 'stopped' && finish === null) return null;
  if (finish !== null && finish < start) return null;
  return { start, finish };
}

function _aaValidateRunIdentity(value, expectedItemId, global = false) {
  if (typeof value.run_id !== 'string' || !value.run_id) return null;
  if (value.domain !== 'automation') return null;
  if (typeof value.item_id !== 'string' || !value.item_id) return null;
  if (!global && value.item_id !== expectedItemId) return null;
  if (value.state !== 'running' && value.state !== 'stopped') return null;
  if (value.script_execution !== null && typeof value.script_execution !== 'string') return null;
  const timestamp = _aaValidateRunTimestamp(value.timestamp, value.state);
  return timestamp ? { timestamp } : null;
}

function _aaNormalizeListChecked(payload, options = {}) {
  const observedAt = options.observedAt;
  const expectedItemId = options.expectedItemId;
  const global = options.global === true;
  const maxRuns = global ? AA_TRACE_MAX_GLOBAL_RUNS : AA_TRACE_MAX_SELECTED_RUNS;
  const inspection = _aaInspectTracePayload(payload, { maxRootArray: maxRuns });
  if (!inspection.ok || !Array.isArray(payload) || payload.length > maxRuns
    || (!global && typeof expectedItemId !== 'string')) {
    return _aaMalformed(observedAt, 'trace/list');
  }
  const runs = [];
  for (const value of payload) {
    if (!_aaIsPlainObject(value) || !_aaHasOnlyFields(value, AA_TRACE_LIST_FIELDS)) {
      return _aaMalformed(observedAt, 'trace/list');
    }
    const identity = _aaValidateRunIdentity(value, expectedItemId, global);
    if (!identity) return _aaMalformed(observedAt, 'trace/list');
    if (value.not_triggered !== undefined && typeof value.not_triggered !== 'boolean') {
      return _aaMalformed(observedAt, 'trace/list');
    }
    runs.push({
      run_id: value.run_id,
      item_id: value.item_id,
      run_state: value.state,
      // Failed before its first action: Home Assistant gives no result, only the error.
      script_execution: (value.error ?? null) !== null && value.not_triggered !== true ? 'error' : value.script_execution,
      kind: value.not_triggered === true ? 'non_execution' : 'execution',
      started_at: value.timestamp.start,
      finished_at: value.timestamp.finish,
      run_duration_ms: identity.timestamp.finish === null
        ? null : identity.timestamp.finish - identity.timestamp.start
    });
  }
  runs.sort((left, right) => {
    const timeDelta = _aaParseTimestamp(right.started_at) - _aaParseTimestamp(left.started_at);
    return timeDelta || _aaCompareText(left.run_id, right.run_id);
  });
  const status = runs.length ? 'available' : 'no_data';
  return _aaTraceCapability(status, observedAt, {
    endpoint: 'trace/list',
    schema: 'ha-trace-list-v1',
    run_count: runs.length
  }, { runs });
}

function _aaNormalizeList(payload, options = {}) {
  try {
    return _aaNormalizeListChecked(payload, options);
  } catch (_error) {
    return _aaMalformed(options.observedAt, 'trace/list');
  }
}

function _aaTraceElementStatus(value) {
  if (Object.hasOwn(value, 'error') || (Array.isArray(value.template_errors) && value.template_errors.length)) return 'error';
  if (_aaIsPlainObject(value.changed_variables) && Reflect.ownKeys(value.changed_variables).length) return 'changed';
  if (value.result === false) return 'skipped';
  return 'pass';
}

function _aaNormalizeFullChecked(payload, options = {}) {
  const observedAt = options.observedAt;
  const expectedItemId = options.expectedItemId;
  if (!_aaIsPlainObject(payload) || typeof expectedItemId !== 'string') {
    return _aaMalformed(observedAt, 'trace/get');
  }
  const isV1 = Object.hasOwn(payload, 'trace');
  const isLegacy = Object.hasOwn(payload, 'path');
  if (isV1 === isLegacy) return _aaMalformed(observedAt, 'trace/get');
  const traceDescriptor = isV1 ? Reflect.getOwnPropertyDescriptor(payload, 'trace') : null;
  const wideObject = traceDescriptor && 'value' in traceDescriptor ? traceDescriptor.value : null;
  const inspection = _aaInspectTracePayload(payload, {
    wideObject,
    wideObjectMaxFields: AA_TRACE_MAX_PATHS
  });
  if (!inspection.ok) {
    return _aaMalformed(observedAt, 'trace/get');
  }
  const allowed = isV1 ? AA_TRACE_FULL_FIELDS : AA_TRACE_LEGACY_FIELDS;
  if (!_aaHasOnlyFields(payload, allowed)) {
    return _aaMalformed(observedAt, 'trace/get');
  }
  const identity = _aaValidateRunIdentity(payload, expectedItemId);
  if (!identity) return _aaMalformed(observedAt, 'trace/get');
  if (payload.not_triggered !== undefined && typeof payload.not_triggered !== 'boolean') {
    return _aaMalformed(observedAt, 'trace/get');
  }

  const rawNodes = [];
  if (isV1) {
    if (!_aaIsPlainObject(payload.trace)) return _aaMalformed(observedAt, 'trace/get');
    const paths = Reflect.ownKeys(payload.trace);
    if (paths.length > AA_TRACE_MAX_PATHS) return _aaMalformed(observedAt, 'trace/get');
    for (const path of paths) {
      if (typeof path !== 'string' || !AA_TRACE_PATH_PATTERN.test(path)) {
        return _aaMalformed(observedAt, 'trace/get');
      }
      const values = payload.trace[path];
      if (!Array.isArray(values)) return _aaMalformed(observedAt, 'trace/get');
      for (let ordinal = 0; ordinal < values.length; ordinal += 1) {
        if (rawNodes.length >= AA_TRACE_MAX_ELEMENTS) {
          return _aaMalformed(observedAt, 'trace/get');
        }
        rawNodes.push({ value: values[ordinal], path, ordinal });
      }
    }
  } else {
    if (!Array.isArray(payload.path)) return _aaMalformed(observedAt, 'trace/get');
    const ordinalByPath = new Map();
    for (const value of payload.path) {
      if (rawNodes.length >= AA_TRACE_MAX_ELEMENTS) {
        return _aaMalformed(observedAt, 'trace/get');
      }
      const path = value?.path;
      const ordinal = ordinalByPath.get(path) || 0;
      ordinalByPath.set(path, ordinal + 1);
      rawNodes.push({ value, path, ordinal });
    }
  }
  if (rawNodes.length > AA_TRACE_MAX_ELEMENTS) return _aaMalformed(observedAt, 'trace/get');

  const nodes = [];
  for (const raw of rawNodes) {
    const value = raw.value;
    if (!_aaIsPlainObject(value) || !_aaHasOnlyFields(value, AA_TRACE_ELEMENT_FIELDS)) {
      return _aaMalformed(observedAt, 'trace/get');
    }
    if (value.path !== raw.path || !AA_TRACE_PATH_PATTERN.test(raw.path)) {
      return _aaMalformed(observedAt, 'trace/get');
    }
    const timestamp = _aaParseTimestamp(value.timestamp);
    if (timestamp === null || timestamp < identity.timestamp.start
      || (identity.timestamp.finish !== null && timestamp > identity.timestamp.finish)) {
      return _aaMalformed(observedAt, 'trace/get');
    }
    nodes.push({
      path: raw.path,
      ordinal: raw.ordinal,
      status: _aaTraceElementStatus(value),
      offset_ms: timestamp - identity.timestamp.start,
      _timestamp: timestamp
    });
  }
  nodes.sort((left, right) => left._timestamp - right._timestamp
    || _aaCompareText(left.path, right.path) || left.ordinal - right.ordinal);
  for (const node of nodes) delete node._timestamp;
  const schema = isV1 ? 'ha-trace-v1' : 'ha-trace-legacy-path-v0';
  return _aaTraceCapability('available', observedAt, {
    endpoint: 'trace/get',
    schema,
    node_count: nodes.length,
    run_state: payload.state
  }, {
    run_id: payload.run_id,
    item_id: payload.item_id,
    run_state: payload.state,
    kind: payload.not_triggered === true ? 'non_execution' : 'execution',
    run_duration_ms: identity.timestamp.finish === null
      ? null : identity.timestamp.finish - identity.timestamp.start,
    nodes
  });
}

function _aaNormalizeFull(payload, options = {}) {
  try {
    return _aaNormalizeFullChecked(payload, options);
  } catch (_error) {
    return _aaMalformed(options.observedAt, 'trace/get');
  }
}

// 5.3.6: every request ends. Home Assistant answers these in well under a
// second; without an answer the card says so instead of waiting for ever.
// AA_CONFIRM_MS: how long Home Assistant may take to show a changed state.
const AA_CONFIRM_MS = 10000, AA_QUIET_MS = 4000, AA_SETTLED_MS = 2000;
const AA_REQUEST_TIMEOUT_MS = 30000, AA_CONFIG_TIMEOUT_MS = 10000, AA_REFRESH_TIMEOUT_MS = 60000;
function _aaDeadline(promise, ms = AA_REQUEST_TIMEOUT_MS) {
  let timer;
  const deadline = new Promise((_resolve, reject) => { timer = setTimeout(() => reject({ code: 'timeout' }), ms); });
  return Promise.race([Promise.resolve(promise), deadline]).finally(() => clearTimeout(timer));
}
// The code of a failed request as plain data (never a getter, never the text).
// Home Assistant's connection reports a lost connection as the number 3.
function _aaErrorField(error, name) {
  if (!error || (typeof error !== 'object' && typeof error !== 'function')) return undefined;
  try {
    const descriptor = Reflect.getOwnPropertyDescriptor(error, name);
    return descriptor && 'value' in descriptor ? descriptor.value : undefined;
  } catch (_ignored) { return undefined; }
}
function _aaErrorCode(error) {
  const code = typeof error === 'number' ? error : _aaErrorField(error, 'code') ?? _aaErrorField(_aaErrorField(error, 'error'), 'code');
  return code === 3 ? 'connection_lost' : typeof code === 'string' ? code : null;
}
const AA_KNOWN_CODES = ['unauthorized', 'not_found', 'not_loaded', 'timeout', 'connection_lost', 'unknown_command', 'summary_unavailable'];

function _aaClassifyTraceError(error, options = {}) {
  const code = _aaErrorCode(error);
  // not_loaded: the integration is installed but its entry is not loaded (5.3.6).
  const status = code === 'unauthorized' ? 'permission_denied'
    : code === 'not_found' ? 'no_data' : code === 'not_loaded' ? 'not_loaded' : 'unavailable';
  return _aaTraceCapability(status, options.observedAt, {
    endpoint: options.endpoint || 'trace',
    error_code: AA_KNOWN_CODES.includes(code) ? code : 'unavailable'
  });
}

function _aaAbortedCapability(endpoint, observedAt) {
  return _aaTraceCapability('aborted', observedAt, { endpoint, error_code: 'aborted' });
}

function _aaIsAbortMarker(error) {
  if (!_aaIsPlainObject(error)) return false;
  try {
    const descriptor = Reflect.getOwnPropertyDescriptor(error, '__aaTraceAborted');
    return Boolean(descriptor && 'value' in descriptor && descriptor.value === true);
  } catch (_ignored) {
    return false;
  }
}

function _aaAbortRace(promise, signal) {
  if (!signal) return Promise.resolve(promise);
  if (signal.aborted) return Promise.reject({ __aaTraceAborted: true });
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = callback => value => {
      if (settled) return;
      settled = true;
      signal.removeEventListener('abort', onAbort);
      callback(value);
    };
    const onAbort = finish(reject);
    signal.addEventListener('abort', onAbort, { once: true });
    Promise.resolve(promise).then(finish(resolve), finish(reject));
  }).catch(error => {
    if (signal.aborted) throw { __aaTraceAborted: true };
    throw error;
  });
}

function _aaRoleCapability(hass, endpoint, observedAt) {
  if (!hass || !hass.user || typeof hass.user.is_admin !== 'boolean') {
    return _aaTraceCapability('unknown_role', observedAt, { endpoint, error_code: 'unknown_role' });
  }
  if (hass.user.is_admin !== true) {
    return _aaTraceCapability('permission_denied', observedAt, { endpoint, error_code: 'admin_required' });
  }
  return null;
}

// Role, abort, time limit and error of a request; `read` checks the answer.
async function _aaRequest(options, message, read) {
  const endpoint = message.type;
  const denied = _aaRoleCapability(options.hass, endpoint, options.observedAt);
  if (denied) return denied;
  if (options.signal?.aborted) return _aaAbortedCapability(endpoint, options.observedAt);
  try {
    const result = await _aaAbortRace(_aaDeadline(options.hass.callWS(message)), options.signal);
    if (options.signal?.aborted) return _aaAbortedCapability(endpoint, options.observedAt);
    return read(result);
  } catch (error) {
    if (options.signal?.aborted || _aaIsAbortMarker(error)) return _aaAbortedCapability(endpoint, options.observedAt);
    return _aaClassifyTraceError(error, { endpoint, observedAt: options.observedAt });
  }
}

async function _aaRequestTraceList(options = {}) {
  const request = { type: 'trace/list', domain: 'automation' };
  if (options.global !== true) request.item_id = options.itemId;
  return _aaRequest(options, request, payload => _aaNormalizeList(payload, {
    expectedItemId: options.itemId,
    observedAt: options.observedAt,
    global: options.global === true
  }));
}

async function _aaRequestServerSummary(options = {}) {
  const endpoint = 'ha_automation_analyzer/summary';
  return _aaRequest(options, { type: endpoint }, result => {
    const count = value => Number.isInteger(value) && value >= 0 && value <= AA_TRACE_MAX_GLOBAL_RUNS;
    const byAutomation = result?.by_automation;
    const daily = result?.daily_counts;
    const durations = result?.durations_ms;
    const truncated = result?.truncated === true;
    if (result?.truncated !== undefined && typeof result.truncated !== 'boolean') {
      return _aaMalformed(options.observedAt, endpoint);
    }
    const totalRuns = truncated ? result.total_run_count : result?.run_count;
    if (truncated && !(Number.isInteger(totalRuns) && totalRuns > result.run_count
      && Number.isInteger(result.run_limit) && result.run_limit >= result.run_count)) {
      return _aaMalformed(options.observedAt, endpoint);
    }
    if (result?.schema !== 'aa-trace-summary-v1' || !count(result.run_count)
      || !count(result.execution_count) || result.execution_count > result.run_count
      || (result.unrecorded !== undefined && !(Array.isArray(result.unrecorded) && result.unrecorded.every(id => typeof id === 'string')))
      || !_aaIsPlainObject(byAutomation) || Object.keys(byAutomation).length > AA_TRACE_MAX_GLOBAL_RUNS
      || !Array.isArray(daily) || daily.length !== 14
      || !Array.isArray(durations) || durations.length > AA_TRACE_MAX_GLOBAL_RUNS
      || !durations.every(value => Number.isInteger(value) && value >= 0 && value < 300000)
      || !daily.every(row => _aaIsPlainObject(row) && /^\d{4}-\d{2}-\d{2}$/.test(row.date) && count(row.count))
      || !Object.entries(byAutomation).every(([id, row]) => typeof id === 'string' && id.length > 0 && id.length <= 255
        && _aaIsPlainObject(row) && count(row.trace_count) && count(row.today_count) && count(row.error_count)
        && row.today_count <= row.trace_count && row.error_count <= row.trace_count
        && (row.avg_execution_ms === null || Number.isInteger(row.avg_execution_ms) && row.avg_execution_ms >= 0 && row.avg_execution_ms < 300000))) {
      return _aaMalformed(options.observedAt, endpoint);
    }
    return {
      status: result.execution_count ? 'available' : 'no_data',
      source: 'home_assistant.aa_trace_summary_v1',
      observed_at: _aaTraceObservedAt(options.observedAt),
      evidence: { endpoint, schema: result.schema, run_count: result.run_count, truncated, total_run_count: totalRuns, run_limit: truncated ? result.run_limit : null },
      data: { summary: result }
    };
  });
}

async function _aaRequestFullTrace(options = {}) {
  return _aaRequest(options, { type: 'trace/get', domain: 'automation', item_id: options.itemId, run_id: options.runId },
    payload => _aaNormalizeFull(payload, { expectedItemId: options.itemId, observedAt: options.observedAt }));
}

async function _aaRequestLatestTrace(options = {}) {
  const listed = await _aaRequestTraceList(options);
  if (listed.status !== 'available') return listed;
  const latest = listed.data.runs.find(run => run.kind === 'execution');
  if (!latest) return _aaTraceCapability('no_data', options.observedAt, {
    endpoint: 'trace/get', error_code: 'no_execution_trace'
  });
  if (options.signal?.aborted) return _aaAbortedCapability('trace/get', options.observedAt);
  return _aaRequestFullTrace({ ...options, runId: latest.run_id });
}

function _aaIsNormalizedRunSummary(run) {
  return _aaIsPlainObject(run)
    && _aaHasOnlyFields(run, new Set([
      'run_id', 'item_id', 'run_state', 'script_execution', 'kind',
      'started_at', 'finished_at', 'run_duration_ms'
    ]))
    && typeof run.run_id === 'string' && Boolean(run.run_id)
    && typeof run.item_id === 'string' && Boolean(run.item_id)
    && (run.run_state === 'running' || run.run_state === 'stopped')
    && (run.script_execution === null || typeof run.script_execution === 'string')
    && (run.kind === 'execution' || run.kind === 'non_execution')
    && _aaParseTimestamp(run.started_at) !== null
    && (run.finished_at === null || _aaParseTimestamp(run.finished_at) !== null)
    && (run.run_duration_ms === null
      || (Number.isFinite(run.run_duration_ms) && run.run_duration_ms >= 0));
}

function _aaPaginateTraceRuns(runs, options = {}) {
  const observedAt = options.observedAt;
  let validRuns = false;
  try {
    validRuns = _aaInspectTracePayload(runs, { maxRootArray: AA_TRACE_MAX_GLOBAL_RUNS }).ok
      && Array.isArray(runs) && runs.length <= AA_TRACE_MAX_GLOBAL_RUNS
      && runs.every(_aaIsNormalizedRunSummary);
  } catch (_error) {}
  if (!validRuns || !Number.isInteger(options.limit)
    || options.limit < 1 || options.limit > 50) {
    return _aaMalformed(observedAt, 'local/page');
  }
  let offset = 0;
  if (options.cursor !== null && options.cursor !== undefined) {
    const match = /^aatc1\.(0|[1-9]\d*)$/.exec(options.cursor);
    if (!match) return _aaMalformed(observedAt, 'local/page', 'invalid_cursor');
    offset = Number(match[1]);
    if (!Number.isSafeInteger(offset) || offset >= runs.length) {
      return _aaMalformed(observedAt, 'local/page', 'invalid_cursor');
    }
  }
  const items = runs.slice(offset, offset + options.limit);
  const nextOffset = offset + items.length;
  const nextCursor = nextOffset < runs.length ? `aatc1.${nextOffset}` : null;
  return _aaTraceCapability('available', observedAt, {
    endpoint: 'local/page', schema: 'aatc1', item_count: items.length
  }, { items, next_cursor: nextCursor });
}

function _aaIsComparableTraceData(data) {
  if (!_aaIsPlainObject(data) || !_aaInspectTracePayload(data).ok
    || !_aaHasOnlyFields(data, new Set([
      'run_id', 'item_id', 'run_state', 'kind', 'run_duration_ms', 'nodes'
    ]))
    || typeof data.run_id !== 'string' || !data.run_id
    || typeof data.item_id !== 'string' || !data.item_id
    || (data.run_state !== 'running' && data.run_state !== 'stopped')
    || (data.kind !== 'execution' && data.kind !== 'non_execution')
    || !(data.run_duration_ms === null
      || (Number.isFinite(data.run_duration_ms) && data.run_duration_ms >= 0))
    || !Array.isArray(data.nodes)) return false;
  return data.nodes.every(node => _aaIsPlainObject(node)
    && _aaHasOnlyFields(node, new Set(['path', 'ordinal', 'status', 'offset_ms']))
    && typeof node.path === 'string' && AA_TRACE_PATH_PATTERN.test(node.path)
    && Number.isInteger(node.ordinal) && node.ordinal >= 0
    && ['pass', 'error', 'changed', 'skipped'].includes(node.status)
    && Number.isFinite(node.offset_ms) && node.offset_ms >= 0);
}

function _aaCompareTraceRuns(baseline, current, options = {}) {
  const observedAt = options.observedAt;
  if (!_aaIsComparableTraceData(baseline) || !_aaIsComparableTraceData(current)) {
    return _aaMalformed(observedAt, 'local/compare');
  }
  if (baseline.kind !== 'execution' || current.kind !== 'execution') {
    return _aaTraceCapability('no_data', observedAt, {
      endpoint: 'local/compare', error_code: 'non_execution_trace'
    });
  }
  const minimumDelta = Number.isFinite(options.minimumDeltaMs) ? Math.max(0, options.minimumDeltaMs) : 20;
  const minimumRatio = Number.isFinite(options.minimumRatio) ? Math.max(1, options.minimumRatio) : 1.25;
  const baselineByKey = new Map(baseline.nodes.map(node => [`${node.path}#${node.ordinal}`, node]));
  const currentByKey = new Map(current.nodes.map(node => [`${node.path}#${node.ordinal}`, node]));
  const categories = { added: [], removed: [], reached_later: [], reached_earlier: [], unchanged: [] };
  const allKeys = [...new Set([...baselineByKey.keys(), ...currentByKey.keys()])].sort((leftKey, rightKey) => {
    const left = baselineByKey.get(leftKey) || currentByKey.get(leftKey);
    const right = baselineByKey.get(rightKey) || currentByKey.get(rightKey);
    return _aaCompareText(left.path, right.path) || left.ordinal - right.ordinal;
  });
  for (const key of allKeys) {
    const before = baselineByKey.get(key);
    const after = currentByKey.get(key);
    if (!before) { categories.added.push({ path: after.path, ordinal: after.ordinal }); continue; }
    if (!after) { categories.removed.push({ path: before.path, ordinal: before.ordinal }); continue; }
    const delta = after.offset_ms - before.offset_ms;
    const ratio = before.offset_ms === 0 ? (after.offset_ms === 0 ? 1 : Infinity) : after.offset_ms / before.offset_ms;
    const item = { path: after.path, ordinal: after.ordinal, delta_ms: delta };
    if (delta >= minimumDelta && ratio >= minimumRatio) categories.reached_later.push(item);
    else if (delta <= -minimumDelta && (ratio <= 1 / minimumRatio || after.offset_ms === 0)) categories.reached_earlier.push(item);
    else categories.unchanged.push(item);
  }
  let runClassification = 'unchanged';
  let runDelta = null;
  if (baseline.run_duration_ms !== null && current.run_duration_ms !== null) {
    runDelta = current.run_duration_ms - baseline.run_duration_ms;
    const ratio = baseline.run_duration_ms === 0
      ? (current.run_duration_ms === 0 ? 1 : Infinity)
      : current.run_duration_ms / baseline.run_duration_ms;
    if (runDelta >= minimumDelta && ratio >= minimumRatio) runClassification = 'slower';
    else if (runDelta <= -minimumDelta && (ratio <= 1 / minimumRatio || current.run_duration_ms === 0)) runClassification = 'faster';
  }
  return _aaTraceCapability('available', observedAt, {
    endpoint: 'local/compare', schema: 'ha-trace-comparison-v1', node_count: allKeys.length
  }, {
    run: { classification: runClassification, delta_ms: runDelta },
    nodes: categories
  });
}

function _aaIsDiagnosticTraceCapability(capability) {
  if (!_aaIsPlainObject(capability) || !_aaInspectTracePayload(capability).ok
    || !_aaHasOnlyFields(capability, new Set(['status', 'source', 'observed_at', 'evidence', 'data']))
    || capability.status !== 'available' || capability.source !== AA_TRACE_SOURCE
    || !_aaIsPlainObject(capability.evidence)
    || !_aaHasOnlyFields(capability.evidence, new Set(['endpoint', 'schema', 'node_count', 'run_state']))
    || capability.evidence.endpoint !== 'trace/get'
    || (capability.evidence.schema !== 'ha-trace-v1'
      && capability.evidence.schema !== 'ha-trace-legacy-path-v0')
    || !_aaIsComparableTraceData(capability.data)) return false;
  return true;
}

function _aaIsDiagnosticComparison(comparison) {
  if (comparison === null || comparison === undefined) return true;
  if (!_aaIsPlainObject(comparison) || !_aaInspectTracePayload(comparison).ok
    || !_aaHasOnlyFields(comparison, new Set(['status', 'source', 'observed_at', 'evidence', 'data']))
    || comparison.status !== 'available' || comparison.source !== AA_TRACE_SOURCE
    || !_aaIsPlainObject(comparison.evidence)
    || !_aaHasOnlyFields(comparison.evidence, new Set(['endpoint', 'schema', 'node_count']))
    || comparison.evidence.endpoint !== 'local/compare'
    || comparison.evidence.schema !== 'ha-trace-comparison-v1'
    || !_aaIsPlainObject(comparison.data)
    || !_aaHasOnlyFields(comparison.data, new Set(['run', 'nodes']))
    || !_aaIsPlainObject(comparison.data.run)
    || !_aaHasOnlyFields(comparison.data.run, new Set(['classification', 'delta_ms']))
    || !['slower', 'faster', 'unchanged'].includes(comparison.data.run.classification)
    || !(comparison.data.run.delta_ms === null || Number.isFinite(comparison.data.run.delta_ms))
    || !_aaIsPlainObject(comparison.data.nodes)
    || !_aaHasOnlyFields(comparison.data.nodes, new Set([
      'added', 'removed', 'reached_later', 'reached_earlier', 'unchanged'
    ]))) return false;
  return ['added', 'removed', 'reached_later', 'reached_earlier', 'unchanged'].every(category => {
    const values = comparison.data.nodes[category];
    return Array.isArray(values) && values.every(node => _aaIsPlainObject(node)
      && _aaHasOnlyFields(node, new Set(['path', 'ordinal', 'delta_ms']))
      && typeof node.path === 'string' && AA_TRACE_PATH_PATTERN.test(node.path)
      && Number.isInteger(node.ordinal) && node.ordinal >= 0
      && (!Object.hasOwn(node, 'delta_ms') || Number.isFinite(node.delta_ms)));
  });
}

function _aaBuildDiagnostic(options = {}) {
  const capability = options.capability;
  const comparison = options.comparison;
  let valid = false;
  try {
    valid = _aaIsDiagnosticTraceCapability(capability) && _aaIsDiagnosticComparison(comparison);
  } catch (_error) {
    valid = false;
  }
  const data = valid ? capability.data : null;
  if (!data) {
    return { schema: 'ha-automation-analyzer-diagnostic-v1', generated_at: _aaTraceObservedAt(options.generatedAt), status: 'unavailable' };
  }
  const diagnostic = {
    schema: 'ha-automation-analyzer-diagnostic-v1',
    generated_at: _aaTraceObservedAt(options.generatedAt),
    capability: {
      status: capability.status,
      source: capability.source,
      schema: capability.evidence?.schema || null
    },
    run: {
      alias: 'run_001',
      state: data.run_state,
      kind: data.kind,
      duration_ms: data.run_duration_ms,
      nodes: data.nodes.map(node => ({
        path: node.path,
        ordinal: node.ordinal,
        status: node.status,
        offset_ms: node.offset_ms
      }))
    }
  };
  if (comparison?.status === 'available') {
    diagnostic.comparison = {
      run: {
        classification: comparison.data.run.classification,
        delta_ms: comparison.data.run.delta_ms
      },
      nodes: Object.fromEntries(
        ['added', 'removed', 'reached_later', 'reached_earlier', 'unchanged'].map(category => [
          category,
          comparison.data.nodes[category].map(node => ({
            path: node.path,
            ordinal: node.ordinal,
            ...(Object.hasOwn(node, 'delta_ms') ? { delta_ms: node.delta_ms } : {})
          }))
        ])
      )
    };
  }
  return diagnostic;
}

function _aaDownloadDiagnostic(diagnostic, adapters = {}) {
  const windowAdapter = adapters.window || window;
  const documentAdapter = adapters.document || document;
  const payload = JSON.stringify(diagnostic, null, 2) + '\n';
  const blob = new windowAdapter.Blob([payload], { type: 'application/json' });
  const url = windowAdapter.URL.createObjectURL(blob);
  try {
    const anchor = documentAdapter.createElement('a');
    anchor.href = url;
    anchor.download = 'ha-automation-analyzer-diagnostic.json';
    anchor.rel = 'noopener';
    anchor.click();
  } finally {
    windowAdapter.URL.revokeObjectURL(url);
  }
}

const AA_TRACE_CONTRACT = Object.freeze({
  normalizeList: _aaNormalizeList,
  normalizeFull: _aaNormalizeFull,
  paginate: _aaPaginateTraceRuns,
  compare: _aaCompareTraceRuns,
  classifyError: _aaClassifyTraceError,
  requestList: _aaRequestTraceList,
  requestFull: _aaRequestFullTrace,
  requestLatest: _aaRequestLatestTrace,
  buildDiagnostic: _aaBuildDiagnostic,
  downloadDiagnostic: _aaDownloadDiagnostic
});

/* ===== HA Tools split — inline shared infrastructure ===== */
// Bento Design System CSS (inline copy — keeps tool standalone)
const HA_AUTOMATION_ANALYZER_BENTO_CSS = `
/* keyboard a11y */
:focus-visible { outline: 2px solid var(--bento-primary, #6366f1); outline-offset: 2px; border-radius: 3px; }

:host {
  /* Brand palette — diamond top, gradient-friendly */
  --bento-primary: #6366f1;
  --bento-primary-2: #8b5cf6;
  --bento-primary-3: #ec4899;
  --bento-primary-hover: #4f46e5;
  --bento-primary-light: rgba(99, 102, 241, 0.08);
  --bento-primary-glow: rgba(99, 102, 241, 0.35);
  --bento-success: #10B981;
  --bento-success-light: rgba(16, 185, 129, 0.10);
  --bento-success-border: rgba(16, 185, 129, 0.25);
  --bento-error: #EF4444;
  --bento-error-light: rgba(239, 68, 68, 0.10);
  --bento-error-border: rgba(239, 68, 68, 0.25);
  --bento-warning: #F59E0B;
  --bento-warning-light: rgba(245, 158, 11, 0.10);
  --bento-warning-border: rgba(245, 158, 11, 0.25);
  --bento-info: #06b6d4;
  --bento-info-light: rgba(6, 182, 212, 0.10);
  --bento-info-border: rgba(6, 182, 212, 0.25);

  /* Theme */
  --bento-bg:     var(--primary-background-color, #fafaf9);
  --bento-bg-2:   var(--card-background-color, #f5f5f4);
  --bento-card:   var(--card-background-color, #ffffff);
  --bento-glass:  rgba(255, 255, 255, 0.7);
  --bento-border: var(--divider-color, #e7e5e4);
  --bento-border-strong: rgba(0, 0, 0, 0.08);
  --bento-text:           var(--primary-text-color,   #0c0a09);
  --bento-text-secondary: var(--secondary-text-color, #57534e);
  --bento-text-muted:     var(--disabled-text-color,  #a8a29e);

  /* Radii */
  --bento-radius-xs: 8px;
  --bento-radius-sm: 12px;
  --bento-radius-md: 18px;
  --bento-radius-lg: 24px;
  --bento-radius-pill: 999px;

  /* Shadows — modern, layered */
  --bento-shadow-sm: 0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02);
  --bento-shadow-md: 0 4px 12px rgba(0,0,0,0.05), 0 2px 6px rgba(0,0,0,0.03);
  --bento-shadow-lg: 0 24px 48px -12px rgba(0,0,0,0.10), 0 12px 24px -8px rgba(0,0,0,0.05);
  --bento-shadow-glow: 0 0 0 1px rgba(99,102,241,0.15), 0 8px 32px -8px rgba(99,102,241,0.25);

  /* Gradients */
  --bento-grad-primary: linear-gradient(135deg, #6366f1, #8b5cf6);
  --bento-grad-rainbow: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%);
  --bento-grad-success: linear-gradient(135deg, #10b981, #34d399);
  --bento-grad-error:   linear-gradient(135deg, #ef4444, #f87171);
  --bento-grad-warning: linear-gradient(135deg, #f59e0b, #fbbf24);

  /* Motion */
  --bento-trans-fast: 0.15s cubic-bezier(0.4, 0, 0.2, 1);
  --bento-trans:      0.25s cubic-bezier(0.4, 0, 0.2, 1);
  --bento-trans-slow: 0.4s cubic-bezier(0.4, 0, 0.2, 1);

  /* Typography */
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif;
  font-feature-settings: "cv11" 1, "ss01" 1;
  letter-spacing: -0.01em;
  display: block;
  color: var(--bento-text);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ── Dark mode ───────────────────────────────── */
:host(.bento-dark) {
    --bento-bg:     var(--primary-background-color, #0a0a0f);
    --bento-bg-2:   var(--card-background-color,    #111119);
    --bento-card:   var(--card-background-color,    #16161f);
    --bento-glass:  rgba(22, 22, 31, 0.7);
    --bento-border: var(--divider-color,            #27272f);
    --bento-border-strong: rgba(255, 255, 255, 0.08);
    --bento-text:           var(--primary-text-color,   #fafaf9);
    --bento-text-secondary: var(--secondary-text-color, #d6d3d1);
    --bento-text-muted:     var(--disabled-text-color,  #78716c);
    --bento-primary:        #818cf8;
    --bento-primary-2:      #a78bfa;
    --bento-primary-3:      #f472b6;
    --bento-primary-light:  rgba(129, 140, 248, 0.12);
    --bento-primary-glow:   rgba(129, 140, 248, 0.45);
    --bento-success: #34d399;
    --bento-success-light:  rgba(52, 211, 153, 0.12);
    --bento-success-border: rgba(52, 211, 153, 0.30);
    --bento-error:   #f87171;
    --bento-error-light:    rgba(248, 113, 113, 0.12);
    --bento-error-border:   rgba(248, 113, 113, 0.30);
    --bento-warning: #fbbf24;
    --bento-warning-light:  rgba(251, 191, 36, 0.12);
    --bento-warning-border: rgba(251, 191, 36, 0.30);
    --bento-info:    #22d3ee;
    --bento-info-light:     rgba(34, 211, 238, 0.12);
    --bento-info-border:    rgba(34, 211, 238, 0.30);
    --bento-shadow-sm: 0 1px 2px rgba(0,0,0,0.4);
    --bento-shadow-md: 0 4px 12px rgba(0,0,0,0.4), 0 2px 6px rgba(0,0,0,0.2);
    --bento-shadow-lg: 0 24px 48px -12px rgba(0,0,0,0.6), 0 12px 24px -8px rgba(0,0,0,0.3);
    --bento-shadow-glow: 0 0 0 1px rgba(129,140,248,0.2), 0 8px 32px -8px rgba(129,140,248,0.5);
    --bento-grad-primary: linear-gradient(135deg, #818cf8, #a78bfa);
    --bento-grad-rainbow: linear-gradient(135deg, #818cf8, #a78bfa 50%, #f472b6);
    color-scheme: dark !important;
  }
:host(.bento-dark) .card {
    background: var(--bento-card) !important; color: var(--bento-text) !important; border-color: var(--bento-border) !important;
  }
:host(.bento-dark) input, :host(.bento-dark) select, :host(.bento-dark) textarea { background: var(--bento-bg-2); color: var(--bento-text); border-color: var(--bento-border); }
:host(.bento-dark) table th { background: var(--bento-bg-2); color: var(--bento-text-secondary); border-color: var(--bento-border); }
:host(.bento-dark) table td { color: var(--bento-text); border-color: var(--bento-border); }
:host(.bento-dark) pre, :host(.bento-dark) code { background: #1e1e2e !important; color: #e2e8f0 !important; }

/* ── Reset & motion preferences ──────────────── */
* { box-sizing: border-box; }
@media (prefers-reduced-motion: reduce) { * { animation-duration: 0s !important; transition-duration: 0s !important; } }

/* ── Main Card Wrapper ───────────────────────── */
.card {
  background: var(--bento-card);
  border: 1px solid var(--bento-border);
  border-radius: var(--bento-radius-md);
  box-shadow: var(--bento-shadow-md);
  color: var(--bento-text);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  position: relative;
  transition: box-shadow var(--bento-trans), border-color var(--bento-trans);
}

/* ── Header ──────────────────────────────────── */
.header {
  padding: 20px 24px 0;
  display: flex; align-items: center; gap: 12px;
}

.content { padding: 20px 24px 24px; }

/* ── Tabs (modern pill style) ────────────────── */
.tabs {
  display: flex !important; gap: 4px !important;
  padding: 4px !important;
  background: var(--bento-bg-2) !important;
  border-radius: var(--bento-radius-pill) !important;
  margin-bottom: 20px !important;
  overflow: visible !important;
  -webkit-overflow-scrolling: touch !important;
  flex-wrap: wrap !important; border-bottom: 0 !important;
  width: 100%; max-width: 100%; box-sizing: border-box;
}
.tab, .tab-btn {
  padding: 8px 16px !important;
  border: none !important; background: transparent !important; cursor: pointer !important;
  font-size: 13px !important; font-weight: 600 !important;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif !important;
  color: var(--bento-text-secondary) !important;
  border-radius: var(--bento-radius-pill) !important;
  margin-bottom: 0 !important;
  transition: all var(--bento-trans) !important;
  white-space: nowrap !important; flex: 1 1 auto !important; text-align: center !important; min-height: 40px !important;
  letter-spacing: -0.005em !important;
}
.tab:hover, .tab-btn:hover {
  color: var(--bento-text) !important;
  background: var(--bento-card) !important;
}
.tab.active, .tab-btn.active {
  background: var(--bento-card) !important;
  color: var(--bento-primary) !important;
  box-shadow: var(--bento-shadow-sm) !important;
  font-weight: 700 !important;
}
.tab-content { display: block; }
.tab-content.active { animation: bentoFadeIn 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
@keyframes bentoFadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.stat-value {
  font-size: 26px; font-weight: 800; line-height: 1.1;
  letter-spacing: -0.02em; color: var(--bento-text);
  font-feature-settings: "tnum" 1;
}
.stat-label {
  font-size: 11px; color: var(--bento-text-secondary);
  margin-top: 4px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600;
}

.empty-state {
  text-align: center; color: var(--bento-text-secondary);
  padding: 40px 20px; font-size: 14px;
  background: var(--bento-bg-2); border-radius: var(--bento-radius-md);
  border: 1px dashed var(--bento-border);
}

.toggle-btn {
  background: var(--bento-grad-primary); border: none;
  border-radius: var(--bento-radius-xs); padding: 8px 16px;
  font-size: 13px; color: #fff; cursor: pointer; font-weight: 600;
  transition: all var(--bento-trans); font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif;
  letter-spacing: -0.005em;
  box-shadow: 0 4px 12px -2px var(--bento-primary-glow);
}
.toggle-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px -4px var(--bento-primary-glow);
}

/* ── Badges / Status (modern pill) ───────────── */
.badge, .tag {
  padding: 4px 12px; border-radius: var(--bento-radius-pill);
  font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; gap: 5px;
  letter-spacing: 0.04em; text-transform: uppercase;
  border: 1px solid;
}

.badge-error { background: var(--bento-error-light);   color: var(--bento-error);   border-color: var(--bento-error-border); }
.badge-warn { background: var(--bento-warning-light); color: var(--bento-warning); border-color: var(--bento-warning-border); }
.badge-info { background: var(--bento-info-light); color: var(--bento-info); border-color: var(--bento-info-border); }

/* ── Tables (modern) ─────────────────────────── */
table { width: 100%; border-collapse: separate; border-spacing: 0; }
th {
  background: var(--bento-bg-2); color: var(--bento-text-secondary);
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
  padding: 12px 16px; text-align: left;
  border-bottom: 1px solid var(--bento-border);
}
th:first-child { border-top-left-radius: var(--bento-radius-sm); }
th:last-child  { border-top-right-radius: var(--bento-radius-sm); }
td {
  padding: 14px 16px; border-bottom: 1px solid var(--bento-border);
  color: var(--bento-text); font-size: 13px;
}
tr { transition: background var(--bento-trans-fast); }
tr:hover td { background: var(--bento-primary-light); }
tr:last-child td { border-bottom: 0; }

/* ── Forms / Inputs ──────────────────────────── */
input, select, textarea {
  padding: 10px 14px; border: 1.5px solid var(--bento-border);
  border-radius: var(--bento-radius-xs);
  background: var(--bento-card); color: var(--bento-text);
  font-size: 14px; font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif;
  transition: all var(--bento-trans); outline: none;
  letter-spacing: -0.005em;
}
input:focus, select:focus, textarea:focus {
  border-color: var(--bento-primary);
  box-shadow: 0 0 0 4px var(--bento-primary-light);
}
input::placeholder, textarea::placeholder { color: var(--bento-text-muted); }

/* ── Code blocks ─────────────────────────────── */
code {
  background: var(--bento-bg-2); padding: 2px 6px;
  border-radius: 4px; font-size: 12px;
  font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
  border: 1px solid var(--bento-border);
}
pre {
  background: #1e1e2e; color: #e2e8f0;
  padding: 16px; border-radius: var(--bento-radius-sm);
  font-size: 12.5px; overflow-x: auto; line-height: 1.65;
  white-space: pre-wrap; word-break: break-word;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  box-shadow: var(--bento-shadow-md);
}

/* ── Scrollbar ───────────────────────────────── */
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--bento-border); border-radius: var(--bento-radius-pill); border: 2px solid transparent; background-clip: content-box; }
::-webkit-scrollbar-thumb:hover { background: var(--bento-text-muted); background-clip: content-box; }

/* ── Animations ──────────────────────────────── */
@keyframes bentoSlideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

/* ── Mobile — 768 px ─────────────────────────── */
@media (max-width: 768px) {
  .content { padding: 16px; }
  .header { padding: 16px 16px 0; }
  .tabs { gap: 2px !important; padding: 3px !important; }
  .tab, .tab-btn { padding: 6px 12px !important; font-size: 12px !important; }

  .stat-value { font-size: 22px; }
  .stat-label { font-size: 10px; }

  pre { padding: 12px; font-size: 11.5px; }
  h2 { font-size: 18px; }
  h3 { font-size: 15px; }
  table { font-size: 12.5px; }
  th, td { padding: 10px 12px; }
}
@media (max-width: 480px) {
  .tabs { gap: 1px !important; padding: 2px !important; }
  .tab, .tab-btn { padding: 5px 10px !important; font-size: 11px !important; }

  .stat-value { font-size: 18px; }
}
`;
// Card-owned first-run guidance and support footer. Never mutates document or foreign cards.
const _LOCAL_INTRO_KEY = 'ha-intro-dismissed-ha-automation-analyzer';
const _LOCAL_INTRO = {
  headline: 'Find slow, failing and suspicious automations.',
  steps: ['Automations shows how many automations you have, a health score and the most common errors.', 'Performance sorts automations by their average run time.', 'Optimization suggests improvements, such as loops and unnecessary triggers.']
};
const _LOCAL_INTRO_PL = {
  headline: 'Znajdź wolne, nieudane i podejrzane automatyzacje.',
  steps: ['Automatyzacje pokazują liczbę automatyzacji, ocenę i najczęstsze błędy.', 'Wydajność porządkuje automatyzacje według średniego czasu wykonania.', 'Optymalizacja wskazuje możliwe usprawnienia, w tym pętle i zbędne wyzwalacze.']
};
const _LOCAL_SUPPORT_KEY = 'ha-automation-analyzer-support-dismissed';
// Same native-handler navigation pattern as Trace Viewer; card width owns the switch.
function _aaBindNavigation(card, restoreFocus) {
  const root = card.shadowRoot, nav = root.querySelector('.tabs');
  if (!nav) return;
  const group = card.ownerDocument.createElement('div');
  group.className = 'aa-tab-picker';
  const label = card.ownerDocument.createElement('label');
  label.htmlFor = 'aa-tab-picker'; label.textContent = card._lang === 'pl' ? 'Zakładka' : 'Tab';
  const select = card.ownerDocument.createElement('select'); select.id = 'aa-tab-picker';
  const buttons = Array.from(nav.querySelectorAll('.tab-btn[data-tab]'));
  for (const button of buttons) {
    const option = card.ownerDocument.createElement('option');
    option.value = button.dataset.tab; option.textContent = button.textContent.trim(); select.append(option);
  }
  select.value = card.currentTab;
  group.append(label, select); nav.before(group);
  select.addEventListener('change', () => {
    const button = Array.from(root.querySelectorAll('.tab-btn[data-tab]'))
      .find(item => item.dataset.tab === select.value && !item.disabled);
    button?.click();
  });
  const applyWidth = width => {
    const currentNav = root.querySelector('.tabs'), picker = root.querySelector('.aa-tab-picker');
    if (!card.isConnected || !currentNav || !picker) return;
    const currentSelect = picker.querySelector('select'), active = root.activeElement;
    // 5.3.5: the card's own width decides, not the viewport. Below 280 px, or
    // whenever the tab labels do not fit in one row (a narrow dashboard column
    // on a wide screen), the tab picker replaces the tab row.
    let narrow = width > 0 && width < 280;
    if (!narrow && width > 0) {
      const navWasHidden = currentNav.hidden, pickerWasHidden = picker.hidden;
      currentNav.hidden = false; picker.hidden = true;
      narrow = currentNav.scrollWidth > currentNav.clientWidth + 1;
      currentNav.hidden = navWasHidden; picker.hidden = pickerWasHidden;
    }
    const fromTab = currentNav.contains(active), fromPicker = active === currentSelect;
    currentNav.hidden = narrow; picker.hidden = !narrow;
    if (narrow && fromTab) currentSelect.focus({ preventScroll: true });
    else if (!narrow && fromPicker) currentNav.querySelector('.tab-btn.active')?.focus({ preventScroll: true });
  };
  if (typeof ResizeObserver === 'function') {
    if (!card._aaNavObserver) {
      card._aaNavObserver = new ResizeObserver(entries => {
        const entry = entries.find(item => item.target === card);
        if (!entry || !card.isConnected) return;
        card._aaNavWidth = entry.contentRect.width; applyWidth(card._aaNavWidth);
      });
      card._aaNavObserver.observe(card);
    }
    const measured = card.getBoundingClientRect().width;
    if (measured > 0) card._aaNavWidth = measured;
    applyWidth(card._aaNavWidth || 900);
  } else { nav.hidden = false; group.hidden = false; }
  if (restoreFocus) {
    if (nav.hidden) select.focus({ preventScroll: true });
    else nav.querySelector('.tab-btn.active')?.focus({ preventScroll: true });
  }
}

// Shared family touch-target and focus rules, scoped to this card/editor.
const _AA_LAST_UPDATED_MARK = '\u0000aa-last-updated\u0000';
const _AA_CONTROL_CSS = `
:host button,:host summary,:host a[href],:host [role=button],
:host input:not([type=checkbox]):not([type=radio]),:host select,:host textarea {
  box-sizing:border-box;min-height:44px !important;min-width:44px !important;max-width:100%;
}
:host button,:host summary,:host a[href] { white-space:normal;overflow-wrap:break-word; }
:host a[href] { display:inline-flex;align-items:center; }
:host label:has(input[type=checkbox]) { min-height:44px !important;min-width:44px;display:flex;align-items:center;gap:8px;cursor:pointer; }
:host input[type=checkbox] { width:18px;height:18px;flex:none; }
:host :is(button,summary,a,input,select,textarea,[role=button]):focus-visible {
  outline:3px solid var(--bento-primary,var(--primary-color,#1769aa)) !important;outline-offset:2px;
}
.intro-banner { padding-right:68px !important; }
.aa-tab-picker { display:flex;flex-direction:column;gap:6px;margin-bottom:16px; }
.aa-tab-picker select { width:100%;font:inherit;padding:8px;color:var(--bento-text);background:var(--bento-card);border:1px solid var(--bento-border);border-radius:8px; }
.aa-tab-picker[hidden],.tabs[hidden] { display:none !important; }
.tabs { flex-wrap:wrap !important;overflow:visible !important;max-width:100%; }
.tabs .tab-btn { white-space:nowrap;flex:0 0 auto;max-width:100%; }
.auto-item,.auto-item-full { min-height:44px; }
.auto-item { flex-wrap:wrap; }
.auto-item .auto-name { flex:1 1 160px;min-width:0;max-width:100%;white-space:normal;overflow-wrap:break-word; }
.tl-control-group { min-width:0;max-width:100%; }
.tl-select-bar select { width:100%; }
.trace-stats-control { flex-wrap:wrap; }
.trace-stats-copy { flex-basis:180px; }
.trace-notice-global > div { min-width:0;overflow-wrap:break-word; }
`;

// 5.3.0 (S1b): rows of the automation list keep their height inside the
// scrolling list, names use the row width and, on narrow cards, the name and
// every wrapped line of details start at the same edge after the state dot.
const _AA_LIST_CSS_V53 = `
.auto-list-full > .auto-item-full { flex-shrink:0; }
.auto-item-full .auto-name { max-width:none; }
@container (max-width: 500px) {
  .auto-item-full { position:relative; row-gap:2px; padding-inline-start:calc(var(--aa-space-3) + 16px); }
  .auto-item-full .auto-state-dot { position:absolute; inset-inline-start:var(--aa-space-3); top:14px; }
  .auto-item-full .auto-name { flex-basis:100%; }
}
`;

const _AA_TAB_ROW_CSS = `
.tabs { flex-wrap:nowrap !important;overflow-x:auto !important;overflow-y:hidden !important;padding:4px !important;max-width:100%; }
.tabs .tab-btn { flex:1 0 auto !important;min-width:max-content !important; }
@container (max-width: 500px) { .tabs .tab-btn { padding-inline:4px !important; } }
`;

// 5.3.1: in a narrow card the search field takes its own row, so its
// placeholder ("Search automations…", "Szukaj automatyzacji…") is never cut.
const _AA_FILTER_CSS_V531 = `
@container (max-width: 500px) {
  .filter-bar input[type="text"] { flex:1 1 100%; min-width:0; }
}
`;

// 5.3.5: card controls. A disabled chart Previous/Next looks disabled; a
// household member's automation rows are not links (no pointer or arrow); the
// page arrows and page number stay on one row, only the page size wraps.
const _AA_KIT_CSS_V535 = `
.aa-measured-chart button:disabled { opacity:.5;cursor:not-allowed; }
.auto-item[data-aa-readonly],.auto-item-full[data-aa-readonly] { cursor:default; }
.auto-item[data-aa-readonly]:hover,.auto-item-full[data-aa-readonly]:hover { border-color:var(--bento-border);background:var(--bento-card); }
.pagination-nav { display:flex;flex-wrap:nowrap;align-items:center;gap:inherit;flex:0 1 auto;min-width:0;max-width:100%; }
.pagination-nav .pagination-btn { flex:0 0 auto;white-space:nowrap; }
.pagination-nav .pagination-info { flex:0 1 auto;min-width:0; }
.stats.aa-stats-3 { display:flex !important;flex-wrap:wrap; }
.stats.aa-stats-3 > .stat { flex:1 1 120px;min-width:0; }
.health-circle.neutral { background:transparent;color:var(--bento-text-secondary);border:2px solid var(--divider-color,rgba(128,128,128,.4));box-sizing:border-box; }
`;

// 5.3.6: text, links and button labels have at least 4.5:1 on the card and on
// their own tint, in the light and the dark theme; messages of the card.
const _AA_READABLE_CSS_V536 = `
:host { --aa-link:#4338ca;--aa-fill:#4f46e5;--aa-fill-hover:#4338ca;--aa-ok-text:#047857;--aa-error-ink:#b91c1c;--bento-text-muted:var(--secondary-text-color,#64748b); }
:host(.bento-dark) { --aa-link:#a5b4fc;--aa-ok-text:#6ee7b7;--aa-error-ink:#fca5a5;--bento-text-muted:var(--secondary-text-color,#cbd5e1); }
.tab-btn.active { color:var(--aa-link) !important; }
.stat-value,.toggle-btn,.pagination-btn,.trace-action-btn.secondary,.filter-bar .sort-dir-btn:hover { color:var(--aa-link); }
.trace-action-btn:not(.secondary) { background:var(--aa-fill);border-color:var(--aa-fill);color:#fff; }
.toggle-btn[disabled],.toggle-btn[disabled]:hover { opacity:.6;cursor:default;background:var(--bento-card);color:var(--aa-link); }
.toggle-btn:hover:not([disabled]),.pagination-btn:hover:not([disabled]) { background:var(--aa-fill);color:#fff; }
.health-circle.excellent { background:#047857; }
.health-circle.good { background:#b45309; }
.health-circle.poor { background:#b91c1c; }
.trace-stats-copy,.tl-tip,.loading-toast,.trace-notice-global .detail { color:var(--bento-text); }
:host(.bento-dark) .filter-bar select,:host(.bento-dark) .page-size-select,:host(.bento-dark) .tl-select-bar select { background:var(--bento-card) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23cbd5e1'/%3E%3C/svg%3E") no-repeat right 8px center !important; }
.badge.aa-unit { text-transform:none; }
.opt-stat.warn .opt-stat-label { color:var(--aa-warn-text,#92400e); }
.opt-stat.error .opt-stat-label { color:var(--aa-error-text,#991b1b); }
.opt-stat.info .opt-stat-label { color:var(--aa-info-text,#1e40af); }
.opt-stat.stale .opt-stat-label { color:var(--aa-stale-text,#6b21a8); }
.tl-inline-err { color:var(--aa-error-ink); }
.tl-inline-err .trace-action-btn { margin-top:8px; }
:host(:not(.bento-dark)) .intro-banner .intro-headline { background:linear-gradient(135deg,#4f46e5,#be185d);-webkit-background-clip:text;background-clip:text; }
:host(:not(.bento-dark)) .intro-banner .intro-steps li::before { color:#4338ca; }
.aa-message { display:flex;align-items:center;gap:8px;margin-bottom:12px;padding:8px 8px 8px 12px;border:1px solid var(--bento-error-border);border-radius:var(--bento-radius-sm);background:var(--bento-card);color:var(--bento-text);font-size:13px;line-height:1.5; }
.aa-message > span:not(.ht-result-state) { flex:1 1 0;min-width:0;overflow-wrap:anywhere; }
.trace-notice-global { flex-wrap:nowrap; }
.trace-notice-global > div { flex:1 1 0;order:0; }
.subtitle { flex-wrap:wrap; }
.aa-on { color:var(--aa-ok-text);border-color:currentColor; }
/* Badge and button of a disabled row are one block. After "Enable" it stays, unseen,
   under "Enabled": the row neither wraps differently nor grows. */
.aa-act { display:flex;flex:none;align-items:center;gap:var(--aa-space-2); }
.aa-act.aa-done { display:grid;justify-items:end; }
.aa-done > * { grid-area:1/1; }
.aa-gone { visibility:hidden; }
.auto-item-full .auto-state-dot.on { background:var(--bento-text-secondary); }
.auto-item-full .auto-state-dot.off { background:none;box-shadow:inset 0 0 0 1.5px var(--bento-text-secondary);opacity:1; }
.auto-item-full .auto-state-dot.unavailable { background:var(--bento-warning);box-shadow:none; }
:host([data-aa-moved]) .auto-item:not([data-aa-readonly]),:host([data-aa-moved]) .auto-item-full:not([data-aa-readonly]) { opacity:.4;cursor:default; }
.aa-message-close { flex:none;border:0;border-radius:8px;background:none;color:var(--bento-text);font-size:20px;line-height:1;cursor:pointer; }
.aa-integration { margin-bottom:12px;padding:10px 12px;border:1px solid var(--bento-border);border-inline-start:4px solid var(--bento-warning);border-radius:var(--bento-radius-sm);background:var(--bento-card);color:var(--bento-text);font-size:13px;line-height:1.5;overflow-wrap:anywhere; }
`;
const _AA_RESULT_CSS_V536 = `
:host(:not(.bento-dark)) .ht-result-state--success{color:#1e6b35}
:host(:not(.bento-dark)) .ht-result-state--partial{color:#7a5100}
:host(:not(.bento-dark)) .ht-result-state--unconfirmed{color:#8f4400}
:host(:not(.bento-dark)) .ht-result-state--error{color:#a81f1f}
`;
const _aaReadableUi = options => { const ui = createUiV3(options); return { ...ui, css: ui.css + _AA_RESULT_CSS_V536 }; };

function _aaShapeNodesV53(nodes) {
  return nodes.filter(node => node.nodeType === 3 || (node.nodeType === 1 && !node.classList.contains('aa-tab-picker')));
}
function _aaSameShapeV53(liveNodes, freshNodes, patches) {
  const live = _aaShapeNodesV53(liveNodes), fresh = _aaShapeNodesV53(freshNodes);
  if (live.length !== fresh.length) return false;
  for (let index = 0; index < live.length; index += 1) {
    const a = live[index], b = fresh[index];
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType === 3) {
      if (a.data !== b.data) patches.push([a, b.data]);
      continue;
    }
    if (a.tagName !== b.tagName) return false;
    if (a.tagName === 'CANVAS') {
      if (a.id !== b.id) return false;
      continue;
    }
    const ignoreHidden = a.classList.contains('tabs');
    const names = element => element.getAttributeNames().filter(name => !(ignoreHidden && name === 'hidden'));
    const aNames = names(a), bNames = names(b);
    if (aNames.length !== bNames.length || bNames.some(name => a.getAttribute(name) !== b.getAttribute(name))) return false;
    if (a.tagName === 'STYLE') {
      if (a.textContent !== b.textContent) return false;
      continue;
    }
    if (!_aaSameShapeV53(Array.from(a.childNodes), Array.from(b.childNodes), patches)) return false;
  }
  return true;
}

const _LOCAL_DONATE_HTML = '<div class="donate-section" data-source="own-card" style="margin:8px 0 0;padding:4px 0;background:none;border:0;box-shadow:none;min-height:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex-direction:row;justify-content:flex-start;text-align:left"><a href="https://buymeacoffee.com/macsiem" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:var(--secondary-text-color,#64748b);font-weight:400;text-decoration:underline">Optional support for HA Tools</a><button type="button" class="support-dismiss" aria-label="Dismiss support link" style="margin-left:auto;padding:2px 6px;min-height:0;line-height:1;border:0;background:none;color:var(--secondary-text-color,#64748b);cursor:pointer">×</button></div>';
function _renderLocalSupport(lang = 'en') {
  return lang === 'pl' ? _LOCAL_DONATE_HTML.replace('Optional support for HA Tools', 'Opcjonalne wsparcie HA Tools').replace('Dismiss support link', 'Ukryj odnośnik wsparcia') : _LOCAL_DONATE_HTML;
}
function _localSupportDismissed() { try { return localStorage.getItem(_LOCAL_SUPPORT_KEY) === '1'; } catch (_) { return false; } }
function _bindLocalSupportDismiss(root) { root.querySelector('.support-dismiss')?.addEventListener('click', () => { try { localStorage.setItem(_LOCAL_SUPPORT_KEY, '1'); } catch (_) {} root.querySelector('.donate-section[data-source="own-card"]')?.remove(); }); }
function _localIntroDismissed() {
  try { return localStorage.getItem(_LOCAL_INTRO_KEY) === '1'; } catch(e) { return false; }
}
function _renderLocalIntro(lang = 'en') {
  if (_localIntroDismissed()) return '';
  const intro = lang === 'pl' ? _LOCAL_INTRO_PL : _LOCAL_INTRO;
  const dismiss = lang === 'pl' ? 'Ukryj wskazówki' : 'Dismiss';
  const steps = intro.steps.map(step => '<li>' + _esc(step) + '</li>').join('');
  return '<div class="intro-banner" data-intro="ha-automation-analyzer">'
    + '<button class="intro-dismiss" type="button" title="' + dismiss + '" aria-label="' + dismiss + '">✕</button>'
    + '<div class="intro-headline">💡 ' + _esc(intro.headline) + '</div>'
    + '<ol class="intro-steps">' + steps + '</ol>'
    + '</div>';
}
function _bindLocalIntroDismiss(root, change) {
  const button = root && root.querySelector('.intro-banner[data-intro="ha-automation-analyzer"] .intro-dismiss');
  if (!button) return;
  button.addEventListener('click', event => {
    event.stopPropagation();
    try { localStorage.setItem(_LOCAL_INTRO_KEY, '1'); } catch(e) {}
    change(() => button.closest('.intro-banner')?.remove());
  });
}
/* ============================================================ */

const AA_CHART_TOOLTIP = { backgroundColor: "rgba(30,41,59,0.9)", titleColor: "#fff", bodyColor: "#fff", padding: 8 };
const _AA_CONFIG_CONCURRENCY = 6;
const _AA_CONFIG_CACHE_TTL_MS = 10 * 60 * 1000;

// ===== Card sizes (5.3.0) =====
// button / tile / compact / full from the shared layout module. Without
// `variant` the full card renders exactly as in 5.2.
const AA_LAYOUT_API = createCardLayoutV1();
const AA_TAG = 'ha-automation-analyzer';
const AA_DOMAIN = 'ha_automation_analyzer';
const AA_TABS = ['overview', 'performance', 'optimization', 'timeline'];
const AA_FULL_GRID = { columns: 12, min_columns: 6 };
const AA_SMALL_VARIANTS = ['button', 'tile', 'compact'];
const AA_LAYOUT_KEYS = ['variant', 'tabs', 'default_tab', 'show_header', 'show_help', 'show_support', 'show_icon', 'show_name', 'show_state',
  'appearance', 'accent', 'icon', 'name', 'tap_target', 'tap_entity', 'navigation_path', 'hold_action', 'double_tap_action', 'quick_actions'];
const AA_LAYOUT = {
  tabs: AA_TABS, defaultTab: 'overview',
  tabLabels: { overview: { en: 'Automations', pl: 'Automatyzacje' }, performance: { en: 'Performance', pl: 'Wydajność' },
    optimization: { en: 'Optimization', pl: 'Optymalizacja' }, timeline: { en: 'Timeline', pl: 'Oś czasu' } },
  quickActions: [{ id: 'refresh', label: { en: 'Refresh analysis', pl: 'Odśwież analizę' }, default: true }],
  // Keys read before 5.3 keep their tolerant fallbacks and never throw.
  lenientKeys: ['title', 'show_disabled', 'auto_refresh', 'default_tab', 'show_support', 'compact'],
  // compact was never an Automation Analyzer option: compact: true without a size keeps the full card.
  legacyCompact: { grid: { ...AA_FULL_GRID }, cardSize: 8 },
  fullGrid: AA_FULL_GRID, fullCardSize: 8, compactCardSize: 3,
  summary: hass => aaSummary(hass),
};
// 5.3.1: the small surface uses the dashboard font, like Bubble Card's button.
const AA_SMALL_CSS = `:host{display:block;block-size:100%;font-family:inherit}
[data-aa-small]{block-size:100%}
.hat-l-line.aa-line{display:flex;align-items:baseline}
.aa-line .hat-l-value{flex:0 1 auto;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.aa-parts{display:flex;flex-wrap:wrap;align-content:flex-start;overflow:hidden;min-inline-size:0}
.hat-l-line .aa-parts{flex:1 1 0;block-size:16px;block-size:1lh}
.hat-l-summary.aa-parts{block-size:20px}
.hat-l-line .hat-l-secondary.aa-parts::before{content:"\\200b";inline-size:0}
.hat-l-line .aa-part{flex:none}
.aa-part{flex:0 1 auto;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hat-l-line .aa-part::before,.aa-part+.aa-part::before{content:"·";padding-inline:.35em}
.aa-v-short{display:none;align-items:center;gap:2px;font-weight:600;color:var(--hat-l-state);color:color-mix(in srgb,var(--hat-l-state) 40%,var(--primary-text-color,#212121));--mdc-icon-size:16px}
.aa-v-short ha-icon{display:none}
@container (max-width:140px){.hat-l-line .hat-l-value{display:none}.aa-v-short{display:inline-flex}}
@container (max-width:90px){.aa-v-short ha-icon{display:inline-flex}}
@container (max-width:359px){.hat-l[data-variant=tile] .hat-l-action-label{display:none}}
@container (max-width:212px){.hat-l[data-variant=compact] .aa-name-extra{display:none}.hat-l[data-variant=compact] .aa-name-extra+.hat-l-line{grid-column:1/-1;text-align:start}}`;
const aaLanguage = hass => String(hass?.language || hass?.locale?.language || '').startsWith('pl') ? 'pl' : 'en';
const aaCount = state => {
  if (!state || typeof state.state !== 'string' || !/^\d+$/.test(state.state)) return null;
  const value = Number(state.state);
  return Number.isSafeInteger(value) ? value : null;
};
const aaIsoTime = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value)) ? value : null;

// Automation Analyzer entities, found by platform and translation_key (never
// by entity_id). Cached per entity registry object.
const AA_ENTITY_KEYS = {
  withErrors: ['sensor', 'automations_with_errors'], stale: ['sensor', 'stale_automations'],
  unavailable: ['sensor', 'unavailable_automations'], total: ['sensor', 'total_automations'],
  lastAnalysis: ['sensor', 'last_analysis'], problem: ['binary_sensor', 'automation_problems'],
};
const aaEntityIndex = new WeakMap();
function aaEntities(hass) {
  const registry = hass?.entities;
  if (!registry || typeof registry !== 'object') return null;
  let index = aaEntityIndex.get(registry);
  if (!index) {
    const own = Object.values(registry).filter(item => item && item.platform === AA_DOMAIN && typeof item.entity_id === 'string');
    index = {};
    Object.defineProperty(index, 'own', { value: own.map(item => item.entity_id) });
    for (const [name, [domain, key]] of Object.entries(AA_ENTITY_KEYS)) {
      index[name] = own.find(item => item.translation_key === key && item.entity_id.startsWith(domain + '.'))?.entity_id || null;
    }
    aaEntityIndex.set(registry, index);
  }
  return index;
}

// ===== Is the integration there? (5.3.6) =====
// 'live' (at least one entity is provided now), 'restored' (Home Assistant only
// remembers them: the integration is not loaded), 'none' (no entity at all: the
// card on its own, or a disabled integration) or null (not known yet).
const aaHasKeys = value => { for (const _ in value || {}) return true; return false; };
const aaStarting = hass => ['NOT_RUNNING', 'STARTING'].includes(hass?.config?.state);
const aaInstalled = hass => Array.isArray(hass?.config?.components) && hass.config.components.includes(AA_DOMAIN);
function aaPresence(hass) {
  if (!aaHasKeys(hass?.states) || !aaHasKeys(hass?.entities)) return null;
  const ids = aaEntities(hass).own;
  if (!ids.length) return 'none';
  const own = ids.map(id => hass.states[id]).filter(Boolean);
  if (!own.length) return null;
  return own.every(state => state.state === 'unavailable' && state.attributes?.restored === true) ? 'restored' : 'live';
}
// Only the config entry tells the reasons for 'none' apart, and every user may
// read it. One question per connection and user, shared by all cards. After an
// answer it is asked again only when something changed (or, while the entry is
// disabled or failing, after two minutes); after a failure not before `next`.
const aaEntryRecords = new WeakMap();
const AA_ENTRY_FRESH_MS = 120000;
const aaCanAsk = hass => !!hass?.user && hass.user.is_active !== false && typeof hass.callWS === 'function'
  && !!hass.connection && typeof hass.connection === 'object' && hass.connection.connected === true;
function aaEntryRecord(hass) {
  const record = hass?.connection && typeof hass.connection === 'object' ? aaEntryRecords.get(hass.connection) : null;
  return record && record.userId === hass.user?.id ? record : null;
}
function aaEntryState(list) {
  const own = list.filter(item => item?.domain === AA_DOMAIN && item.source !== 'ignore');
  return !own.length ? 'absent' : own.every(item => item.disabled_by) ? 'disabled' : own.some(item => item.state === 'loaded') ? 'loaded' : 'not_loaded';
}
// null (nothing to say: it works, or the card is used on its own), 'starting',
// 'not_loaded' or 'disabled'. Reads only; aaAskEntry asks.
function aaIntegrationState(hass) {
  if (aaStarting(hass)) return 'starting';
  const presence = aaPresence(hass);
  if (presence === 'restored') return 'not_loaded';
  const value = presence === 'none' ? aaEntryRecord(hass)?.value : null;
  return value === 'not_loaded' || value === 'disabled' ? value : null;
}
// A card that left the page is not kept by the record of its connection.
function aaForgetCard(card) {
  card._entryRecord?.cards.delete(card);
  card._entryRecord = null;
}
// Set up no longer or disabled while Home Assistant runs: its commands still
// exist, but the card works on its own, as without the integration.
const aaAlone = hass => aaPresence(hass) === 'none' && ['absent', 'disabled'].includes(aaEntryRecord(hass)?.value);
const aaServed = hass => aaInstalled(hass) && !aaAlone(hass);
// The integration just said that it is not loaded: is it removed, disabled or failing?
async function aaRecheckEntry(card) {
  if (aaPresence(card._hass) !== 'none') return;
  const record = aaEntryRecord(card._hass);
  if (record?.value === 'loaded') record.next = 0;
  aaAskEntry(card);
  await aaEntryRecord(card._hass)?.wire;
}
function aaAskEntry(card) {
  const hass = card._hass, presence = aaPresence(hass);
  let record = aaEntryRecord(hass);
  if (presence !== 'none') {
    // Its entities are there: an earlier answer is over.
    if (presence && record) { record.value = null; record.failures = 0; if (!record.wire) record.next = 0; }
    return;
  }
  if (!card.isConnected || aaStarting(hass) || !aaCanAsk(hass)) return;
  if (!record) {
    record = { userId: hass.user.id, value: null, failures: 0, next: 0, wire: null, installed: null, cards: new Set() };
    aaEntryRecords.set(hass.connection, record);
  }
  if (card._entryRecord !== record) { aaForgetCard(card); card._entryRecord = record; }
  record.cards.add(card);
  if (record.wire) return;
  const installed = aaInstalled(hass);
  if (record.installed !== null && record.installed !== installed) record.next = 0;
  if (Date.now() < record.next) return;
  record.installed = installed;
  const tell = method => {
    for (const item of [...record.cards]) {
      if (!item.isConnected) record.cards.delete(item);
      else if (aaEntryRecord(item._hass) === record) item[method]();
    }
  };
  record.wire = _aaDeadline(Promise.resolve().then(() => hass.callWS({ type: 'config_entries/get', domain: AA_DOMAIN })), 10000).then(list => {
    if (!Array.isArray(list)) throw new Error('invalid');
    record.value = aaEntryState(list);
    record.failures = 0;
    record.next = record.value === 'disabled' || record.value === 'not_loaded' ? Date.now() + AA_ENTRY_FRESH_MS : Infinity;
  }).catch(() => {
    // 5, 10, 20 … at most 120 seconds, also when Home Assistant is quiet.
    const delay = Math.min(120000, 5000 * 2 ** Math.min(record.failures++, 5));
    record.next = Date.now() + delay;
    setTimeout(() => tell('_askEntry'), delay + 50);
  }).finally(() => { record.wire = null; tell('_entryAnswered'); });
}
// [administrator, household member]; a member never reads what only an administrator can do.
const AA_STATE_TEXTS = {
  starting: { en: ['Home Assistant is starting. The automations appear when it is ready.'], pl: ['Home Assistant się uruchamia. Automatyzacje pojawią się, gdy będzie gotowy.'] },
  not_loaded: {
    en: ['Automation Analyzer is not loaded. In Settings → Devices & services, find “Automation Analyzer” and choose Reload.', 'Automation Analyzer is not loaded. Ask an administrator to check the integration.'],
    pl: ['Automation Analyzer nie jest załadowany. W menu Ustawienia → Urządzenia oraz usługi znajdź integrację „Automation Analyzer” i wybierz „Wczytaj ponownie”.', 'Automation Analyzer nie jest załadowany. Poproś administratora o sprawdzenie integracji.'] },
  disabled: {
    en: ['Automation Analyzer is disabled. In Settings → Devices & services, enable “Automation Analyzer”.', 'Automation Analyzer is disabled. Ask an administrator to enable the integration.'],
    pl: ['Automation Analyzer jest wyłączony. W menu Ustawienia → Urządzenia oraz usługi włącz integrację „Automation Analyzer”.', 'Automation Analyzer jest wyłączony. Poproś administratora o włączenie integracji.'] },
};
const AA_STATE_LINES = {
  not_loaded: ['integration not loaded', 'integracja niezaładowana'], disabled: ['integration disabled', 'integracja wyłączona'],
};
const aaStateText = (hass, state, lang = aaLanguage(hass)) => {
  const [admin, member] = AA_STATE_TEXTS[state][lang === 'pl' ? 'pl' : 'en'];
  return hass?.user?.is_admin === true ? admin : member || admin;
};
// Why a request failed, by its code: [English, Polish].
const AA_CODE_TEXTS = {
  timeout: ['Home Assistant did not answer in time. Try again.', 'Home Assistant nie odpowiedział na czas. Spróbuj ponownie.'],
  connection_lost: ['The connection to Home Assistant was lost. Try again when it is back.', 'Utracono połączenie z Home Assistantem. Spróbuj ponownie po jego powrocie.'],
  unknown_command: ['Home Assistant does not know this command. After installing or updating Automation Analyzer, restart Home Assistant.', 'Home Assistant nie zna tego polecenia. Po instalacji lub aktualizacji Automation Analyzer uruchom Home Assistanta ponownie.'],
  summary_unavailable: ['Automation Analyzer could not prepare the statistics. Try again; if it fails again, check Settings → System → Logs.', 'Automation Analyzer nie przygotował statystyk. Spróbuj ponownie, a jeśli znów się nie uda, sprawdź menu Ustawienia → System → Logi.'],
  service_not_found: ['The refresh action is not available. After installing or updating Automation Analyzer, restart Home Assistant.', 'Akcja odświeżania nie jest dostępna. Po instalacji lub aktualizacji Automation Analyzer uruchom Home Assistanta ponownie.'],
  unauthorized: ['Only an administrator can do this.', 'Może to zrobić tylko administrator.'],
  refresh_failed: ['The automation analysis could not be refreshed. Try again; if it fails again, check Settings → System → Logs.', 'Nie udało się odświeżyć analizy automatyzacji. Spróbuj ponownie, a jeśli znów się nie uda, sprawdź menu Ustawienia → System → Logi.'],
};
const aaCodeText = (code, lang) => AA_CODE_TEXTS[code]?.[lang === 'pl' ? 1 : 0] || '';

// Intl objects are slow to create and rows need them by the hundred, so each
// one is kept (5.3.6).
const aaIntlCache = new Map();
function aaIntl(kind, locale, options) {
  const key = kind + JSON.stringify([locale, options]);
  let made = aaIntlCache.get(key);
  if (!made) {
    if (aaIntlCache.size > 200) aaIntlCache.clear();
    made = new Intl[kind](locale, options);
    aaIntlCache.set(key, made);
  }
  return made;
}
const aaZones = new Map();
function aaKnownZone(zone) {
  if (typeof zone !== 'string' || !zone) return false;
  if (!aaZones.has(zone)) { try { new Intl.DateTimeFormat('en', { timeZone: zone }); aaZones.set(zone, true); } catch (_) { aaZones.set(zone, false); } }
  return aaZones.get(zone);
}
const aaCompare = (a, b, lang) => aaIntl('Collator', lang === 'pl' ? 'pl' : 'en').compare(a, b);

// Counts every household member can read: the integration's sensors or,
// without them, the automation entity states. Never a WebSocket call.
// Three separate meanings, each automation counted once in each:
// errors = automations that ended with an error in 24 h (traces, so only the
// integration knows it; null otherwise), unavailable = unavailable or unknown,
// stale = enabled and not triggered for 30 days (information only).
function aaSummaryData(hass, now = Date.now()) {
  const states = hass?.states || {};
  const index = aaEntities(hass);
  if (index) {
    const read = id => id ? aaCount(states[id]) : null;
    const known = read(index.withErrors), unavailable = read(index.unavailable);
    if (known !== null || unavailable !== null) {
      // Runs of automations without an id are not known: none found is not "no errors" (5.3.6).
      const errorState = states[index.withErrors]?.state;
      const untracked = known !== null || errorState === 'unknown' ? Object.keys(states).filter(id => id.startsWith('automation.') && aaUntracked(states[id])).length : 0;
      const errors = known === 0 && untracked ? null : known;
      const data = { source: 'entities', errors, untracked, unavailable, stale: read(index.stale), total: read(index.total),
        problem: !!index.problem && states[index.problem]?.state === 'on',
        checked: index.lastAnalysis ? aaIsoTime(states[index.lastAnalysis]?.state) : null };
      // A counter whose entity is disabled is read from the automations (5.3.6).
      if ([data.unavailable, data.stale, data.total].includes(null)) {
        const own = aaStateCounts(states, now);
        for (const key of ['unavailable', 'stale', 'total']) data[key] ??= own[key];
      }
      return data;
    }
  }
  return aaStateCounts(states, now);
}
// What the integration's entities say now; a newer analysis changes at least one.
const AA_FAILED_SHOWN_MS = 360000;
function aaAnalysisMarks(hass) {
  const marks = {};
  for (const id of aaEntities(hass)?.own || []) {
    const state = hass.states?.[id];
    if (state && !id.startsWith('button.') && !['unavailable', 'unknown'].includes(state.state)) marks[id] = `${state.state}|${state.last_updated ?? ''}`;
  }
  return marks;
}
// A key held down is one press: it neither repeats an action nor starts another
// one where the focus went meanwhile, such as the close button of a new window.
const aaOnePress = node => node?.addEventListener('keydown', event => {
  if (!event.repeat || !['Enter', ' '].includes(event.key) || event.composedPath()[0].matches?.('input,select,textarea')) return;
  event.preventDefault();
  event.stopPropagation();
}, true);
// Automations whose latest run left no trace, so how it ended is not known (the
// same rule as metrics.py of the integration). `states`: read before the traces.
function aaUnrecorded(states, data) {
  const finished = new Map();
  for (const run of data.runs || []) {
    if (run.kind !== 'execution') continue;
    const end = run.finished_at === null ? Infinity : _aaParseTimestamp(run.finished_at);
    finished.set(run.item_id, Math.max(end, finished.get(run.item_id) ?? 0));
  }
  // An integration older than the card does not send `unrecorded`.
  for (const id in data.summary?.by_automation) finished.set(id, Infinity);
  return Object.keys(states || {}).filter(key => key.startsWith('automation.') && states[key]?.attributes?.id
    && Date.parse(states[key].attributes.last_triggered || '') > (finished.get(states[key].attributes.id) ?? 0))
    .map(key => states[key].attributes.id);
}
const aaUntracked = entity => !entity?.attributes?.id && !['unavailable', 'unknown'].includes(entity?.state);
function aaStateCounts(states, now) {
  let total = 0, unavailable = 0, stale = 0;
  for (const entityId in states) {
    if (!entityId.startsWith('automation.')) continue;
    const entity = states[entityId];
    total += 1;
    if (entity?.state === 'unavailable' || entity?.state === 'unknown') { unavailable += 1; continue; }
    if (entity?.state !== 'on') continue;
    const last = Date.parse(entity.attributes?.last_triggered || '');
    if (!Number.isFinite(last) || now - last > 30 * 86400000) stale += 1;
  }
  return { source: 'states', errors: null, unavailable, stale, total, checked: null };
}
function aaPlural(count, pl, forms) {
  if (!pl) return `${count} ${count === 1 ? forms[0] : forms[1]}`;
  const few = count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14);
  return `${count} ${count === 1 ? forms[0] : few ? forms[1] : forms[2]}`;
}
// A system date format uses the browser region even when HA uses another language.
function aaDateLocale(hass) {
  return hass?.locale?.date_format === 'system' ? aaIntl('DateTimeFormat').resolvedOptions().locale
    : (hass?.language || hass?.locale?.language || 'en');
}
function aaFormatDateTime(hass, date, options = {}) {
  const locale = hass?.locale || {};
  const hasDate = Object.keys(options).some(key => ['year', 'month', 'day', 'weekday', 'dateStyle'].includes(key)) || !Object.keys(options).length;
  const language = hasDate ? aaDateLocale(hass) : (locale.time_format === 'system' ? aaIntl('DateTimeFormat').resolvedOptions().locale : (hass?.language || locale.language || 'en'));
  const hour12 = locale.time_format === '12' ? true : locale.time_format === '24' ? false : undefined;
  let timeZone = locale.time_zone === 'local' ? undefined : (hass?.config?.time_zone || 'UTC');
  if (timeZone && !aaKnownZone(timeZone)) timeZone = 'UTC';
  const hourCycle = locale.time_format === 'system' ? aaIntl('DateTimeFormat', undefined, { hour: 'numeric' }).resolvedOptions().hourCycle : undefined;
  let fields = Object.keys(options).length ? options : { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' };
  // A 12-hour clock shows "9:05 AM", not "09:05 AM" (5.3.5).
  if (fields.hour === '2-digit') {
    const cycle = aaIntl('DateTimeFormat', language, { hour: 'numeric', hour12, hourCycle }).resolvedOptions().hourCycle;
    if (cycle === 'h11' || cycle === 'h12') fields = { ...fields, hour: 'numeric' };
  }
  return aaIntl('DateTimeFormat', language, { ...fields, timeZone, hour12, hourCycle }).format(date);
}
// Clock of the last analysis in the user's HA time settings; a date is added
// when it is more than 20 hours away.
function aaClock(hass, stamp, now = Date.now()) {
  const date = new Date(stamp);
  if (!Number.isFinite(date.getTime())) return '';
  const options = { hour: '2-digit', minute: '2-digit' };
  if (Math.abs(now - date.getTime()) > 20 * 3600000) { options.day = 'numeric'; options.month = 'short'; }
  try { return aaFormatDateTime(hass, date, options); } catch (_) { return ''; }
}
const AA_WORDS = {
  en: { name: 'Automations', loading: 'Loading…', none: 'No automations', noData: 'No data',
    withErrors: n => `${n} with errors`, noErrors: 'No errors', errors24: n => `${n} with errors in the last 24 h`, untracked: n => `errors of ${aaPlural(n, false, ['automation', 'automations'])} without an id are not known`,
    noErrors24: 'no errors in the last 24 h', unknown24: 'no error data for the last 24 h', starting: 'Starting…', isStarting: 'Home Assistant is starting',
    noErrorData: 'no error data', problem: 'Problems found', refreshFailed: 'not refreshed',
    unavailable: n => `${n} unavailable`, stale: n => `${n} not run in 30 days`, staleSpoken: n => `${n} not run in 30 days`,
    total: n => aaPlural(n, false, ['automation', 'automations']), checked: 'checked' },
  pl: { name: 'Automatyzacje', loading: 'Wczytywanie…', none: 'Brak automatyzacji', noData: 'Brak danych',
    withErrors: n => `${n} z błędami`, noErrors: 'Bez błędów', errors24: n => `${n} z błędami w ostatnich 24 h`, untracked: n => `błędy ${n} automatyzacji bez id nie są znane`,
    noErrors24: 'bez błędów w ostatnich 24 h', unknown24: 'brak danych o błędach z ostatnich 24 h', starting: 'Uruchamianie…', isStarting: 'Home Assistant się uruchamia',
    noErrorData: 'brak danych o błędach', problem: 'Wykryto problemy', refreshFailed: 'nie odświeżono',
    unavailable: n => aaPlural(n, true, ['niedostępna', 'niedostępne', 'niedostępnych']),
    stale: n => `${n} bez uruchomienia 30 dni`, staleSpoken: n => `${n} bez uruchomienia od 30 dni`,
    total: n => aaPlural(n, true, ['automatyzacja', 'automatyzacje', 'automatyzacji']), checked: 'sprawdzono' },
};
// One summary for the button, tile and compact sizes. The value is the number
// of automations with errors in 24 h, never added to the unavailable ones.
// red = errors, amber = unavailable, not run in 30 days never changes the
// state. `detail` is the full breakdown (aria-label and tooltip); `short` is
// the narrow (<=140 px) value: the number in the state colour.
function aaSummary(hass, options = {}) {
  const pl = aaLanguage(hass) === 'pl';
  const w = AA_WORDS[pl ? 'pl' : 'en'];
  const name = w.name;
  const actions = Array.isArray(options.actions) ? options.actions : [];
  if (!hass?.states) return { icon: 'mdi:robot-outline', name, value: w.loading, secondary: '', state: 'idle', actions: [], detail: w.loading, short: { text: '…', icon: '' } };
  const lang = pl ? 'pl' : 'en';
  // Counts read while Home Assistant starts are not true yet (5.3.6).
  const why = aaIntegrationState(hass);
  if (why === 'starting') return { icon: 'mdi:robot-outline', name, value: w.starting, secondary: w.isStarting, parts: [w.isStarting], state: 'idle', actions: [],
    detail: aaStateText(hass, why, lang), short: { text: '…', icon: '' } };
  const data = aaSummaryData(hass);
  // What the reader should know first: the refresh that failed, why the
  // integration gives no counts, and an entity of this card that is gone.
  const missing = AA_LAYOUT_API.missingEntities(options.config, hass);
  const gone = missing.length ? AA_LAYOUT_API.missingEntityNotice(missing, { language: lang, admin: hass.user?.is_admin === true }) : null;
  const lines = [options.failed ? w.refreshFailed : '', why ? AA_STATE_LINES[why][pl ? 1 : 0] : '', gone ? gone.line : ''].filter(Boolean);
  // A failed refresh that names the same reason is said once.
  const failedText = options.failed ? (options.failed === 'not_loaded' ? aaStateText(hass, 'not_loaded', lang) : aaCodeText(options.failed, lang)) : '';
  const notes = [...new Set([failedText, why && !(options.failed === 'not_loaded' && why === 'not_loaded') ? aaStateText(hass, why, lang) : '', gone ? gone.long : ''])].filter(Boolean);
  const notice = notes.join(' ');
  // Without its own row for the notice a small card starts with the reason.
  const reason = notice ? lines[0] || '' : '';
  if (data.source === 'states' && !data.total) return { icon: 'mdi:robot-off-outline', name, value: w.none, secondary: lines.join(' · '), parts: lines, notice, reason,
    state: options.failed || gone ? 'warn' : 'idle', actions, detail: [w.none, ...notes].join('. '), short: { text: '0', icon: '' } };
  const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;
  const errors = data.errors, unavailable = count(data.unavailable), stale = count(data.stale);
  let value, valueIsUnavailable = false;
  // "≥": more automations may have errors, see untracked.
  const atLeast = `${data.untracked ? '≥\u00a0' : ''}${errors}`;
  if (Number.isSafeInteger(errors)) value = errors > 0 ? w.withErrors(atLeast) : w.noErrors;
  else if (unavailable > 0) { value = w.unavailable(unavailable); valueIsUnavailable = true; }
  else if (data.problem) value = w.problem;
  else if (Number.isSafeInteger(data.total)) value = w.total(data.total);
  else value = w.noData;
  const clock = data.checked ? aaClock(hass, data.checked) : '';
  const parts = [...lines];
  if (unavailable > 0 && !valueIsUnavailable) parts.push(w.unavailable(unavailable));
  // Without an error count nothing is called fine: neutral, and it says why (5.3.6).
  const unrated = !Number.isSafeInteger(errors) && !unavailable && !data.problem;
  if (unrated && !why && value !== w.noData) parts.push(w.noErrorData);
  if (stale > 0) parts.push(w.stale(stale));
  if (clock) parts.push(`${w.checked} ${clock}`);
  const spokenParts = [Number.isSafeInteger(errors) ? (errors > 0 ? w.errors24(atLeast) : w.noErrors24) : w.unknown24];
  if (data.untracked) spokenParts.push(w.untracked(data.untracked));
  if (unavailable > 0) spokenParts.push(w.unavailable(unavailable));
  if (stale > 0) spokenParts.push(w.staleSpoken(stale));
  if (clock) spokenParts.push(`${w.checked} ${clock}`);
  if (data.problem && !(errors > 0) && !unavailable && !Number.isSafeInteger(errors)) spokenParts.unshift(w.problem.toLocaleLowerCase(lang));
  const warn = unavailable > 0 || (data.problem && !Number.isSafeInteger(errors));
  const state = errors > 0 ? 'error' : warn || options.failed || gone ? 'warn' : unrated ? 'idle' : 'ok';
  const icon = state === 'error' ? 'mdi:robot-confused-outline' : state === 'warn' ? 'mdi:robot-outline' : state === 'idle' ? (value === w.noData ? 'mdi:robot-off-outline' : 'mdi:robot-outline') : 'mdi:robot-happy-outline';
  const short = state === 'error' ? { text: atLeast, icon: 'mdi:alert-circle' }
    : state === 'warn' ? { text: unavailable > 0 ? String(unavailable) : '!', icon: 'mdi:alert' }
      : state === 'ok' ? { text: 'OK', icon: 'mdi:check-circle' } : { text: Number.isSafeInteger(data.total) ? String(data.total) : '—', icon: '' };
  return { icon, name, value, secondary: parts.join(' · '), parts, notice, reason, state, actions, detail: spokenParts.join(', ') + (notice ? `. ${notice}` : ''), short };
}
// Decorates the module's summary markup: the full breakdown as aria-label and
// tooltip, the secondary parts as separate items (a part that does not fit is
// dropped whole, from the right) and the narrow value.
function aaDecorateSmall(host, summary, name, failed = false) {
  const open = host.querySelector('[data-hat-open]');
  const label = `${name || summary.name}: ${summary.detail}`;
  if (open) { open.setAttribute('aria-label', label); open.setAttribute('title', label); }
  const doc = host.ownerDocument;
  const fill = (node, parts) => {
    if (!node || !parts?.length) return;
    node.classList.add('aa-parts');
    node.replaceChildren(...parts.map(part => { const span = doc.createElement('span'); span.className = 'aa-part'; span.textContent = part; return span; }));
  };
  const line = host.querySelector('.hat-l-line');
  // On a narrow compact card the value stays whole instead of the default name (5.3.6).
  if (line && !name) host.querySelector('.hat-l-name')?.classList.add('aa-name-extra');
  // A failed refresh is an alert, not a polite status.
  if (failed) host.querySelector('.hat-l-notice')?.setAttribute('role', 'alert');
  const secondary = line?.querySelector('.hat-l-secondary');
  const valueNode = line?.querySelector('.hat-l-value');
  const lead = Boolean(valueNode && secondary && summary.reason && !host.querySelector('.hat-l-notice'));
  const parts = lead ? [summary.value, ...summary.parts.filter(part => part !== summary.reason)] : summary.parts;
  if (lead) valueNode.textContent = summary.reason.charAt(0).toLocaleUpperCase() + summary.reason.slice(1);
  if (secondary) { line.classList.add('aa-line'); fill(secondary, parts); }
  fill(host.querySelector('.hat-l-summary'), summary.parts);
  if (valueNode && summary.short) {
    const short = doc.createElement('span');
    short.className = 'aa-v-short';
    short.setAttribute('aria-hidden', 'true');
    if (summary.short.icon) { const icon = doc.createElement('ha-icon'); icon.setAttribute('icon', summary.short.icon); short.append(icon); }
    short.append(doc.createTextNode(summary.short.text));
    valueNode.after(short);
  }
}

// HA_PANEL_TOOLBAR_START
// HA Tools panel toolbar 1.0.0: self-contained, no dependencies; copy as is.
// A sidebar panel registered with panel_custom (embed_iframe: false) receives
// hass, narrow and panel from Home Assistant but no header of its own. On a
// phone (narrow) or with the sidebar hidden, Home Assistant's own panels show
// a toolbar with ha-menu-button and the title; this adds the same toolbar and
// leaves the wide layout untouched. Usage in the panel element:
//   this._toolbar = createPanelToolbar();
//   set panel(v) / set narrow(v) / set hass(v): store the value, then sync;
//   after every render that replaces the shadow root's content: sync again.
//   sync: this._toolbar.sync(this.shadowRoot, { hass, narrow, panel, title })
// Cards (no panel property) never get a toolbar.
const createPanelToolbar = () => {
  const CSS = '.hat-panel-toolbar{display:flex;align-items:center;box-sizing:border-box;' +
    'height:calc(var(--header-height,56px) + var(--safe-area-inset-top,0px));padding:var(--safe-area-inset-top,0px) 12px 0;' +
    'position:sticky;top:0;z-index:4;font-size:20px;font-weight:400;' +
    'background:var(--app-header-background-color,var(--primary-color));color:var(--app-header-text-color,var(--text-primary-color,#fff));' +
    'border-bottom:var(--app-header-border-bottom,none)}' +
    '.hat-panel-toolbar .hat-panel-title{margin-inline-start:24px;flex:1;min-width:0;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
  let bar = null, menu = null, heading = null;
  return {
    sync(root, { hass, narrow, panel, title } = {}) {
      const wanted = !!root && !!panel && !!hass && (narrow === true || hass.dockedSidebar === 'always_hidden');
      if (!wanted) { if (bar?.parentNode) bar.remove(); return false; }
      if (!bar) {
        const doc = root.ownerDocument || document;
        bar = doc.createElement('div');
        bar.className = 'hat-panel-toolbar';
        const style = doc.createElement('style');
        style.textContent = CSS;
        menu = doc.createElement('ha-menu-button');
        heading = doc.createElement('div');
        heading.className = 'hat-panel-title';
        bar.append(style, menu, heading);
      }
      menu.hass = hass;
      menu.narrow = narrow === true;
      const text = String(title || panel.title || '');
      if (heading.textContent !== text) heading.textContent = text;
      if (root.firstChild !== bar) root.prepend(bar);
      return true;
    },
  };
};
// HA_PANEL_TOOLBAR_END

// 5.3.1: durations read the way people say them, in the Home Assistant number
// format: milliseconds only below one second ("850 ms"), then seconds with one
// decimal ("38,1 s"), from one minute minutes and seconds ("2 min 5 s"), from
// one hour hours and minutes. The number and its unit never break apart.
const AA_NUMBER_LOCALES = { comma_decimal: 'en-US', decimal_comma: 'de-DE', space_comma: 'fr-FR' };
function aaNumberLocale(hass) {
  const format = hass?.locale?.number_format;
  if (format === 'system') return undefined;
  if (AA_NUMBER_LOCALES[format]) return AA_NUMBER_LOCALES[format];
  return hass?.locale?.language || hass?.language || undefined;
}
// 5.3.5: plural forms (EN one/other; PL one/few/many) for counted phrases.
function aaPluralPick(forms, count, lang) {
  if (!forms || typeof forms !== 'object') return '';
  const n = Math.abs(Number(count)) || 0;
  if (lang === 'pl') {
    if (n === 1) return forms.one;
    const last = n % 10, lastTwo = n % 100;
    return last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14) ? forms.few : forms.many;
  }
  return n === 1 ? forms.one : forms.other;
}

// 5.3.5: a trace step path ("action/1/repeat/sequence/0") as readable words in
// the card language, numbered from 1: "Akcja 2 › powtórz › krok 1".
const _AA_STEP_WORDS = {
  pl: { trigger: 'Wyzwalacz', condition: 'Warunek', action: 'Akcja', conditions: 'warunek', sequence: 'krok', repeat: 'powtórz',
    choose: 'opcja', default: 'domyślnie', then: 'wtedy', else: 'w przeciwnym razie', parallel: 'równolegle', if: 'jeśli',
    while: 'dopóki', until: 'aż do', triggers: 'wyzwalacz', actions: 'akcja' },
  en: { trigger: 'Trigger', condition: 'Condition', action: 'Action', conditions: 'condition', sequence: 'step', repeat: 'repeat',
    choose: 'option', default: 'default', then: 'then', else: 'else', parallel: 'parallel', if: 'if',
    while: 'while', until: 'until', triggers: 'trigger', actions: 'action' }
};
function aaStepLabel(path, lang) {
  const words = _AA_STEP_WORDS[lang === 'pl' ? 'pl' : 'en'];
  const parts = String(path ?? '').split('/').filter(part => part !== '');
  if (!parts.length) return String(path ?? '');
  const out = [];
  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const number = String(Number(part) + 1);
      if (out.length && !/ \d+$/.test(out[out.length - 1])) out[out.length - 1] += ` ${number}`;
      else out.push(number);
    } else out.push(Object.hasOwn(words, part) ? words[part] : part);
  }
  return out.join(' › ');
}

// 5.3.5: shorten a chart axis label with "…" at the end so it fits maxWidth
// (measured by `measure(text)` in pixels); the start of the name is never cut.
function aaFitLabel(text, maxWidth, measure) {
  const value = String(text ?? '');
  if (!(maxWidth > 0) || typeof measure !== 'function' || measure(value) <= maxWidth) return value;
  let low = 0, high = value.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (measure(value.slice(0, mid).trimEnd() + '…') <= maxWidth) low = mid; else high = mid - 1;
  }
  return low > 0 ? value.slice(0, low).trimEnd() + '…' : '…';
}

// 5.3.5: Chart.js gives a vertical axis at most half of the chart width; a
// longer name was drawn past the left edge and lost its first letters. Each
// category label is shortened to that width (minus tick padding) instead.
function aaAxisLabelCallback(value) {
  const scale = this;
  const label = typeof scale?.getLabelForValue === 'function' ? scale.getLabelForValue(value) : value;
  const width = Number(scale?.chart?.width) || 0;
  const ctx = scale?.ctx;
  if (!width || !ctx || typeof ctx.measureText !== 'function') return label;
  const font = scale.options?.ticks?.font || {};
  const family = font.family || "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif";
  const spec = `${font.style || 'normal'} ${font.weight || 'normal'} ${font.size || 12}px ${family}`;
  const padding = (Number(scale.options?.ticks?.padding) || 3) + 14;
  return aaFitLabel(label, Math.max(24, width / 2 - padding), text => {
    ctx.save(); ctx.font = spec; const measured = ctx.measureText(text).width; ctx.restore(); return measured;
  });
}

// 5.3.5: chart sources in plain words; the internal ids stay in the data model.
const _AA_SOURCE_LABELS = {
  'home_assistant.aa_trace_summary_v1': { pl: 'zachowane ślady automatyzacji w Home Assistant', en: 'automation traces kept by Home Assistant' },
  'home_assistant.trace_ws_v1': { pl: 'zachowane ślady automatyzacji w Home Assistant', en: 'automation traces kept by Home Assistant' },
  'home_assistant.automation_configuration': { pl: 'konfiguracja automatyzacji w Home Assistant', en: 'automation configuration in Home Assistant' }
};
function aaSourceLabel(source, lang) {
  if (!source) return '—';
  const known = _AA_SOURCE_LABELS[source];
  if (known) return known[lang === 'pl' ? 'pl' : 'en'];
  return lang === 'pl' ? 'Home Assistant' : 'Home Assistant';
}

// 5.3.5: one locale-aware relative time for every "… ago" text: under a
// minute "przed chwilą" / "just now", then "2 min temu", "1 godz. temu",
// "wczoraj" / "2 minutes ago", "1 hour ago", "yesterday"; a week or more is a date.
function aaRelativeTime(date, lang, justNow, now = Date.now()) {
  const time = date instanceof Date ? date.getTime() : Number(date);
  if (!Number.isFinite(time)) return null;
  const minutes = Math.floor(Math.max(0, now - time) / 60000);
  if (minutes < 1) return justNow;
  const pl = lang === 'pl';
  let value = minutes, unit = 'minute';
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    value = hours; unit = 'hour';
    if (hours >= 24) {
      const day = d => { const c = new Date(d); c.setHours(0, 0, 0, 0); return c.getTime(); };
      value = Math.max(1, Math.round((day(now) - day(time)) / 86400000)); unit = 'day';
      if (value >= 7) return null;
    }
  }
  try {
    return aaIntl('RelativeTimeFormat', pl ? 'pl' : 'en', { numeric: 'auto', style: pl ? 'short' : 'long' }).format(-value, unit);
  } catch (e) {
    const short = { minute: pl ? 'min' : 'min', hour: pl ? 'godz.' : 'h', day: pl ? 'dni' : 'd' }[unit];
    return pl ? `${value} ${short} temu` : `${value} ${short} ago`;
  }
}

function aaDuration(ms, hass, { signed = false } = {}) {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return '';
  const locale = aaNumberLocale(hass);
  const number = (value, digits) => {
    const options = { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: hass?.locale?.number_format !== 'none' };
    try { return aaIntl('NumberFormat', locale, options).format(value); } catch (_) { return aaIntl('NumberFormat', 'en-US', options).format(value); }
  };
  const sign = ms < 0 ? '\u2212' : signed && ms > 0 ? '+' : '';
  const abs = Math.abs(ms), unit = (value, name) => `${value}\u00a0${name}`;
  if (Math.round(abs) < 1000) return sign + unit(number(Math.round(abs), 0), 'ms');
  if (Math.round(abs / 100) < 600) return sign + unit(number(Math.round(abs / 100) / 10, 1), 's');
  const seconds = Math.round(abs / 1000), hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds % 3600 / 60), rest = seconds % 60;
  if (hours) return sign + unit(number(hours, 0), 'h') + (minutes ? ' ' + unit(number(minutes, 0), 'min') : '');
  return sign + unit(number(minutes, 0), 'min') + (rest ? ' ' + unit(number(rest, 0), 's') : '');
}

class HAAutomationAnalyzer extends HTMLElement {
  constructor() {
    super();
    this._lang = (navigator.language || '').startsWith('pl') ? 'pl' : 'en';
    this.attachShadow({ mode: "open" });
    this.config = {};
    this._hass = null;
    this._toolId = this.tagName.toLowerCase().replace('ha-', '');
    this.currentTab = "overview";
    this.automationStats = new Map();
    // Enable requests by entity id: running, or failed with what to say at its row.
    this._toggles = new Map();
    this._held = null;
    this._watchInputV536();
    this.executionTimes = [];
    this.triggerTypes = new Map();
    this.failedAutomations = new Map();
    this.disabledAutomations = [];
    this.unavailableAutomations = [];
    this._showOnlyUnavailable = false;
    this._charts = {};
    this._chartJsLoaded = false;
    this._isLoading = true;
    this._lastUpdated = null;
    this._lastRenderTime = 0;
    this._renderScheduled = false;
    this._renderTimer = null;
    this._refreshTimer = null;
    this._firstHassRender = false;
    this._loadingInProgress = false;
    this._lifecycleEpoch = 0;
    this._activeLoadToken = null;
    this._activeTimelineToken = null;
    this._activeTraceStatsToken = null;
    this._pendingLoad = false;
    this._suppressTimelineAutoFetch = false;
    this._traceNoticeDismissed = false;
    this._loadingPhase = "";
    this._filterText = "";
    this._sortBy = "lastTriggered";
    this._sortDir = "desc";
    this._timeRange = "all";
    // Pagination for optimization tab
    this._currentPage = {};
    this._pageSize = 15;
    // Timeline tab state
    this._selectedTimelineId = null;   // entity id (automation.xxx)
    this._timelineData = null;         // fetched trace object
    this._timelineError = null;        // error string or null
    this._timelineLoading = false;     // true while fetching
    this._resetTimelineRunState();
    this._timelinePageSize = 20;
    // Trace summaries are admin-only; integration summaries can refresh automatically.
    this._traceStatsCapability = null;
    this._traceStatsCache = null;
    this._traceStatsTimer = null;
    this._traceStatsLoading = false;
    this._traceStatsBaseMetrics = null;
    this._lastHassConnection = null;
    this._lastTraceRole = 'unknown';
    this._lastTraceUserId = null;
    this._lastAutomationSetSignature = '';
    // Session generation changes only when the connection, the user role, or the set of
    // automations changes. Ordinary state updates create new hass objects many times per
    // second on real installations and must not cancel in-flight work (issue #2).
    this._sessionGeneration = 0;
    this._configCache = new Map();
    this._configCacheAt = 0;
    this._configRetryAt = 0;
    this._configFailures = 0;
    this._configAccess = 'unknown';
    this._integrationShown = null;
    this._visibilityHandler = () => { if (!document.hidden) this._readAgain(); };
    this._diagnosticRevisionV3 = 0;
    this._diagnosticPartsV3 = null;
    this._diagnosticDialogV3 = null;
    this._diagnosticBlockedCapabilityV3 = null;
    this._diagnosticBrowserOnlineV3 = navigator.onLine !== false;
    this._diagnosticConnectionOnlineV3 = true;
    this._diagnosticEventConnectionV3 = null;
    this._diagnosticNetworkHandlerV3 = event => {
      if (event.type === 'offline') this._diagnosticBrowserOnlineV3 = false;
      if (event.type === 'online') this._diagnosticBrowserOnlineV3 = true;
      if (event.type === 'disconnected') this._diagnosticConnectionOnlineV3 = false;
      if (event.type === 'ready') this._diagnosticConnectionOnlineV3 = true;
      // Reconnection alone never confirms an old retained trace.
      this._diagnosticBlockedCapabilityV3 = this._timelineData?.capability || null;
      this._syncDiagnosticContextV3();
      // Home Assistant is back (restart, reload, sleep): read again now (5.3.6).
      if (event.type === 'ready') this._readAgain({ reconnected: true });
    };
    this._diagnosticConnectionHandlersV3 = { ready: () => this._diagnosticNetworkHandlerV3({ type: 'ready' }),
      disconnected: () => this._diagnosticNetworkHandlerV3({ type: 'disconnected' }) };
    // panel_custom supplies hass directly, so initialize the same defaults as Lovelace.
    this.setConfig({});
  }

  setConfig(config) {
    // DB1 keys (variant, appearance, tabs, ...) are validated by the shared
    // layout module and may throw; keys read before 5.3 never throw.
    const safeConfig = config && typeof config === 'object' && !Array.isArray(config) ? config : {};
    const layout = AA_LAYOUT_API.normalizeCardLayoutConfig(safeConfig, AA_LAYOUT);
    const wasSmall = this._isSmall();
    const wasAutoRefreshEnabled = this.config?.auto_refresh !== false;
    const previousShowDisabled = this.config?.show_disabled;
    const previousDefaultTab = this.config?.default_tab;
    this._raw = safeConfig;
    this._layout = layout;
    // Runtime config: the analyzer options plus the card layout keys given in
    // YAML. Unknown keys stay only in the raw config.
    this.config = {
      ...Object.fromEntries(AA_LAYOUT_KEYS.filter(key => safeConfig[key] !== undefined).map(key => [key, safeConfig[key]])),
      title: typeof safeConfig.title === 'string' ? safeConfig.title : "Automation Analyzer",
      show_disabled: typeof safeConfig.show_disabled === 'boolean' ? safeConfig.show_disabled : true,
      auto_refresh: typeof safeConfig.auto_refresh === 'boolean' ? safeConfig.auto_refresh : true,
      default_tab: layout.default_tab,
      show_support: safeConfig.show_support !== false
    };
    if (previousDefaultTab !== this.config.default_tab || !layout.tabs.includes(this.currentTab)) this.currentTab = this.config.default_tab;
    if (wasSmall !== this._isSmall() && this.isConnected) {
      // A size change between the small summary and the full card restarts the card.
      this.disconnectedCallback();
      this._renderedMode = null;
      this.connectedCallback();
      if (this._hass) this.render();
      return;
    }
    if (this._isSmall()) {
      if (this._hass) this.render();
      return;
    }
    if (((!wasAutoRefreshEnabled && this.config.auto_refresh) ||
         (previousShowDisabled !== undefined && previousShowDisabled !== this.config.show_disabled)) && this.isConnected && this._hass) {
      if (this._renderTimer) clearTimeout(this._renderTimer);
      this._renderTimer = null;
      this._renderScheduled = false;
      if (this._loadingInProgress) {
        this._activeLoadToken = null;
        this._pendingLoad = true;
      } else {
        this._loadAndRender();
      }
    }
    if (!this.config.auto_refresh && this._traceStatsTimer) {
      clearTimeout(this._traceStatsTimer);
      this._traceStatsTimer = null;
    }
    if (!this.config.auto_refresh && this._activeTraceStatsToken?.automatic) {
      this._activeTraceStatsToken.controller.abort();
      this._activeTraceStatsToken = null;
      this._traceStatsLoading = false;
    }
    if (this._hass) this.render();
  }

  set hass(hass) {
    if (this._isSmall()) {
      // Small sizes read entity states only: no analysis and no WebSocket call.
      if (this._hass && this._hass.user?.id !== hass?.user?.id) { this._smallRefreshBusy = false; this._smallFailed = null; }
      this._hass = hass;
      if (hass?.language) this._lang = hass.language.startsWith('pl') ? 'pl' : 'en';
      this._askEntry();
      if (this._fullDialog?.isConnected) this._fullDialog.hass = hass; else this._fullDialog = null;
      if (hass && this.isConnected) this._renderSmall();
      return;
    }
    // Theme luminance reads computed CSS. Only a new HA themes object (or a
    // first connection, see connectedCallback) can change it; ordinary state
    // pushes reuse the same themes reference and must not force style reads.
    if (!this._themeAppliedV52 || this._hass?.themes !== hass?.themes
      || this._hass?.selectedTheme !== hass?.selectedTheme) this._applyThemeV52(hass);

    const previousLanguage = this._lang;
    if (hass?.language) this._lang = hass.language.startsWith('pl') ? 'pl' : 'en';
    const languageChanged = previousLanguage !== this._lang;
    const nextTraceTimezone = this._aaCalendarZoneV3(hass);
    const traceTimezoneChanged = this._lastTraceTimezoneV3 !== nextTraceTimezone;
    const previousHass = this._hass;
    const displayLocaleChanged = ['language', 'time_zone', 'time_format', 'date_format']
      .some(key => previousHass?.locale?.[key] !== hass?.locale?.[key]);
    const hassChanged = previousHass !== hass;
    const nextConnection = hass?.connection || null;
    const nextRole = hass?.user && typeof hass.user.is_admin === 'boolean'
      ? (hass.user.is_admin ? 'admin' : 'non_admin') : 'unknown';
    const nextUserId = typeof hass?.user?.id === 'string' ? hass.user.id : null;
    let nextAutomationSetSignature = '';
    try {
      nextAutomationSetSignature = this._automationSetSignatureV52(hass?.states);
    } catch (_error) {}
    const traceSnapshotChanged = !previousHass
      || this._lastHassConnection !== nextConnection
      || this._lastTraceRole !== nextRole
      || this._lastTraceUserId !== nextUserId
      || this._lastAutomationSetSignature !== nextAutomationSetSignature;
    // Messages belong to the person who caused them.
    if (previousHass && this._lastTraceUserId !== nextUserId) this._fetchError = null;
    if (previousHass && (this._lastTraceUserId !== nextUserId || this._lastTraceRole !== nextRole || this._lastHassConnection !== nextConnection)) this._forgetToggles();
    if (traceSnapshotChanged) {
      this._sessionGeneration += 1;
      this._configCache.clear();
      this._configCacheAt = 0;
      this._configRetryAt = 0;
      this._configFailures = 0;
      this._configAccess = nextRole === 'admin' ? 'unknown' : 'admin_required';
      this.triggerTypes.clear();
      for (const stats of this.automationStats.values()) {
        stats.totalActions = null;
        stats.conditions = null;
        stats.triggerTypes = [];
        stats.primaryTrigger = 'unknown';
      }
    }
    const hasTimelineState = Boolean(
      this._activeTimelineToken || this._timelineLoading || this._timelineData
      || this._timelineError || this._selectedTimelineId
    );
    this._hass = hass;
    this._listenDiagnosticConnectionV3(hass?.connection);
    if (traceSnapshotChanged || traceTimezoneChanged) this._invalidateTraceStatistics();
    this._lastTraceTimezoneV3 = nextTraceTimezone;
    this._lastHassConnection = nextConnection;
    this._lastTraceRole = nextRole;
    this._lastTraceUserId = nextUserId;
    this._lastAutomationSetSignature = nextAutomationSetSignature;
    let timelineInvalidated = false;
    if (traceSnapshotChanged && hasTimelineState) {
      this._abortTimelinePipeline();
      this._timelineLoading = false;
      this._timelineData = null;
      this._timelineError = null;
      this._selectedTimelineId = null;
      this._resetTimelineRunState();
      this._suppressTimelineAutoFetch = true;
      timelineInvalidated = true;
    }
    if (!hass || !this.isConnected) return;
    this._askEntry();
    const integration = aaIntegrationState(hass), installed = aaInstalled(hass);
    const integrationChanged = this._integrationShown !== integration;
    const ready = (this._integrationShown && !integration) || (previousHass && installed && !aaInstalled(previousHass)) || this._servedAgain();
    if (this._confirmToggles() || timelineInvalidated || traceSnapshotChanged || traceTimezoneChanged || languageChanged || displayLocaleChanged || integrationChanged) this._rerenderContent();
    if (ready && this._firstHassRender) this._readAgain({ reconnected: true });
    if (hassChanged && traceSnapshotChanged && this._loadingInProgress) {
      this._activeLoadToken = null;
      this._pendingLoad = true;
      return;
    }
    const now = Date.now();
    if (!this._firstHassRender) {
      this._firstHassRender = true;
      this._loadAndRender();
      return;
    }
    // Respect this card's own explicit auto_refresh configuration.
    if (!this._isAutoRefreshEnabled()) {
      return;
    }
    if (timelineInvalidated || this._suppressTimelineAutoFetch) {
      if (this._renderTimer) clearTimeout(this._renderTimer);
      this._renderTimer = null;
      this._renderScheduled = false;
      this._loadAndRender();
      return;
    }
    if (now - (this._lastRenderTime || 0) < 30000) {
      if (!this._renderScheduled) {
        this._renderScheduled = true;
        this._renderTimer = setTimeout(() => {
          this._renderTimer = null;
          if (!this.isConnected) return;
          this._renderScheduled = false;
          if (this._isAutoRefreshEnabled()) this._loadAndRender();
        }, 30000 - (now - (this._lastRenderTime || 0)));
      }
      return;
    }
    this._loadAndRender();
  }

  get hass() { return this._hass; }

  _applyThemeV52(hass) {
    this._themeAppliedV52 = this.isConnected;
    try {
      const style = this.isConnected ? getComputedStyle(this) : null;
      var _bg = style ? (style.getPropertyValue('--card-background-color') || style.getPropertyValue('--primary-background-color') || '').trim() : '';
      var _d = false;
      if (_bg) {
        var _h, _r, _g, _b, _m;
        if (_bg.charAt(0) === '#') { _h = _bg.slice(1); if (_h.length === 3) _h = _h.replace(/(.)/g, '$1$1'); _r = parseInt(_h.slice(0,2),16); _g = parseInt(_h.slice(2,4),16); _b = parseInt(_h.slice(4,6),16); }
        else { _m = _bg.match(/[\d.]+/g); if (_m) { _r = +_m[0]; _g = +_m[1]; _b = +_m[2]; } }
        if (_r != null) _d = (0.2126*_r + 0.7152*_g + 0.0722*_b) / 255 < 0.5;
      } else if (hass && hass.themes) { _d = !!hass.themes.darkMode; }
      this.classList.toggle('bento-dark', _d);
    } catch (e) {}
  }

  // The automation set (entity ids and their config ids) changes rarely, while
  // hass.states is replaced on every state push. Compare cached automation
  // entity objects by reference and scan keys without allocating; rebuild the
  // sorted signature only when an automation was added, removed or re-keyed.
  _automationSetSignatureV52(states) {
    if (!states) {
      this._aaAutomationEntitiesV52 = new Map();
      this._aaAutomationSignatureV52 = '';
      return '';
    }
    const cache = this._aaAutomationEntitiesV52;
    let changed = !cache;
    if (!changed) {
      for (const [entityId, cached] of cache) {
        const entity = states[entityId];
        if (entity === cached.entity) continue;
        if (!entity || (entity.attributes?.id || '') !== cached.configId) { changed = true; break; }
        cached.entity = entity;
      }
    }
    if (!changed) {
      let count = 0;
      for (const entityId in states) {
        if (entityId.charCodeAt(0) !== 97 || !entityId.startsWith('automation.')) continue;
        count += 1;
        if (!cache.has(entityId)) { changed = true; break; }
      }
      if (count !== cache.size) changed = true;
    }
    if (!changed) return this._aaAutomationSignatureV52;
    const next = new Map();
    for (const entityId in states) {
      if (!entityId.startsWith('automation.')) continue;
      const entity = states[entityId];
      next.set(entityId, { entity, configId: entity?.attributes?.id || '' });
    }
    this._aaAutomationEntitiesV52 = next;
    this._aaAutomationSignatureV52 = Array.from(next, ([entityId, item]) => `${entityId}\u0000${item.configId}`)
      .sort()
      .join('\u0001');
    return this._aaAutomationSignatureV52;
  }

  // Automation entries of the given hass from the cached automation id list.
  _automationEntriesV52(hass) {
    const states = hass?.states;
    if (!states) return [];
    this._automationSetSignatureV52(states);
    const entries = [];
    for (const entityId of this._aaAutomationEntitiesV52.keys()) {
      const entity = states[entityId];
      if (entity) entries.push([entityId, entity]);
    }
    return entries;
  }

  // The config entry question is shared by every card on the connection.
  _askEntry() { if (this._hass && this.isConnected) aaAskEntry(this); }
  _entryAnswered() {
    if (!this._hass || !this.isConnected) return;
    if (this._isSmall()) this._renderSmall();
    else {
      if (this._integrationShown !== aaIntegrationState(this._hass)) this._rerenderContent();
      if (this._servedAgain() && this._firstHassRender) this._readAgain({ reconnected: true });
    }
  }
  // True once when the integration is back after it was removed or disabled.
  _servedAgain() {
    const before = this._served;
    this._served = aaServed(this._hass);
    return before === false && this._served;
  }

  // The connection came back, the integration is loaded again or the page is
  // visible again: read now instead of at the next minute. An answer younger
  // than a minute is kept, except after a reconnection.
  _readAgain({ reconnected = false } = {}) {
    if (this._isSmall() || !this.isConnected || !this._hass) return;
    if (reconnected) {
      this._traceStatsCache = null;
      if (this._configRetryAt) { this._configRetryAt = 0; if (this._isAutoRefreshEnabled() && !this._loadingInProgress) this._loadAndRender(); }
      if (['timeout', 'connection_lost'].includes(this._timelineErrorCode)) { this._timelineError = null; this._timelineErrorCode = null; this.render(); }
    }
    if (document.hidden) return;
    if (this._traceStatsTimer) { clearTimeout(this._traceStatsTimer); this._traceStatsTimer = null; }
    this._scheduleTraceStatistics(0);
  }

  connectedCallback() {
    this._askEntry();
    if (this._isSmall()) {
      if (this._hass) this._renderSmall();
      return;
    }
    document.addEventListener('visibilitychange', this._visibilityHandler);
    if (this._hass) this._applyThemeV52(this._hass);
    window.addEventListener('offline', this._diagnosticNetworkHandlerV3);
    window.addEventListener('online', this._diagnosticNetworkHandlerV3);
    this._diagnosticBrowserOnlineV3 = navigator.onLine !== false;
    this._listenDiagnosticConnectionV3(this._hass?.connection);
    this._lifecycleEpoch += 1;
    const epoch = this._lifecycleEpoch;
    this._activeLoadToken = null;
    this._abortTimelinePipeline();
    this._invalidateTraceStatistics();
    this._pendingLoad = false;
    this._suppressTimelineAutoFetch = false;
    this._loadingInProgress = false;
    this._firstHassRender = false;
    this._lastRenderTime = 0;
    queueMicrotask(() => {
      if (!this.isConnected || this._lifecycleEpoch !== epoch || !this._hass || this._firstHassRender) return;
      this._firstHassRender = true;
      this._loadAndRender();
    });
  }

  get _t() {
    const T = {
      pl: {
        title: 'Analizator Automatyzacji',
        loading: 'Wczytywanie...',
        noData: 'Brak danych',
        error: 'Błąd',
        refresh: 'Od\u015Bwie\u017C',
        automations: 'Automatyzacje',
        enabled: 'Aktywne',
        disabled: 'Nieaktywne',
        total: 'Razem',
        triggers: 'Wyzwalacze',
        actions: 'Akcje',
        conditions: 'Warunki',
        lastTriggered: 'Ostatnie uruchomienie',
        never: 'Nigdy',
        justNow: 'przed chwilą',
        excellent: 'Doskonały',
        good: 'Dobry',
        needsImprovement: 'Wymaga poprawy',
        healthNoAutomations: 'Brak automatyzacji do oceny',
        healthNoAutomationsHint: 'Ocena pojawi się, gdy w Home Assistancie będzie co najmniej jedna automatyzacja.',
        healthUnavailable: 'Ocena chwilowo niedostępna',
        healthUnavailableHint: 'Nie udało się odczytać śladów automatyzacji. Spróbuj ponownie za chwilę.',
        noAutomationsMatching: 'Brak automatyzacji pasujących do filtrów',
        totalLabel: 'Łącznie',
        active: 'Aktywnych',
        disabledLabel: 'Wyłączonych',
        unavailableSubject: { one: 'automatyzacja ma stan niedostępny lub nieznany.', few: 'automatyzacje mają stan niedostępny lub nieznany.', many: 'automatyzacji ma stan niedostępny lub nieznany.' },
        unavailableBanner: 'Same stany nie wskazują przyczyny. Sprawdź menu Ustawienia → System → Problemy oraz Ustawienia → System → Logi.',
        unavailableBannerHousehold: 'Same stany nie wskazują przyczyny. Administrator może sprawdzić Problemy i log Home Assistanta.',
        showUnavailable: 'Pokaż niedostępne',
        showAllAutomations: 'Pokaż wszystkie',
        errorsLabel: 'Błędy w śladach',
        searchPlaceholder: 'Szukaj automatyzacji\u2026',
        runsTodayOption: 'Zachowane dzi\u015B',
        executionTime: 'Czas wykonania',
        allTime: 'Cały czas',
        today: 'Ostatnie 24 h',
        executionTimeDistribution: 'Rozkład czasów wykonania',
        noExecutionTimeData: 'Brak danych o czasach wykonania \u2014 zbyt mało uruchomień z pełnymi danymi',
        noTriggerData: 'Brak danych o wyzwalaczach \u2014 konfiguracja automatyzacji niedostępna',
        noConfiguredTriggers: 'Brak skonfigurowanych wyzwalaczy',
        triggerConfigAdminRequired: 'Dane o wyzwalaczach: konfiguracja wymaga uprawnień administratora',
        errorBadge: 'błąd',
        disabledBadge: 'wyłączona',
        enableButton: 'Włącz',
        withErrors: 'Z błędami',
        disabledAutomations: 'Wyłączone automatyzacje',
        tracesNotice: 'Domyślnie HA przechowuje tylko <strong>5 ostatnich śladów</strong> na automatyzację. Starsze uruchomienia nie są wtedy widoczne. Limit możesz zwiększyć przez <code>stored_traces</code> w konfiguracji automatyzacji.',
        tracesNoticeDetail: 'ℹ\uFE0F Ślady są dostępne tylko dla administratora Home Assistanta i pozostają lokalnie w przeglądarce.',
        closeButton: 'Zamknij',
        loadingData: 'Ładowanie danych...',
        never: 'nigdy',
        todayCount: 'Zachowane uruchomienia dzi\u015B',
        averageTime: '\u015Aredni czas',
        noFailedLabel: '✅ Brak błędów w zachowanych śladach',
        noDisabledLabel: '✅ Brak wyłączonych automatyzacji',
        noStaleLabel: '✅ Wszystkie automatyzacje były ostatnio aktywne',
        sevenDays: '7 dni',
        fourteenDays: '14 dni',
        thirtyDays: '30 dni',
        name: 'Nazwa',
        state: 'Stan',
        descending: 'Malejąco',
        ascending: 'Rosnąco',
        traceStatsAdminOnlyEmpty: 'Statystyki śladów są dostępne dla administratora Home Assistanta.',
        noDailyTraceData: 'Wczytaj statystyki śladów, aby zobaczyć zachowane wykonania z ostatnich 14 dni.',
        noTraceOptimizationData: 'Wczytaj statystyki śladów, aby ocenić czasy i błędy w zachowanych wykonaniach.',
        noRetainedActivityData: 'Wczytaj statystyki śladów w zakładce Wydajno\u015Bć lub Optymalizacja, aby porównać zachowane wykonania.',
        healthPartial: 'Ocena częściowa',
        healthNoRuns: 'Błędy nieznane',
        noTimes: 'Czasy nieznane',
        healthNotRun: 'Brak uruchomień do oceny',
        healthNotRunHint: 'Ocena pojawi się po pierwszym uruchomieniu automatyzacji.',
        noFailedPartial: 'Brak błędów w uruchomieniach, których wynik jest znany',
        noSlowPartial: 'Brak wolnych wśród automatyzacji, których czasy są znane',
        enabledNow: 'Włączono',
        dotOn: 'Włączona', dotOff: 'Wyłączona', dotError: 'Błędy w śladach', dotUnavailable: 'Niedostępna',
        listMoved: 'Lista właśnie się przesunęła i nic nie wybrano. Wybierz pozycję jeszcze raz.',
        systemHealthScope: 'Na podstawie stanów i dostępnych danych',
        healthUnchecked: 'Błędy niesprawdzone',
        healthStatesOnlyScope: 'Tylko na podstawie stanów: śladów nie odczytano',
        statistics: 'Statystyki',
        avgTimeLabel: '\u015Ar. zachowanego wykonania',
        withTimeData: 'Zachowanych zakończonych',
        retainedRuns: 'Zachowane wykonania',
        triggerTypes: 'Typów wyzwalaczy',
        noSlowAutomations: '✅ Brak wolnych automatyzacji w zachowanych śladach',
        slowAutomationsTitle: '\u26A0\uFE0F Wolne zachowane wykonania (&gt;800ms)',
        failedAutomationsTitle: '\u274C Błędy w zachowanych śladach',
        disabledAutomationsTitle: '\u23F8\uFE0F Wyłączone automatyzacje',
        inactiveAutomationsTitle: '\uD83D\uDCA4 Nieaktywne automatyzacje (&gt;30 dni)',
        slowStat: 'Wolnych (&gt;800ms)',
        withErrorsStat: 'Z błędami',
        disabledStat: 'Wyłączonych',
        inactiveStat: 'Nieaktywnych (&gt;30d)',
        disabledNotIncluded: 'Wyłączone automatyzacje są pominięte w ustawieniach tej karty.',
        startingHealth: 'Home Assistant się uruchamia',
        loadFailed: 'Nie można wczytać danych automatyzacji.',
        retry: 'Spróbuj ponownie',
        closeMessage: 'Zamknij komunikat',
        lastUpdated: 'Ostatnia aktualizacja: ',
        automations: 'automatyzacji',
        automationsCount: { one: 'automatyzacja', few: 'automatyzacje', many: 'automatyzacji' },
        tabPerformance: 'Wydajno\u015Bć',
        tabOptimization: 'Optymalizacja',
        phaseReadingStates: 'Odczytywanie stanów automatyzacji...',
        phaseLoadingConfig: 'Pobieranie konfiguracji automatyzacji...',
        systemHealth: 'Stan systemu automatyzacji',
        tabTimeline: 'Oś czasu',
        timelineTitle: 'Linia czasu automatyzacji',
        timelineSelectPrompt: 'Wybierz automatyzację, aby zobaczyć jej ostatni ślad wykonania.',
        timelineLoadError: 'Nie można pobrać danych śladu.',
        timelineNoTrace: 'Brak zachowanego śladu dla tej automatyzacji.',
        timelineNoId: 'Ta automatyzacja nie ma w konfiguracji identyfikatora (id), więc Home Assistant nie zapisuje, które uruchomienia są jej ani jak się skończyły. Po dodaniu wpisu „id” zobaczysz tu jej przebiegi.',
        timelineLoading: 'Pobieranie śladu…',
        timelinePass: 'OK',
        timelineFail: 'Błąd',
        timelineSkipped: 'Pominięto',
        timelineChanged: 'Zmieniono',
        timelineLastTriggered: 'Ostatnie uruchomienie',
        timelineTracingTip: 'Uruchom automatyzację lub zwiększ stored_traces w jej konfiguracji, aby zachować więcej przebiegów.',
        timelineRun: 'Wykonanie',
        timelineBaseline: 'Wykonanie bazowe',
        timelineCompare: 'Porównaj',
        timelineComparing: 'Porównywanie…',
        timelineExport: 'Eksport diagnostyczny',
        traceStatsLoad: 'Wczytaj statystyki śladów',
        traceStatsReload: 'Odśwież statystyki śladów',
        traceStatsLoading: 'Wczytywanie statystyk śladów…',
        traceStatsHint: 'Po zainstalowaniu integracji statystyki śladów są odświeżane automatycznie dla administratora, gdy odświeżanie jest włączone.',
        traceStatsLoaded: 'Wczytano podsumowania śladów',
        traceStatsTruncated: 'Przechowywanych jest {total} śladów; statystyki obejmują {shown} najnowszych.',
        traceStatsNoData: 'Home Assistant nie przechowuje obecnie żadnych podsumowań śladów.',
        traceStatsAdmin: 'Statystyki śladów wymagają konta administratora Home Assistanta.',
      },
      en: {
        title: 'Automation Analyzer',
        loading: 'Loading...',
        noData: 'No data',
        error: 'Error',
        refresh: 'Refresh',
        automations: 'Automations',
        enabled: 'Enabled',
        disabled: 'Disabled',
        total: 'Total',
        triggers: 'Triggers',
        actions: 'Actions',
        conditions: 'Conditions',
        lastTriggered: 'Last triggered',
        never: 'Never',
        justNow: 'just now',
        excellent: 'Excellent',
        good: 'Good',
        needsImprovement: 'Needs improvement',
        healthNoAutomations: 'No automations to rate',
        healthNoAutomationsHint: 'A score appears once Home Assistant has at least one automation.',
        healthUnavailable: 'Score temporarily unavailable',
        healthUnavailableHint: 'Automation traces could not be read. Try again in a moment.',
        noAutomationsMatching: 'No automations matching filters',
        totalLabel: 'Total',
        active: 'Active',
        disabledLabel: 'Disabled',
        unavailableSubject: { one: 'automation has an unavailable or unknown state.', other: 'automations have an unavailable or unknown state.' },
        unavailableBanner: 'State data does not identify the cause. Check Settings → System → Repairs and Settings → System → Logs.',
        unavailableBannerHousehold: 'State data does not identify the cause. An administrator can check Repairs and the Home Assistant log.',
        showUnavailable: 'Show unavailable',
        showAllAutomations: 'Show all',
        errorsLabel: 'Trace errors',
        searchPlaceholder: 'Search automations\u2026',
        runsTodayOption: 'Retained today',
        executionTime: 'Execution time',
        allTime: 'All time',
        today: 'Last 24 hours',
        executionTimeDistribution: 'Execution time distribution',
        noExecutionTimeData: 'No execution time data \u2014 too few runs with complete data',
        noTriggerData: 'No trigger data \u2014 automation configuration unavailable',
        noConfiguredTriggers: 'No configured triggers',
        triggerConfigAdminRequired: 'Trigger data: configuration requires administrator access',
        errorBadge: 'error',
        disabledBadge: 'disabled',
        enableButton: 'Enable',
        withErrors: 'With errors',
        disabledAutomations: 'Disabled automations',
        tracesNotice: 'By default HA stores only the <strong>last 5 traces</strong> per automation. Older runs are then not shown. You can increase the limit with <code>stored_traces</code> in the automation configuration.',
        tracesNoticeDetail: 'ℹ\uFE0F Traces require a Home Assistant administrator and remain local to your browser.',
        closeButton: 'Close',
        loadingData: 'Loading data...',
        never: 'never',
        todayCount: 'Retained runs today',
        averageTime: 'Average time',
        noFailedLabel: '✅ No errors in retained traces',
        noDisabledLabel: '✅ No disabled automations',
        noStaleLabel: '✅ All automations were recently active',
        sevenDays: '7 days',
        fourteenDays: '14 days',
        thirtyDays: '30 days',
        name: 'Name',
        state: 'State',
        descending: 'Descending',
        ascending: 'Ascending',
        traceStatsAdminOnlyEmpty: 'Trace statistics are available to Home Assistant administrators.',
        noDailyTraceData: 'Load trace statistics to see retained executions from the last 14 days.',
        noTraceOptimizationData: 'Load trace statistics to evaluate timings and errors in retained executions.',
        noRetainedActivityData: 'Load trace statistics in Performance or Optimization to compare retained executions.',
        healthPartial: 'Partial score',
        healthNoRuns: 'Errors not known',
        noTimes: 'Times not known',
        dotOn: 'Enabled', dotOff: 'Disabled', dotError: 'Errors in traces', dotUnavailable: 'Unavailable',
        healthNotRun: 'No runs to rate',
        healthNotRunHint: 'A score appears after an automation has run for the first time.',
        noFailedPartial: 'No errors in the runs whose result is known',
        noSlowPartial: 'No slow automations among those whose times are known',
        enabledNow: 'Enabled',
        listMoved: 'The list has just moved and nothing was chosen. Choose the item again.',
        systemHealthScope: 'Based on states and available data',
        healthUnchecked: 'Errors not checked',
        healthStatesOnlyScope: 'Based on states only: traces have not been read',
        statistics: 'Statistics',
        avgTimeLabel: 'Avg. retained run',
        withTimeData: 'Retained completed',
        retainedRuns: 'Retained runs',
        triggerTypes: 'Trigger types',
        noSlowAutomations: '✅ No slow automations in retained traces',
        slowAutomationsTitle: '\u26A0\uFE0F Slow retained executions (&gt;800ms)',
        failedAutomationsTitle: '\u274C Errors in retained traces',
        disabledAutomationsTitle: '\u23F8\uFE0F Disabled automations',
        inactiveAutomationsTitle: '\uD83D\uDCA4 Inactive automations (&gt;30 days)',
        slowStat: 'Slow (&gt;800ms)',
        withErrorsStat: 'With errors',
        disabledStat: 'Disabled',
        inactiveStat: 'Inactive (&gt;30d)',
        disabledNotIncluded: 'Disabled automations are left out in this card\'s options.',
        startingHealth: 'Home Assistant is starting',
        loadFailed: 'Could not load automation data.',
        retry: 'Try again',
        closeMessage: 'Close message',
        lastUpdated: 'Last updated: ',
        automations: 'automations',
        automationsCount: { one: 'automation', other: 'automations' },
        tabPerformance: 'Performance',
        tabOptimization: 'Optimization',
        phaseReadingStates: 'Reading automation states...',
        phaseLoadingConfig: 'Fetching automation configuration...',
        systemHealth: 'Automation system health',
        tabTimeline: 'Timeline',
        timelineTitle: 'Automation trace timeline',
        timelineSelectPrompt: 'Select an automation to view its latest trace.',
        timelineLoadError: 'Could not fetch trace data.',
        timelineNoTrace: 'No retained trace is available for this automation.',
        timelineNoId: 'This automation has no id in its configuration, so Home Assistant does not record which runs are its own or how they ended. Add an “id” line to see its runs here.',
        timelineLoading: 'Fetching trace…',
        timelinePass: 'Pass',
        timelineFail: 'Error',
        timelineSkipped: 'Skipped',
        timelineChanged: 'Changed',
        timelineLastTriggered: 'Last triggered',
        timelineTracingTip: 'Run the automation or increase stored_traces in its configuration to retain more runs.',
        timelineRun: 'Run',
        timelineBaseline: 'Baseline run',
        timelineCompare: 'Compare',
        timelineComparing: 'Comparing…',
        timelineExport: 'Diagnostic export',
        traceStatsLoad: 'Load trace statistics',
        traceStatsReload: 'Refresh trace statistics',
        traceStatsLoading: 'Loading trace statistics…',
        traceStatsHint: 'With the integration installed, trace statistics refresh automatically for administrators when auto refresh is enabled.',
        traceStatsLoaded: 'Trace summaries loaded',
        traceStatsTruncated: 'Home Assistant keeps {total} runs; statistics cover the {shown} most recent.',
        traceStatsNoData: 'Home Assistant does not currently retain any trace summaries.',
        traceStatsAdmin: 'Trace statistics require a Home Assistant administrator account.',
      },
    };
    return T[this._lang] || T.en;
  }

  _sanitize(s) { try { return decodeURIComponent(escape(s)); } catch(e) { return s; } }

  _isAutoRefreshEnabled() {
    return this.config?.auto_refresh !== false;
  }

  _isLifecycleActive(epoch, hass, generation) {
    if (!this.isConnected || this._lifecycleEpoch !== epoch || !hass || !this._hass) return false;
    if (generation !== undefined && generation !== this._sessionGeneration) return false;
    // A new hass object for the same connection and user is the same session.
    return (hass.connection || null) === (this._hass.connection || null)
      && (hass.user?.id ?? null) === (this._hass.user?.id ?? null);
  }

  _isLoadActive(token) {
    return Boolean(token) && this._activeLoadToken === token
      && this._isLifecycleActive(token.epoch, token.hass, token.generation);
  }

  async _loadAndRender(options = {}) {
    if (this._isSmall() || this._loadingInProgress || !this.isConnected || !this._hass) return;
    const token = { epoch: this._lifecycleEpoch, hass: this._hass, generation: this._sessionGeneration };
    this._activeLoadToken = token;
    this._pendingLoad = false;
    this._loadingInProgress = true;
    // Stale-while-revalidate: once data is shown, a refresh keeps it on screen,
    // shows no spinner or toast and repaints once, only if the result differs.
    const background = options.explicit !== true && this.automationStats.size > 0;
    if (!background) {
      this._isLoading = true;
      this.render(); // Show loading spinner immediately (fixes blank page)
    }
    try {
      await this.updateAutomationData(token, { background });
      if (!this._isLoadActive(token)) return;
      if (background) this._renderIfChangedV52();
      else this.render();
      this._lastRenderTime = Date.now();
      this._scheduleTraceStatistics(0);
    } finally {
      if (token.epoch === this._lifecycleEpoch) {
        if (this._activeLoadToken === token) this._activeLoadToken = null;
        this._loadingInProgress = false;
        if (!this._pendingLoad) this._loadingPhase = "";
        if (this._pendingLoad && this.isConnected) {
          this._pendingLoad = false;
          queueMicrotask(() => this._loadAndRender());
        }
      }
    }
  }

  async _loadChartJS() {
    if (this._chartJsLoaded) return AAChart;
    if (document.createElement('canvas').getContext('2d')) {
      this._chartJsLoaded = true;
      return AAChart;
    }
    // _drawCharts replaces the canvases with the exact data in the card's language.
    return null;
  }

  async _getAllAutomationConfigs(automations, loadToken = null) {
    const hass = loadToken?.hass || this._hass;
    const inactive = () => loadToken && !this._isLoadActive(loadToken);
    if (!hass || typeof hass.callWS !== 'function' || !Array.isArray(automations)) return [];
    // automation/config is an admin-only Home Assistant command. Non-admin users keep the
    // state-based statistics and see trigger details as unavailable instead of an error.
    if (hass.user?.is_admin !== true) {
      this._configAccess = 'admin_required';
      return [];
    }
    const now = Date.now();
    if (now - this._configCacheAt > _AA_CONFIG_CACHE_TTL_MS) this._configCache.clear();
    // 5.3.6: a read that failed is tried again after 1, 2, 4 … 10 minutes (or
    // when Home Assistant is back), not kept as an answer.
    const pending = now < this._configRetryAt ? [] : automations
      .map(([entityId]) => entityId)
      .filter(entityId => !this._configCache.has(entityId));
    let failures = 0, stopped = false;
    let cursor = 0;
    const worker = async () => {
      while (!stopped && cursor < pending.length) {
        const entityId = pending[cursor++];
        if (inactive()) return;
        try {
          const result = await _aaDeadline(hass.callWS({ type: 'automation/config', entity_id: entityId }), AA_CONFIG_TIMEOUT_MS);
          if (inactive()) return;
          const config = result && typeof result === 'object' ? result.config : null;
          // Retain only metadata used by the card, never raw automation payloads.
          let metadata = null;
          if (config && typeof config === 'object') {
            const parsed = this._parseAutomationConfig(config);
            metadata = {
              id: typeof config.id === 'string' ? config.id : null,
              totalActions: parsed.actions.length,
              conditions: parsed.conditions.length,
              triggerTypes: this._getTriggerTypes(parsed.triggers),
            };
          }
          this._configCache.set(entityId, metadata);
        } catch (_error) {
          if (inactive()) return;
          failures += 1;
          const code = _aaErrorCode(_error);
          // Home Assistant's own "no" is an answer; silence is not, and nothing more is asked then.
          if (code === 'not_found' || code === 'unauthorized') this._configCache.set(entityId, null);
          else if (code === 'timeout' || code === 'connection_lost') stopped = true;
        }
      }
    };
    const workers = [];
    for (let i = 0; i < Math.min(_AA_CONFIG_CONCURRENCY, pending.length); i += 1) workers.push(worker());
    await Promise.all(workers);
    if (inactive()) return [];
    if (pending.length > 0) {
      this._configCacheAt = now;
      const open = pending.some(entityId => !this._configCache.has(entityId));
      this._configRetryAt = open ? now + Math.min(_AA_CONFIG_CACHE_TTL_MS, 60000 * 2 ** Math.min(this._configFailures++, 4)) : 0;
      if (!open) this._configFailures = 0;
    }
    this._configAccess = automations.every(([entityId]) => this._configCache.get(entityId))
      ? 'available' : 'unavailable';
    if (failures > 0) console.warn('[ha-automation-analyzer] automation_config_partial', failures);
    const configs = [];
    for (const [entityId] of automations) {
      const config = this._configCache.get(entityId);
      if (config) configs.push({ ...config, __entityId: entityId });
    }
    return configs;
  }

  _parseAutomationConfig(configObj) {
    if (!configObj) return { triggers: [], actions: [], conditions: [] };
    const triggerRaw = configObj.trigger || configObj.triggers;
    const actionRaw = configObj.action || configObj.actions;
    const conditionRaw = configObj.condition || configObj.conditions;
    const triggers = triggerRaw ? (Array.isArray(triggerRaw) ? triggerRaw : [triggerRaw]) : [];
    const actions = actionRaw ? (Array.isArray(actionRaw) ? actionRaw : [actionRaw]) : [];
    const conditions = conditionRaw ? (Array.isArray(conditionRaw) ? conditionRaw : [conditionRaw]) : [];
    return { triggers, actions, conditions };
  }

  _getTriggerTypes(triggers) {
    const types = new Set();
    triggers.forEach(trigger => {
      if (trigger && typeof trigger === "object") {
        const type = trigger.platform || trigger.trigger;
        if (typeof type === "string" && type) types.add(type);
      }
    });
    return Array.from(types);
  }

  // null = no score: nothing to rate (no automations), never a red 0.
  _calculateHealthScore() {
    if (this.automationStats.size === 0) return null;
    const total = this.automationStats.size;
    const disabled = this.disabledAutomations.length;
    const unavailable = this.unavailableAutomations.length;
    const failed = this.failedAutomations.size;
    const slow = Array.from(this.automationStats.values()).filter(a => typeof a.avgExecutionTime === "number" && a.avgExecutionTime > 800).length;
    const stale = Array.from(this.automationStats.values()).filter(a => {
      if (!a.lastTriggered || a.state === "off") return false;
      const daysSince = (Date.now() - a.lastTriggered.getTime()) / (1000 * 60 * 60 * 24);
      return daysSince > 30;
    }).length;
    let score = 100;
    score -= (disabled / total) * 15;
    // Unavailable automations cannot run at all; any of them caps the score below "Excellent".
    if (unavailable > 0) score = Math.min(score - (unavailable / total) * 40, 74);
    score -= (failed / total) * 25;
    score -= (slow / total) * 10;
    score -= (stale / total) * 5;
    if (failed > 0) score = Math.min(score, 99); // never 100 beside a known failed run
    return Math.max(0, Math.round(score));
  }

  // What the traces do not say, as numbers of automations: untracked (no id),
  // unrecorded (its latest run left no trace), undecided (without the integration
  // a run that ended early can be an error). truncated: only the newest runs are
  // counted. rated: at least one automation of which something is known.
  _runGaps() {
    const capability = this._traceStatsCapability, data = capability?.data;
    const all = Array.from(this.automationStats.values());
    const running = all.filter(a => a.state !== 'unavailable' && a.state !== 'unknown');
    const lost = new Set(data?.unrecorded);
    const early = new Set((data?.runs || []).filter(run => run.kind === 'execution' && run.script_execution === 'aborted').map(run => run.item_id));
    const untracked = running.filter(a => !a.automationId).length;
    const unrecorded = running.filter(a => lost.has(a.automationId)).length;
    const undecided = running.filter(a => early.has(a.automationId) && !lost.has(a.automationId)).length;
    const truncated = capability?.evidence?.truncated === true;
    return { untracked, unrecorded, undecided, truncated, any: truncated || untracked + unrecorded + undecided > 0,
      rated: running.length < all.length || running.some(a => a.isFailed || (a.traceCount > 0 && !lost.has(a.automationId) && !early.has(a.automationId))) };
  }

  _gapText({ untracked, unrecorded, undecided, truncated }) {
    const pl = this._lang === 'pl', { run_count, total_run_count } = this._traceStatsCapability?.evidence || {};
    return [
      untracked && (pl
        ? `${aaPlural(untracked, true, ['automatyzacja nie ma', 'automatyzacje nie mają', 'automatyzacji nie ma'])} identyfikatora (id). Home Assistant nie zapisuje, które uruchomienia są ${untracked === 1 ? 'jej' : 'ich'} ani jak się skończyły, więc błędy nie są znane.`
        : `${untracked === 1 ? '1 automation has' : `${untracked} automations have`} no id. Home Assistant does not record which runs are ${untracked === 1 ? 'its own' : 'theirs'} or how they ended, so errors are not known.`),
      unrecorded && (pl
        ? `${aaPlural(unrecorded, true, ['automatyzacja działała', 'automatyzacje działały', 'automatyzacji działało'])}, ale Home Assistant nie ma śladu ostatniego uruchomienia, więc błędy nie są znane. Zwykły powód to stored_traces: 0 albo nagłe wyłączenie Home Assistanta.`
        : `${aaPlural(unrecorded, false, ['automation', 'automations'])} ran, but Home Assistant has no trace of the latest run, so errors are not known. The usual reason is stored_traces: 0 or a sudden stop of Home Assistant.`),
      undecided && (pl
        ? `${aaPlural(undecided, true, ['automatyzacja ma', 'automatyzacje mają', 'automatyzacji ma'])} uruchomienia przerwane przed końcem. Bez integracji karta nie wie, czy to błąd, czy niespełniony warunek.`
        : `${aaPlural(undecided, false, ['automation has', 'automations have'])} runs that ended early. Without the integration the card cannot tell an error from a condition that was not met.`),
      truncated && (pl
        ? `Policzono tylko ${run_count} najnowszych z ${total_run_count} zapisanych uruchomień.`
        : `Only the ${run_count} most recent of ${total_run_count} stored runs are counted.`),
    ].filter(Boolean).join(' ');
  }

  // 'ok' | 'empty' (no automations) | 'unavailable' (an administrator's trace read failed,
  // so a number computed from states alone would be stale or overstated).
  _healthAssessment() {
    const score = this._calculateHealthScore();
    // States read while Home Assistant starts are not the state of the automations (5.3.6).
    if (aaStarting(this._hass)) return { kind: 'starting', score: null };
    if (score === null) return { kind: 'empty', score: null };
    const capability = this._traceStatsCapability;
    if (this._hass?.user?.is_admin === true && capability
      && capability.status !== 'available' && capability.status !== 'no_data') {
      return { kind: 'unavailable', score: null };
    }
    // Errors that are not known make the number partial; when nothing is known of
    // any automation, or none has run yet, there is no number (5.3.6).
    const gaps = this._runGaps();
    const unchecked = !['available', 'no_data'].includes(capability?.status);
    const states = Array.from(this.automationStats.values());
    const allUntracked = gaps.untracked > 0 && states.every(a => !a.automationId || a.state === 'unavailable' || a.state === 'unknown');
    if (unchecked ? allUntracked : !gaps.rated) return { kind: 'unrated', score: null, gaps };
    // Without a trace read, run errors and durations are not in the number.
    return { kind: 'ok', score, gaps, unchecked };
  }

  async updateAutomationData(loadToken = null, options = {}) {
    const hass = loadToken?.hass || this._hass;
    const inactive = () => loadToken && !this._isLoadActive(loadToken);
    const background = options.background === true;
    if (inactive()) return;
    if (!hass || !hass.states) {
      if (!inactive()) this._isLoading = false;
      return;
    }
    if (!background) {
      this._isLoading = true;
      this._loadingPhase = this._t.phaseReadingStates;
    }
    try {
      const automations = this._automationEntriesV52(hass);
      const configurable = automations.filter(([, entity]) => entity.state !== "unavailable" && entity.state !== "unknown");
      // A background refresh fetches first and then swaps all values in one
      // synchronous step, so no paint in between sees half-rebuilt statistics.
      const prefetchedConfigs = background ? await this._getAllAutomationConfigs(configurable, loadToken) : null;
      if (inactive()) return;
      this._fetchError = null;
      // A routine state/config refresh does not revoke an administrator's explicit
      // trace request. Rebuild the base values, then reapply that retained result.
      // Session, role and automation-set changes invalidate it in the hass setter.
      const retainedTraceStatistics = this._traceStatsCapability;
      this._restoreTraceStatisticsBase();
      this.automationStats.clear();
      this.triggerTypes.clear();
      this.failedAutomations.clear();
      this.disabledAutomations = [];
      this.unavailableAutomations = [];
      this.executionTimes = [];

      // --- Phase 1: Instant pass using hass states only (ZERO API calls) ---
      const automationMeta = [];
      const nameOf = ([id, entity]) => this._sanitize(entity.attributes?.friendly_name || id.replace("automation.", ""));
      const nameCounts = new Map();
      for (const item of automations) nameCounts.set(nameOf(item), (nameCounts.get(nameOf(item)) || 0) + 1);
      for (const [id, entity] of automations) {
        // Equal names are told apart by the entity name in lists, charts and the picker.
        const plain = nameOf([id, entity]);
        const name = nameCounts.get(plain) > 1 ? `${plain} (${id.replace("automation.", "")})` : plain;
        const isDisabled = entity.state === "off";
        if (isDisabled && !this.config.show_disabled) continue;
        // State data identifies unavailability, but cannot diagnose its cause.
        const isUnavailable = entity.state === "unavailable" || entity.state === "unknown";
        // Only the configuration id finds traces and the editor page; YAML
        // automations may have none, and another one's id can equal their name.
        const internalId = entity.attributes?.id || '';
        if (isUnavailable) {
          this.unavailableAutomations.push({ id, name, automationId: internalId });
        }

        if (isDisabled) {
          this.disabledAutomations.push({ id, name, automationId: internalId });
        }

        const lastTriggered = entity.attributes?.last_triggered
          ? new Date(entity.attributes.last_triggered)
          : null;

        this.automationStats.set(id, {
          id, automationId: internalId, name,
          state: entity.state, lastTriggered,
          todayCount: 0, avgExecutionTime: "N/A",
          totalActions: 0, conditions: 0,
          triggerTypes: [], primaryTrigger: "unknown",
          isFailed: false, traceCount: 0
        });

        automationMeta.push({ id, entity, name, internalId, isDisabled, lastTriggered });
      }

      this._isLoading = false;
      this._lastUpdated = new Date();
      this._suppressTimelineAutoFetch = false;
      this._applyTraceStatistics(retainedTraceStatistics);
      let allConfigs = prefetchedConfigs;
      if (!background) {
        // First load: show basic stats immediately (no API calls made yet),
        // with the configuration phase announced in an overlay toast.
        this._loadingPhase = this._t.phaseLoadingConfig;
        this.render();
        // --- Phase 2: Fetch automation configs (enriches trigger types) ---
        allConfigs = await this._getAllAutomationConfigs(configurable, loadToken);
        if (inactive()) return;
      }
      const configsByEntity = new Map(allConfigs.map(config => [config.__entityId, config]));
      const configsById = new Map();
      for (const config of allConfigs) if (config.id && !configsById.has(config.id)) configsById.set(config.id, config);
      const configByEntityId = new Map();
      for (const [entityId, entity] of automations) {
        const found = configsByEntity.get(entityId) || configsById.get(entity.attributes?.id);
        if (found) configByEntityId.set(entityId, found);
      }

      // Enrich automationStats with config data
      this.triggerTypes.clear();
      for (const a of automationMeta) {
        const configObj = configByEntityId.get(a.id);
        const existing = this.automationStats.get(a.id);
        if (existing && configObj) {
          const triggerTypesList = configObj.triggerTypes;
          existing.automationId = configObj.id || existing.automationId;
          existing.totalActions = configObj.totalActions;
          existing.conditions = configObj.conditions;
          existing.triggerTypes = triggerTypesList;
          existing.primaryTrigger = triggerTypesList[0] || "unknown";
          a.internalId = existing.automationId;
          triggerTypesList.forEach(type => {
            this.triggerTypes.set(type, (this.triggerTypes.get(type) || 0) + 1);
          });
        }
      }
      this._applyTraceStatistics(retainedTraceStatistics);
      // The caller paints the enriched result once.
      this._loadingPhase = "";
      this._lastUpdated = new Date();
    } catch (_error) {
      if (inactive()) return;
      this._fetchError = 'loadFailed';
      console.error('[ha-automation-analyzer] automation_data_unavailable');
    } finally {
      if (!inactive()) this._isLoading = false;
    }
  }

  getTopAutomations(count = 5) {
    const all = Array.from(this.automationStats.values()).filter(a => a.state === "on");
    // Primary sort: todayCount, secondary: traceCount, tertiary: most recently triggered
    return all.sort((a, b) => {
      if (b.todayCount !== a.todayCount) return b.todayCount - a.todayCount;
      if (b.traceCount !== a.traceCount) return b.traceCount - a.traceCount;
      const aTime = a.lastTriggered ? a.lastTriggered.getTime() : 0;
      const bTime = b.lastTriggered ? b.lastTriggered.getTime() : 0;
      return bTime - aTime;
    }).slice(0, count);
  }

  getStaleAutomations(daysThreshold = 30) {
    const now = Date.now();
    return Array.from(this.automationStats.values())
      .filter(a => {
        if (a.state === "off") return false;
        if (!a.lastTriggered) return true;
        return (now - a.lastTriggered.getTime()) / (1000 * 60 * 60 * 24) > daysThreshold;
      })
      .sort((a, b) => {
        const aTime = a.lastTriggered ? a.lastTriggered.getTime() : 0;
        const bTime = b.lastTriggered ? b.lastTriggered.getTime() : 0;
        return aTime - bTime;
      });
  }

  getExecutionDistribution() {
    const distribution = { "0-100ms": 0, "100-500ms": 0, "500-1s": 0, "1-5s": 0, "5s+": 0 };
    this.executionTimes.forEach(time => {
      if (time < 100) distribution["0-100ms"]++;
      else if (time < 500) distribution["100-500ms"]++;
      else if (time < 1000) distribution["500-1s"]++;
      else if (time < 5000) distribution["1-5s"]++;
      else distribution["5s+"]++;
    });
    return distribution;
  }

  getTriggerTypeData() {
    return Array.from(this.triggerTypes.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  }

  getOptimizationData() {
    const slow = Array.from(this.automationStats.values())
      .filter(a => typeof a.avgExecutionTime === "number" && a.avgExecutionTime > 800)
      .sort((a, b) => b.avgExecutionTime - a.avgExecutionTime);
    const failed = Array.from(this.failedAutomations.entries())
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => aaCompare(a.name, b.name, this._lang));
    const disabled = this._disabledRows();
    const stale = this.getStaleAutomations();
    return { slow, failed, disabled, stale };
  }

  _getComputedColors() {
    const style = getComputedStyle(this);
    const dark = this.classList.contains('bento-dark');
    return {
      primary: style.getPropertyValue("--primary-color").trim() || "#3B82F6",
      secondary: style.getPropertyValue("--secondary-text-color").trim() || (dark ? "#94a3b8" : "#64748b"),
      error: style.getPropertyValue("--error-color").trim() || "#EF4444",
      success: style.getPropertyValue("--success-color").trim() || "#10B981",
      warning: style.getPropertyValue("--warning-color").trim() || "#F59E0B",
      textPrimary: style.getPropertyValue("--primary-text-color").trim() || "#1e293b",
      border: style.getPropertyValue("--divider-color").trim() || "#e0e0e0",
      cardBg: style.getPropertyValue("--card-background-color").trim() || (dark ? "#16213e" : "#ffffff"),
      accent: style.getPropertyValue("--accent-color").trim() || "#3B82F6"
    };
  }

  _formatDateTime(date, options = {}) {
    return aaFormatDateTime(this._hass, date, options);
  }

  _formatLastUpdated() {
    if (!this._lastUpdated) return this._t.never;
    if (Date.now() - this._lastUpdated < 3600000) return aaRelativeTime(this._lastUpdated, this._lang, this._t.justNow);
    return this._formatDateTime(this._lastUpdated, { hour: "2-digit", minute: "2-digit" });
  }

  _formatTimeSince(date) {
    if (!date) return this._t.never;
    return aaRelativeTime(date, this._lang, this._t.justNow) ?? this._formatDateTime(date, { day: "numeric", month: "short" });
  }

  _navigateToAutomation(automationId) {
    if (typeof automationId !== 'string' || !automationId) return;
    // The automation editor (/config) is for administrators only (5.3.5).
    if (this._hass?.user?.is_admin !== true) return;
    const path = `/config/automation/edit/${encodeURIComponent(automationId)}`;
    // Method 1: HA frontend navigate (works in dashboard cards)
    if (this._hass && typeof this._hass.navigate === "function") {
      this._hass.navigate(path);
      return;
    }
    // Method 2: fire Home Assistant's location-changed event.
    try {
      const event = new CustomEvent("location-changed", { detail: { replace: false } });
      window.history.pushState(null, "", path);
      window.dispatchEvent(event);
      return;
    } catch (_error) {
      console.warn('[ha-automation-analyzer] navigation_unavailable');
    }
    // Method 3: Direct URL change (last resort)
    window.location.href = path;
  }

  async _toggleAutomation(entityId, enable) {
    // 5.3.1: enabling or disabling an automation is an administrator action.
    // One request at a time for each automation; its button is off meanwhile.
    if (this._hass?.user?.is_admin !== true || this._toggles.get(entityId)?.busy) return;
    const epoch = this._lifecycleEpoch;
    const hass = this._hass;
    const previousEntity = hass.states?.[entityId];
    const row = { busy: true, target: enable ? 'on' : 'off', name: this.automationStats.get(entityId)?.name || entityId };
    // Another person, connection or card took over: the answer is not theirs.
    const current = () => this._toggles.get(entityId) === row && this._isLifecycleActive(epoch, hass);
    const fail = code => { row.busy = false; row.code = code; this._rerenderContent(); this._settleSoon(); };
    this._toggles.set(entityId, row);
    this._held ||= this.disabledAutomations.slice();
    this._rerenderContent();
    try {
      await _aaDeadline(hass.callService("automation", enable ? "turn_on" : "turn_off", {
        entity_id: entityId
      }));
      if (!current()) return;
      // Service acceptance is not state evidence. Only a new HA entity snapshot
      // with the requested transition confirms the currently observed state.
      const observedEntity = this._hass.states?.[entityId];
      const confirmed = observedEntity !== previousEntity
        && previousEntity?.state === (enable ? 'off' : 'on')
        && observedEntity?.state === row.target;
      const verb = this._lang === 'pl' ? (enable ? 'włącz' : 'wyłącz') : enable ? 'Enable' : 'Disable';
      const message = this._lang === 'pl'
        ? confirmed ? `Zaobserwowano ${verb}oną automatyzację.`
          : `Przyjęto żądanie ${verb}enia automatyzacji; jej stan nie został jeszcze potwierdzony.`
        : confirmed ? `Observed automation state: ${verb.toLowerCase()}d.`
          : `${verb} request accepted; the automation state is not yet confirmed.`;
      this._toast(message, confirmed ? 'success' : 'unconfirmed');
      // Refresh data after toggle
      if (this._refreshTimer) clearTimeout(this._refreshTimer);
      this._refreshTimer = setTimeout(() => {
        this._refreshTimer = null;
        if (this._isLifecycleActive(epoch, hass) && this._hass.user?.is_admin === true) this._loadAndRender();
      }, 1000);
      // The button stays off until Home Assistant shows the state, or this limit.
      this._confirmToggles();
      if (row.busy) row.timer = setTimeout(() => { if (current() && row.busy) fail('toggleUnconfirmed'); }, AA_CONFIRM_MS);
      else this._rerenderContent();
    } catch (_error) {
      if (!current()) return;
      console.error('[ha-automation-analyzer] automation_toggle_failed');
      // Never read backend text or invoke a code getter. Unknown failures can
      // happen after the service executed, so they cannot prove rejection.
      if (row.busy) fail(['unauthorized', 'service_not_found', 'invalid_format'].includes(_aaErrorCode(_error)) ? 'toggleRejected' : 'toggleUnconfirmed');
    }
  }

  // True when Home Assistant now shows the state a request asked for, also late.
  _confirmToggles() {
    let changed = false;
    for (const [id, row] of this._toggles) {
      if (!(row.busy || row.code) || this._hass?.states?.[id]?.state !== row.target) continue;
      clearTimeout(row.timer);
      row.busy = false;
      row.code = null;
      changed = true;
    }
    if (changed) this._settleSoon();
    return changed;
  }

  _forgetToggles() {
    for (const row of this._toggles.values()) clearTimeout(row.timer);
    clearTimeout(this._settleTimer);
    this._toggles.clear();
    this._held = null;
  }

  // 5.3.6: after "Enable" every row stays where it is and shows its state. The
  // list is put in order only when nobody touches the card or has the focus in it.
  _disabledRows() {
    if (!this._held) return this.disabledAutomations.slice();
    for (const item of this.disabledAutomations) if (!this._held.some(held => held.id === item.id)) this._held.push(item);
    const states = this._hass?.states || {};
    return this._held.filter(item => states[item.id]).map(item => ({ ...item, enabled: states[item.id].state !== 'off' && states[item.id].state !== 'unavailable' }));
  }

  _settleSoon() {
    if (!this._held) return;
    clearTimeout(this._settleTimer);
    this._settleTimer = setTimeout(() => {
      if (!this._held || this.shadowRoot.activeElement?.closest('[data-aa-disabled]') || [...this._toggles.values()].some(row => row.busy)) return;
      this._held = null;
      this.disabledAutomations = this.disabledAutomations.filter(item => this._hass?.states?.[item.id]?.state === 'off');
      this._ordering = true; // nobody asked for this move: wait longer
      this.render();
      this._ordering = false;
    }, AA_QUIET_MS);
  }

  // What the person does in the card.
  _watchInputV536() {
    const root = this.shadowRoot;
    aaOnePress(root);
    root.addEventListener('keydown', () => { this._pointer = false; }, true);
    root.addEventListener('pointerdown', () => { this._pointer = true; }, true);
    root.addEventListener('pointerover', event => { this._overList = [...root.querySelectorAll('.auto-list,.auto-list-full')].indexOf(event.target.closest?.('.auto-list,.auto-list-full')); }, true);
    root.addEventListener('pointerout', () => { this._overList = -1; }, true);
    for (const type of ['keydown', 'pointerdown', 'pointermove', 'wheel', 'focusout']) root.addEventListener(type, () => this._settleSoon(), { capture: true, passive: true });
  }

  // Runs a change of the card. When it moved a row, the buttons and names of the
  // lists wait for 600 ms: a tap already on its way must not reach another
  // automation. After the list put itself in order they wait 2 s, longer than
  // the pause before a second tap. The rows are grey meanwhile, but only when the pointer or the
  // focus is on that list: an ordinary refresh must not blink. The keyboard focus stays on its row or goes to the next.
  _watchMoveV536(change) {
    const root = this.shadowRoot, tab = this._paintedTab;
    const read = () => [...root.querySelectorAll('.auto-list,.auto-list-full')].map(list => [...list.querySelectorAll('.auto-item,.auto-item-full')].map(node => ({
      node, top: node.getBoundingClientRect().top, focused: node.contains(root.activeElement),
      key: node.querySelector('[data-entity-id]')?.dataset.entityId || node.querySelector('[data-aa-enabled]')?.dataset.aaEnabled || node.dataset.automationId || node.querySelector('.auto-name').textContent })));
    const before = read();
    before.forEach((list, at) => list.forEach((row, index) => { if (row.focused) this._refocus = { at, index, key: row.key }; }));
    change();
    this._paintedTab = this.currentTab;
    if (tab !== this.currentTab) { this._refocus = null; return; }
    const after = read();
    // Rows that do nothing on a tap need no protection.
    const moved = after.map((list, at) => Boolean(before[at]?.length && list.some(row => !row.node.hasAttribute('data-aa-readonly'))
      && list.some((row, index) => before[at][index]?.key !== row.key || Math.abs(before[at][index].top - row.top) > 4)));
    if (moved.includes(true)) {
      if (moved.some((yes, at) => yes && (at === this._overList || before[at].some(row => row.focused)))) this.setAttribute('data-aa-moved', '');
      clearTimeout(this._moveTimer);
      // A second move meanwhile never shortens the wait.
      this._moveWait = Math.max(this._ordering ? AA_SETTLED_MS : 600, this._moveTimer ? this._moveWait : 0);
      this._moveTimer = setTimeout(() => { this._moveTimer = null; this._movedUntil = performance.now(); this.removeAttribute('data-aa-moved'); }, this._moveWait);
    }
    const wanted = this._refocus;
    if (!wanted) return;
    // Not when the person taps, or has gone on to a field elsewhere on the page.
    if (this._pointer || root.activeElement || ![null, document.body, this].includes(document.activeElement)) { this._refocus = null; return; }
    const rows = after[wanted.at] || [], row = rows.find(item => item.key === wanted.key) || rows[Math.min(wanted.index, rows.length - 1)];
    const target = row ? row.node.querySelector('[data-entity-id]') || row.node.querySelector('[data-aa-enabled]') || row.node
      : this._tabControl();
    if (target?.disabled) return; // its request runs; the focus comes back with the answer
    this._refocus = null;
    target?.focus({ preventScroll: true });
  }

  _tabControl() {
    return this.shadowRoot.querySelector('.tabs:not([hidden]) .tab-btn.active') || this.shadowRoot.getElementById('aa-tab-picker');
  }

  // True, and it says so, when the lists had just moved as the person chose an
  // item. The time of the event counts, not when a busy page gets to it.
  _justMoved(event) {
    if (!this._moveTimer && !(event.timeStamp < this._movedUntil)) return false;
    this.dispatchEvent(new CustomEvent('hass-notification', { detail: { message: this._t.listMoved }, bubbles: true, composed: true }));
    return true;
  }

  // A failure stays on the card, in its language, until it is closed (5.3.6).
  _boxHtml(id, outcome, text) {
    return `<div class="aa-message" role="alert">
          ${_aaReadableUi({ language: this._lang }).statusHtml(outcome)}
          <span>${_esc(text)}</span>
          <button type="button" class="aa-message-close" data-aa-close="${_esc(id)}" title="${_esc(this._t.closeMessage)}" aria-label="${_esc(this._t.closeMessage)}">\u00d7</button>
        </div>`;
  }

  // Of an enable request: below its row, or on top while its row is not shown.
  _toggleMessageHtml(entityId) {
    const row = this._toggles.get(entityId);
    if (!row?.code) return '';
    const pl = this._lang === 'pl', rejected = row.code === 'toggleRejected';
    return this._boxHtml(entityId, rejected ? 'error' : 'unconfirmed', `${row.name}: ${rejected
      ? pl ? 'Żądanie zmiany stanu automatyzacji zostało odrzucone.' : 'The automation state change request was rejected.'
      : pl ? 'Nie potwierdzono zmiany stanu automatyzacji. Sprawdź jej stan przed ponowieniem.' : 'The automation state change was not confirmed. Check its state before trying again.'}`);
  }

  _messageHtml(shown) {
    return (this._fetchError ? this._boxHtml('fetch', 'error', this._t[this._fetchError] || this._t.loadFailed) : '')
      + [...this._toggles.keys()].filter(id => !shown.includes(id)).map(id => this._toggleMessageHtml(id)).join('');
  }

  // Why the numbers below are missing or not current: Home Assistant starts, or
  // the integration is not loaded or is disabled. Nothing for the card on its own.
  _integrationHtml() {
    const state = this._integrationShown;
    return state ? `<div class="aa-integration" role="status" data-aa-integration="${state}">${_esc(aaStateText(this._hass, state, this._lang))}</div>` : '';
  }

  _toast(message, outcome = 'unconfirmed') {
    try {
      const result = _aaReadableUi({ language: this._lang }).status(outcome);
      this.dispatchEvent(new CustomEvent("hass-notification", {
        detail: { message: `${result.icon} ${result.label} — ${message}` },
        bubbles: true,
        composed: true,
      }));
    } catch (e) {}
  }

  _isTimelineActive(token) {
    return Boolean(token) && this._activeTimelineToken === token
      && this._isLifecycleActive(token.epoch, token.hass, token.generation);
  }

  _setTimelineBaseline(runId) {
    this._timelineBaselineRunId = runId;
    this._timelineBaselineData = null;
    this._timelineComparison = null;
  }

  _resetTimelineRunState() {
    this._timelineRuns = [];
    this._timelineSelectedRunId = null;
    this._setTimelineBaseline(null);
    this._timelineCompareLoading = false;
    this._timelinePageCursor = null;
  }

  _abortTimelinePipeline() {
    const token = this._activeTimelineToken;
    if (token?.controller && !token.controller.signal.aborted) token.controller.abort();
    this._activeTimelineToken = null;
    this._timelineCompareLoading = false;
  }

  _timelineMessage(status, code = null) {
    if (status === 'permission_denied' || status === 'unknown_role') {
      return this._lang === 'pl'
        ? 'Dostęp do śladów wymaga konta administratora Home Assistanta.'
        : 'Automation traces require a Home Assistant administrator account.';
    }
    if (status === 'malformed') {
      return this._lang === 'pl'
        ? 'Home Assistant zwrócił nieobsługiwany format śladu. Dane zostały bezpiecznie odrzucone.'
        : 'Home Assistant returned an unsupported trace format. The data was safely rejected.';
    }
    if (status === 'no_data') return this._t.timelineNoTrace;
    if (status === 'not_loaded') return aaStateText(this._hass, aaIntegrationState(this._hass) || 'not_loaded', this._lang);
    if (status === 'unavailable' && aaCodeText(code, this._lang)) return aaCodeText(code, this._lang);
    return this._t.timelineLoadError;
  }

  _newTimelineToken() {
    this._abortTimelinePipeline();
    const token = {
      epoch: this._lifecycleEpoch,
      hass: this._hass,
      generation: this._sessionGeneration,
      controller: new AbortController()
    };
    if (!this._isLifecycleActive(token.epoch, token.hass)) return null;
    this._activeTimelineToken = token;
    return token;
  }

  async _fetchTimeline(entityId, requestedRunId = null) {
    const token = this._newTimelineToken();
    if (!token) return;
    const stats = this.automationStats.get(entityId);
    const automationId = stats ? stats.automationId : entityId.replace('automation.', '');
    if (!automationId) {
      this._activeTimelineToken = null;
      this._timelineLoading = false;
      this._timelineError = null;
      this._resetTimelineRunState();
      this._timelineData = { empty: true, noId: true, entityId, stats };
      this.render();
      return;
    }
    this._timelineLoading = true;
    this._timelineData = null;
    this._timelineError = null;
    this._resetTimelineRunState();
    this.render();

    try {
      const listed = await _aaRequestTraceList({
        hass: token.hass,
        itemId: automationId,
        signal: token.controller.signal
      });
      if (!this._isTimelineActive(token)) return;
      if (listed.status !== 'available') {
        this._showTimelineRun(listed, { entityId, stats });
        return;
      }
      this._timelineRuns = listed.data.runs.filter(run => run.kind === 'execution');
      const selected = this._timelineRuns.find(run => run.run_id === requestedRunId)
        || this._timelineRuns[0];
      if (!selected) {
        this._timelineData = { empty: true, capability: listed, entityId, stats };
        return;
      }
      this._timelineSelectedRunId = selected.run_id;
      const capability = await _aaRequestFullTrace({
        hass: token.hass,
        itemId: automationId,
        runId: selected.run_id,
        signal: token.controller.signal
      });
      if (!this._isTimelineActive(token)) return;
      this._showTimelineRun(capability, { summary: selected, entityId, stats });
    } finally {
      this._endTimeline(token);
    }
  }

  _showTimelineRun(capability, about) {
    if (capability.status === 'available') {
      this._timelineData = { capability, trace: capability.data, ...about };
    } else if (capability.status === 'no_data') {
      this._timelineData = { empty: true, capability, ...about };
    } else if (capability.status !== 'aborted') { this._timelineError = capability.status; this._timelineErrorCode = capability.evidence?.error_code; }
  }

  _endTimeline(token) {
    if (!this._isTimelineActive(token)) return;
    this._activeTimelineToken = null;
    this._timelineLoading = false;
    this._timelineCompareLoading = false;
    this.render();
  }

  async _fetchTimelineRun(entityId, runId) {
    const token = this._newTimelineToken();
    if (!token) return;
    const stats = this.automationStats.get(entityId);
    const automationId = stats?.automationId || entityId.replace('automation.', '');
    const summary = this._timelineRuns.find(run => run.run_id === runId);
    if (!summary) {
      this._activeTimelineToken = null;
      this._timelineError = 'no_data';
      this.render();
      return;
    }
    this._timelineLoading = true;
    this._timelineError = null;
    this._timelineData = null;
    this._timelineSelectedRunId = runId;
    this._setTimelineBaseline(null);
    this.render();
    try {
      const capability = await _aaRequestFullTrace({
        hass: token.hass,
        itemId: automationId,
        runId,
        signal: token.controller.signal
      });
      if (!this._isTimelineActive(token)) return;
      this._showTimelineRun(capability, { summary, entityId, stats });
    } finally {
      this._endTimeline(token);
    }
  }

  async _compareTimelineRuns() {
    const entityId = this._selectedTimelineId;
    const baselineRunId = this._timelineBaselineRunId;
    const currentCapability = this._timelineData?.capability;
    if (!entityId || !baselineRunId || currentCapability?.status !== 'available'
      || baselineRunId === this._timelineSelectedRunId) return;
    const token = this._newTimelineToken();
    if (!token) return;
    const comparisonFocused = this.shadowRoot.activeElement?.id === 'tl-compare-btn';
    const stats = this.automationStats.get(entityId);
    const automationId = stats?.automationId || entityId.replace('automation.', '');
    this._timelineCompareLoading = true;
    this._timelineComparison = null;
    this.render();
    if (comparisonFocused) this.shadowRoot.getElementById('tl-comparison-result')?.focus({ preventScroll: true });
    try {
      const baseline = await _aaRequestFullTrace({
        hass: token.hass,
        itemId: automationId,
        runId: baselineRunId,
        signal: token.controller.signal
      });
      if (!this._isTimelineActive(token)) return;
      this._timelineBaselineData = baseline.status === 'available' ? baseline : null;
      this._timelineComparison = baseline.status === 'available'
        ? _aaCompareTraceRuns(baseline.data, currentCapability.data)
        : baseline;
    } finally {
      this._endTimeline(token);
    }
  }

  _listenDiagnosticConnectionV3(connection) {
    if (connection === this._diagnosticEventConnectionV3) return;
    for (const type of ['ready', 'disconnected']) this._diagnosticEventConnectionV3?.removeEventListener?.(type, this._diagnosticConnectionHandlersV3[type]);
    this._diagnosticEventConnectionV3 = connection || null;
    this._diagnosticConnectionOnlineV3 = connection?.connected !== false;
    for (const type of ['ready', 'disconnected']) connection?.addEventListener?.(type, this._diagnosticConnectionHandlersV3[type]);
  }

  _syncDiagnosticContextV3(notify = true) {
    const hass = this._hass;
    const connected = this.isConnected && !!hass && navigator.onLine !== false
      && this._diagnosticBrowserOnlineV3 && this._diagnosticConnectionOnlineV3
      && hass.connection?.connected !== false && hass.connection?.socket?.readyState !== 3;
    const parts = [hass?.connection, hass?.user?.id, hass?.user?.is_admin, this._sessionGeneration,
      this._timelineData?.capability, this._timelineComparison, this._timelineSelectedRunId,
      this._timelineLoading, this._timelineCompareLoading, connected, this._lang, this._diagnosticBlockedCapabilityV3];
    if (!this._diagnosticPartsV3 || parts.some((value, i) => value !== this._diagnosticPartsV3[i])) {
      this._diagnosticPartsV3 = parts;
      this._diagnosticRevisionV3++;
      if (notify) this._diagnosticDialogV3?.contextChanged();
    }
    return connected;
  }

  _diagnosticContextV3() {
    const connected = this._syncDiagnosticContextV3(false);
    const capability = this._timelineData?.capability;
    return {
      role: this._hass?.user?.is_admin === true ? 'admin' : 'not-admin',
      userId: this._hass?.user?.id || 'unknown',
      connectionId: 'analyzer-session-' + this._sessionGeneration,
      datasetId: 'normalized-timeline-diagnostic', revision: this._diagnosticRevisionV3,
      connected, canExport: this._hass?.user?.is_admin === true && !!this._hass?.user?.id,
      sourceConfirmed: !!capability && capability !== this._diagnosticBlockedCapabilityV3
        && !this._timelineLoading && !this._timelineCompareLoading && _aaIsDiagnosticTraceCapability(capability)
    };
  }

  _diagnosticPayloadV3() {
    const context = this._diagnosticContextV3();
    if (!context.connected || !context.canExport || !context.sourceConfirmed) return { status: 'no_data', serialized: '' };
    const diagnostic = _aaBuildDiagnostic({ capability: this._timelineData.capability,
      comparison: this._timelineComparison?.status === 'available' ? this._timelineComparison : null,
      generatedAt: this._timelineData.capability.observed_at });
    if (diagnostic.status === 'unavailable') return { status: 'no_data', serialized: '' };
    const pl = this._lang === 'pl';
    const included = [pl ? 'Anonimowy stan wykonania, zmierzone czasy i ścieżki kroków' : 'Anonymous run state, measured times and step paths'];
    if (diagnostic.comparison) included.push(pl ? 'Porównanie dwóch wybranych śladów' : 'Comparison of the two selected traces');
    const excluded = [pl ? 'Identyfikatory i nazwy automatyzacji, śladów, osób oraz urządzeń' : 'Automation, run, person and device IDs and names',
      pl ? 'Tokeny, użytkownicy, adresy, zmienne, komunikaty i surowa konfiguracja' : 'Tokens, users, addresses, variables, messages and raw configuration'];
    const sourceLimit = pl ? 'Tylko zachowane kroki wybranego śladu. Retencja HA może pomijać historię; brak czasu pozostaje null. Ten raport zawsze pomija pola identyfikujące, również po zaznaczeniu opcji prywatnych.'
      : 'Only retained steps of the selected trace. HA retention may omit history; missing duration stays null. This report always excludes identifying fields, including when private fields are requested.';
    const status = diagnostic.run.duration_ms === null || diagnostic.run.state === 'running' ? 'partial' : 'success';
    const payload = { ...diagnostic, status, included, excluded, sourceLimit };
    return { serialized: JSON.stringify(payload, null, 2) + '\n', status, confirmed: true, sourceConfirmed: true, included, excluded, sourceLimit };
  }

  async _downloadDiagnosticV3({ blob, filename, context, signal }) {
    const currentIntent = () => {
      const current = this._diagnosticContextV3();
      return !signal.aborted && current.connected && current.canExport && current.sourceConfirmed
        && ['role', 'userId', 'connectionId', 'datasetId', 'revision'].every(key => context[key] === current[key]);
    };
    if (!currentIntent()) return { outcome: 'unknown' };
    const view = this.ownerDocument.defaultView;
    if (typeof view.showSaveFilePicker === 'function') {
      let writable;
      try {
        // Keep the picker in the explicit Save gesture, before any await.
        const handle = await view.showSaveFilePicker({ suggestedName: filename,
          types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] });
        if (!currentIntent() || handle.name.normalize('NFC') !== filename.normalize('NFC')) return { outcome: 'unknown' };
        writable = await handle.createWritable();
        if (!currentIntent()) { await writable.abort(); writable = null; return { outcome: 'unknown' }; }
        await writable.write(blob);
        if (!currentIntent()) { await writable.abort(); writable = null; return { outcome: 'unknown' }; }
        await writable.close(); writable = null;
        if (!currentIntent()) return { outcome: 'unknown' };
        const file = await handle.getFile();
        if (!currentIntent()) return { outcome: 'unknown' };
        const [expected, actual] = await Promise.all([blob.arrayBuffer(), file.arrayBuffer()]);
        if (!currentIntent()) return { outcome: 'unknown' };
        const left = new Uint8Array(expected), right = new Uint8Array(actual);
        if (left.length !== right.length || !left.every((byte, i) => byte === right[i])) return { outcome: 'unknown' };
        return { outcome: 'saved' };
      } catch {
        if (writable) { try { await writable.abort(); } catch {} }
        // Cancel/error/uncertain persistence consumes this intent; never fallback.
        return { outcome: 'unknown' };
      }
    }
    const url = URL.createObjectURL(blob), anchor = this.ownerDocument.createElement('a');
    anchor.href = url; anchor.download = filename; anchor.rel = 'noopener'; anchor.hidden = true;
    try {
      if (!currentIntent()) return { outcome: 'unknown' };
      this.ownerDocument.body.append(anchor); anchor.click();
      // The browser confirms only initiation, never filesystem persistence.
      return { outcome: 'initiated' };
    } finally { anchor.remove(); view.setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }

  _exportTimelineDiagnostic() {
    if (!this._diagnosticDialogV3) this._diagnosticDialogV3 = createExportDialog({
      root: this.shadowRoot, getLanguage: () => this._lang, getContext: () => this._diagnosticContextV3(), createUiV3: _aaReadableUi,
      policy: { id: 'analyzer-normalized-diagnostic-v1',
        allowlistedFields: ['schema', 'generated_at', 'capability', 'run.alias', 'run.state', 'run.kind', 'run.duration_ms', 'run.nodes.path', 'run.nodes.ordinal', 'run.nodes.status', 'run.nodes.offset_ms', 'comparison.run.classification', 'comparison.run.delta_ms', 'comparison.nodes', 'status', 'included', 'excluded', 'sourceLimit'],
        neverInclude: ['tokens', 'users', 'addresses', 'raw_config', 'run_id', 'item_id', 'names', 'variables', 'messages'] },
      formats: ['json'], defaultFormat: 'json', defaultFilename: 'ha-automation-analyzer-diagnostic.json',
      buildPayload: () => this._diagnosticPayloadV3(),
      performDownload: request => this._downloadDiagnosticV3(request)
    });
    const owner = this;
    this._diagnosticDialogV3.open({ opener: {
      get isConnected() { return owner.isConnected; },
      focus() { owner.shadowRoot.getElementById('tl-export-btn')?.focus({ preventScroll: true }); }
    } });
    const container = this.shadowRoot.querySelector('[data-ha-tools-export]');
    if (container) {
      const colors = this._getComputedColors(), dark = this.classList.contains('bento-dark');
      container.style.setProperty('--card-background-color', colors.cardBg);
      container.style.setProperty('--primary-text-color', dark ? '#e2e8f0' : '#1e293b');
      container.style.setProperty('--secondary-text-color', colors.secondary);
    }
  }

  _isTraceStatsActive(token) {
    return Boolean(token) && this._activeTraceStatsToken === token
      && token.timezone === this._aaCalendarZoneV3()
      && this._isLifecycleActive(token.epoch, token.hass, token.generation);
  }

  _scheduleTraceStatistics(delay = 60000) {
    if (this._traceStatsTimer || this._isSmall() || !this.isConnected || !this._isAutoRefreshEnabled()
      || this._hass?.user?.is_admin !== true || !aaServed(this._hass)) return;
    this._traceStatsTimer = setTimeout(async () => {
      this._traceStatsTimer = null;
      // Without the integration nothing is scheduled; its return schedules again (_readAgain).
      if (!this.isConnected || !this._isAutoRefreshEnabled() || this._hass?.user?.is_admin !== true || !aaServed(this._hass)) return;
      if (!document.hidden && !aaStarting(this._hass)) await this._loadTraceStatistics({ automatic: true });
      this._scheduleTraceStatistics();
    }, delay);
  }

  _invalidateTraceStatistics() {
    if (this._traceStatsTimer) clearTimeout(this._traceStatsTimer);
    this._traceStatsTimer = null;
    const token = this._activeTraceStatsToken;
    if (token?.controller && !token.controller.signal.aborted) token.controller.abort();
    this._restoreTraceStatisticsBase();
    this._activeTraceStatsToken = null;
    this._traceStatsCapability = null;
    this._traceStatsCache = null;
    this._traceStatsTimezoneV3 = null;
    this._traceStatsLoading = false;
  }

  _restoreTraceStatisticsBase() {
    const base = this._traceStatsBaseMetrics;
    if (!base) return;
    for (const stats of this.automationStats.values()) {
      const stored = base.byEntityId.get(stats.id);
      if (!stored) continue;
      stats.avgExecutionTime = stored.avgExecutionTime;
      stats.traceCount = stored.traceCount;
      stats.todayCount = stored.todayCount;
      stats.isFailed = stored.isFailed;
    }
    this.executionTimes = base.executionTimes.slice();
    this.failedAutomations = new Map(base.failedAutomations);
    this._traceStatsBaseMetrics = null;
  }

  _traceStatsSignature() {
    return Array.from(this.automationStats.values())
      .map(item => item.automationId)
      .filter(value => typeof value === 'string' && value)
      .sort()
      .join('\u0000');
  }

  _applyTraceStatistics(capability) {
    if (capability?.status !== 'available' || (!Array.isArray(capability.data?.runs) && !capability.data?.summary)) return;
    if (!this._traceStatsBaseMetrics) {
      this._traceStatsBaseMetrics = {
        byEntityId: new Map(Array.from(this.automationStats.values()).map(stats => [
          stats.id,
          {
            avgExecutionTime: stats.avgExecutionTime,
            traceCount: stats.traceCount,
            todayCount: stats.todayCount,
            isFailed: stats.isFailed
          }
        ])),
        executionTimes: this.executionTimes.slice(),
        failedAutomations: new Map(this.failedAutomations)
      };
    }
    const { summary, runs = [] } = capability.data;
    const groups = new Map();
    for (const run of summary ? [] : runs) {
      if (run.kind !== 'execution') continue;
      if (!groups.has(run.item_id)) groups.set(run.item_id, []);
      groups.get(run.item_id).push(run);
    }
    const durations = [];
    const zone = this._traceStatsTimezoneV3 || this._aaCalendarZoneV3();
    const today = this._aaDayKeyV3(capability.observed_at, zone);
    const count = own => {
      const completed = own.map(run => run.run_duration_ms).filter(value => Number.isFinite(value) && value >= 0 && value < 300000);
      durations.push(...completed);
      return {
        trace_count: own.length,
        today_count: own.filter(run => {
          const startedAt = _aaParseTimestamp(run.started_at);
          return startedAt !== null && this._aaDayKeyV3(startedAt, zone) === today;
        }).length,
        error_count: own.filter(run => run.script_execution === 'error').length,
        avg_execution_ms: completed.length ? Math.round(completed.reduce((sum, value) => sum + value, 0) / completed.length) : null
      };
    };
    this.failedAutomations.clear();
    for (const stats of this.automationStats.values()) {
      const measured = summary ? summary.by_automation[stats.automationId] : count(groups.get(stats.automationId) || []);
      const errors = measured?.error_count ?? 0;
      stats.traceCount = measured?.trace_count ?? 0;
      stats.todayCount = measured?.today_count ?? 0;
      stats.isFailed = errors > 0;
      stats.avgExecutionTime = measured?.avg_execution_ms ?? 'N/A';
      if (stats.isFailed) {
        this.failedAutomations.set(stats.id, {
          automationId: stats.automationId,
          name: stats.name,
          reason: this._lang === 'pl'
            ? `${aaPlural(errors, true, ['błąd', 'błędy', 'błędów'])} w zachowanych śladach`
            : `${errors} ${errors === 1 ? 'error' : 'errors'} in retained traces`
        });
      }
    }
    this.executionTimes = summary ? summary.durations_ms.slice() : durations;
  }

  async _loadTraceStatistics(options = {}) {
    if (!this.isConnected || !this._hass || this._traceStatsLoading) return;
    const signature = this._traceStatsSignature();
    const now = Date.now();
    const cached = this._traceStatsCache;
    if (options.force !== true && cached && cached.generation === this._sessionGeneration && cached.connection === this._hass.connection
      && cached.epoch === this._lifecycleEpoch && cached.signature === signature
      && cached.timezone === this._aaCalendarZoneV3()
      && now < cached.expiresAt) {
      this._traceStatsTimezoneV3 = cached.timezone;
      this._traceStatsCapability = cached.capability;
      this._applyTraceStatistics(cached.capability);
      if (!options.automatic) this.render();
      return;
    }
    if (options.force === true) this._traceStatsCache = null;
    const token = {
      epoch: this._lifecycleEpoch,
      hass: this._hass,
      generation: this._sessionGeneration,
      connection: this._hass.connection,
      signature,
      timezone: this._aaCalendarZoneV3(),
      automatic: options.automatic === true,
      controller: new AbortController()
    };
    this._activeTraceStatsToken = token;
    this._traceStatsLoading = true;
    let changed = !options.automatic;
    if (!options.automatic) this.render();
    try {
      const onItsOwn = () => _aaRequestTraceList({ hass: token.hass, global: true, signal: token.controller.signal });
      let capability = aaServed(token.hass)
        ? await _aaRequestServerSummary({ hass: token.hass, signal: token.controller.signal }) : await onItsOwn();
      if (!this._isTraceStatsActive(token)) return;
      if (capability.status === 'not_loaded') {
        await aaRecheckEntry(this);
        if (!this._isTraceStatsActive(token)) return;
        if (aaAlone(this._hass)) {
          // On its own the card reads all traces only when somebody asks for them.
          if (options.automatic) return;
          capability = await onItsOwn();
          if (!this._isTraceStatsActive(token)) return;
        }
      }
      const valid = capability.status === 'available' || capability.status === 'no_data';
      if (valid && capability.data) capability.data.unrecorded = capability.data.summary?.unrecorded
        || (capability.evidence.truncated ? [] : aaUnrecorded(token.hass.states, capability.data));
      // One failed automatic read keeps the last good answer for ten minutes;
      // an earlier failure is replaced by the current one (5.3.6).
      const last = this._traceStatsCapability;
      if (capability.status === 'unavailable' && options.automatic && ['available', 'no_data'].includes(last?.status)
        && Date.now() - Date.parse(last.observed_at) < 600000) return;
      if (!valid) this._traceStatsCache = null;
      changed = changed || !this._traceStatsCapability
        || capability.status !== this._traceStatsCapability.status
        || capability.evidence?.error_code !== this._traceStatsCapability.evidence?.error_code
        || JSON.stringify(capability.data) !== JSON.stringify(this._traceStatsCapability.data);
      this._traceStatsTimezoneV3 = token.timezone;
      this._restoreTraceStatisticsBase();
      this._traceStatsCapability = capability;
      if (valid) {
        this._traceStatsCache = {
          hass: token.hass,
          connection: token.connection,
          epoch: token.epoch,
          generation: token.generation,
          signature: token.signature,
          timezone: token.timezone,
          expiresAt: Date.now() + 60000,
          capability
        };
      }
      this._applyTraceStatistics(capability);
    } finally {
      if (this._isTraceStatsActive(token)) {
        this._activeTraceStatsToken = null;
        this._traceStatsLoading = false;
        if (changed) this.render();
      }
    }
  }

  _renderTimelineSteps(traceObj) {
    const nodes = traceObj?.nodes;
    if (!Array.isArray(nodes) || nodes.length === 0) return null;

    const steps = nodes.map((step, idx) => {
      const stepPath = step.path;
      const statusClass = step.status === 'error' ? 'tl-fail'
        : step.status === 'changed' ? 'tl-changed'
        : step.status === 'skipped' ? 'tl-skip' : 'tl-pass';
      const statusLabel = step.status === 'error' ? this._t.timelineFail
        : step.status === 'changed' ? this._t.timelineChanged
        : step.status === 'skipped' ? this._t.timelineSkipped : this._t.timelinePass;
      const relStr = aaDuration(step.offset_ms, this._hass, { signed: true }) || `+${step.offset_ms}ms`;

      // Readable path label in the card language (5.3.5): trigger/4 → Wyzwalacz 5 / Trigger 5.
      const label = aaStepLabel(stepPath, this._lang);

      return `<div class="tl-step ${idx === nodes.length - 1 ? 'tl-last' : ''}">
        <div class="tl-connector"><div class="tl-dot ${statusClass}"></div></div>
        <div class="tl-body">
          <div class="tl-row">
            <span class="tl-path" title="${_esc(label)}">${_esc(label)}</span>
            <span class="tl-badge ${statusClass}">${statusLabel}</span>
            ${relStr ? `<span class="tl-time">${relStr}</span>` : ''}
          </div>
        </div>
      </div>`;
    });

    return steps.join('');
  }

  _renderTimelineComparison() {
    const comparison = this._timelineComparison;
    if (this._timelineCompareLoading) {
      return `<div id="tl-comparison-result" class="tl-comparison" role="status" tabindex="-1">${_esc(this._t.timelineComparing)}</div>`;
    }
    if (!comparison) return '';
    if (comparison.status !== 'available') {
      return `<div id="tl-comparison-result" class="tl-inline-err" role="status" tabindex="-1">${_esc(this._timelineMessage(comparison.status, comparison.evidence?.error_code))}</div>`;
    }
    const run = comparison.data.run;
    const later = comparison.data.nodes.reached_later.length;
    const earlier = comparison.data.nodes.reached_earlier.length;
    const added = comparison.data.nodes.added.length;
    const removed = comparison.data.nodes.removed.length;
    const runLabel = run.classification === 'slower'
      ? (this._lang === 'pl' ? 'Wolniejsze wykonanie' : 'Slower run')
      : run.classification === 'faster'
        ? (this._lang === 'pl' ? 'Szybsze wykonanie' : 'Faster run')
        : (this._lang === 'pl' ? 'Czas wykonania bez istotnej zmiany' : 'No material run-time change');
    const pl = this._lang === 'pl';
    const steps = (count, before, after) => count ? `${before}${aaPlural(count, pl, pl ? ['krok', 'kroki', 'kroków'] : ['step', 'steps'])}${after}` : '';
    const details = [
      steps(later, pl ? 'później: ' : '', pl ? '' : ' reached later'),
      steps(earlier, pl ? 'wcześniej: ' : '', pl ? '' : ' reached earlier'),
      steps(added, pl ? 'dodano: ' : '', pl ? '' : ' added'),
      steps(removed, pl ? 'usunięto: ' : '', pl ? '' : ' removed')
    ].filter(Boolean);
    return `<div id="tl-comparison-result" class="tl-comparison" role="status" tabindex="-1">
      <strong>${_esc(runLabel)}</strong>${run.delta_ms === null ? '' : ` (${aaDuration(run.delta_ms, this._hass, { signed: true })})`}
      ${details.length ? `<div>${details.map(_esc).join(' · ')}</div>` : ''}
    </div>`;
  }

  _renderTraceStatsControl() {
    const isAdmin = this._hass?.user?.is_admin === true;
    const roleKnown = typeof this._hass?.user?.is_admin === 'boolean';
    const capability = this._traceStatsCapability;
    let message = this._t.traceStatsHint;
    if (!isAdmin) message = this._t.traceStatsAdmin;
    else if (this._traceStatsLoading) message = this._t.traceStatsLoading;
    else if (capability?.status === 'available') {
      message = `${this._t.traceStatsLoaded}: ${capability.evidence.run_count}`;
      if (capability.evidence.truncated === true) {
        message += `. ${this._t.traceStatsTruncated.replace('{total}', capability.evidence.total_run_count).replace('{shown}', capability.evidence.run_count)}`;
      }
    } else if (capability?.status === 'no_data') message = this._t.traceStatsNoData;
    else if (capability) message = this._timelineMessage(capability.status, capability.evidence?.error_code);
    const label = capability?.status === 'available' ? this._t.traceStatsReload : this._t.traceStatsLoad;
    return `<div class="trace-stats-control" role="region" aria-label="${_esc(this._t.traceStatsLoad)}">
      <div class="trace-stats-copy">${_esc(message)}</div>
      ${isAdmin ? `<button id="trace-stats-load" class="trace-action-btn" type="button"
        ${this._traceStatsLoading ? 'disabled' : ''}
        aria-disabled="${this._traceStatsLoading}">${_esc(this._traceStatsLoading ? this._t.traceStatsLoading : label)}</button>` : ''}
      ${!roleKnown ? `<span class="sr-only">${_esc(this._t.traceStatsAdmin)}</span>` : ''}
    </div>`;
  }


  _aaCalendarZoneV3(hass = this._hass) {
    const zone = hass?.config?.time_zone;
    return aaKnownZone(zone) ? zone : 'UTC';
  }

  _aaDayKeyV3(timestamp, zone) {
    const date = new Date(timestamp);
    if (!Number.isFinite(date.getTime())) return null;
    const parts = aaIntl('DateTimeFormat', 'en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const value = kind => parts.find(part => part.type === kind)?.value;
    return `${value('year')}-${value('month')}-${value('day')}`;
  }

  _aaBucketLabelV3(id) {
    // A bucket is a server-calendar day, not an instant in the user's zone.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(id)) return id;
    const date = new Date(`${id}T12:00:00Z`);
    if (!Number.isFinite(date.getTime())) return id;
    return aaIntl('DateTimeFormat', aaDateLocale(this._hass), { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
  }

  _buildChartModelsV3() {
    const pl = this._lang === 'pl';
    const cap = this._traceStatsCapability;
    const available = cap?.status === 'available';
    const summary = available ? cap.data?.summary : null;
    const runs = available ? (cap.data?.runs || []).filter(run => run.kind === 'execution') : [];
    const timezone = this._traceStatsTimezoneV3 || this._aaCalendarZoneV3();
    const executionCount = summary?.execution_count ?? runs.length;
    const timezoneKnown = this._hass?.config?.time_zone === timezone;
    const common = { source: available ? cap.source : null, timezone, timezoneKnown, observed_at: available ? cap.observed_at : null,
      measuredCount: available ? this.executionTimes.length : 0, executionCount };
    const make = (title, rows, metadata = {}) => Object.freeze({ ...common, title, unit: pl ? 'wykonania' : 'runs',
      ...metadata, rows: Object.freeze(rows.map(row => Object.freeze(row))) });
    const top = available ? this.getTopAutomations(5) : [];
    const today = top.some(row => row.todayCount > 0);
    const days = summary ? summary.daily_counts.map(row => ({ id: row.date, label: this._aaBucketLabelV3(row.date), value: row.count })) : [];
    if (available && !summary) {
      const key = this._aaDayKeyV3(cap.observed_at, timezone);
      if (key) {
        const [y, m, d] = key.split('-').map(Number);
        const counts = new Map();
        for (const run of runs) { const day = this._aaDayKeyV3(run.started_at, timezone); counts.set(day, (counts.get(day) || 0) + 1); }
        // Step calendar keys, never milliseconds between local midnights (23/25-hour days).
        for (let i = 13; i >= 0; i--) {
          const id = new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10);
          days.push({ id, label: this._aaBucketLabelV3(id), value: counts.get(id) || 0 });
        }
      }
    }
    const models = {
      'top-auto': make(today ? (pl ? 'Zachowane dziś' : 'Retained today') : (pl ? 'Zachowane uruchomienia' : 'Retained runs'),
        top.map(row => ({ id: row.id, label: row.name, value: !row.automationId ? null : today ? row.todayCount : row.traceCount }))),
      'exec-dist': make(this._t.executionTimeDistribution, available && this.executionTimes.length
        ? Object.entries(this.getExecutionDistribution()).map(([id, value]) => ({ id, label: id === '500-1s' ? '500ms–1s' : id, value })) : []),
      'trigger-type': make(pl ? 'Skonfigurowane wyzwalacze' : 'Configured triggers',
        this.getTriggerTypeData().map(row => ({ id: row.type, label: row.type, value: row.count })),
        { source: 'home_assistant.automation_configuration', unit: pl ? 'wyzwalacze' : 'triggers',
          observed_at: this._configCacheAt ? new Date(this._configCacheAt).toISOString() : null }),
      sparkline: make(pl ? 'Zachowane wykonania według dnia' : 'Retained runs by day', days)
    };
    this._aaChartModelsV3 = Object.freeze(models);
    this._aaChartViewStates ||= {};
    for (const [key, model] of Object.entries(models)) {
      const state = this._aaChartViewStates[key] ||= { view: 'chart', selected: null };
      if (!model.rows.some(row => row.id === state.selected)) state.selected = model.rows[0]?.id ?? null;
    }
  }

  _chartValueV3(value, unit) {
    // An automation without an id: its runs are not known, which is not 0 (5.3.6).
    if (value === null) return this._lang === 'pl' ? 'brak danych' : 'no data';
    if (this._lang !== 'pl') return `${value} ${unit === 'triggers' ? (value === 1 ? 'trigger' : 'triggers') : (value === 1 ? 'run' : 'runs')}`;
    const form = aaIntl('PluralRules', 'pl').select(value);
    const words = unit === 'wyzwalacze' ? { one: 'wyzwalacz', few: 'wyzwalacze', many: 'wyzwalaczy' }
      : { one: 'wykonanie', few: 'wykonania', many: 'wykonań' };
    return `${value} ${words[form] || words.many}`;
  }

  _chartTableV3(key) {
    const model = this._aaChartModelsV3[key];
    return `<table class="aa-chart-data"><caption>${_esc(model.title)} · ${_esc(model.unit)}</caption><thead><tr><th scope="col">${this._lang === 'pl' ? 'Punkt' : 'Point'}</th><th scope="col">${this._lang === 'pl' ? 'Liczba' : 'Count'}</th></tr></thead><tbody>${model.rows.map(row =>
      `<tr data-aa-chart-row="${_esc(row.id)}"><th scope="row">${_esc(row.label)}</th><td data-aa-value>${row.value ?? this._chartValueV3(null)}</td></tr>`).join('')}</tbody></table>`;
  }

  _renderMeasuredChartV3(key, canvasId, emptyText) {
    const pl = this._lang === 'pl', model = this._aaChartModelsV3[key], state = this._aaChartViewStates[key];
    const row = model.rows.find(item => item.id === state.selected);
    const index = model.rows.indexOf(row);
    const isConfig = key === 'trigger-type';
    const caveat = isConfig ? (pl ? 'Typy odczytane z konfiguracji automatyzacji.' : 'Types read from automation configuration.')
      : (pl ? 'Zachowane ślady mogą obejmować tylko część historii. Zero oznacza brak wykonań w tym odczycie.' : 'Retained traces may cover only part of the history. Zero means no runs in this snapshot.');
    // 5.3.5: without data for this role (household, trace charts) only the
    // neutral text remains; a chart without a source has no source line.
    if (!row && this._hass?.user?.is_admin !== true) {
      return `<section class="card aa-measured-chart chart-unavailable-card" data-aa-chart="${key}" aria-label="${_esc(model.title)}">
      <h2 class="card-title">${_esc(model.title)}</h2>
      <div class="chart-empty">${_esc(emptyText)}</div>
    </section>`;
    }
    return `<section class="card aa-measured-chart" data-aa-chart="${key}" aria-label="${_esc(model.title)}">
      <h2 class="card-title">${_esc(model.title)}</h2>
      <p class="aa-chart-caption">${caveat}</p>
      ${key === 'exec-dist' && model.source ? `<p class="aa-chart-caption">${model.measuredCount}/${model.executionCount} ${pl ? 'wykonań z pomiarem czasu; pozostałe bez pomiaru.' : 'runs with duration measurements; remaining durations unavailable.'}</p>` : ''}
      ${model.source ? `<p class="aa-chart-source">${pl ? 'Źródło' : 'Source'}: ${_esc(aaSourceLabel(model.source, this._lang))}<br>${_esc(model.timezone)}${model.timezoneKnown ? '' : (pl ? ' (strefa HA niedostępna)' : ' (HA timezone unavailable)')} · ${pl ? 'Odczyt' : 'Read'}: ${_esc(model.observed_at && Number.isFinite(Date.parse(model.observed_at)) ? this._formatDateTime(new Date(model.observed_at)) : '—')}</p>` : ''}
      <div class="aa-chart-controls" role="group" aria-label="${pl ? 'Widok' : 'View'}">
        <button type="button" data-aa-chart-control="chart" aria-pressed="${state.view === 'chart'}">${pl ? 'Wykres' : 'Chart'}</button>
        <button type="button" data-aa-chart-control="data" aria-pressed="${state.view === 'data'}">${pl ? 'Dane' : 'Data'}</button>
      </div>
      ${!row ? `<div class="chart-empty">${_esc(emptyText)}</div>` : `
        <label class="aa-chart-point-label">${pl ? 'Wybierz punkt' : 'Select point'}
          <select data-aa-chart-control="point">${model.rows.map(item => `<option value="${_esc(item.id)}" ${item.id === row.id ? 'selected' : ''}>${_esc(item.label)} · ${_esc(this._chartValueV3(item.value, model.unit))}</option>`).join('')}</select>
        </label>
        <div class="aa-chart-controls"><button type="button" data-aa-chart-control="previous" ${index === 0 ? 'disabled' : ''}>${pl ? 'Poprzedni' : 'Previous'}</button><button type="button" data-aa-chart-control="next" ${index === model.rows.length - 1 ? 'disabled' : ''}>${pl ? 'Następny' : 'Next'}</button></div>
        <p class="aa-chart-selected" role="status">${_esc(row.label)}: <strong>${_esc(this._chartValueV3(row.value, model.unit))}</strong></p>
        ${state.view === 'data' ? this._chartTableV3(key) : `<div class="canvas-wrap"><canvas id="${canvasId}" role="img" aria-label="${_esc(model.title)}. ${pl ? 'Wartości dostępne w widoku Dane i wyborze punktu.' : 'Values available in Data view and point selector.'}"></canvas></div>`}`}
    </section>`;
  }

  _setupChartControlsV3() {
    for (const section of this.shadowRoot.querySelectorAll('[data-aa-chart]')) {
      const key = section.dataset.aaChart;
      const model = this._aaChartModelsV3[key], state = this._aaChartViewStates[key];
      const pick = index => { state.selected = model.rows[Math.max(0, Math.min(model.rows.length - 1, index))]?.id ?? null; this.render(); };
      for (const button of section.querySelectorAll('button[data-aa-chart-control]')) button.addEventListener('click', () => {
        const action = button.dataset.aaChartControl;
        if (action === 'chart' || action === 'data') { state.view = action; this.render(); }
        else pick(model.rows.findIndex(row => row.id === state.selected) + (action === 'next' ? 1 : -1));
      });
      const select = section.querySelector('select');
      select?.addEventListener('change', () => { state.selected = select.value; this.render(); });
      select?.addEventListener('keydown', event => {
        const index = model.rows.findIndex(row => row.id === state.selected);
        const targets = { Home: 0, End: model.rows.length - 1, ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1, ArrowDown: index + 1 };
        if (Object.hasOwn(targets, event.key)) { event.preventDefault(); pick(targets[event.key]); }
      });
    }
  }

  _chartFallbackV3(key) {
    const section = Array.from(this.shadowRoot.querySelectorAll('[data-aa-chart]')).find(node => node.dataset.aaChart === key);
    const wrap = section?.querySelector('.canvas-wrap');
    if (wrap) { wrap.classList.remove('canvas-wrap'); wrap.classList.add('chart-unavailable-wrap'); section.classList.add('chart-unavailable-card'); wrap.innerHTML = `<p class="chart-unavailable" role="status">${this._lang === 'pl' ? 'Wykres niedostępny. Dokładne dane:' : 'Chart unavailable. Exact data:'}</p>${this._chartTableV3(key)}`; }
  }

  _chartContextV3(key, id) {
    const canvas = this.shadowRoot.getElementById(id);
    if (!canvas) return null;
    const context = canvas.getContext('2d');
    if (!context) this._chartFallbackV3(key);
    return context;
  }

  _chartPickV3(key, elements) {
    const row = this._aaChartModelsV3[key]?.rows[elements?.[0]?.index];
    if (row) { this._aaChartViewStates[key].selected = row.id; this.render(); }
  }

  // Background refreshes repaint only when the markup would differ. The
  // relative "last updated" text is patched in place instead.
  _renderIfChangedV52() { this.render({ onlyIfChanged: true }); }

  // Visible tab buttons; all four produce the 5.2 markup exactly.
  _aaTabButtonsV53(count) {
    const labels = {
      overview: `${this._lang === 'pl' ? 'Automatyzacje' : 'Automations'} (${count})`,
      performance: this._t.tabPerformance, optimization: this._t.tabOptimization, timeline: this._t.tabTimeline,
    };
    return this._visibleTabs().map(tab => `<button class="tab-btn ${this.currentTab === tab ? "active" : ""}" data-tab="${tab}">${labels[tab]}</button>`).join('\n          ');
  }

  // Patches only text nodes when the new markup has the same elements and
  // attributes as the live DOM. Runtime additions (the narrow tab picker, the
  // tab bar's hidden flag, chart canvases) are ignored. Returns false, and
  // changes nothing, when anything else differs.
  _aaPatchTextV53(markup, exportContainer) {
    const fragment = this.ownerDocument.createElement('template');
    fragment.innerHTML = markup;
    const patches = [];
    const live = Array.from(this.shadowRoot.childNodes).filter(node => node !== exportContainer && !node.classList?.contains('hat-panel-toolbar'));
    if (!_aaSameShapeV53(live, Array.from(fragment.content.childNodes), patches)) return false;
    for (const [node, text] of patches) node.data = text;
    return true;
  }

  render(options = {}) {
    if (this._isSmall()) {
      if (this._hass && this.isConnected) this._renderSmall();
      return;
    }
    if (this._hass && this.isConnected) this._watchMoveV536(() => this._paint(options));
  }

  _paint(options) {
    const focusedControl = this.shadowRoot.activeElement;
    const stableControlId = focusedControl?.matches('#aa-filter-input,#aa-sort-select,#aa-sort-dir,#aa-time-range,#aa-unavailable-toggle') ? focusedControl.id : null;
    const stableSelection = stableControlId === 'aa-filter-input' ? [focusedControl.selectionStart, focusedControl.selectionEnd, focusedControl.selectionDirection] : null;
    const listScroll = this.shadowRoot.querySelector('.auto-list-full')?.scrollTop;
    const tabScroll = this.shadowRoot.querySelector('.tabs')?.scrollLeft;
    const comparisonFocus = focusedControl?.id === 'tl-comparison-result';
    const timelineFocus = focusedControl?.matches('#tl-auto-select,#tl-run-select,#tl-baseline-select,#tl-runs-prev,#tl-runs-next')
      ? focusedControl.id : null;
    const navigationFocus = focusedControl?.matches('.tab-btn,#aa-tab-picker');
    const paginationFocus = focusedControl?.matches('.pagination-btn,.page-size-select') ? {
      tab: focusedControl.dataset.pageTab, direction: focusedControl.dataset.pageDirection
    } : null;
    const chartFocus = focusedControl?.dataset.aaChartControl ? {
      key: focusedControl.closest('[data-aa-chart]')?.dataset.aaChart, control: focusedControl.dataset.aaChartControl
    } : null;
    this._syncDiagnosticContextV3();
    const exportContainer = this.shadowRoot.querySelector('[data-ha-tools-export]');
    const exportFocus = exportContainer?.shadowRoot?.activeElement;
    const exportSelection = exportFocus?.tagName === 'INPUT' && exportFocus.type === 'text'
      ? [exportFocus.selectionStart, exportFocus.selectionEnd, exportFocus.selectionDirection] : null;
    // Keep the live native dialog connected so its top-layer state and frozen bytes survive repaint.
    this._integrationShown = aaIntegrationState(this._hass);
    const starting = this._integrationShown === 'starting';
    this._buildChartModelsV3();
    const styles = `

/* ===== BENTO DESIGN SYSTEM (local fallback) ===== */
.aa-measured-chart { min-width: 0; overflow-wrap: anywhere; }
.aa-chart-caption, .aa-chart-source, .aa-chart-selected { font-size: 13px; line-height: 1.5; margin: 8px 0; }
.aa-chart-controls { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
.aa-measured-chart button, .aa-measured-chart select { min-height: 44px; min-width: 44px; max-width: 100%; box-sizing: border-box; font: inherit; color: inherit; border: 1px solid var(--bento-border); border-radius: 8px; background: var(--bento-bg); padding: 8px 12px; }
.aa-measured-chart button[aria-pressed="true"] { border-color: var(--bento-primary); box-shadow: inset 0 0 0 1px var(--bento-primary); }
.aa-measured-chart :is(button,select):focus-visible { outline: 2px solid var(--bento-primary); outline-offset: 2px; }
.aa-chart-point-label { display: grid; gap: 4px; font-size: 13px; }
.aa-chart-point-label select { width: 100%; }
.aa-chart-data { width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 13px; }
.aa-chart-data caption { text-align: left; padding: 8px 0; }
.aa-chart-data th, .aa-chart-data td { padding: 8px 4px; text-align: left; border-bottom: 1px solid var(--bento-border); overflow-wrap: anywhere; }
.aa-chart-data th:last-child, .aa-chart-data td:last-child { width: 28%; text-align: right; }

:host {
  --bento-primary: #3B82F6;
  --bento-primary-hover: #2563EB;
  --bento-primary-light: rgba(59, 130, 246, 0.08);
  --bento-success: #10B981;
  --bento-success-light: rgba(16, 185, 129, 0.08);
  --bento-error: #EF4444;
  --bento-error-light: rgba(239, 68, 68, 0.08);
  --bento-warning: #F59E0B;
  --bento-warning-light: rgba(245, 158, 11, 0.08);
  --bento-bg: var(--primary-background-color, #F8FAFC);
  --bento-card: var(--card-background-color, #FFFFFF);
  --bento-border: var(--divider-color, #E2E8F0);
  --bento-text: var(--primary-text-color, #1E293B);
  --bento-text-secondary: var(--secondary-text-color, #64748B);
  --bento-text-muted: var(--disabled-text-color, #94A3B8);
  --bento-radius-xs: 6px;
  --bento-radius-sm: 10px;
  --bento-radius-md: 16px;
  --bento-shadow-sm: 0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06);
  --bento-shadow-md: 0 4px 12px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.04);
  --bento-shadow-lg: 0 8px 25px rgba(0,0,0,0.06), 0 4px 10px rgba(0,0,0,0.04);
  --bento-transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

:host {
        display: block;
        --aa-font: var(--ha-font-family-body, var(--mdc-typography-body1-font-family, Roboto, Noto, sans-serif));
        --aa-radius: var(--bento-radius-sm);
        --aa-space-1: var(--ha-space-1, 4px);
        --aa-space-2: var(--ha-space-2, 8px);
        --aa-space-3: var(--ha-space-3, 12px);
        --aa-space-4: var(--ha-space-4, 16px);
        --aa-space-6: var(--ha-space-6, 24px);
        --aa-border: var(--bento-border);
        --aa-text: var(--bento-text);
        --aa-text2: var(--bento-text-secondary);
        --aa-bg: var(--bento-bg);
        --aa-card: var(--bento-card);
        --aa-primary: var(--bento-primary);
        --aa-success: var(--bento-success);
        --aa-warning: var(--bento-warning);
        --aa-danger: var(--bento-error);
        --aa-info: var(--info-color, var(--accent-color, #3B82F6));
        --aa-anim: var(--ha-animation-duration-normal, 250ms);
      }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      .card {
        padding: var(--aa-space-6);
        font-family: var(--aa-font);
        background: var(--bento-bg);
        color: var(--bento-text);
        min-height: 200px;
      }
      .header {
        margin-bottom: var(--aa-space-6);
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--aa-space-3);
      }
      .header-left { flex: 1; min-width: 200px; }
      h1 {
        font-size: 20px;
        font-weight: 600;
        margin-bottom: var(--aa-space-1);
        color: var(--bento-text);
      }
      .subtitle {
        font-size: 12px;
        color: var(--bento-text-secondary);
        display: flex;
        gap: var(--aa-space-2);
        align-items: center;
      }
      .loading-spinner {
        display: inline-block; width: 12px; height: 12px;
        border: 2px solid rgba(255,255,255,0.3); border-radius: 50%;
        border-top-color: white; animation: spin 0.8s linear infinite;
        margin-right: var(--aa-space-1);
      }
      @keyframes spin { to { transform: rotate(360deg); } }
      .tabs {
        display: flex;
        gap: var(--aa-space-2);
        border-bottom: 2px solid var(--bento-border);
        margin-bottom: var(--aa-space-6);
        overflow-x: auto;
        flex-wrap: wrap;
      }
      .tab-btn {
        padding: var(--aa-space-3) var(--aa-space-4);
        border: none; background: none; cursor: pointer;
        font-size: 14px; font-weight: 500;
        font-family: var(--aa-font);
        color: var(--bento-text-secondary);
        border-bottom: 2px solid transparent;
        transition: all var(--aa-anim);
        border-radius: 4px 4px 0 0;
        white-space: nowrap;
      }
      .tab-btn.active {
        color: var(--bento-primary);
        border-bottom-color: var(--bento-primary);
        background: color-mix(in srgb, var(--bento-primary) 8%, transparent);
      }
      .tab-btn:hover {
        color: var(--bento-text);
        background: color-mix(in srgb, var(--bento-text) 4%, transparent);
      }
      .tab-content { display: none; }
      .tab-content.active { display: block; animation: none; }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      .card {
        background: var(--bento-card);
        border-radius: var(--bento-radius-sm);
        padding: var(--aa-space-4);
        border: 1px solid var(--bento-border);
        margin-bottom: var(--aa-space-4);
        box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      }
      .card-title {
        font-size: 14px; font-weight: 600;
        margin-bottom: var(--aa-space-3);
        color: var(--bento-text);
      }
      .canvas-wrap { position: relative; height: 250px; margin-bottom: var(--aa-space-4); }
      .canvas-wrap.chart-unavailable-wrap {
        height: auto; min-height: 0; margin-bottom: 0; overflow: visible;
      }
      .card.chart-unavailable-card { min-height: 0; }

      .chart-unavailable {
        display: flex; align-items: center; min-height: 44px;
        padding: var(--aa-space-3); box-sizing: border-box;
        border: 1px dashed var(--bento-border); border-radius: var(--bento-radius-sm);
        color: var(--bento-text-secondary); font-size: 13px; line-height: 1.45;
      }
      canvas { width: 100% !important; }
      .stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
        gap: var(--aa-space-3);
        margin-top: var(--aa-space-4);
      }
      .stat {
        background: var(--bento-card);
        padding: var(--aa-space-3);
        border-radius: var(--bento-radius-sm);
        text-align: center;
        border: 1px solid var(--bento-border);
      }
      .stat-value { font-size: 22px; font-weight: 700; color: var(--bento-primary); }
      .stat-label { font-size: 11px; color: var(--bento-text-secondary); margin-top: 2px; }
      .unavailable-banner {
        display: flex; align-items: center; justify-content: space-between; gap: var(--aa-space-3, 12px);
        flex-wrap: wrap; margin: var(--aa-space-3, 12px) 0; padding: 10px 12px; border-radius: 8px;
        border: 1px solid var(--warning-color, #f59e0b); color: var(--primary-text-color);
        background: color-mix(in srgb, var(--warning-color, #f59e0b) 12%, transparent); font-size: 13px;
      }
      .unavailable-toggle {
        min-height: 36px; padding: 6px 12px; border-radius: 6px; cursor: pointer; font: inherit;
        border: 1px solid var(--warning-color, #f59e0b); background: transparent; color: var(--primary-text-color);
      }
      .unavailable-toggle:focus-visible { outline: 2px solid var(--primary-color, #3b82f6); outline-offset: 2px; }
      .health-row {
        display: flex; align-items: center; gap: var(--aa-space-3);
        margin-bottom: var(--aa-space-4);
      }
      .health-circle {
        width: 56px; height: 56px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-weight: 700; font-size: 20px; color: white; flex-shrink: 0;
      }
      .health-circle.excellent { background: var(--bento-success); }
      .health-circle.good { background: var(--bento-warning); }
      .health-circle.poor { background: var(--aa-danger); }
      .health-label { font-size: 12px; color: var(--bento-text-secondary); }
      .auto-list { display: flex; flex-direction: column; gap: 6px; }
      .auto-item {
        display: flex; align-items: center; gap: var(--aa-space-2);
        padding: 10px var(--aa-space-4);
        background: var(--bento-card);
        border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm);
        cursor: pointer;
        transition: all var(--aa-anim);
      }
      .auto-item:hover {
        border-color: var(--bento-primary);
        background: color-mix(in srgb, var(--bento-primary) 4%, var(--bento-card));
      }
      .auto-name {
        font-size: 13px; font-weight: 500; color: var(--bento-text);
        flex: 1; min-width: 0; overflow: hidden;
        text-overflow: ellipsis; white-space: nowrap;
      }

      .badge {
        font-size: 11px; font-weight: 600;
        padding: 3px 8px; border-radius: 999px;
        flex-shrink: 0; white-space: nowrap;
      }
      .badge-warn { background: #fef3c7; color: #92400e; }
      .badge-error { background: #fee2e2; color: #991b1b; }
      .badge-info { background: #dbeafe; color: #1e40af; }

      .badge-stale { background: #f3e8ff; color: #6b21a8; }
      .auto-arrow { color: var(--bento-text-secondary); font-size: 14px; }
      .toggle-btn {
        padding: 3px 10px; border-radius: 4px; border: 1px solid var(--bento-border);
        background: var(--bento-card); color: var(--bento-primary);
        font-size: 11px; font-weight: 500; cursor: pointer;
        transition: all var(--aa-anim); flex-shrink: 0;
      }
      .toggle-btn:hover { background: var(--bento-primary); color: white; }
      .opt-summary {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
        gap: var(--aa-space-3);
        margin-bottom: var(--aa-space-6);
      }
      .opt-stat {
        padding: var(--aa-space-3);
        border-radius: var(--bento-radius-sm);
        text-align: center; border: 1px solid;
      }
      .opt-stat.warn { background: var(--aa-warn-bg, #fef3c7); border-color: var(--aa-warn-border, #fcd34d); }
      .opt-stat.error { background: var(--aa-error-bg, #fee2e2); border-color: var(--aa-error-border, #fca5a5); }
      .opt-stat.info { background: var(--aa-info-bg, #dbeafe); border-color: var(--aa-info-border, #93c5fd); }
      .opt-stat.stale { background: var(--aa-stale-bg, #f3e8ff); border-color: var(--aa-stale-border, #c4b5fd); }
      .opt-stat-value { font-size: 22px; font-weight: 700; }
      .opt-stat.warn .opt-stat-value { color: var(--aa-warn-text, #92400e); }
      .opt-stat.error .opt-stat-value { color: var(--aa-error-text, #991b1b); }
      .opt-stat.info .opt-stat-value { color: var(--aa-info-text, #1e40af); }
      .opt-stat.stale .opt-stat-value { color: var(--aa-stale-text, #6b21a8); }
      .opt-stat-label { font-size: 11px; color: var(--bento-text-secondary); margin-top: 2px; }
      .opt-section { margin-bottom: var(--aa-space-6); }
      .opt-section .card-title { margin-bottom: var(--aa-space-3); }
      .empty-state {
        text-align: center; padding: var(--aa-space-6) var(--aa-space-4);
        color: var(--bento-text-secondary); font-size: 13px;
        background: var(--bento-card); border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm);
      }
      .loading-state {
        text-align: center; padding: var(--aa-space-6);
        color: var(--bento-text-secondary);
      }
      .loading-state .loading-spinner {
        width: 24px; height: 24px;
        border-width: 3px; margin: 0 auto 12px;
        border-color: rgba(0,0,0,0.1); border-top-color: var(--bento-primary);
      }
      .chart-empty {
        display: flex; align-items: center; justify-content: center;
        min-height: 44px; padding: var(--aa-space-3); box-sizing: border-box;
        color: var(--bento-text-secondary); font-size: 13px; line-height: 1.45;
        text-align: center;
        border: 1px dashed var(--bento-border); border-radius: var(--bento-radius-sm);
      }
      .aa-content { position: relative; }
      .loading-toast {
        position: absolute; top: 0; right: 0; z-index: 3;
        max-width: 100%; box-sizing: border-box; pointer-events: none;
        display: flex; align-items: center; gap: var(--aa-space-2);
        padding: var(--aa-space-2) var(--aa-space-4);
        background: color-mix(in srgb, var(--bento-primary) 10%, var(--bento-card));
        border: 1px solid color-mix(in srgb, var(--bento-primary) 30%, var(--bento-border));
        border-radius: var(--bento-radius-sm); box-shadow: var(--bento-shadow-md);
        font-size: 12px; color: var(--bento-text-secondary); line-height: 1.4;
        overflow-wrap: break-word; animation: fadeIn var(--aa-anim);
      }
      .loading-toast .loading-spinner {
        border-color: color-mix(in srgb, var(--bento-primary) 20%, transparent);
        border-top-color: var(--bento-primary);
      }

      .trace-notice-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }

      .trace-notice-dismiss {
        margin-left: auto; background: none; border: none;
        color: var(--bento-text-secondary); cursor: pointer; font-size: 16px;
        padding: 0 4px; line-height: 1; flex-shrink: 0;
      }
      .trace-notice-dismiss:hover { color: var(--bento-text); }
      .trace-notice-global {
        display: flex; align-items: flex-start; gap: var(--aa-space-3);
        padding: var(--aa-space-3) var(--aa-space-4);
        background: color-mix(in srgb, var(--bento-primary) 8%, var(--bento-card));
        border: 1px solid color-mix(in srgb, var(--bento-primary) 25%, var(--bento-border));
        border-radius: var(--bento-radius-sm); margin-bottom: var(--aa-space-4);
        font-size: 12px; color: var(--bento-text); line-height: 1.5;
      }
      .trace-notice-global .trace-notice-icon { font-size: 16px; flex-shrink: 0; margin-top: 1px; }
      /* 5.2.0: in a narrow card the notice text takes its own full-width row below the icon and close button. */
      @container (max-width: 420px) {
        .trace-notice-global { flex-wrap: wrap; }
        .trace-notice-global > div { flex: 1 1 100%; order: 2; }
      }
      .trace-notice-global a { color: var(--bento-primary); text-decoration: underline; cursor: pointer; font-weight: 500; }
      .trace-notice-global a:hover { opacity: 0.8; }
      .trace-notice-global .detail { color: var(--bento-text-secondary); font-size: 11px; margin-top: 2px; }
      .filter-bar {
        display: flex; flex-wrap: wrap; gap: var(--aa-space-2);
        margin-bottom: var(--aa-space-4); align-items: center;
      }
      .filter-bar input[type="text"] {
        flex: 1; min-width: 160px; padding: 7px 12px;
        border: 1px solid var(--bento-border); border-radius: var(--bento-radius-sm);
        background: var(--bento-card); color: var(--bento-text);
        font-size: 13px; font-family: var(--aa-font);
        outline: none; transition: border-color var(--aa-anim);
      }
      .filter-bar input[type="text"]:focus { border-color: var(--bento-primary); }
      .filter-bar input[type="text"]::placeholder { color: var(--bento-text-secondary); }
      .filter-bar select {
        padding: 7px 28px 7px 10px; border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); background: var(--bento-card); color: var(--bento-text);
        font-size: 12px; font-family: var(--aa-font); cursor: pointer;
        appearance: none; -webkit-appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%2364748b'/%3E%3C/svg%3E");
        background-repeat: no-repeat; background-position: right 8px center;
      }
      .filter-bar select:focus { border-color: var(--bento-primary); outline: none; }
      .filter-bar .sort-dir-btn {
        padding: 6px 8px; border: 1px solid var(--bento-border); border-radius: var(--bento-radius-sm);
        background: var(--bento-card); color: var(--bento-text-secondary); cursor: pointer;
        font-size: 14px; line-height: 1; transition: all var(--aa-anim);
      }
      .filter-bar .sort-dir-btn:hover { border-color: var(--bento-primary); color: var(--bento-primary); }
      .auto-list-full { display: flex; flex-direction: column; gap: 4px; max-height: 460px; overflow-y: auto; }
      .auto-list-full::-webkit-scrollbar { width: 4px; }
      .auto-list-full::-webkit-scrollbar-thumb { background: var(--bento-border); border-radius: 4px; }
      :host { container-type: inline-size; }
      .auto-item-full {
        display: flex; align-items: center; gap: var(--aa-space-2);
        padding: 8px var(--aa-space-3);
        background: var(--bento-card); border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); cursor: pointer;
        transition: all var(--aa-anim); font-size: 13px;
      }
      .auto-item-full:hover {
        border-color: var(--bento-primary);
        background: color-mix(in srgb, var(--bento-primary) 4%, var(--bento-card));
      }
      .auto-item-full .auto-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; color: var(--bento-text); }
      .auto-item-full .auto-detail { font-size: 11px; color: var(--bento-text-secondary); white-space: nowrap; min-width: 50px; text-align: right; }
      @container (max-width: 500px) {
        .auto-item-full { flex-wrap: wrap; }
        .auto-item-full .auto-name { flex: 1 1 calc(100% - 24px); }
        .auto-item-full .auto-detail { min-width: 0; text-align: left; }
      }
      .auto-item-full .auto-state-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
      .auto-item-full .auto-state-dot.on { background: var(--bento-success); }
      .auto-item-full .auto-state-dot.off { background: var(--bento-text-secondary); opacity: 0.4; }
      .auto-item-full .auto-state-dot.error { background: var(--aa-danger); }
      .filter-results-count { font-size: 11px; color: var(--bento-text-secondary); padding: 2px 0; }
      /* === PAGINATION STYLES === */
      .pagination {
        display: flex; align-items: center; gap: 8px; margin-top: 12px;
        padding: 12px; background: var(--bento-card); border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); flex-wrap: wrap;
      }
      .pagination-btn {
        padding: 6px 12px; background: var(--bento-card); border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); color: var(--bento-primary); font-size: 12px;
        cursor: pointer; transition: all var(--aa-anim); font-weight: 500;
      }
      .pagination-btn:hover:not([disabled]) { background: var(--bento-primary); color: white; }
      .pagination-btn[disabled] { opacity: 0.5; cursor: not-allowed; color: var(--bento-text-secondary); }
      .pagination-info {
        font-size: 12px; color: var(--bento-text-secondary); font-weight: 500;
        min-width: 120px; text-align: center;
      }
      .page-size-select {
        padding: 6px 28px 6px 8px; border: 1px solid var(--bento-border);
        border-radius: var(--bento-radius-sm); background: var(--bento-card); color: var(--bento-text);
        font-size: 12px; cursor: pointer; appearance: none; -webkit-appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%2364748b'/%3E%3C/svg%3E");
        background-repeat: no-repeat; background-position: right 8px center;
      }
      .page-size-select:focus { border-color: var(--bento-primary); outline: none; }
      /* === CHART RESPONSIVE FIX === */
      .canvas-wrap {
        position: relative; height: 250px; margin-bottom: var(--aa-space-4);
        width: 100%; overflow: hidden;
      }
      /* === TIMELINE TAB === */
      .tl-select-bar {
        display: flex; flex-wrap: wrap; gap: var(--aa-space-2);
        margin-bottom: var(--aa-space-4); align-items: center;
      }
      .tl-select-bar select {
        flex: 1; min-width: 180px; padding: 7px 28px 7px 10px;
        border: 1px solid var(--bento-border); border-radius: var(--bento-radius-sm);
        background: var(--bento-card); color: var(--bento-text);
        font-size: 13px; font-family: var(--aa-font); cursor: pointer;
        appearance: none; -webkit-appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%2364748b'/%3E%3C/svg%3E");
        background-repeat: no-repeat; background-position: right 8px center;
        outline: none; transition: border-color var(--aa-anim);
      }
      .tl-select-bar select:focus { border-color: var(--bento-primary); }
      .tl-control-group { display:flex; flex:1 1 220px; flex-direction:column; gap:4px; }
      .tl-control-group label { font-size:11px; font-weight:600; color:var(--bento-text-secondary); }
      .trace-action-btn {
        padding:7px 12px; border:1px solid var(--bento-primary); border-radius:var(--bento-radius-sm);
        background:var(--bento-primary); color:#fff; font:600 12px var(--aa-font); cursor:pointer;
      }
      .trace-action-btn.secondary { background:var(--bento-card); color:var(--bento-primary); }
      .trace-action-btn:disabled { opacity:.5; cursor:not-allowed; }
      .trace-stats-control {
        display:flex; align-items:center; justify-content:space-between; gap:var(--aa-space-3);
        margin-bottom:var(--aa-space-4); padding:12px 14px; border:1px solid var(--bento-border);
        border-radius:var(--bento-radius-sm); background:var(--bento-primary-light);
      }
      .trace-stats-copy { flex:1; min-width:0; color:var(--bento-text-secondary); font-size:12px; line-height:1.5; }
      .tl-comparison {
        margin:0 0 var(--aa-space-4); padding:10px 12px; border:1px solid var(--bento-border);
        border-radius:var(--bento-radius-sm); background:var(--bento-primary-light);
        color:var(--bento-text); font-size:12px; line-height:1.55;
      }
      .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
      .tl-meta-row {
        display: flex; gap: var(--aa-space-3); flex-wrap: wrap;
        font-size: 12px; color: var(--bento-text-secondary);
        margin-bottom: var(--aa-space-4); align-items: center;
      }

      /* Vertical timeline */
      .tl-list { display: flex; flex-direction: column; position: relative; }
      .tl-step {
        display: flex; gap: var(--aa-space-3);
        position: relative; padding-bottom: var(--aa-space-3);
      }
      .tl-step.tl-last { padding-bottom: 0; }
      .tl-connector {
        display: flex; flex-direction: column; align-items: center;
        flex-shrink: 0; width: 20px;
      }
      .tl-dot {
        width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0;
        border: 2px solid; z-index: 1; position: relative;
      }
      .tl-dot.tl-pass    { background: var(--bento-success, #10b981); border-color: var(--bento-success, #10b981); }
      .tl-dot.tl-fail    { background: var(--bento-error, #ef4444);   border-color: var(--bento-error, #ef4444); }
      .tl-dot.tl-skip    { background: var(--bento-text-muted, #94a3b8); border-color: var(--bento-border, #e2e8f0); }
      .tl-dot.tl-changed { background: var(--bento-warning, #f59e0b); border-color: var(--bento-warning, #f59e0b); }
      .tl-connector::after {
        content: ''; flex: 1; width: 2px;
        background: var(--bento-border, #e2e8f0);
        margin-top: 4px;
      }
      .tl-step.tl-last .tl-connector::after { display: none; }
      .tl-body { flex: 1; min-width: 0; }
      .tl-row {
        display: flex; align-items: center; gap: var(--aa-space-2);
        flex-wrap: wrap; margin-top: 0;
      }
      .tl-path {
        font-size: 13px; font-weight: 500; color: var(--bento-text); flex: 1;
        min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .tl-badge {
        font-size: 12px; font-weight: 700; padding: 2px 8px;
        border-radius: 999px; flex-shrink: 0; border: 1px solid;
        text-transform: uppercase; letter-spacing: .04em;
      }
      .tl-badge.tl-pass    { background: var(--bento-success-light, rgba(16,185,129,.1)); color: var(--bento-success, #10b981); border-color: var(--bento-success-border, rgba(16,185,129,.25)); }
      .tl-badge.tl-fail    { background: var(--bento-error-light, rgba(239,68,68,.1));   color: var(--bento-error, #ef4444);   border-color: var(--bento-error-border, rgba(239,68,68,.25)); }
      .tl-badge.tl-skip    { background: var(--bento-bg-2, #f5f5f4); color: var(--bento-text-muted, #94a3b8); border-color: var(--bento-border, #e2e8f0); }
      .tl-badge.tl-changed { background: var(--bento-warning-light, rgba(245,158,11,.1)); color: var(--bento-warning, #f59e0b); border-color: var(--bento-warning-border, rgba(245,158,11,.25)); }
      .tl-time {
        font-size: 12px; color: #475569; font-family: "JetBrains Mono", ui-monospace, monospace;
        white-space: nowrap; flex-shrink: 0;
      }

      /* Text colors are independent of the decorative status dots. */
      .tl-badge.tl-pass { color: #166534; }
      .tl-badge.tl-fail { color: #991b1b; }
      .tl-badge.tl-skip { color: #475569; }
      .tl-badge.tl-changed { color: #92400e; }
      :host(.bento-dark) .tl-badge.tl-pass { color: #86efac; }
      :host(.bento-dark) .tl-badge.tl-fail { color: #fca5a5; }
      :host(.bento-dark) .tl-badge.tl-skip,
      :host(.bento-dark) .tl-time { color: #cbd5e1; }
      :host(.bento-dark) .tl-badge.tl-changed { color: #fcd34d; }
      .tl-tip {
        margin-top: var(--aa-space-4); font-size: 12px; color: var(--bento-text-secondary);
        background: var(--bento-primary-light, rgba(59,130,246,.08));
        border-left: 3px solid var(--bento-primary); border-radius: var(--bento-radius-xs);
        padding: 10px 12px; line-height: 1.55;
      }
      .tl-inline-err {
        padding: 10px 14px; border-radius: var(--bento-radius-sm);
        background: var(--bento-error-light, rgba(239,68,68,.08));
        color: var(--bento-error, #ef4444);
        border: 1px solid var(--bento-error-border, rgba(239,68,68,.2));
        font-size: 13px; font-weight: 500; margin-bottom: var(--aa-space-3);
      }
    `;

    const totalActive = Array.from(this.automationStats.values()).filter(a => a.state === "on").length;
    const hasTraceStatistics = this._traceStatsCapability?.status === 'available';
    const hasCompletedTraceSnapshot = hasTraceStatistics
      || (this._traceStatsCapability?.status === 'no_data' && Boolean(this._traceStatsCapability.data));
    const stats = {
      total: this.automationStats.size,
      active: totalActive,
      disabled: this.disabledAutomations.length,
      unavailable: this.unavailableAutomations.length,
      failed: hasTraceStatistics ? this.failedAutomations.size : null,
      avgTime: this.executionTimes.length > 0
        ? Math.round(this.executionTimes.reduce((a, b) => a + b, 0) / this.executionTimes.length)
        : null
    };
    const health = this._healthAssessment();
    const healthScore = health.score;
    const healthNeutral = health.kind !== 'ok';
    const unchecked = health.kind === 'ok' && health.unchecked === true;
    const gaps = health.gaps || {};
    // With a known failed run nothing is excellent, however many automations are fine.
    const level = healthScore >= 75 && !stats.failed ? 'excellent' : healthScore >= 50 ? 'good' : 'poor';
    const unpraised = (unchecked || gaps.any) && level === 'excellent';
    // A count that may miss errors: none found is not known, more are "at least" (5.3.6).
    const partial = count => !gaps.any ? count : count > 0 ? `≥\u00a0${count}` : '\u2014';
    const gapText = health.gaps ? this._gapText(gaps) : '';
    const healthClass = healthNeutral || unpraised ? "neutral" : level;
    const traceFailure = health.kind === 'unavailable'
      ? this._timelineMessage(this._traceStatsCapability.status, this._traceStatsCapability.evidence?.error_code) : '';
    const healthText = health.kind === 'starting' ? this._t.startingHealth : health.kind === 'empty' ? this._t.healthNoAutomations
      : health.kind === 'unavailable' ? this._t.healthUnavailable
      : health.kind === 'unrated' ? (gaps.any ? this._t.healthNoRuns : this._t.healthNotRun)
      : unpraised ? (unchecked ? this._t.healthUnchecked : this._t.healthPartial)
      : (level === 'poor' ? this._t.needsImprovement : this._t[level]) + (gaps.any ? ` · ${this._t.healthPartial}` : '');
    const healthScope = health.kind === 'starting' ? '' : health.kind === 'empty' ? this._t.healthNoAutomationsHint
      : health.kind === 'unrated' ? gapText || this._t.healthNotRunHint
      : health.kind !== 'unavailable' ? [unchecked ? this._t.healthStatesOnlyScope : this._t.systemHealthScope, gapText].filter(Boolean).join('. ').replace(/\.\. /g, '. ')
        : traceFailure === this._t.timelineLoadError ? this._t.healthUnavailableHint : traceFailure;
    // Without automations, or while Home Assistant starts, no list is praised (5.3.6).
    const autoName = a => `<span class="auto-name" title="${_esc(a.name)}">${_esc(a.name)}</span>`;
    const noneFound = (praise, some, none) => health.kind === 'unrated' ? (gaps.any ? none : this._t.healthNotRun) : gaps.any ? some : praise;
    const nothingToRate = starting ? this._t.startingHealth : this.automationStats.size === 0 ? this._t.healthNoAutomations : '';
    const disabledCount = this.config.show_disabled ? stats.disabled : '\u2014';

    // --- OVERVIEW TAB ---
    // --- Filter and sort the full automation list ---
    const allAutos = Array.from(this.automationStats.values());
    let filteredAutos = allAutos;
    if (this._showOnlyUnavailable && this.unavailableAutomations.length > 0) {
      const unavailableIds = new Set(this.unavailableAutomations.map(item => item.id));
      filteredAutos = filteredAutos.filter(a => unavailableIds.has(a.id));
    } else {
      this._showOnlyUnavailable = false;
    }

    // Text filter
    if (this._filterText) {
      const q = this._filterText.toLowerCase();
      filteredAutos = filteredAutos.filter(a => a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || (a.primaryTrigger && a.primaryTrigger.toLowerCase().includes(q)));
    }

    // Time range filter
    if (this._timeRange !== "all") {
      const days = parseInt(this._timeRange, 10);
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      filteredAutos = filteredAutos.filter(a => a.lastTriggered && a.lastTriggered.getTime() >= cutoff);
    }

    // Sort
    const sortDir = this._sortDir === "asc" ? 1 : -1;
    filteredAutos.sort((a, b) => {
      switch (this._sortBy) {
        case "name": return sortDir * aaCompare(a.name, b.name, this._lang);
        case "lastTriggered": {
          const at = a.lastTriggered ? a.lastTriggered.getTime() : 0;
          const bt = b.lastTriggered ? b.lastTriggered.getTime() : 0;
          return sortDir * (at - bt);
        }
        case "todayCount": return sortDir * ((a.todayCount || 0) - (b.todayCount || 0));
        case "avgTime": {
          const at = typeof a.avgExecutionTime === "number" ? a.avgExecutionTime : 99999;
          const bt = typeof b.avgExecutionTime === "number" ? b.avgExecutionTime : 99999;
          return sortDir * (at - bt);
        }
        case "state": return sortDir * aaCompare(a.state, b.state, this._lang);
        default: return 0;
      }
    });

    let activeTabContent = '', disabledShown = [];

    // Only build content for the active tab
    // Only administrators open an automation in the editor (5.3.5).
    const editable = this._hass?.user?.is_admin === true;
    const arrow = id => editable && id ? `
              <span class="auto-arrow">\u203A</span>` : '';
    const listItem = id => `<div class="auto-item"${editable && id ? '' : ' data-aa-readonly'} data-automation-id="${_esc(id)}">`;
    if (this.currentTab === 'overview') {
      const filteredListHtml = filteredAutos.length > 0
        ? filteredAutos.map(a => {
            // The dot says enabled or not; only a known error or an unavailable automation has a colour (5.3.6).
            const [stateClass, stateLabel] = a.isFailed ? ["error", this._t.dotError] : a.state === "on" ? ["on", this._t.dotOn]
              : a.state === "off" ? ["off", this._t.dotOff] : ["off unavailable", this._t.dotUnavailable];
            const timeStr = this._formatTimeSince(a.lastTriggered);
            const execStr = typeof a.avgExecutionTime === "number" ? aaDuration(a.avgExecutionTime, this._hass) : "";
            const countStr = a.todayCount > 0 ? `${a.todayCount}\u00d7` : "";
            return `<div class="auto-item-full"${editable && a.automationId ? ' role="button" tabindex="0"' : ' data-aa-readonly'} data-automation-id="${_esc(a.automationId)}">
              <span class="auto-state-dot ${stateClass}" role="img" aria-label="${stateLabel}" title="${stateLabel}"></span>
              ${autoName(a)}
              ${countStr ? `<span class="auto-detail">${this._t.todayCount}: ${countStr}</span>` : ""}
              ${execStr ? `<span class="auto-detail">${this._t.averageTime}: ${execStr}</span>` : ""}
              <span class="auto-detail">${timeStr}</span>
            </div>`;
          }).join("")
        : `<div class="empty-state">${nothingToRate || this._t.noAutomationsMatching}</div>`;

      activeTabContent = `
        <div class="health-row">
            <div class="health-circle ${healthClass}">${healthNeutral ? '\u2014' : healthScore}</div>
          <div>
            <div class="card-title">${this._t.systemHealth}</div>
            <div class="health-label">${healthText}</div>
            <div class="health-label">${healthScope}</div>
          </div>
        </div>
        ${stats.unavailable > 0 && !starting ? `<div class="unavailable-banner" role="status">
          <span><b>${stats.unavailable}</b> ${_esc(aaPluralPick(this._t.unavailableSubject, stats.unavailable, this._lang))} ${this._hass?.user?.is_admin === true ? this._t.unavailableBanner : this._t.unavailableBannerHousehold}</span>
          <button type="button" class="unavailable-toggle" id="aa-unavailable-toggle" aria-pressed="${this._showOnlyUnavailable}">${this._showOnlyUnavailable ? this._t.showAllAutomations : this._t.showUnavailable}</button>
        </div>` : ''}
        <div class="stats${stats.failed === null && this._hass?.user?.is_admin !== true ? ' aa-stats-3' : ''}">
          <div class="stat">
            <div class="stat-value">${stats.total}</div>
            <div class="stat-label">${this._t.totalLabel}</div>
          </div>
          <div class="stat">
            <div class="stat-value">${stats.active}</div>
            <div class="stat-label">${this._t.active}</div>
          </div>
          <div class="stat">
            <div class="stat-value">${disabledCount}</div>
            <div class="stat-label">${this._t.disabledLabel}</div>
          </div>
          ${stats.failed === null && this._hass?.user?.is_admin !== true ? '' : `<div class="stat">
            <div class="stat-value" id="aa-trace-errors-value">${stats.failed === null ? '\u2014' : partial(stats.failed)}</div>
            <div class="stat-label">${this._t.errorsLabel}</div>
          </div>`}
        </div>
        <div class="card" style="margin-top:var(--aa-space-4)">
          <h2 class="card-title">${this._lang === 'pl' ? 'Automatyzacje' : 'Automations'} (${allAutos.length})</h2>
          <div class="filter-bar">
            <input type="text" id="aa-filter-input" aria-label="${this._t.searchPlaceholder}" placeholder="${this._t.searchPlaceholder}" value="${_esc(this._filterText)}">
            <select id="aa-sort-select" aria-label="${this._lang === 'pl' ? 'Sortowanie automatyzacji' : 'Sort automations'}">
              <option value="lastTriggered" ${this._sortBy === "lastTriggered" ? "selected" : ""}>${this._t.lastTriggered}</option>
              <option value="name" ${this._sortBy === "name" ? "selected" : ""}>${this._t.name}</option>
              <option value="todayCount" ${this._sortBy === "todayCount" ? "selected" : ""}>${this._t.runsTodayOption}</option>
              <option value="avgTime" ${this._sortBy === "avgTime" ? "selected" : ""}>${this._t.executionTime}</option>
              <option value="state" ${this._sortBy === "state" ? "selected" : ""}>${this._t.state}</option>
            </select>
            <button class="sort-dir-btn" id="aa-sort-dir" title="${this._sortDir === "desc" ? this._t.descending : this._t.ascending}">${this._sortDir === "desc" ? "\u2193" : "\u2191"}</button>
            <select id="aa-time-range" aria-label="${this._lang === 'pl' ? 'Okres' : 'Time range'}">
              <option value="all" ${this._timeRange === "all" ? "selected" : ""}>${this._t.allTime}</option>
              <option value="1" ${this._timeRange === "1" ? "selected" : ""}>${this._t.today}</option>
              <option value="7" ${this._timeRange === "7" ? "selected" : ""}>${this._t.sevenDays}</option>
              <option value="14" ${this._timeRange === "14" ? "selected" : ""}>${this._t.fourteenDays}</option>
              <option value="30" ${this._timeRange === "30" ? "selected" : ""}>${this._t.thirtyDays}</option>
            </select>
          </div>
          <div class="filter-results-count">${filteredAutos.length} ${this._lang === 'pl' ? 'z' : 'of'} ${allAutos.length} ${this._t.automations}</div>
          <div class="auto-list-full">${filteredListHtml}</div>
        </div>
        ${this._renderMeasuredChartV3('top-auto', 'top-automations-chart', this._aaTraceEmptyV535(this._t.noRetainedActivityData))}
      `;
    } else if (this.currentTab === 'performance') {
      const hasConfiguration = this._configAccess === 'available';
      const triggerEmptyMessage = hasConfiguration ? this._t.noConfiguredTriggers
        : this._configAccess === 'admin_required' ? this._t.triggerConfigAdminRequired : this._t.noTriggerData;

      // 5.3.5: a household member gets no tile whose value only their role hides.
      const roleLimited = this._hass?.user?.is_admin !== true;
      const perfTiles = [
        [stats.avgTime === null ? null : aaDuration(stats.avgTime, this._hass), this._t.avgTimeLabel],
        [hasCompletedTraceSnapshot ? this.executionTimes.length : null, this._t.withTimeData],
        [hasConfiguration ? this.triggerTypes.size : null, this._t.triggerTypes],
      ].filter(([value]) => value !== null || !roleLimited).map(([value, label]) => [value === null ? '\u2014' : value, label]);
      activeTabContent = `
        ${this._renderTraceStatsControl()}
        ${this._renderMeasuredChartV3('exec-dist', 'exec-dist-chart', this._aaTraceEmptyV535(this._t.noExecutionTimeData))}
        ${this._renderMeasuredChartV3('trigger-type', 'trigger-type-chart', triggerEmptyMessage)}
        ${this._renderMeasuredChartV3('sparkline', 'sparkline-chart', this._aaTraceEmptyV535(this._t.noDailyTraceData))}
        ${perfTiles.length ? `<div class="card">
          <h2 class="card-title">${this._t.statistics}</h2>
          <div class="stats">${perfTiles.map(([value, label]) => `
            <div class="stat">
              <div class="stat-value">${value}</div>
              <div class="stat-label">${label}</div>
            </div>`).join('')}
          </div>
        </div>` : ''}
      `;
    } else if (this.currentTab === 'optimization') {
      const optData = this.getOptimizationData();

      // Paginate each list
      const slowPaginated = this._paginateItems(optData.slow, 'opt-slow');
      const failedPaginated = this._paginateItems(optData.failed, 'opt-failed');
      const disabledPaginated = this._paginateItems(optData.disabled, 'opt-disabled');
      disabledShown = disabledPaginated.map(a => a.id);
      const stalePaginated = this._paginateItems(optData.stale, 'opt-stale');

      const slowItems = slowPaginated.length > 0
        ? slowPaginated.map(a => `
            ${listItem(a.automationId)}
              ${autoName(a)}
              <span class="badge badge-warn aa-unit">${aaDuration(a.avgExecutionTime, this._hass)}</span>
${arrow(a.automationId)}
            </div>`).join("")
        : `<div class="empty-state">${nothingToRate || (hasTraceStatistics ? noneFound(this._t.noSlowAutomations, this._t.noSlowPartial, this._t.noTimes) : this._aaTraceEmptyV535(this._t.noTraceOptimizationData))}</div>`;

      const failedItems = failedPaginated.length > 0
        ? failedPaginated.map(a => `
            ${listItem(a.automationId)}
              ${autoName(a)}
              <span class="badge badge-error">${_esc(a.reason || this._t.errorBadge)}</span>
${arrow(a.automationId)}
            </div>`).join("")
        : `<div class="empty-state">${nothingToRate || (hasTraceStatistics ? noneFound(this._t.noFailedLabel, this._t.noFailedPartial, this._t.healthNoRuns) : this._aaTraceEmptyV535(this._t.noTraceOptimizationData))}</div>`;

      const disabledItems = disabledPaginated.length > 0
        ? disabledPaginated.map(a => `
            ${listItem(a.automationId)}
              ${autoName(a)}
              ${a.enabled ? `<span class="aa-act aa-done"><span class="badge aa-on" role="status" tabindex="-1" data-aa-enabled="${_esc(a.id)}">\u2713 ${this._t.enabledNow}</span><span class="aa-act aa-gone" aria-hidden="true"><span class="badge badge-info">${this._t.disabledBadge}</span><button class="toggle-btn" disabled>${this._t.enableButton}</button></span></span>`
                : `<span class="aa-act"><span class="badge badge-info">${this._t.disabledBadge}</span>${this._hass?.user?.is_admin === true ? `<button class="toggle-btn" data-entity-id="${_esc(a.id)}" data-action="enable"${this._toggles.get(a.id)?.busy ? ' disabled' : ''}>${this._t.enableButton}</button>` : ''}</span>`}
${arrow(a.automationId)}
            </div>${this._toggleMessageHtml(a.id)}`).join("")
        : `<div class="empty-state">${!starting && !this.config.show_disabled ? this._t.disabledNotIncluded : nothingToRate || this._t.noDisabledLabel}</div>`;

      const staleItems = stalePaginated.length > 0
        ? stalePaginated.map(a => `
            ${listItem(a.automationId)}
              ${autoName(a)}
              <span class="badge badge-stale">${this._formatTimeSince(a.lastTriggered)}</span>
${arrow(a.automationId)}
            </div>`).join("")
        : `<div class="empty-state">${nothingToRate || this._t.noStaleLabel}</div>`;

      activeTabContent = `
        ${this._renderTraceStatsControl()}
        <div class="opt-summary">
          ${hasTraceStatistics || this._hass?.user?.is_admin === true ? `<div class="opt-stat warn">
            <div class="opt-stat-value">${hasTraceStatistics ? partial(optData.slow.length) : '\u2014'}</div>
            <div class="opt-stat-label">${this._t.slowStat}</div>
          </div>
          <div class="opt-stat error">
            <div class="opt-stat-value">${hasTraceStatistics ? partial(optData.failed.length) : '\u2014'}</div>
            <div class="opt-stat-label">${this._t.withErrorsStat}</div>
          </div>` : ''}
          <div class="opt-stat info">
            <div class="opt-stat-value">${disabledCount}</div>
            <div class="opt-stat-label">${this._t.disabledStat}</div>
          </div>
          <div class="opt-stat stale">
            <div class="opt-stat-value">${optData.stale.length}</div>
            <div class="opt-stat-label">${this._t.inactiveStat}</div>
          </div>
        </div>
        <div class="opt-section">
          <h2 class="card-title">${this._t.slowAutomationsTitle}</h2>
          <div class="auto-list">${slowItems}</div>
          ${optData.slow.length > 0 ? this._renderPagination('opt-slow', optData.slow.length) : ''}
        </div>
        <div class="opt-section">
          <h2 class="card-title">${this._t.failedAutomationsTitle}</h2>
          ${gapText ? `<p class="aa-chart-caption" data-aa-untracked>${_esc(gapText)}</p>` : ''}
          <div class="auto-list">${failedItems}</div>
          ${optData.failed.length > 0 ? this._renderPagination('opt-failed', optData.failed.length) : ''}
        </div>
        <div class="opt-section">
          <h2 class="card-title">${this._t.disabledAutomationsTitle}</h2>
          <div class="auto-list" data-aa-disabled>${disabledItems}</div>
          ${optData.disabled.length > 0 ? this._renderPagination('opt-disabled', optData.disabled.length) : ''}
        </div>
        <div class="opt-section">
          <h2 class="card-title">${this._t.inactiveAutomationsTitle}</h2>
          <div class="auto-list">${staleItems}</div>
          ${optData.stale.length > 0 ? this._renderPagination('opt-stale', optData.stale.length) : ''}
        </div>
      `;
    } else if (this.currentTab === 'timeline') {
      // Build sorted automation list for the selector
      const allAutos = (this._suppressTimelineAutoFetch ? [] : Array.from(this.automationStats.values()))
        .sort((a, b) => {
          const at = a.lastTriggered ? a.lastTriggered.getTime() : 0;
          const bt = b.lastTriggered ? b.lastTriggered.getTime() : 0;
          return bt - at;
        });

      const selectorOptions = allAutos.map(a => {
        const timeStr = a.lastTriggered ? this._formatTimeSince(a.lastTriggered) : this._t.never;
        // The time first: a narrow picker cuts the end of a long name (5.3.6).
        const label = `${timeStr} \u00b7 ${a.name}`;
        const sel = this._selectedTimelineId === a.id ? 'selected' : '';
        return `<option value="${_esc(a.id)}" ${sel}>${_esc(label)}</option>`;
      }).join('');

      // Default auto-select: use last triggered if no selection yet
      if (!this._selectedTimelineId && allAutos.length > 0) {
        const recent = allAutos.find(a => a.lastTriggered && a.state === 'on') || allAutos[0];
        if (recent) this._selectedTimelineId = recent.id;
      }

      const formatRunLabel = (run, index) => {
        const date = new Date(run.started_at);
        const dateLabel = Number.isFinite(date.getTime())
          ? this._formatDateTime(date)
          : `${this._t.timelineRun} ${index + 1}`;
        const duration = run.run_duration_ms === null ? (this._lang === 'pl' ? 'w toku' : 'running') : aaDuration(run.run_duration_ms, this._hass);
        return `${dateLabel} · ${duration}`;
      };
      const timelinePage = _aaPaginateTraceRuns(this._timelineRuns, {
        cursor: this._timelinePageCursor,
        limit: this._timelinePageSize
      });
      const timelinePageRuns = timelinePage.status === 'available' ? timelinePage.data.items : [];
      const currentPageOffset = this._timelinePageCursor
        ? Number(this._timelinePageCursor.slice('aatc1.'.length)) : 0;
      const previousPageCursor = currentPageOffset > 0
        ? (Math.max(0, currentPageOffset - this._timelinePageSize) === 0
          ? null : `aatc1.${Math.max(0, currentPageOffset - this._timelinePageSize)}`)
        : null;
      const runOptions = timelinePageRuns.map((run, index) => `
        <option value="${_esc(run.run_id)}" ${run.run_id === this._timelineSelectedRunId ? 'selected' : ''}>
          ${_esc(formatRunLabel(run, currentPageOffset + index))}
        </option>`).join('');
      const baselineOptions = timelinePageRuns
        .filter(run => run.run_id !== this._timelineSelectedRunId)
        .map((run, index) => `
          <option value="${_esc(run.run_id)}" ${run.run_id === this._timelineBaselineRunId ? 'selected' : ''}>
            ${_esc(formatRunLabel(run, index))}
          </option>`).join('');
      const hasCurrentTrace = this._timelineData?.capability?.status === 'available';
      const compareDisabled = !hasCurrentTrace || !this._timelineBaselineRunId
        || this._timelineBaselineRunId === this._timelineSelectedRunId || this._timelineCompareLoading;
      const runControls = this._timelineRuns.length ? `
        <div class="tl-select-bar" aria-label="${_esc(this._t.timelineRun)}">
          <div class="tl-control-group">
            <label for="tl-run-select">${_esc(this._t.timelineRun)}</label>
            <select id="tl-run-select">${runOptions}</select>
          </div>
          <div class="tl-control-group">
            <label for="tl-baseline-select">${_esc(this._t.timelineBaseline)}</label>
            <select id="tl-baseline-select">
              <option value="">— ${_esc(this._t.timelineBaseline)} —</option>
              ${baselineOptions}
            </select>
          </div>
          <button id="tl-compare-btn" class="trace-action-btn secondary" type="button" ${compareDisabled ? 'disabled' : ''}>
            ${_esc(this._timelineCompareLoading ? this._t.timelineComparing : this._t.timelineCompare)}
          </button>
          <button id="tl-export-btn" class="trace-action-btn" type="button" ${hasCurrentTrace ? '' : 'disabled'}>
            ${_esc(this._t.timelineExport)}
          </button>
          <button id="tl-runs-prev" class="trace-action-btn secondary" type="button"
            data-cursor="${_esc(previousPageCursor || '')}" ${currentPageOffset === 0 ? 'disabled' : ''}>
            ${this._lang === 'pl' ? 'Nowsze' : 'Newer'}
          </button>
          <button id="tl-runs-next" class="trace-action-btn secondary" type="button"
            data-cursor="${_esc(timelinePage.data?.next_cursor || '')}" ${timelinePage.data?.next_cursor ? '' : 'disabled'}>
            ${this._lang === 'pl' ? 'Starsze' : 'Older'}
          </button>
        </div>` : '';

      let timelineBody = '';
      if (this._timelineLoading) {
        timelineBody = `<div class="loading-state"><div class="loading-spinner" style="margin:0 auto 10px;width:22px;height:22px;border-width:3px;border-color:rgba(0,0,0,.1);border-top-color:var(--bento-primary)"></div><div>${this._t.timelineLoading}</div></div>`;
      } else if (this._timelineError) {
        timelineBody = `<div class="tl-inline-err" role="alert">${_aaReadableUi({ language: this._lang }).statusHtml(this._timelineError === 'no_data' ? 'no_data' : 'error')}<div>${_esc(this._timelineMessage(this._timelineError, this._timelineErrorCode))}</div>${this._timelineError === 'unavailable' && this._selectedTimelineId ? `<button id="tl-retry" class="trace-action-btn secondary" type="button">${_esc(this._t.retry)}</button>` : ''}</div>`;
      } else if (!this._selectedTimelineId) {
        timelineBody = `<div class="empty-state">${this._t.timelineSelectPrompt}</div>`;
      } else if (this._timelineData?.empty) {
        const lastTriggered = this._timelineData.stats?.lastTriggered;
        timelineBody = `<div class="empty-state" style="text-align:left;padding:20px">
          <div>${_aaReadableUi({ language: this._lang }).statusHtml('no_data')}</div>
          ${lastTriggered ? `<div style="margin-bottom:8px;font-size:13px;color:var(--bento-text)">${_esc(this._t.timelineLastTriggered)}: ${_esc(this._formatTimeSince(lastTriggered))}</div>` : ''}
          <div>${_esc(this._timelineData.noId ? this._t.timelineNoId : this._t.timelineNoTrace)}</div>
        </div>${this._timelineData.noId ? '' : `<div class="tl-tip">${_esc(this._t.timelineTracingTip)}</div>`}`;
      } else if (hasCurrentTrace) {
        const trace = this._timelineData.trace;
        const summary = this._timelineData.summary;
        const startDate = summary?.started_at ? new Date(summary.started_at) : null;
        const totalDuration = trace.run_duration_ms;
        const matchingSummary = summary?.run_id === trace.run_id && summary?.item_id === trace.item_id;
        const isError = trace.nodes.some(node => node.status === 'error')
          || (matchingSummary && summary.script_execution === 'error');
        // An error-free node list alone does not establish a completed run.
        // Use the accepted producer summary without widening the full-trace
        // contract or the redacted diagnostic export.
        const confirmedSuccess = matchingSummary && trace.kind === 'execution'
          && summary.kind === 'execution' && trace.run_state === 'stopped'
          && summary.run_state === 'stopped' && summary.script_execution === 'finished'
          && typeof summary.finished_at === 'string' && Number.isFinite(totalDuration)
          && totalDuration === summary.run_duration_ms;
        const outcome = isError ? 'error'
          : trace.kind === 'non_execution' || trace.nodes.length === 0 ? 'no_data'
            : confirmedSuccess ? 'success' : 'unconfirmed';
        const statusBadge = _aaReadableUi({ language: this._lang }).statusHtml(outcome);
        const stepsHtml = this._renderTimelineSteps(trace);
        timelineBody = `${this._renderTimelineComparison()}
          <div class="tl-meta-row">
            ${statusBadge}
            ${startDate && Number.isFinite(startDate.getTime()) ? `<span>${_esc(this._formatDateTime(startDate))}</span>` : ''}
            ${totalDuration !== null ? `<span>${aaDuration(totalDuration, this._hass)} ${this._lang === 'pl' ? 'łącznie' : 'total'}</span>`
              : `<span>${trace.run_state === 'running' ? (this._lang === 'pl' ? 'w toku' : 'running')
                : (this._lang === 'pl' ? 'Nie zmierzono' : 'Not measured')}</span>`}
          </div>
          ${stepsHtml ? `<div class="tl-list">${stepsHtml}</div>` : `<div class="empty-state">${this._t.timelineNoTrace}</div>`}`;
      } else {
        timelineBody = `<div class="empty-state">${this._t.timelineSelectPrompt}</div>`;
      }

      // 5.3.1: traces are read by administrators only. A household member gets
      // the reason instead of an automation picker that can only fail.
      if (this._hass?.user?.is_admin === false) activeTabContent = `
        <h2 class="card-title" style="margin-bottom:var(--aa-space-4)">${this._t.timelineTitle}</h2>
        <div class="card empty-state" data-aa-admin-only="timeline" role="note" style="padding:var(--aa-space-4)">${_esc(this._timelineMessage('permission_denied'))} ${_esc(this._lang === 'pl'
          ? 'Pozostałe zakładki pokazują automatyzacje na podstawie ich stanów.'
          : 'The other tabs show your automations from their states.')}</div>
      `;
      else activeTabContent = `
        <h2 class="card-title" style="margin-bottom:var(--aa-space-4)">${this._t.timelineTitle}</h2>
        <div class="tl-select-bar">
          <select id="tl-auto-select" aria-label="${this._lang === 'pl' ? 'Automatyzacja' : 'Automation'}">
            <option value="">— ${this._t.timelineSelectPrompt} —</option>
            ${selectorOptions}
          </select>
        </div>
        ${runControls}
        <div class="card" style="padding:var(--aa-space-4)">${timelineBody}</div>
      `;
    }

    const loadingContent = `
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <div>${this._t.loadingData}</div>
      </div>
    `;

    // The toast overlays the content (absolute), so showing or hiding it never
    // moves anything below.
    const loadingToast = this._loadingPhase ? `
        <div class="loading-toast" role="status">
          <span class="loading-spinner"></span>
          <span>${_esc(this._loadingPhase)}</span>
        </div>
      ` : "";

    // Show content even during loading (progressive rendering), with toast on top
    const hasData = this.automationStats.size > 0;
    const mainContent = (!hasData && this._isLoading)
      ? loadingContent
      : `
        <div class="aa-content">
        ${loadingToast}
        <div class="tab-content active">${activeTabContent}</div>
        </div>
      `;

    const lastUpdatedText = this._formatLastUpdated();
    const template = `
      <style>${HA_AUTOMATION_ANALYZER_BENTO_CSS}${_aaReadableUi({ language: this._lang }).css}
/* Donation footer — diamond top */
.donate-section {  margin: 24px 0 4px; padding: 20px 24px; position: relative; overflow: hidden;  background: linear-gradient(135deg, rgba(99,102,241,0.06), rgba(236,72,153,0.06));  border: 1px solid rgba(99,102,241,0.18); border-radius: var(--bento-radius-md, 18px);  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px;  font-family: 'Inter', -apple-system, sans-serif;}
.donate-section:not([data-source="own-card"])::before {  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;  background: linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899);}

.donate-section h3 {  margin: 0 0 6px; font-size: 16px; font-weight: 700; letter-spacing: -0.02em;  background: linear-gradient(135deg, #6366f1, #ec4899);  -webkit-background-clip: text; background-clip: text; color: transparent;}
.donate-section p { margin: 0; font-size: 13px; line-height: 1.55; color: var(--bento-text-secondary, #57534e); letter-spacing: -0.005em; }

:host(.bento-dark) .donate-section { background: linear-gradient(135deg, rgba(129,140,248,0.10), rgba(244,114,182,0.10)); border-color: rgba(129,140,248,0.25); }
:host(.bento-dark) .donate-section h3 { background: linear-gradient(135deg, #a5b4fc, #f9a8d4); -webkit-background-clip: text; background-clip: text; color: transparent; }
:host(.bento-dark) .donate-section p { color: #d6d3d1; }
@media (max-width: 600px) {  .donate-section { flex-direction: column; text-align: center; padding: 18px; }   }

/* First-run intro banner — premium */
.intro-banner {  position: relative; padding: 18px 52px 18px 22px; margin: 0 0 18px;  background: linear-gradient(135deg, rgba(99,102,241,0.08), rgba(236,72,153,0.06));  border: 1px solid rgba(99,102,241,0.20);  border-radius: var(--bento-radius-sm, 12px);  font-size: 13px; line-height: 1.55; overflow: hidden;  font-family: 'Inter', sans-serif; letter-spacing: -0.005em;  animation: bentoSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);}
.intro-banner::before {  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;  background: linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899);}
.intro-banner .intro-headline {  font-weight: 700; font-size: 14.5px; margin-bottom: 10px; letter-spacing: -0.02em;  background: linear-gradient(135deg, #6366f1, #ec4899);  -webkit-background-clip: text; background-clip: text; color: transparent;  display: flex; align-items: center; gap: 8px;}
.intro-banner .intro-steps {  margin: 8px 0 0; padding: 0; list-style: none; counter-reset: introstep;}
.intro-banner .intro-steps li {  margin-bottom: 8px; line-height: 1.55; color: var(--bento-text, #0c0a09);  padding-left: 32px; position: relative; counter-increment: introstep;  font-size: 12.5px;}
.intro-banner .intro-steps li::before {  content: counter(introstep); position: absolute; left: 0; top: -1px;  width: 22px; height: 22px; border-radius: 50%;  background: var(--bento-card, #fff); border: 1px solid rgba(99,102,241,0.25);  display: flex; align-items: center; justify-content: center;  font-size: 11px; font-weight: 800; color: #6366f1;  font-family: 'JetBrains Mono', ui-monospace, monospace;  font-feature-settings: 'tnum' 1;}
.intro-banner .intro-dismiss {  position: absolute; top: 12px; right: 14px;  background: var(--bento-card, transparent); border: 1px solid var(--bento-border, transparent);  cursor: pointer; font-size: 14px; line-height: 1;  color: var(--bento-text-secondary, #64748B);  padding: 4px 8px; border-radius: 999px;  transition: all 0.15s ease;}
.intro-banner .intro-dismiss:hover {  background: var(--bento-bg-2, #e7e5e4); color: var(--bento-text, #0c0a09);  transform: rotate(90deg);}
:host(.bento-dark) .intro-banner { background: linear-gradient(135deg, rgba(129,140,248,0.14), rgba(244,114,182,0.10)); border-color: rgba(129,140,248,0.30); }
:host(.bento-dark) .intro-banner .intro-headline { background: linear-gradient(135deg, #a5b4fc, #f9a8d4); -webkit-background-clip: text; background-clip: text; color: transparent; }
:host(.bento-dark) .intro-banner .intro-steps li { color: #fafaf9; }
:host(.bento-dark) .intro-banner .intro-steps li::before { background: #16161f; border-color: rgba(129,140,248,0.35); color: #a5b4fc; }
:host(.bento-dark) .intro-banner .intro-dismiss { background: #16161f; border-color: #27272f; color: #d6d3d1; }
:host(.bento-dark) .intro-banner .intro-dismiss:hover { background: #27272f; color: #fafaf9; }

${styles}
/* === DARK MODE === */
:host(.bento-dark) {
    --bento-bg: var(--primary-background-color, #1a1a2e);
    --bento-card: var(--card-background-color, #16213e);
    --bento-text: var(--primary-text-color, #e2e8f0);
    --bento-text-secondary: var(--secondary-text-color, #94a3b8);
    --bento-border: var(--divider-color, #334155);
    --bento-shadow-sm: 0 1px 3px rgba(0,0,0,0.3);
    --bento-shadow-md: 0 4px 12px rgba(0,0,0,0.4);
  }
:host(.bento-dark) {
    --aa-warn-bg: rgba(245,158,11,0.15); --aa-warn-border: rgba(245,158,11,0.3); --aa-warn-text: #fbbf24;
    --aa-error-bg: rgba(239,68,68,0.15); --aa-error-border: rgba(239,68,68,0.3); --aa-error-text: #f87171;
    --aa-info-bg: rgba(59,130,246,0.15); --aa-info-border: rgba(59,130,246,0.3); --aa-info-text: #60a5fa;
    --aa-stale-bg: rgba(139,92,246,0.15); --aa-stale-border: rgba(139,92,246,0.3); --aa-stale-text: #a78bfa;
  }
:host(.bento-dark) .badge-stale { background: rgba(139,92,246,0.15); color: #a78bfa; }

        /* === MOBILE FIX === */
        @media (max-width: 768px) {
          .tabs { flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; gap: 2px; }
          .tab, .tab-btn, .tab-btn { padding: 6px 10px; font-size: 12px; white-space: nowrap; }
          .card { padding: 14px; }
          .stats { grid-template-columns: repeat(2, 1fr); gap: 8px; }

          .panels { flex-direction: column; }
          .column { min-width: unset; }
          h2 { font-size: 18px; }
          h3 { font-size: 15px; }
          .canvas-wrap { height: 280px; }
          .auto-name { max-width: 180px; }
          .pagination { gap: 6px; }
          .pagination-info { min-width: 100px; font-size: 11px; }
        }
        @media (max-width: 480px) {
          .tabs { gap: 1px; }
          .tab, .tab-btn, .tab-btn { padding: 5px 8px; font-size: 11px; }
          .stats { grid-template-columns: 1fr 1fr; }

          .canvas-wrap { height: 240px; }
          .auto-name { max-width: 140px; font-size: 12px; }
          .pagination { gap: 4px; padding: 8px; flex-direction: column; align-items: stretch; }
          .pagination-btn { padding: 5px 8px; font-size: 11px; }
          .pagination-info { min-width: 100%; text-align: center; font-size: 11px; }
          .page-size-select { font-size: 11px; padding: 4px 24px 4px 6px; }
        }

${_AA_CONTROL_CSS}${_AA_LIST_CSS_V53}${_AA_FILTER_CSS_V531}${_AA_TAB_ROW_CSS}${_AA_KIT_CSS_V535}${_AA_READABLE_CSS_V536}
</style>
      ${this._layout?.show_help === false ? '' : _renderLocalIntro(this._lang)}
      
      <div class="card">
        ${this._messageHtml(this.currentTab === 'optimization' ? disabledShown : [])}${this._integrationHtml()}
        ${this._layout?.show_header === false ? '' : `<div class="header">
          <div class="header-left">
            ${this._aaShowTitleV531() ? `<h1>${_esc(this.config.title || '')}</h1>` : ''}
            <p class="subtitle">
              <span data-aa-last-updated>${this._t.lastUpdated}${_AA_LAST_UPDATED_MARK}</span>
              <span>\u2022</span>
              <span>${stats.total} ${aaPluralPick(this._t.automationsCount, stats.total, this._lang)}</span>
            </p>
          </div>
        
        </div>`}
        ${!this._traceNoticeDismissed && this._layout?.show_help !== false && this._hass?.user?.is_admin === true ? `
        <div class="trace-notice-global" id="trace-storage-notice">
          <span class="trace-notice-icon">\u{1f4a1}</span>
          <div>
            ${this._t.tracesNotice}
            <div class="detail">${this._t.tracesNoticeDetail}</div>
          </div>
          <button class="trace-notice-dismiss" id="dismiss-trace-notice" title="${this._t.closeButton}" aria-label="${this._t.closeButton}">\u00d7</button>
        </div>
        ` : ""}
        <div class="tabs">
          ${this._aaTabButtonsV53(allAutos.length)}
        </div>
        ${mainContent}
      </div>
      ${this._hass?.user?.is_admin === true && this.config?.show_support !== false && !_localSupportDismissed() ? _renderLocalSupport(this._lang) : ''}
    `;

    if (options.onlyIfChanged === true && template === this._aaRenderedTemplateV52) {
      const lastUpdated = this.shadowRoot.querySelector('[data-aa-last-updated]');
      if (lastUpdated) lastUpdated.textContent = `${this._t.lastUpdated}${lastUpdatedText}`;
      return;
    }
    const markup = template.replace(_AA_LAST_UPDATED_MARK, () => lastUpdatedText);
    // A background refresh whose result differs only in text (relative times,
    // counts) patches those text nodes: no node is recreated, so nothing
    // flickers, animations do not replay and focus, scroll and charts stay.
    if (options.onlyIfChanged === true && this._aaPatchTextV53(markup, exportContainer)) {
      this._aaRenderedTemplateV52 = template;
      if (!this._isLoading) this._drawCharts();
      return;
    }
    // Keep each live chart's canvas container when the new markup has the same
    // canvas: the chart is then updated in place instead of being recreated.
    const liveCharts = new Map();
    for (const [key, chart] of Object.entries(this._charts)) {
      const canvas = chart?.canvas, wrap = canvas?.parentNode;
      if (canvas?.id && wrap?.classList?.contains('canvas-wrap') && this.shadowRoot.contains(wrap)) liveCharts.set(key, { canvas, wrap });
      else this._destroyChart(key); // Release observers and canvas references before replacing their DOM.
    }

    if (exportContainer) {
      const fragment = this.ownerDocument.createElement('template');
      fragment.innerHTML = markup;
      for (const child of Array.from(this.shadowRoot.childNodes)) {
        if (child !== exportContainer) child.remove();
      }
      this.shadowRoot.insertBefore(fragment.content, exportContainer);
    } else this.shadowRoot.innerHTML = markup;
    this._aaRenderedTemplateV52 = template;
    this._syncPanelToolbarV531();
    for (const [key, { canvas, wrap }] of liveCharts) {
      const fresh = this.shadowRoot.getElementById(canvas.id);
      const freshWrap = fresh?.parentNode;
      if (fresh && freshWrap?.classList?.contains('canvas-wrap') && freshWrap.className === wrap.className) {
        for (const name of ['role', 'aria-label']) {
          const value = fresh.getAttribute(name);
          if (value === null) canvas.removeAttribute(name); else canvas.setAttribute(name, value);
        }
        freshWrap.replaceWith(wrap);
      } else this._destroyChart(key);
    }

    if (exportContainer) {
      exportFocus?.focus({ preventScroll: true });
      if (exportSelection) exportFocus.setSelectionRange(...exportSelection);
    }
    if (listScroll != null && this.shadowRoot.querySelector('.auto-list-full')) this.shadowRoot.querySelector('.auto-list-full').scrollTop = listScroll;
    if (tabScroll != null && this.shadowRoot.querySelector('.tabs')) this.shadowRoot.querySelector('.tabs').scrollLeft = tabScroll;
    if (stableControlId) {
      const control = this.shadowRoot.getElementById(stableControlId);
      control?.focus({ preventScroll: true });
      if (stableSelection && control) control.setSelectionRange(...stableSelection);
    }
    _bindLocalIntroDismiss(this.shadowRoot, change => this._watchMoveV536(change));
    _bindLocalSupportDismiss(this.shadowRoot);
    this._setupEventListeners();
    this._setupPaginationListeners();
    this._setupChartControlsV3();
    if (comparisonFocus) this.shadowRoot.getElementById('tl-comparison-result')?.focus({ preventScroll: true });
    if (timelineFocus) {
      // Read the current focus on every render, including completion of an async request.
      const replacement = this.shadowRoot.getElementById(timelineFocus);
      const fallbackId = timelineFocus === 'tl-runs-prev' ? 'tl-runs-next'
        : timelineFocus === 'tl-runs-next' ? 'tl-runs-prev' : null;
      const fallback = fallbackId && this.shadowRoot.getElementById(fallbackId);
      const target = replacement && !replacement.disabled ? replacement
        : fallback && !fallback.disabled ? fallback : null;
      target?.focus({ preventScroll: true });
    }
    if (chartFocus) {
      const section = Array.from(this.shadowRoot.querySelectorAll('[data-aa-chart]')).find(node => node.dataset.aaChart === chartFocus.key);
      const control = Array.from(section?.querySelectorAll('[data-aa-chart-control]') || []).find(node => node.dataset.aaChartControl === chartFocus.control);
      control?.focus({ preventScroll: true });
    }
    _aaBindNavigation(this, navigationFocus);
    if (paginationFocus) {
      const controls = Array.from(this.shadowRoot.querySelectorAll('.pagination-btn,.page-size-select'))
        .filter(control => control.dataset.pageTab === paginationFocus.tab);
      const replacement = controls.find(control => control.dataset.pageDirection === paginationFocus.direction && !control.disabled)
        || controls.find(control => control.matches('.page-size-select'));
      replacement?.focus({ preventScroll: true });
    }
    if (!this._isLoading) {
      this._drawCharts();
    }
  }

  _paginateItems(items, tabName) {
    if (!this._currentPage[tabName]) this._currentPage[tabName] = 1;
    // A page past the end (fewer items since the last render) shows the last page.
    this._currentPage[tabName] = Math.min(this._currentPage[tabName], Math.max(1, Math.ceil(items.length / this._pageSize)));
    const start = (this._currentPage[tabName] - 1) * this._pageSize;
    return items.slice(start, start + this._pageSize);
  }

  // 5.3.5: a household member cannot load trace statistics, so the empty
  // states name who can see them instead of asking for an action.
  _aaTraceEmptyV535(text) {
    if (this._hass?.user?.is_admin !== true) return this._t.traceStatsAdminOnlyEmpty;
    // What the last read said, not a request to do again what was just done (5.3.6).
    const capability = this._traceStatsCapability;
    return !capability || capability.status === 'available' ? text : capability.status === 'no_data' ? this._t.traceStatsNoData
      : this._timelineMessage(capability.status, capability.evidence?.error_code);
  }

  _renderPagination(tabName, totalItems) {
    // 5.3.5: no page row when every page size shows all items on one page.
    if (totalItems <= 10) return '';
    if (!this._currentPage[tabName]) this._currentPage[tabName] = 1;
    const pageSize = this._pageSize;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const page = Math.min(this._currentPage[tabName], totalPages);
    this._currentPage[tabName] = page;
    return `
      <div class="pagination">
        <div class="pagination-nav">
        <button class="pagination-btn" data-page-direction="previous" data-page-tab="${tabName}" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>${this._lang === 'pl' ? '‹ Poprzednia' : '‹ Previous'}</button>
        <span class="pagination-info">${page} / ${totalPages} (${totalItems})</span>
        <button class="pagination-btn" data-page-direction="next" data-page-tab="${tabName}" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>${this._lang === 'pl' ? 'Następna ›' : 'Next ›'}</button>
        </div>
        <select class="page-size-select" aria-label="${this._lang === 'pl' ? 'Wyniki na stronie' : 'Results per page'}" data-page-tab="${tabName}" data-action="page-size">
          ${[10,15,25,50].map(s => `<option value="${s}" ${s === pageSize ? 'selected' : ''}>${s}/${this._lang === 'pl' ? 'str.' : 'page'}</option>`).join('')}
        </select>
      </div>`;
  }

  _setupPaginationListeners() {
    if (!this.shadowRoot) return;
    this.shadowRoot.querySelectorAll('.pagination-btn:not([disabled])').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.target.dataset.pageTab;
        const page = parseInt(e.target.dataset.page);
        if (tab && page > 0) {
          this._currentPage[tab] = page;
          this.render();
        }
      });
    });
    this.shadowRoot.querySelectorAll('.page-size-select').forEach(sel => {
      sel.addEventListener('change', (e) => {
        this._pageSize = parseInt(e.target.value);
        // Reset all pages to 1
        Object.keys(this._currentPage).forEach(k => this._currentPage[k] = 1);
        this.render();
      });
    });
  }

  _setupEventListeners() {
    // Tab switching
    this.shadowRoot.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        this.currentTab = e.target.dataset.tab;
        history.replaceState(history.state, '', location.pathname + location.search + '#' + this._toolId + '/' + this.currentTab);
        this.render();
      });
    });

    // Click handlers for automation items (navigate to edit)
    this.shadowRoot.querySelectorAll(".auto-item").forEach(item => {
      item.addEventListener("click", (e) => {
        // A tap on the badge or the button of a row, or between them, is not one on the row.
        if (e.target.closest('.aa-act')) return;
        const automationId = item.dataset.automationId;
        if (automationId && !this._justMoved(e)) this._navigateToAutomation(automationId);
      });
    });

    // Trace notice: local dismiss only.
    const dismissBtn = this.shadowRoot.getElementById("dismiss-trace-notice");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        this._traceNoticeDismissed = true;
        const notice = this.shadowRoot.getElementById("trace-storage-notice");
        if (notice) this._watchMoveV536(() => notice.remove());
      });
    }
    const unavailableToggle = this.shadowRoot.getElementById("aa-unavailable-toggle");
    if (unavailableToggle) {
      unavailableToggle.addEventListener("click", () => {
        this._showOnlyUnavailable = !this._showOnlyUnavailable;
        this.render();
      });
    }
    // Filter, sort, time range controls
    const filterInput = this.shadowRoot.getElementById("aa-filter-input");
    if (filterInput) {
      filterInput.addEventListener("input", (e) => {
        this._filterText = e.target.value;
        this._rerenderContent();
      });
    }
    const sortSelect = this.shadowRoot.getElementById("aa-sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        this._sortBy = e.target.value;
        this._rerenderContent();
      });
    }
    const sortDirBtn = this.shadowRoot.getElementById("aa-sort-dir");
    if (sortDirBtn) {
      sortDirBtn.addEventListener("click", () => {
        this._sortDir = this._sortDir === "desc" ? "asc" : "desc";
        this._rerenderContent();
      });
    }
    const timeRange = this.shadowRoot.getElementById("aa-time-range");
    if (timeRange) {
      timeRange.addEventListener("change", (e) => {
        this._timeRange = e.target.value;
        this._rerenderContent();
      });
    }

    const traceStatsLoad = this.shadowRoot.getElementById('trace-stats-load');
    if (traceStatsLoad) {
      traceStatsLoad.addEventListener('click', () => this._loadTraceStatistics({
        force: true
      }));
    }

    // Click handlers for full automation list items
    this.shadowRoot.querySelectorAll(".auto-item-full").forEach(item => {
      item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); item.click(); }
      });
      item.addEventListener("click", event => {
        const automationId = item.dataset.automationId;
        if (automationId && !this._justMoved(event)) this._navigateToAutomation(automationId);
      });
    });

    // Toggle buttons for disabled automations
    this.shadowRoot.querySelectorAll(".toggle-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const entityId = btn.dataset.entityId;
        const action = btn.dataset.action;
        if (entityId && !this._justMoved(e)) this._toggleAutomation(entityId, action === "enable");
      });
    });

    // Timeline automation selector
    const tlSelect = this.shadowRoot.getElementById("tl-auto-select");
    if (tlSelect) {
      // If we just rendered the timeline tab with a pre-selected automation but no data yet, trigger a fetch
      if (this.currentTab === 'timeline' && !this._suppressTimelineAutoFetch
        && this._selectedTimelineId && !this._timelineData && !this._timelineLoading && !this._timelineError) {
        this._fetchTimeline(this._selectedTimelineId);
      }
      tlSelect.addEventListener("change", (e) => {
        const entityId = e.target.value;
        if (!entityId) {
          this._selectedTimelineId = null;
          this._timelineData = null;
          this._timelineError = null;
          this._resetTimelineRunState();
          this.render();
          return;
        }
        if (entityId === this._selectedTimelineId && this._timelineData) return; // already loaded
        this._selectedTimelineId = entityId;
        this._timelineData = null;
        this._timelineError = null;
        this._resetTimelineRunState();
        this._fetchTimeline(entityId);
      });
    }

    const runSelect = this.shadowRoot.getElementById('tl-run-select');
    if (runSelect) {
      runSelect.addEventListener('change', event => {
        const runId = event.target.value;
        if (runId && runId !== this._timelineSelectedRunId && this._selectedTimelineId) {
          this._fetchTimelineRun(this._selectedTimelineId, runId);
        }
      });
    }
    const baselineSelect = this.shadowRoot.getElementById('tl-baseline-select');
    const compareButton = this.shadowRoot.getElementById('tl-compare-btn');
    if (baselineSelect) {
      baselineSelect.addEventListener('change', event => {
        if (this._timelineCompareLoading) this._abortTimelinePipeline();
        this._setTimelineBaseline(event.target.value || null);
        this.render();
      });
    }
    this.shadowRoot.getElementById('tl-retry')?.addEventListener('click', () => {
      if (this._selectedTimelineId) this._fetchTimeline(this._selectedTimelineId);
    });
    this.shadowRoot.querySelectorAll('[data-aa-close]').forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.aaClose;
      if (id === 'fetch') this._fetchError = null; else this._toggles.delete(id);
      this.render();
      // Closing with the keyboard keeps the focus in the card.
      const next = [...this.shadowRoot.querySelectorAll('.toggle-btn')].find(item => item.dataset.entityId === id) || this._tabControl();
      next?.focus({ preventScroll: true });
    }));
    if (compareButton) compareButton.addEventListener('click', () => this._compareTimelineRuns());
    const exportButton = this.shadowRoot.getElementById('tl-export-btn');
    if (exportButton) exportButton.addEventListener('click', () => this._exportTimelineDiagnostic());
    for (const id of ['tl-runs-prev', 'tl-runs-next']) {
      const button = this.shadowRoot.getElementById(id);
      if (button && !button.disabled) {
        button.addEventListener('click', () => {
          if (this._timelineCompareLoading) this._abortTimelinePipeline();
          this._timelinePageCursor = button.dataset.cursor || null;
          this._setTimelineBaseline(null);
          this.render();
        });
      }
    }
  }

  _rerenderContent() {
    // Re-render without losing focus on filter input
    const hadFocus = this.shadowRoot.activeElement?.id === "aa-filter-input";
    const previousInput = hadFocus ? this.shadowRoot.getElementById("aa-filter-input") : null;
    const selection = previousInput ? [previousInput.selectionStart, previousInput.selectionEnd, previousInput.selectionDirection] : null;
    this.render();
    if (hadFocus) {
      const input = this.shadowRoot.getElementById("aa-filter-input");
      if (input) {
        input.focus({ preventScroll: true });
        if (selection) input.setSelectionRange(...selection);
      }
    }
  }

  async _drawCharts() {
    if (!this.isConnected || this._isLoading) return;
    if (this.currentTab === "optimization") return;
    try {
      if (!await this._loadChartJS()) {
        for (const key of Object.keys(this._aaChartModelsV3 || {})) this._chartFallbackV3(key);
        return;
      }
      if (!this.isConnected) return;
      if (this.currentTab === "overview") {
        this._drawTopAutomationsChart();
      } else if (this.currentTab === "performance") {
        if (this.executionTimes.length > 0) this._drawExecDistChart();
        if (this.triggerTypes.size > 0) this._drawTriggerTypeChart();
        this._drawSparklineChart();
      }
    } catch (_error) {
      console.error('[ha-automation-analyzer] chart_render_failed');
    }
  }

  _destroyChart(key) {
    if (this._charts[key]) {
      this._charts[key].destroy();
      delete this._charts[key];
    }
  }

  // Update a chart whose canvas survived the repaint in place and without
  // animation; otherwise create it (animated only the first time).
  _upsertChartV52(key, canvasId, config) {
    const canvas = this.shadowRoot.getElementById(canvasId);
    const chart = this._charts[key];
    if (chart && canvas && chart.canvas === canvas) {
      chart.data = config.data;
      chart.options = config.options;
      chart.update('none');
      return;
    }
    const recreated = Boolean(chart) || this._aaChartsDrawnV52?.has(key);
    this._destroyChart(key);
    const context = this._chartContextV3(key, canvasId);
    if (!context) return;
    if (recreated) config.options = { ...config.options, animation: false };
    this._charts[key] = new AAChart(context, config);
    (this._aaChartsDrawnV52 ||= new Set()).add(key);
  }

  _chartOptionsV3(key) {
    return { onClick: (_event, elements) => this._chartPickV3(key, elements), responsive: true, maintainAspectRatio: false,
      animation: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? false : undefined };
  }

  _drawTopAutomationsChart() {
    const canvas = this.shadowRoot.getElementById("top-automations-chart");
    if (!canvas || !this._chartJsLoaded || this._traceStatsCapability?.status !== 'available') return;

    const model = this._aaChartModelsV3['top-auto'];
    const data = model.rows;
    if (!data.length) return;
    // 5.3.5: full names; the y axis shortens each to its width with "…" at the end.
    const labels = data.map(row => row.label);
    const values = data.map(row => row.value);
    const chartLabel = model.title;
    const colors = this._getComputedColors();
    this._upsertChartV52('top-auto', 'top-automations-chart', {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: chartLabel,
          data: values,
          backgroundColor: colors.primary,
          borderWidth: 0,
          borderRadius: 4
        }]
      },
      options: {
        ...this._chartOptionsV3('top-auto'),
        indexAxis: "y",
        plugins: {
          legend: { display: false },
          tooltip: {
            ...AA_CHART_TOOLTIP, displayColors: false,
            callbacks: {
              title: (ctx) => data[ctx[0].dataIndex]?.label || "",
              label: (ctx) => `${chartLabel}: ${ctx.parsed.x}`
            }
          }
        },
        scales: {
          x: { display: true, beginAtZero: true, ticks: { color: colors.secondary, font: { size: 12 } }, grid: { display: false }, border: { display: false } },
          y: { display: true, ticks: { color: colors.secondary, font: { size: 12 }, callback: aaAxisLabelCallback }, grid: { display: false }, border: { display: false } }
        }
      }
    });
  }

  _drawExecDistChart() {
    const canvas = this.shadowRoot.getElementById("exec-dist-chart");
    if (!canvas || !this._chartJsLoaded) return;

    const rows = this._aaChartModelsV3['exec-dist'].rows;
    const colors = this._getComputedColors();
    const barColors = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#991b1b"];

    this._upsertChartV52('exec-dist', 'exec-dist-chart', {
      type: "bar",
      data: {
        labels: rows.map(row => row.label),
        datasets: [{
          label: this._t.retainedRuns,
          data: rows.map(row => row.value),
          backgroundColor: barColors,
          borderWidth: 0,
          borderRadius: 4
        }]
      },
      options: {
        ...this._chartOptionsV3('exec-dist'),
        plugins: {
          legend: { display: false },
          tooltip: { ...AA_CHART_TOOLTIP, displayColors: false }
        },
        scales: {
          y: { display: true, beginAtZero: true, ticks: { color: colors.secondary, font: { size: 12 }, stepSize: 1 }, grid: { color: "rgba(0,0,0,0.05)" }, border: { display: false } },
          x: { display: true, ticks: { color: colors.secondary, font: { size: 12 } }, grid: { display: false }, border: { display: false } }
        }
      }
    });
  }

  _drawTriggerTypeChart() {
    const canvas = this.shadowRoot.getElementById("trigger-type-chart");
    if (!canvas || !this._chartJsLoaded) return;

    const data = this._aaChartModelsV3['trigger-type'].rows;
    if (data.length === 0) return;

    const palette = ["#3B82F6","#10B981","#F59E0B","#EF4444","#8B5CF6","#EC4899","#0EA5E9","#14B8A6","#F97316"];
    const colors = this._getComputedColors();

    this._upsertChartV52('trigger-type', 'trigger-type-chart', {
      type: "doughnut",
      data: {
        labels: data.map(d => d.label),
        datasets: [{
          data: data.map(d => d.value),
          backgroundColor: palette.slice(0, data.length),
          borderColor: colors.cardBg,
          borderWidth: 2
        }]
      },
      options: {
        ...this._chartOptionsV3('trigger-type'),
        plugins: {
          legend: { position: "bottom", labels: { color: colors.secondary, font: { size: 12 }, padding: 12, usePointStyle: true } },
          tooltip: { ...AA_CHART_TOOLTIP, callbacks: { label: (ctx) => `${ctx.label}: ${ctx.parsed}` } }
        }
      }
    });
  }

  _drawSparklineChart() {
    const canvas = this.shadowRoot.getElementById("sparkline-chart");
    if (!canvas || !this._chartJsLoaded) return;
    const rows = this._aaChartModelsV3.sparkline.rows;
    if (!rows.length) return;
    const labels = rows.map(row => row.label);
    const dailyData = rows.map(row => row.value);

    const colors = this._getComputedColors();
    this._upsertChartV52('sparkline', 'sparkline-chart', {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: this._lang === 'pl' ? 'Dzienne wykonania' : 'Daily executions',
          data: dailyData,
          borderColor: colors.primary,
          backgroundColor: colors.primary + "18",
          borderWidth: 2,
          fill: true,
          tension: 0.35,
          pointRadius: 3,
          pointBackgroundColor: colors.primary,
          pointBorderColor: colors.cardBg,
          pointBorderWidth: 2,
          pointHoverRadius: 6
        }]
      },
      options: {
        ...this._chartOptionsV3('sparkline'),
        plugins: {
          legend: { display: false },
          tooltip: { ...AA_CHART_TOOLTIP, displayColors: false }
        },
        scales: {
          y: { display: true, beginAtZero: true, ticks: { color: colors.secondary, font: { size: 12 }, stepSize: 1 }, grid: { color: "rgba(0,0,0,0.04)" }, border: { display: false } },
          x: { display: true, ticks: { color: colors.secondary, font: { size: 12 }, maxTicksLimit: 7, callback: (_value, index) => { const date = rows[index]?.id; return date ? date.slice(8) + '.' + date.slice(5, 7) : ''; } }, grid: { display: false }, border: { display: false } }
        }
      }
    });
  }

  static getConfigElement() {
    return document.createElement("ha-automation-analyzer-editor");
  }

  getCardSize() { return AA_LAYOUT_API.cardSize(this._layout || { variant: null }, AA_LAYOUT); }

  getGridOptions() { return AA_LAYOUT_API.cardGridOptions(this._layout || { variant: null }, AA_LAYOUT); }

  _visibleTabs() { return this._layout?.tabs || AA_TABS; }

  _isSmall() { return AA_SMALL_VARIANTS.includes(this._layout?.variant); }

  // Card layout show_title: false (set by the full-card window, whose header
  // carries the title) hides only the title text; the last update and the
  // number of automations stay in the header.
  // The sidebar panel's toolbar (narrow screen) carries the title as well.
  _aaShowTitleV531() { return AA_LAYOUT_API.showTitle(this._raw) && this._panelToolbarShown !== true; }

  // Sidebar panel only (Home Assistant sets panel and narrow on the panel
  // element; cards get neither): on a phone or with the sidebar hidden the
  // panel gets Home Assistant's toolbar with the menu button and the title.
  _syncPanelToolbarV531() {
    if (!this._panel && !this._panelToolbar) return;
    if (!this._panelToolbar) this._panelToolbar = createPanelToolbar();
    const shown = this._panelToolbar.sync(this.shadowRoot, { hass: this._hass, narrow: this._narrow, panel: this._panel,
      title: this._panel?.title || this.config?.title });
    if (this._panelToolbarShown === shown) return;
    this._panelToolbarShown = shown;
    // The card's own heading is left out under the toolbar and comes back without it.
    if (!this._isSmall() && this._hass && this.isConnected && this._aaRenderedTemplateV52) this.render();
  }

  // Administrator only, and only when ha_automation_analyzer.refresh exists.
  // A refresh re-reads counts; it changes nothing, so it needs no confirmation.
  _smallActions() {
    const hass = this._hass;
    if (hass?.user?.is_admin !== true || !hass.services?.[AA_DOMAIN]?.refresh || aaAlone(hass)) return [];
    const pl = this._lang === 'pl';
    return [{ id: 'refresh', label: pl ? 'Odśwież analizę' : 'Refresh analysis', icon: 'mdi:refresh', disabled: !!this._smallRefreshBusy }];
  }

  _smallGesture(which) {
    const descriptor = AA_LAYOUT_API.tapAction(this._layout, which);
    if (descriptor.kind === 'open-full') {
      const title = typeof this._raw?.title === 'string' && this._raw.title.trim() ? this._raw.title : 'Automation Analyzer';
      this._fullDialog = AA_LAYOUT_API.openFullCardDialog(this, AA_TAG, AA_LAYOUT_API.fullConfigFor(this._raw), { hass: this._hass, title, language: this._lang });
      aaOnePress(this._fullDialog);
      return true;
    }
    return AA_LAYOUT_API.fireTapAction(this, descriptor, null);
  }

  _renderSmall() {
    const root = this.shadowRoot;
    if (this._renderedMode !== 'small' || !root.querySelector('[data-aa-small]')) {
      this._unbindSmall?.(); this._unbindSmall = null;
      root.innerHTML = `<style>${AA_LAYOUT_API.layoutCss}${AA_SMALL_CSS}</style><div data-aa-small></div>`;
      this._renderedMode = 'small'; this._lastSmallHtml = null;
    }
    const host = root.querySelector('[data-aa-small]');
    const summary = aaSummary(this._hass, { actions: this._smallActions(), failed: this._smallFailedNow(), config: this._raw });
    const markup = AA_LAYOUT_API.renderSummary(this._layout, summary, _esc);
    const html = `${markup}\u0000${JSON.stringify([summary.detail, summary.parts, summary.short])}`;
    if (html === this._lastSmallHtml) return;
    const active = root.activeElement;
    const focusAction = active?.dataset?.hatAction || this._smallRefocus || null;
    const focusOpen = active?.hasAttribute?.('data-hat-open');
    this._unbindSmall?.();
    this._lastSmallHtml = html;
    host.innerHTML = markup;
    aaDecorateSmall(host, summary, typeof this._layout?.name === 'string' && this._layout.name ? this._layout.name : '', !!this._smallFailed);
    const open = host.querySelector('[data-hat-open]');
    const gesture = which => AA_LAYOUT_API.tapAction(this._layout, which).kind !== 'none' ? () => this._smallGesture(which) : undefined;
    this._unbindSmall = open ? AA_LAYOUT_API.bindCardActions(open, { tap: () => this._smallGesture('tap'), hold: gesture('hold'), doubleTap: gesture('double_tap') }) : null;
    host.querySelectorAll('[data-hat-action]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      if (button.dataset.hatAction === 'refresh') this._smallRefresh();
    }));
    const action = focusAction ? host.querySelector(`[data-hat-action="${focusAction.replace(/[^a-z0-9_]/g, '')}"]`) : null;
    // A busy (disabled) action cannot hold focus; it gets it back when enabled.
    this._smallRefocus = action?.disabled ? focusAction : null;
    const refocus = action && !action.disabled ? action : focusOpen ? open : null;
    refocus?.focus({ preventScroll: true });
  }

  // Why the last refresh failed; over as soon as a newer analysis is there. Any
  // entity of the integration shows one; when the last analysis entity is
  // disabled or unavailable now, the next regular analysis was due by `until`.
  _smallFailedNow() {
    const failed = this._smallFailed;
    if (failed) {
      const marks = aaAnalysisMarks(this._hass), timed = !marks[aaEntities(this._hass)?.lastAnalysis];
      // While every entity of the integration is unavailable nothing newer can arrive.
      const silent = !Object.keys(marks).length
        && (aaEntities(this._hass)?.own || []).some(id => !id.startsWith('button.') && this._hass.states?.[id]);
      if ((timed && !silent && Date.now() >= failed.until) || Object.entries(marks).some(([id, mark]) => failed.marks[id] !== mark)) this._smallFailed = null;
    }
    return this._smallFailed?.code || null;
  }

  async _smallRefresh() {
    const hass = this._hass;
    if (this._smallRefreshBusy || hass?.user?.is_admin !== true || !hass.services?.[AA_DOMAIN]?.refresh) return;
    const owner = hass.user?.id;
    this._smallRefreshBusy = true;
    this._smallFailed = null;
    this._renderSmall();
    let failed = null;
    // The card says itself, in its language, why it failed (no second toast by Home Assistant).
    try { await _aaDeadline(hass.callService(AA_DOMAIN, 'refresh', {}, undefined, false), AA_REFRESH_TIMEOUT_MS); } catch (error) {
      const code = _aaErrorCode(error);
      failed = _aaErrorField(error, 'translation_domain') === AA_DOMAIN && _aaErrorField(error, 'translation_key') === 'not_loaded' ? 'not_loaded'
        : code === 'not_found' ? 'service_not_found' : ['timeout', 'connection_lost', 'unauthorized', 'service_not_found'].includes(code) ? code : 'refresh_failed';
    }
    if (failed === 'not_loaded') await aaRecheckEntry(this);
    // Another person took over meanwhile: the result is not theirs.
    if (this._hass?.user?.id !== owner) return;
    this._smallRefreshBusy = false;
    // Removed or disabled meanwhile: the card goes on without the integration.
    const alone = failed === 'not_loaded' && aaAlone(this._hass);
    if (failed && !alone) {
      this._smallFailed = { code: failed, marks: aaAnalysisMarks(this._hass), until: Date.now() + AA_FAILED_SHOWN_MS };
      if (this._smallFailedTimer) clearTimeout(this._smallFailedTimer);
      this._smallFailedTimer = this.isConnected ? setTimeout(() => {
        this._smallFailedTimer = null;
        if (this.isConnected && this._isSmall()) this._renderSmall();
      }, AA_FAILED_SHOWN_MS) : null;
    }
    if (!this.isConnected || !this._isSmall()) return;
    this._renderSmall();
    if (alone) return;
    const message = !failed ? (this._lang === 'pl' ? 'Analiza automatyzacji odświeżona.' : 'Automation analysis refreshed.')
      : failed === 'not_loaded' ? aaStateText(this._hass, 'not_loaded', this._lang) : aaCodeText(failed, this._lang);
    // Time to read a failure, with Home Assistant's close button; the card keeps it as well.
    this.dispatchEvent(new CustomEvent('hass-notification', { bubbles: true, composed: true,
      detail: failed ? { message, duration: 12000, dismissable: true } : { message } }));
  }

  static getStubConfig() {
    return {
      type: "custom:ha-automation-analyzer",
      title: "Automation Analyzer",
      show_disabled: true,
      auto_refresh: true,
      default_tab: "overview"
    };
  }

  disconnectedCallback() {
    aaForgetCard(this);
    if (this._smallFailedTimer) clearTimeout(this._smallFailedTimer);
    this._smallFailedTimer = null;
    this._unbindSmall?.();
    this._unbindSmall = null;
    this._lastSmallHtml = null;
    this._aaNavObserver?.disconnect();
    this._aaNavObserver = null;
    this._diagnosticDialogV3?.destroy();
    this._diagnosticDialogV3 = null;
    document.removeEventListener('visibilitychange', this._visibilityHandler);
    window.removeEventListener('offline', this._diagnosticNetworkHandlerV3);
    window.removeEventListener('online', this._diagnosticNetworkHandlerV3);
    this._listenDiagnosticConnectionV3(null);
    this._diagnosticPartsV3 = null;
    this._diagnosticBlockedCapabilityV3 = null;
    this._lifecycleEpoch += 1;
    this._invalidateTraceStatistics();
    this._activeLoadToken = null;
    this._abortTimelinePipeline();
    this._pendingLoad = false;
    this._suppressTimelineAutoFetch = false;
    this._loadingInProgress = false;
    this._firstHassRender = false;
    this._lastRenderTime = 0;
    this._timelineLoading = false;
    this._timelineData = null;
    this._timelineError = null;
    this._selectedTimelineId = null;
    this._resetTimelineRunState();
    this._lastHassConnection = null;
    this._lastTraceRole = 'unknown';
    this._lastAutomationSetSignature = '';
    this._aaRenderedTemplateV52 = null;
    this._themeAppliedV52 = false;
    if (this._renderTimer) clearTimeout(this._renderTimer);
    if (this._refreshTimer) clearTimeout(this._refreshTimer);
    this._renderTimer = null;
    this._refreshTimer = null;
    this._renderScheduled = false;
    // Clear all Map objects to prevent memory leaks
    this._configCache.clear();
    this._configCacheAt = 0;
    this._configRetryAt = 0;
    this._configFailures = 0;
    this._forgetToggles();
    if (this._moveTimer) clearTimeout(this._moveTimer);
    this._moveTimer = null;
    this.removeAttribute('data-aa-moved');
    this._integrationShown = null;
    this.automationStats.clear();
    this.triggerTypes.clear();
    this.failedAutomations.clear();
    this._bulkTraces = null;
    // Destroy Chart.js instances
    Object.values(this._charts).forEach(chart => {
      if (chart && typeof chart.destroy === 'function') chart.destroy();
    });
    this._charts = {};
  }

  setActiveTab(tabId) {
    if (!this._visibleTabs().includes(tabId)) return;
    this.currentTab = tabId;
    this.render();
  }
}

Object.defineProperty(HAAutomationAnalyzer, 'traceContract', {
  value: AA_TRACE_CONTRACT,
  enumerable: true,
  configurable: false,
  writable: false
});

AA_LAYOUT_API.registerCardOnce(window, 'ha-automation-analyzer', HAAutomationAnalyzer, {
  type: 'ha-automation-analyzer', name: 'Automation Analyzer', description: 'Analyze automation performance, find issues and optimize',
  preview: false, documentationURL: 'https://github.com/MacSiem/ha-automation-analyzer',
});

// The integration panel must use this bundle even when an older HACS card
// already owns the dashboard element name. Keep that existing card intact.
if (!customElements.get('ha-automation-analyzer-panel')) {
  customElements.define('ha-automation-analyzer-panel', class extends HAAutomationAnalyzer {
    set panel(panel) { this._panel = panel || null; this._syncPanelToolbarV531(); }
    get panel() { return this._panel || null; }
    set narrow(narrow) { this._narrow = narrow === true; this._syncPanelToolbarV531(); }
    get narrow() { return this._narrow === true; }
    set hass(hass) { super.hass = hass; this._syncPanelToolbarV531(); }
    get hass() { return super.hass; }
  });
}

// Visual editor: Home Assistant's own form with the shared layout schema
// (size, title, tabs, appearance, interactions) plus the analyzer options.
// The saved YAML stays minimal; keys the form does not own are kept.
const AA_FORM_DEFAULTS = ['show_header', 'show_help', 'show_support', 'show_icon', 'show_name', 'show_state', 'appearance', 'accent', 'tabs', 'default_tab', 'quick_actions'];
const AA_OPTION_KEYS = ['show_disabled', 'auto_refresh'];
const aaSameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
class HaAutomationAnalyzerEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
  }
  setConfig(config) {
    this._config = config && typeof config === 'object' && !Array.isArray(config) ? { ...config } : {};
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  _language() { return String(this._hass?.language || this._hass?.locale?.language || navigator.language || '').startsWith('pl') ? 'pl' : 'en'; }
  _schema(language) {
    return AA_LAYOUT_API.editorSchema(AA_LAYOUT, { language, config: this._config }).map(item => item.name === 'content_group'
      ? { ...item, schema: [...item.schema, ...AA_OPTION_KEYS.map(name => ({ name, selector: { boolean: {} } }))] } : item);
  }
  // Defaults are shown as values so toggles and lists start in their real state.
  _formData() {
    let normalized = {};
    try { normalized = AA_LAYOUT_API.normalizeCardLayoutConfig(this._config, AA_LAYOUT); } catch (_) { /* invalid YAML keeps its own message */ }
    const data = { ...this._config };
    if (typeof data.title !== 'string') delete data.title;
    for (const key of AA_FORM_DEFAULTS) if (data[key] === undefined && normalized[key] !== undefined) data[key] = normalized[key];
    for (const key of ['tap_target', 'hold_action', 'double_tap_action']) if (data[key] === undefined && typeof normalized[key] === 'string') data[key] = normalized[key];
    for (const key of AA_OPTION_KEYS) if (typeof data[key] !== 'boolean') data[key] = true;
    return data;
  }
  _merge(value) {
    const previous = this._config;
    const config = AA_LAYOUT_API.mergeEditorValue(previous, value, AA_LAYOUT);
    // Keys already in the YAML stay when the form did not change them, so
    // choosing a size and clearing it again restores the YAML exactly.
    for (const [key, item] of Object.entries(previous)) {
      if (!Object.prototype.hasOwnProperty.call(config, key) && aaSameValue(value[key], item)) config[key] = item;
    }
    // Analyzer options default to true: true is written only when the YAML already had it.
    for (const key of AA_OPTION_KEYS) if (config[key] === true && previous[key] !== true) delete config[key];
    return config;
  }
  _render() {
    const language = this._language();
    let form = this.shadowRoot.querySelector('ha-form');
    if (!form) {
      this.shadowRoot.innerHTML = '<style>:host{display:block}</style>';
      form = document.createElement('ha-form');
      form.addEventListener('value-changed', event => {
        event.stopPropagation();
        const config = this._merge(event.detail?.value || {});
        this._config = config;
        this._render();
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: { ...config } }, bubbles: true, composed: true }));
      });
      this.shadowRoot.append(form);
    }
    const pl = language === 'pl';
    const labels = { ...AA_LAYOUT_API.editorLabels(language),
      show_disabled: pl ? 'Uwzględniaj wyłączone automatyzacje w analizie' : 'Include disabled automations in the analysis',
      auto_refresh: pl ? 'Automatycznie odświeżaj kartę po zmianie stanów Home Assistanta' : 'Automatically refresh this card when Home Assistant state changes' };
    form.hass = this._hass;
    form.data = this._formData();
    form.schema = this._schema(language);
    form.computeLabel = item => labels[item.name] ?? item.name;
  }
  connectedCallback() { this._render(); }
}
AA_LAYOUT_API.registerCardOnce(window, 'ha-automation-analyzer-editor', HaAutomationAnalyzerEditor, null);

})();
