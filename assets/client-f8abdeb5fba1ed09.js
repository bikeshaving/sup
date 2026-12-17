function Gn(e){return e!=null&&typeof e.addEventListener=="function"&&typeof e.removeEventListener=="function"&&typeof e.dispatchEvent=="function"}function Z(e,t,n){Object.defineProperty(e,t,{value:n,writable:!1,configurable:!0})}function zn(e){return typeof e=="function"||e!==null&&typeof e=="object"&&typeof e.handleEvent=="function"}function Hn(e){return typeof e=="boolean"?{capture:e}:e??{}}var He=Symbol.for("CustomEventTarget.parent"),ce=Symbol.for("CustomEventTarget.listeners"),he=Symbol.for("CustomEventTarget.delegates"),Ft=Symbol.for("CustomEventTarget.dispatchSelf"),Ce=class{constructor(t=null){this[He]=t,this[ce]=[],this[he]=new Set}addEventListener(t,n,r){if(!zn(n))return;let i=this[ce];r=Hn(r);let o;typeof n=="function"?o=n:o=l=>n.handleEvent(l);let s={type:t,listener:n,callback:o,options:r};if(r.once&&(s.callback=function(){let l=i.indexOf(s);return l!==-1&&i.splice(l,1),o.apply(this,arguments)}),!i.some(l=>s.type===l.type&&s.listener===l.listener&&!s.options.capture==!l.options.capture)){i.push(s);for(let l of this[he])l.addEventListener(t,s.callback,s.options)}}removeEventListener(t,n,r){let i=this[ce];if(i==null||!zn(n))return;let o=Hn(r),s=i.findIndex(a=>a.type===t&&a.listener===n&&!a.options.capture==!o.capture);if(s===-1)return;let l=i[s];i.splice(s,1);for(let a of this[he])a.removeEventListener(l.type,l.callback,l.options)}dispatchEvent(t){let n=[];for(let l=this[He];l;l=l[He])n.push(l);let r=!1,i=!1,o=t.stopPropagation;Z(t,"stopPropagation",()=>(r=!0,o.call(t)));let s=t.stopImmediatePropagation;Z(t,"stopImmediatePropagation",()=>(i=!0,s.call(t))),Z(t,"target",this);try{Z(t,"eventPhase",1);for(let l=n.length-1;l>=0;l--){let a=n[l],c=a[ce];Z(t,"currentTarget",a);for(let u=0;u<c.length;u++){let f=c[u];if(f.type===t.type&&f.options.capture){try{f.callback.call(a,t)}catch(d){console.error(d)}if(i)return!0}}if(r)return!0}{if(Z(t,"eventPhase",2),Z(t,"currentTarget",this),this[Ft](t),i)return!0;let l=this[ce];for(let a=0;a<l.length;a++){let c=l[a];if(c.type===t.type){try{c.callback.call(this,t)}catch(u){console.error(u)}if(i)return!0}}if(r)return!0}if(t.bubbles){Z(t,"eventPhase",3);for(let l=0;l<n.length;l++){let a=n[l];Z(t,"currentTarget",a);let c=a[ce];for(let u=0;u<c.length;u++){let f=c[u];if(f.type===t.type&&!f.options.capture){try{f.callback.call(a,t)}catch(d){console.error(d)}if(i)return!0}}if(r)return!0}}}finally{return Z(t,"eventPhase",0),Z(t,"currentTarget",null),!t.defaultPrevented}}[Ft](t){}};Ce.dispatchEventOnSelf=Ft;function zt(e,t,n=r=>e===r){for(let r=e;r&&n(r);r=r[He])for(let i=0;i<t.length;i++){let o=t[i];if(!(!Gn(o)||r[he].has(o))){r[he].add(o);for(let s of r[ce])o.addEventListener(s.type,s.callback,s.options)}}}function Kn(e,t,n=r=>e===r){for(let r=e;r&&n(r);r=r[He])for(let i=0;i<t.length;i++){let o=t[i];if(!(!Gn(o)||!r[he].has(o))){r[he].delete(o);for(let s of r[ce])o.removeEventListener(s.type,s.callback,s.options)}}}function Ht(e){let t=e[ce],n=e[he];for(let r=0;r<t.length;r++){let i=t[r];for(let o of n)o.removeEventListener(i.type,i.callback,i.options)}t.length=0,n.clear()}var gs=typeof performance<"u"&&typeof performance.mark=="function",qn=!1;function ie(e){qn&&performance.mark("\u2699 "+e)}function H(e){if(qn){let t="\u2699 "+e;try{performance.measure(t,t)}catch{}performance.clearMarks(t)}}function Kt(e){return e===void 0?[]:Array.isArray(e)?e:[e]}function ge(e){return e.length===0?void 0:e.length===1?e[0]:e}function Vn(e){return e==null?[]:Array.isArray(e)?e:typeof e=="string"||typeof e[Symbol.iterator]!="function"?[e]:[...e]}function Xn(e){return e!=null&&typeof e.next=="function"}function A(e){return e!=null&&typeof e.then=="function"}function xi(e){let t=new Set,n={deferreds:t,settled:!1};return Promise.resolve(e).then(r=>{for(let{resolve:i}of t)i(r);t.clear(),n.settled=!0},r=>{for(let{reject:i}of t)i(r);t.clear(),n.settled=!0}),n}var Gt=new WeakMap;function Ge(e){let t;return new Promise((r,i)=>{t={resolve:r,reject:i};for(let o of e){if(!A(o)){Promise.resolve(o).then(r,i);continue}let s=Gt.get(o);s===void 0?(s=xi(o),s.deferreds.add(t),Gt.set(o,s)):s.settled?Promise.resolve(o).then(r,i):s.deferreds.add(t)}}).finally(()=>{for(let r of e)if(A(r)){let i=Gt.get(r);i&&i.deferreds.delete(t)}})}function M(e,...t){let n=Error.stackTraceLimit;Error.stackTraceLimit=50;let r=new Error(e);typeof Error.captureStackTrace=="function"&&Error.captureStackTrace(r,M),Error.stackTraceLimit=n,console.error(r,...t)}var oe=()=>{};function T(e){return typeof e=="function"?e.name||"Anonymous":typeof e=="string"?e:e.description||"Anonymous"}var de="",I=Symbol.for("crank.Portal"),De=Symbol.for("crank.Copy"),me=Symbol.for("crank.Text"),mt=Symbol.for("crank.Raw"),ir=Symbol.for("crank.Element"),Xe=class{constructor(t,n){this.tag=t,this.props=n}};Xe.prototype.$$typeof=ir;function or(e){return e!=null&&e.$$typeof===ir}var Jn=["crank-","c-","$"],Yn=["key","ref","static","copy"];function Y(e,t,...n){t==null&&(t={}),"static"in t&&(M("The `static` prop is deprecated. Use `copy` instead."),t.copy=t.static,delete t.static);for(let r=0;r<Jn.length;r++){let i=Jn[r];for(let o=0;o<Yn.length;o++){let s=Yn[o],l=i+s;if(l in t){let a=s==="static"?"copy":s;M(`The \`${l}\` prop is deprecated. Use \`${a}\` instead.`),t[a]=t[l],delete t[l]}}}return n.length>1?t={...t,children:n}:n.length===1&&(t={...t,children:n[0]}),new Xe(e,t)}function $i(e){if(!or(e))throw new TypeError(`Cannot clone non-element: ${String(e)}`);return new Xe(e.tag,{...e.props})}function Qt(e){if(!(typeof e=="boolean"||e==null)){{if(typeof e=="string"||or(e))return e;if(typeof e[Symbol.iterator]=="function")return Y(de,null,e)}return e.toString()}}var ee=1,G=2,Pe=4,Je=8,L=16,qe=32,Q=64,Zn=128,U=256,P=512,en=1024,Se=2048,Re=4096,Ye=8192,ue=16384,X=32768,Oe=65536,Ke=1<<17,ht=1<<18;function y(e,t){return!!(e.f&t)}function m(e,t,n=!0){n?e.f|=t:e.f&=~t}var se=class{constructor(t){this.f=0,this.el=t,this.ctx=void 0,this.children=void 0,this.fallback=void 0,this.value=void 0,this.oldProps=void 0,this.pendingDiff=void 0,this.onNextDiff=void 0,this.graveyard=void 0,this.lingerers=void 0}};function sr(e){let t=new se(e.el);return t.f=e.f,t.ctx=e.ctx,t.children=e.children,t.fallback=e.fallback,t.value=e.value,t.scope=e.scope,t.oldProps=e.oldProps,t.pendingDiff=e.pendingDiff,t.onNextDiff=e.onNextDiff,t.graveyard=e.graveyard,t.lingerers=e.lingerers,t}function $(e,t=!1,n){return y(e,Q)&&t?e.fallback?$(e.fallback,t,n):void 0:e.fallback&&!y(e,ee)?e.fallback?$(e.fallback,t,n):e.fallback:e.el.tag===I?void 0:e.el.tag===de||typeof e.el.tag=="function"?(n!=null&&e.ctx&&(e.ctx.index=n),ge(fe(e,n))):e.value}function fe(e,t){let n=[],r=e.lingerers,i=e.children,o=Array.isArray(i),s=i===void 0?0:o?i.length:1,l=t;for(let a=0;a<s;a++){if(r!=null&&r[a]!=null){let u=r[a];for(let f of u){let d=$(f,!0,l);if(Array.isArray(d)){for(let p=0;p<d.length;p++)n.push(d[p]);l!=null&&(l+=d.length)}else d&&(n.push(d),l!=null&&l++)}}let c=o?i[a]:i;if(c){let u=$(c,!0,l);if(Array.isArray(u)){for(let f=0;f<u.length;f++)n.push(u[f]);l!=null&&(l+=u.length)}else u&&(n.push(u),l!=null&&l++)}}if(r!=null&&r.length>s)for(let a=s;a<r.length;a++){let c=r[a];if(c!=null)for(let u of c){let f=$(u,!0,l);if(Array.isArray(f)){for(let d=0;d<f.length;d++)n.push(f[d]);l!=null&&(l+=f.length)}else f&&(n.push(f),l!=null&&l++)}}return n}function vt(e){let t,n;return{key:t,ref:t,copy:t,hydrate:t,children:t,...n}=e,n}var Li={create(){throw new Error("adapter must implement create")},adopt(){throw new Error("adapter must implement adopt() for hydration")},scope:({scope:e})=>e,read:e=>e,text:({value:e})=>e,raw:({value:e})=>e,patch:oe,arrange:oe,remove:oe,finalize:oe},yt=class{constructor(t){this.cache=new WeakMap,this.adapter={...Li,...t}}render(t,n,r){let i=Qn(this,r,{children:t,root:n});return er(this.adapter,n,i,t)}hydrate(t,n,r){let i=Qn(this,r,{children:t,root:n,hydrate:!0});return er(this.adapter,n,i,t)}};function Qn(e,t,{children:n,root:r,hydrate:i}){let o,s=t&&t[C];typeof r=="object"&&r!==null&&(o=e.cache.get(r));let l=e.adapter;if(o===void 0)o=new se(Y(I,{children:n,root:r,hydrate:i})),o.value=r,o.ctx=s,o.scope=l.scope({tag:I,tagName:T(I),props:vt(o.el.props),scope:void 0,root:r}),typeof r=="object"&&r!==null&&n!=null&&e.cache.set(r,o);else{if(o.ctx!==s)throw new Error("A previous call to render() was passed a different context");o.el=Y(I,{children:n,root:r,hydrate:i}),typeof r=="object"&&r!==null&&n==null&&e.cache.delete(r)}return o}function er(e,t,n,r){let i="commit ("+T(n.el.tag)+")";ie("diff");let o=et(e,t,n,n.ctx,n.scope,n,r),s=[];return A(o)?o.then(()=>(H("diff"),ie(i),Xt(e,n,n,n.ctx,n.scope,t,0,s,void 0),H(i),s.length>0?Promise.all(s).then(()=>((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(ge(fe(n))))):((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(ge(fe(n)))))):(H("diff"),ie(i),Xt(e,n,n,n.ctx,n.scope,t,0,s,void 0),H(i),s.length>0?Promise.all(s).then(()=>((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(ge(fe(n))))):((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(ge(fe(n)))))}function Ai(e,t,n,r,i,o,s){let l=Qt(s),a=o.children,c,u;if(typeof l=="object"){let f=!1,d=typeof a=="object"?a.el.props.key:void 0,p=l.props.key;if(d!==p&&(typeof a=="object"&&(c=c||[]).push(a),a=void 0),l.tag===De)f=!0;else if(typeof a=="object"&&a.el===l&&y(a,G))f=!0;else{if(a&&a.el.tag===l.tag)a.el=l,l.props.copy&&typeof l.props.copy!="string"&&(f=!0);else if(a){let h=!1;for(let w=a,g=a.fallback;g;w=g,g=g.fallback)if(g.el.tag===l.tag){let k=sr(g);m(k,en),w.fallback=k;let x=a;a=g,a.el=l,a.fallback=x,m(a,ee,!1),h=!0;break}if(!h){let w=a;a=new se(l),a.fallback=w}}else a=new se(l);f&&y(a,G)||l.tag===mt||l.tag===me||(l.tag===de?u=et(e,t,n,r,i,a,a.el.props.children):typeof l.tag=="function"?u=rn(e,t,n,r,i,a):u=lr(e,t,r,i,a))}typeof a=="object"&&(f?(m(a,Pe),u=tn(a)):m(a,Pe,!1))}else typeof l=="string"?typeof a=="object"&&a.el.tag===me?a.el.props.value=l:(typeof a=="object"&&(c=c||[]).push(a),a=new se(Y(me,{value:l}))):(typeof a=="object"&&(c=c||[]).push(a),a=void 0);if(o.children=a,A(u)){let f=u.finally(()=>{if(m(o,ee),c)if(o.graveyard)for(let h=0;h<c.length;h++)o.graveyard.push(c[h]);else o.graveyard=c}),d,p=o.pendingDiff=Ge([f,new Promise(h=>d=h)]);return o.onNextDiff&&o.onNextDiff(p),o.onNextDiff=d,p}else{if(m(o,ee),c)if(o.graveyard)for(let f=0;f<c.length;f++)o.graveyard.push(c[f]);else o.graveyard=c;o.onNextDiff&&(o.onNextDiff(u),o.onNextDiff=void 0),o.pendingDiff=void 0}}function et(e,t,n,r,i,o,s){if(!Array.isArray(s)&&(typeof s!="object"||s===null||typeof s[Symbol.iterator]!="function")&&!Array.isArray(o.children))return Ai(e,t,n,r,i,o,s);let l=Kt(o.children),a=[],c=Vn(s),u=[],f,d,p=!1,h=0,w=l.length,g;for(let k=0,x=c.length;k<x;k++){let b=h>=w?void 0:l[h],R=Qt(c[k]);{let q=typeof b=="object"?b.el.props.key:void 0,W=typeof R=="object"?R.props.key:void 0;if(W!==void 0&&d&&d.has(W)&&(M(`Duplicate key found in <${T(o.el.tag)}>`,W),R=$i(R),W=R.props.key=void 0),q===W)f!==void 0&&W!==void 0&&f.delete(W),h++;else if(f=f||Ti(l,h),W===void 0){for(;b!==void 0&&q!==void 0;)h++,b=l[h],q=typeof b=="object"?b.el.props.key:void 0;h++}else b=f.get(W),b!==void 0&&f.delete(W),(d=d||new Set).add(W)}let V;if(typeof R=="object"){let q=!1;if(R.tag===De)q=!0;else if(typeof b=="object"&&b.el===R&&y(b,G))q=!0;else{if(b&&b.el.tag===R.tag)b.el=R,R.props.copy&&typeof R.props.copy!="string"&&(q=!0);else if(b){let W=!1;for(let Ie=b,re=b.fallback;re;Ie=re,re=re.fallback)if(re.el.tag===R.tag){let pt=sr(re);m(pt,en),Ie.fallback=pt;let jt=b;b=re,b.el=R,b.fallback=jt,m(b,ee,!1),W=!0;break}if(!W){let Ie=b;b=new se(R),b.fallback=Ie}}else b=new se(R);q&&y(b,G)||R.tag===mt||R.tag===me||(R.tag===de?V=et(e,t,n,r,i,b,b.el.props.children):typeof R.tag=="function"?V=rn(e,t,n,r,i,b):V=lr(e,t,r,i,b))}typeof b=="object"&&(q?(m(b,Pe),V=tn(b)):m(b,Pe,!1)),A(V)&&(p=!0)}else typeof R=="string"?typeof b=="object"&&b.el.tag===me?b.el.props.value=R:(typeof b=="object"&&(g=g||[]).push(b),b=new se(Y(me,{value:R}))):(typeof b=="object"&&(g=g||[]).push(b),b=void 0);u[k]=V,a[k]=b}for(;h<w;h++){let k=l[h];typeof k=="object"&&(typeof k.el.props.key>"u"||!d||!d.has(k.el.props.key))&&(g=g||[]).push(k)}if(f!==void 0&&f.size>0){g=g||[];for(let k of f.values())g.push(k)}if(o.children=ge(a),p){let k=Promise.all(u).then(()=>{}).finally(()=>{if(m(o,ee),g)if(o.graveyard)for(let R=0;R<g.length;R++)o.graveyard.push(g[R]);else o.graveyard=g}),x,b=o.pendingDiff=Ge([k,new Promise(R=>x=R)]);return o.onNextDiff&&o.onNextDiff(b),o.onNextDiff=x,b}else{if(m(o,ee),g)if(o.graveyard)for(let k=0;k<g.length;k++)o.graveyard.push(g[k]);else o.graveyard=g;o.onNextDiff&&(o.onNextDiff(u),o.onNextDiff=void 0),o.pendingDiff=void 0}}function tn(e){if(e.ctx&&e.ctx.inflight)return e.ctx.inflight[1];if(e.pendingDiff)return e.pendingDiff}function Ti(e,t){let n=new Map;for(let r=t;r<e.length;r++){let i=e[r];typeof i=="object"&&typeof i.el.props.key<"u"&&n.set(i.el.props.key,i)}return n}function lr(e,t,n,r,i){let o=i.el,s=o.tag;return o.tag===I&&(t=i.value=o.props.root),y(i,G)?r=i.scope:r=i.scope=e.scope({tag:s,tagName:T(s),props:o.props,scope:r,root:t}),et(e,t,i,n,r,i,i.el.props.children)}function Xt(e,t,n,r,i,o,s,l,a){if(y(n,Pe)&&y(n,G))return $(n);let c=n.el,u=c.tag;(typeof u=="function"||u===de||u===I||u===mt||u===me)&&(typeof c.props.copy=="string"&&M(`String copy prop ignored for <${T(u)}>. Use booleans instead.`),typeof c.props.hydrate=="string"&&M(`String hydrate prop ignored for <${T(u)}>. Use booleans instead.`));let f,d;return a&&c.props.hydrate!=null&&!c.props.hydrate&&typeof c.props.hydrate!="string"&&(d=a,a=void 0),typeof u=="function"?(n.ctx.index=s,f=xe(n.ctx,l,a)):(u===de?f=nn(e,t,r,i,o,n,s,l,a):u===me?f=Ni(e,n,c,i,a,o):u===mt?f=_i(e,t,n,i,a,o):f=Ii(e,n,r,o,l,a),n.fallback&&(J(e,t,r,o,n.fallback,!1),n.fallback=void 0)),d&&d.splice(0,f==null?0:Array.isArray(f)?f.length:1),y(n,G)||(m(n,G),typeof u!="function"&&u!==de&&u!==I&&typeof c.props.ref=="function"&&c.props.ref(e.read(f))),f}function nn(e,t,n,r,i,o,s,l,a){let c=[],u=o.children,f=Array.isArray(u),d=u===void 0?0:f?u.length:1;for(let p=0;p<d;p++){let h=f?u[p]:u,w,g=!1;for(;h&&(!y(h,ee)&&h.fallback||y(h,Q));){if(y(h,Q)&&h.ctx.schedule&&((w=w||[]).push(h.ctx.schedule.promise),g=!0),!y(h,ee)&&y(h,G))for(let k of fe(h))e.remove({node:k,parentNode:t.value,isNested:!1,root:i});if(h=h.fallback,w&&g&&h){if(y(h,ee))w=void 0;else{let k=tn(h);w.push(k)}y(h,Zn)?g=!0:(m(h,Zn,!0),g=!1)}}if(w&&w.length>1&&l.push(Ge(w)),h){let k=Xt(e,t,h,n,r,i,s,l,a);if(Array.isArray(k)){for(let x=0;x<k.length;x++)c.push(k[x]);s+=k.length}else k&&(c.push(k),s++)}}if(o.graveyard){for(let p=0;p<o.graveyard.length;p++){let h=o.graveyard[p];J(e,t,n,i,h,!1)}o.graveyard=void 0}return o.lingerers&&(c=fe(o)),c}function Ni(e,t,n,r,i,o){let s=e.text({value:n.props.value,scope:r,oldNode:t.value,hydrationNodes:i,root:o});return t.value=s,s}function _i(e,t,n,r,i,o){if(!n.oldProps||n.oldProps.value!==n.el.props.value){let s=Kt(n.value);for(let l=0;l<s.length;l++){let a=s[l];e.remove({node:a,parentNode:t.value,isNested:!1,root:o})}n.value=e.raw({value:n.el.props.value,scope:r,hydrationNodes:i,root:o})}return n.oldProps=vt(n.el.props),n.value}function Ii(e,t,n,r,i,o){if(y(t,Pe)&&y(t,G))return $(t);let s=t.el.tag,l=vt(t.el.props),a=t.oldProps,c=t.value,u,f=!1;if(a){for(let g in l)l[g]===De&&(l[g]=a[g],(u=u||new Set).add(g));if(typeof t.el.props.copy=="string"){let g=new bt("copy",t.el.props.copy);if(g.include)for(let k of g.props)k in a&&(l[k]=a[k],(u=u||new Set).add(k));else for(let k in a)g.props.has(k)||(l[k]=a[k],(u=u||new Set).add(k));f=g.includes("children")}}let d=t.scope,p,h,w;if(!y(t,G))if(s===I){if(t.el.props.hydrate&&typeof t.el.props.hydrate!="string"&&(p=e.adopt({tag:s,tagName:T(s),node:c,props:l,scope:d,root:r}),p))for(let g=0;g<p.length;g++)e.remove({node:p[g],parentNode:c,isNested:!1,root:r})}else{if(!c&&o){let g=o.shift();if(typeof t.el.props.hydrate=="string")if(w=new bt("hydration",t.el.props.hydrate),w.include){h=new Set(Object.keys(l));for(let k of w.props)h.delete(k)}else h=w.props;if(p=e.adopt({tag:s,tagName:T(s),node:g,props:l,scope:d,root:r}),p){c=g;for(let k=0;k<p.length;k++)e.remove({node:p[k],parentNode:c,isNested:!1,root:r})}}c||(c=e.create({tag:s,tagName:T(s),props:l,scope:d,root:r})),t.value=c}if(s!==I&&e.patch({tag:s,tagName:T(s),node:c,props:l,oldProps:a,scope:d,root:r,copyProps:u,isHydrating:!!p,quietProps:h}),!f){let g=nn(e,t,n,d,s===I?c:r,t,0,i,w&&!w.includes("children")?void 0:p);e.arrange({tag:s,tagName:T(s),node:c,props:l,children:g,oldProps:a,scope:d,root:r})}if(t.oldProps=l,s===I){cr(e,t.value);return}return c}var bt=class{constructor(t,n){this.include=!0,this.props=new Set;let r=!0,i=!0,o=n.split(/[,\s]+/);for(let s=0;s<o.length;s++){let l=o[s].trim();if(l)l.startsWith("!")?(r=!1,this.props.add(l.slice(1))):(i=!1,this.props.add(l));else continue}!i&&!r?(M(`Invalid ${t} prop "${n}".
Use prop or !prop but not both.`),this.include=!0,this.props.clear()):this.include=r}includes(t){return this.include?this.props.has(t):!this.props.has(t)}};function Ci(e,t){for(let n=t;n!==void 0;n=n.parent)if(n===e)return!0;return!1}var ar={};function cr(e,t,n){t!=null&&e.finalize(t),(typeof t!="object"||t===null)&&(t=ar);let r=Ve.get(t);if(r){let i=new Map;for(let[o,s]of r)(y(o.ret,Q)||n&&!Ci(n,o))&&(r.delete(o),i.set(o,s));i.size?Ve.set(t,i):Ve.delete(t);for(let[o,s]of r){let l=e.read($(o.ret));for(let a of s)a(l)}}}function J(e,t,n,r,i,o){if(i.fallback&&(J(e,t,n,r,i.fallback,o),i.fallback=void 0),!y(i,en)){if(i.lingerers){for(let s=0;s<i.lingerers.length;s++){let l=i.lingerers[s];if(l)for(let a of l)J(e,t,n,r,a,o)}i.lingerers=void 0}typeof i.el.tag=="function"?Oi(i.ctx,o):i.el.tag===de?gt(e,t,n,r,i,o):i.el.tag===I?(gt(e,i,n,i.value,i,!1),i.value!=null&&e.finalize(i.value)):(gt(e,i,n,r,i,!0),y(i,G)&&(n&&Kn(n.ctx,[i.value],s=>s[C].host===t),e.remove({node:i.value,parentNode:t.value,isNested:o,root:r})))}}function gt(e,t,n,r,i,o){if(i.graveyard){for(let l=0;l<i.graveyard.length;l++){let a=i.graveyard[l];J(e,t,n,r,a,o)}i.graveyard=void 0}let s=i.children;if(Array.isArray(s))for(let l=0;l<s.length;l++){let a=s[l];typeof a=="object"&&J(e,t,n,r,a,o)}else s!==void 0&&J(e,t,n,r,s,o)}var qt=new WeakMap,kt=new WeakMap,wt=new WeakMap,Ve=new WeakMap,Jt=class{constructor(t,n,r,i,o,s){this.adapter=t,this.root=n,this.host=r,this.parent=i,this.ctx=new Yt(this),this.scope=o,this.ret=s,this.iterator=void 0,this.inflight=void 0,this.enqueued=void 0,this.onPropsProvided=void 0,this.onPropsRequested=void 0,this.pull=void 0,this.index=0,this.schedule=void 0}},C=Symbol.for("crank.ContextState"),Yt=class extends Ce{constructor(t){super(t.parent?t.parent.ctx:null),this[C]=t}get props(){return this[C].ret.el.props}get value(){return console.warn("Context.value is deprecated."),this[C].adapter.read($(this[C].ret))}get isExecuting(){return y(this[C].ret,L)}get isUnmounted(){return y(this[C].ret,U)}*[Symbol.iterator](){let t=this[C];m(t.ret,Ye);try{for(;!y(t.ret,U)&&!y(t.ret,P);){if(y(t.ret,X))throw new Error(`<${T(t.ret.el.tag)}> context iterated twice without a yield`);m(t.ret,X),yield t.ret.el.props}}finally{m(t.ret,Ye,!1)}}async*[Symbol.asyncIterator](){let t=this[C];m(t.ret,ue);try{for(;!y(t.ret,U)&&!y(t.ret,P);){if(y(t.ret,X))throw new Error(`<${T(t.ret.el.tag)}> context iterated twice without a yield`);if(m(t.ret,X),y(t.ret,Oe))m(t.ret,Oe,!1),yield t.ret.el.props;else{let n=await new Promise(r=>t.onPropsProvided=r);if(y(t.ret,U)||y(t.ret,P))break;yield n}t.onPropsRequested&&(t.onPropsRequested(),t.onPropsRequested=void 0)}}finally{m(t.ret,ue,!1),t.onPropsRequested&&(t.onPropsRequested(),t.onPropsRequested=void 0)}}refresh(t){let n=this[C];if(y(n.ret,U))return M(`Component <${T(n.ret.el.tag)}> is unmounted. Check the isUnmounted property if necessary.`),n.adapter.read($(n.ret));if(y(n.ret,L))return M(`Component <${T(n.ret.el.tag)}> is already executing Check the isExecuting property if necessary.`),n.adapter.read($(n.ret));if(t){let s=t();if(A(s))return Promise.resolve(s).then(()=>y(n.ret,U)?n.adapter.read($(n.ret)):this.refresh())}y(n.ret,Q)&&m(n.ret,Ke);let r="commit ("+T(n.ret.el.tag)+")",i,o=[];try{if(m(n.ret,qe),n.inflight&&m(n.ret,ht),i=ur(n),A(i))return i.then(()=>{ie(r);let l=xe(n,o);return H(r),n.adapter.read(l)}).then(l=>o.length?Promise.all(o).then(()=>n.adapter.read($(n.ret))):l).catch(l=>{let a=Qe(n,l,o);return a?a.then(()=>o.length?Promise.all(o).then(()=>n.adapter.read($(n.ret))):n.adapter.read($(n.ret))):o.length?Promise.all(o).then(()=>n.adapter.read($(n.ret))):n.adapter.read($(n.ret))}).finally(()=>m(n.ret,qe,!1));ie(r);let s=n.adapter.read(xe(n,o));return H(r),o.length?Promise.all(o).then(()=>n.adapter.read($(n.ret))):s}catch(s){let l=Qe(n,s,o);return l?l.then(()=>{if(o.length)return Promise.all(o).then(()=>n.adapter.read($(n.ret)))}).then(()=>n.adapter.read($(n.ret))):o.length?Promise.all(o).then(()=>n.adapter.read($(n.ret))):n.adapter.read($(n.ret))}finally{A(i)||m(n.ret,qe,!1)}}schedule(t){if(!t)return new Promise(i=>this.schedule(i));let n=this[C],r=kt.get(n);r||(r=new Set,kt.set(n,r)),r.add(t)}after(t){if(!t)return new Promise(s=>this.after(s));let n=this[C],r=n.root||ar,i=Ve.get(r);i||(i=new Map,Ve.set(r,i));let o=i.get(n);o||(o=new Set,i.set(n,o)),o.add(t)}flush(t){M("Context.flush() method has been renamed to after()"),this.after(t)}cleanup(t){if(!t)return new Promise(i=>this.cleanup(i));let n=this[C];if(y(n.ret,U)){let i=n.adapter.read($(n.ret));t(i);return}let r=wt.get(n);r||(r=new Set,wt.set(n,r)),r.add(t)}consume(t){for(let n=this[C].parent;n!==void 0;n=n.parent){let r=qt.get(n);if(r&&r.has(t))return r.get(t)}}provide(t,n){let r=this[C],i=qt.get(r);i||(i=new Map,qt.set(r,i)),i.set(t,n)}[Ce.dispatchEventOnSelf](t){let n=this[C],r=n.ret.el.props["on"+t.type];if(typeof r=="function")r(t);else for(let i in n.ret.el.props)i.toLowerCase()==="on"+t.type.toLowerCase()&&(r=n.ret.el.props[i],typeof r=="function"&&r(t))}};function rn(e,t,n,r,i,o){let s;if(o.ctx){if(s=o.ctx,y(s.ret,L)){M(`Component <${T(s.ret.el.tag)}> is already executing`);return}else if(s.schedule)return s.schedule.promise.then(()=>rn(e,t,n,r,i,o))}else s=o.ctx=new Jt(e,t,n,r,i,o);return m(s.ret,Je),ur(s)}function Ee(e,t,n){if(y(e.ret,U)||y(e.ret,P))return;t===void 0&&M(`Component <${T(e.ret.el.tag)}> has ${n?"yielded":"returned"} undefined. If this was intentional, ${n?"yield":"return"} null instead.`);let r;try{m(e.ret,L),r=et(e.adapter,e.root,e.host,e,e.scope,e.ret,Qt(t)),r&&(r=r.catch(i=>Zt(e,i)))}catch(i){r=Zt(e,i)}finally{m(e.ret,L,!1)}return r}function ur(e){if(e.inflight){if(!e.enqueued){let t;e.enqueued=[new Promise(n=>t=n).finally(()=>tr(e)),e.inflight[0].finally(()=>{let[n,r]=nr(e);return t(n),r})]}}else{let[t,n]=nr(e);return t&&(e.inflight=[t.finally(()=>tr(e)),n]),n}return e.enqueued[1]}function tr(e){e.inflight=e.enqueued,e.enqueued=void 0}function nr(e){if(y(e.ret,U))return[void 0,void 0];let t=e.ret,n=!e.iterator,r=T(t.el.tag);if(m(e.ret,ht,!1),n){m(e.ret,L),Ht(e.ctx);let o;try{ie(r),o=t.el.tag.call(e.ctx,t.el.props,e.ctx)}catch(s){throw m(e.ret,P),s}finally{m(e.ret,L,!1)}if(Xn(o))e.iterator=o;else if(A(o)){let s=o instanceof Promise?o:Promise.resolve(o);return s.then(()=>H(r),()=>H(r)),[s.catch(oe),s.then(l=>Ee(e,l,!1),l=>{throw m(e.ret,P),l})]}else return H(r),[void 0,Ee(e,o,!1)]}let i;if(n){try{m(e.ret,L),ie(r),i=e.iterator.next()}catch(o){throw m(e.ret,P),o}finally{m(e.ret,L,!1)}A(i)?m(e.ret,Re):m(e.ret,Se)}if(y(e.ret,Se)){if(n)H(r);else try{m(e.ret,L);let l=e.adapter.read($(e.ret));ie(r),i=e.iterator.next(l),H(r)}catch(l){throw m(e.ret,P),l}finally{m(e.ret,L,!1)}if(A(i))throw new Error("Mixed generator component");y(e.ret,Ye)&&!y(e.ret,X)&&!y(e.ret,U)&&!y(e.ret,Ke)&&M(`Component <${T(e.ret.el.tag)}> yielded/returned more than once in for...of loop`),m(e.ret,X,!1),m(e.ret,Ke,!1),i.done&&(m(e.ret,Se,!1),e.iterator=void 0);let o=Ee(e,i.value,!i.done);return[A(o)?o.catch(oe):void 0,o]}else{if(y(e.ret,ue))return H(r),rr(e,i),[Ze(e),e.pull&&e.pull.diff];{if(Ze(e),!n)try{m(e.ret,L);let a=e.adapter.read($(e.ret));ie(r),i=e.iterator.next(a)}catch(a){throw m(e.ret,P),a}finally{m(e.ret,L,!1)}if(!A(i))throw new Error("Mixed generator component");i.then(()=>H(r),()=>H(r));let o,s=i.then(a=>(y(e.ret,ue)?rr(e,a):y(e.ret,Ye)&&!y(e.ret,X)&&!y(e.ret,U)&&!y(e.ret,Ke)&&M(`Component <${T(e.ret.el.tag)}> yielded/returned more than once in for...of loop`),m(e.ret,X,!1),m(e.ret,Ke,!1),a.done&&(m(e.ret,Re,!1),e.iterator=void 0),y(e.ret,ht)&&!a.done?(m(e.ret,ht,!1),e.enqueued?e.enqueued[1]:void 0):o=Ee(e,a.value,!a.done)),a=>{throw m(e.ret,P),a});return[i.then(()=>o,()=>{}).catch(oe),s]}}}function Ze(e){if(e.onPropsProvided)e.onPropsProvided(e.ret.el.props),e.onPropsProvided=void 0,m(e.ret,Oe,!1);else if(m(e.ret,Oe),y(e.ret,ue))return new Promise(t=>e.onPropsRequested=t);return e.pull&&e.pull.iterationP&&e.pull.iterationP.then(oe,oe)}async function rr(e,t){if(!t||e.pull)return;e.pull={iterationP:void 0,diff:void 0,onChildError:void 0};let n=!1;try{let r;for(;!n;){A(t)&&(e.pull.iterationP=t);let i;e.pull.diff=new Promise(a=>i=a).then(()=>{y(e.ret,Je)||y(e.ret,qe)||xe(e,[])},a=>{if(!(y(e.ret,Je)||y(e.ret,qe))||!y(e.ret,X))return Qe(e,a,[]);throw a});let o;try{o=await t}catch(a){n=!0,m(e.ret,P),m(e.ret,X,!1),i(Promise.reject(a));break}let s;{let a=!0,c=new Promise((u,f)=>{e.ctx.schedule(u),e.pull.onChildError=d=>{if(f(d),a)return r=d,Ze(e),e.pull.diff}});c.catch(oe),s=Object.create(c),s.then=function(u,f){return a=!1,c.then(u,f)},s.catch=function(u){return a=!1,c.catch(u)}}if(r!=null)try{if(m(e.ret,L),typeof e.iterator.throw!="function")throw r;o=await e.iterator.throw(r)}catch(a){n=!0,m(e.ret,P),m(e.ret,X,!1),i(Promise.reject(a));break}finally{r=void 0,m(e.ret,L,!1)}y(e.ret,ue)||m(e.ret,Oe,!1),n=!!o.done;let l;try{A(t)?!y(e.ret,X)&&y(e.ret,Oe)&&y(e.ret,ue)?l=void 0:l=Ee(e,o.value,!o.done):l=void 0}catch(a){i(Promise.reject(a))}finally{i(l),m(e.ret,X,!1)}if(y(e.ret,U)){for(;(!o||!o.done)&&e.iterator&&y(e.ret,ue);)try{m(e.ret,L),o=await e.iterator.next(s)}catch(a){throw m(e.ret,P),a}finally{m(e.ret,L,!1)}if((!o||!o.done)&&e.iterator&&typeof e.iterator.return=="function")try{m(e.ret,L),await e.iterator.return()}catch(a){throw m(e.ret,P),a}finally{m(e.ret,L,!1)}break}else if(y(e.ret,ue)){if(!o.done)try{m(e.ret,L),t=e.iterator.next(s)}finally{m(e.ret,L,!1)}}else break}}finally{n&&(m(e.ret,Re,!1),e.iterator=void 0),e.pull=void 0}}function xe(e,t,n){if(e.schedule)return e.schedule.promise.then(()=>{xe(e,[]),Vt(e)}),$(e.ret);let r=nn(e.adapter,e.host,e,e.scope,e.root,e.ret,e.index,t,n);if(y(e.ret,U))return;zt(e.ctx,r);let i=y(e.ret,Q),o,s=kt.get(e);if(s){kt.delete(e),m(e.ret,Q);let l=e.adapter.read(ge(r));for(let a of s){let c=a(l);A(c)&&(o=o||[]).push(c)}if(o&&!y(e.ret,G)){let a=Promise.all(o).then(()=>{m(e.ret,Q,i),Vt(e),e.ret.fallback&&J(e.adapter,e.host,e.parent,e.root,e.ret.fallback,!1),e.ret.fallback=void 0}),c,u=Ge([a,new Promise(f=>c=f)]).finally(()=>{e.schedule=void 0});e.schedule={promise:u,onAbort:c},t.push(u)}else m(e.ret,Q,i)}else m(e.ret,Q,i);return y(e.ret,Q)||(y(e.ret,Je)||Vt(e),e.ret.fallback&&J(e.adapter,e.host,e.parent,e.root,e.ret.fallback,!1),e.ret.fallback=void 0,m(e.ret,Je,!1)),m(e.ret,G),$(e.ret,!0)}function Pi(e,t){let n=[t];for(;n.length>0;){let r=n.pop();if(r===e)return!0;let i=r!==t&&(typeof r.el.tag=="string"&&r.el.tag!==de||r.el.tag===I);if(r.children&&!i)if(Array.isArray(r.children))for(let o of r.children)o&&n.push(o);else n.push(r.children);r.fallback&&!y(r,ee)&&n.push(r.fallback)}return!1}function Vt(e){let t=fe(e.ret,e.index);zt(e.ctx,t,s=>s[C].host===e.host);let n=e.host,r=e.ret;if(!Pi(r,n)||!y(n,G))return;let i=vt(n.el.props),o=fe(n,0);e.adapter.arrange({tag:n.el.tag,tagName:T(n.el.tag),node:n.value,props:i,oldProps:i,children:o,scope:n.scope,root:e.root}),cr(e.adapter,e.root,e)}async function Oi(e,t){if(y(e.ret,U))return;let n,r=wt.get(e);if(r){let o=e.adapter.read($(e.ret));wt.delete(e);for(let s of r){let l=s(o);A(l)&&(n=n||[]).push(l)}}let i=!1;if(!t&&n){i=!0;let o=e.index,s=e.host.lingerers||(e.host.lingerers=[]),l=s[o];l==null&&(l=new Set,s[o]=l),l.add(e.ret),await Promise.all(n),l.delete(e.ret),l.size===0&&(s[o]=void 0),s.some(Boolean)||(e.host.lingerers=void 0)}if(!y(e.ret,U)&&(m(e.ret,U),e.schedule&&(e.schedule.onAbort(),e.schedule=void 0),Ht(e.ctx),gt(e.adapter,e.host,e,e.root,e.ret,t),i&&e.root!=null&&e.adapter.finalize(e.root),e.iterator)){if(e.pull){Ze(e);return}e.inflight&&await e.inflight[1];let o;if(y(e.ret,Ye))try{m(e.ret,L);let s=e.adapter.read($(e.ret)),l=e.iterator.next(s);if(A(l)){if(!y(e.ret,Re))throw new Error("Mixed generator component");o=await l}else{if(!y(e.ret,Se))throw new Error("Mixed generator component");o=l}}catch(s){throw m(e.ret,P),s}finally{m(e.ret,L,!1)}if((!o||!o.done)&&e.iterator&&typeof e.iterator.return=="function")try{m(e.ret,L);let s=e.iterator.return();if(A(s)){if(!y(e.ret,Re))throw new Error("Mixed generator component");o=await s}else{if(!y(e.ret,Se))throw new Error("Mixed generator component");o=s}}catch(s){throw m(e.ret,P),s}finally{m(e.ret,L,!1)}}}function Zt(e,t){if(!e.iterator)throw t;if(e.pull)return e.pull.onChildError(t),e.pull.diff;if(!e.iterator.throw)throw t;Ze(e);let n;try{m(e.ret,L),n=e.iterator.throw(t)}catch(r){throw m(e.ret,P),r}finally{m(e.ret,L,!1)}return A(n)?n.then(r=>(r.done&&(m(e.ret,Se,!1),m(e.ret,Re,!1),e.iterator=void 0),Ee(e,r.value,!r.done)),r=>{throw m(e.ret,P),r}):(n.done&&(m(e.ret,Se,!1),m(e.ret,Re,!1),e.iterator=void 0),Ee(e,n.value,!n.done))}function Qe(e,t,n){let r=e.parent;if(!r)throw t;let i;try{i=Zt(r,t)}catch(o){return Qe(r,o,n)}if(A(i))return i.then(()=>{xe(r,n)},o=>Qe(r,o,n));xe(r,n)}function on(e){return e.startsWith("--")?e:/^[A-Z]/.test(e)?`-${e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`).slice(1)}`:e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`)}var Di=new Set(["animation-iteration-count","aspect-ratio","border-image-outset","border-image-slice","border-image-width","box-flex","box-flex-group","box-ordinal-group","column-count","columns","flex","flex-grow","flex-positive","flex-shrink","flex-negative","flex-order","fill-opacity","flood-opacity","font-weight","grid-area","grid-column","grid-column-end","grid-column-span","grid-column-start","grid-row","grid-row-end","grid-row-span","grid-row-start","line-clamp","line-height","opacity","order","orphans","scale","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-miterlimit","stroke-opacity","stroke-width","tab-size","widows","z-index","zoom"]),Mi=/^-(?:webkit|moz|ms|o)-/;function fr(e,t){return typeof t=="number"?e.startsWith("--")||Di.has(e.replace(Mi,""))?String(t):`${t}px`:String(t)}var sn={accentHeight:"accent-height",alignmentBaseline:"alignment-baseline",arabicForm:"arabic-form",baselineShift:"baseline-shift",capHeight:"cap-height",clipPath:"clip-path",clipRule:"clip-rule",colorInterpolation:"color-interpolation",colorInterpolationFilters:"color-interpolation-filters",colorProfile:"color-profile",colorRendering:"color-rendering",dominantBaseline:"dominant-baseline",enableBackground:"enable-background",fillOpacity:"fill-opacity",fillRule:"fill-rule",floodColor:"flood-color",floodOpacity:"flood-opacity",fontFamily:"font-family",fontSize:"font-size",fontSizeAdjust:"font-size-adjust",fontStretch:"font-stretch",fontStyle:"font-style",fontVariant:"font-variant",fontWeight:"font-weight",glyphName:"glyph-name",glyphOrientationHorizontal:"glyph-orientation-horizontal",glyphOrientationVertical:"glyph-orientation-vertical",horizAdvX:"horiz-adv-x",horizOriginX:"horiz-origin-x",imageRendering:"image-rendering",letterSpacing:"letter-spacing",lightingColor:"lighting-color",markerEnd:"marker-end",markerMid:"marker-mid",markerStart:"marker-start",overlinePosition:"overline-position",overlineThickness:"overline-thickness",paintOrder:"paint-order",pointerEvents:"pointer-events",renderingIntent:"rendering-intent",shapeRendering:"shape-rendering",stopColor:"stop-color",stopOpacity:"stop-opacity",strikethroughPosition:"strikethrough-position",strikethroughThickness:"strikethrough-thickness",strokeDasharray:"stroke-dasharray",strokeDashoffset:"stroke-dashoffset",strokeLinecap:"stroke-linecap",strokeLinejoin:"stroke-linejoin",strokeMiterlimit:"stroke-miterlimit",strokeOpacity:"stroke-opacity",strokeWidth:"stroke-width",textAnchor:"text-anchor",textDecoration:"text-decoration",textRendering:"text-rendering",transformOrigin:"transform-origin",underlinePosition:"underline-position",underlineThickness:"underline-thickness",unicodeBidi:"unicode-bidi",unicodeRange:"unicode-range",unitsPerEm:"units-per-em",vAlphabetic:"v-alphabetic",vHanging:"v-hanging",vIdeographic:"v-ideographic",vMathematical:"v-mathematical",vectorEffect:"vector-effect",vertAdvY:"vert-adv-y",vertOriginX:"vert-origin-x",vertOriginY:"vert-origin-y",wordSpacing:"word-spacing",writingMode:"writing-mode",xHeight:"x-height",xlinkActuate:"xlink:actuate",xlinkArcrole:"xlink:arcrole",xlinkHref:"xlink:href",xlinkRole:"xlink:role",xlinkShow:"xlink:show",xlinkTitle:"xlink:title",xlinkType:"xlink:type",xmlBase:"xml:base",xmlLang:"xml:lang",xmlSpace:"xml:space",xmlnsXlink:"xmlns:xlink"};var $e="http://www.w3.org/2000/svg",tt="http://www.w3.org/1998/Math/MathML",St=1,ji=3,Bi=9;function Et(e){return e&&e.ownerDocument?e.ownerDocument:e&&e.nodeType===Bi?e:document}var dr=new WeakMap;function Wi(e,t){if(Object.prototype.hasOwnProperty.call(e,t)){let s=Object.getOwnPropertyDescriptor(e,t);return s!=null&&(s.writable===!0||s.set!==void 0)}let n=e.constructor,r=dr.get(n);if(r!==void 0){let s=r.get(t);if(s!==void 0)return s}let i=Object.getPrototypeOf(e);for(;i!==null&&!Object.prototype.hasOwnProperty.call(i,t);)i=Object.getPrototypeOf(i);let o=!1;if(i!==null){let s=Object.getOwnPropertyDescriptor(i,t);o=s!=null&&(s.writable===!0||s.set!==void 0)}return r===void 0&&(r=new Map,dr.set(n,r)),r.set(t,o),o}function F(e,t,n,r,i,o){let s=e,l=o||e;if(!t||!t.has(s))if(n===null||n===!1)console.warn(`Expected "${l}" to be missing but found ${JSON.stringify(r)} while hydrating:`,i);else if(n===!0||n==="")console.warn(`Expected "${l}" to be ${n===!0?"present":'""'} but found ${JSON.stringify(r)} while hydrating:`,i);else{let a=i.ownerDocument.defaultView;if(a&&a.location){let c=a.location.origin;if(new URL(n,c).href===new URL(r,c).href)return}console.warn(`Expected "${l}" to be ${JSON.stringify(n)} but found ${JSON.stringify(r)} while hydrating:`,i)}}function pr(e,t,n,r,i,o,s,l,a,c){if(l!=null&&l.has(t))return;let u=t.indexOf(":");if(u!==-1){let[f,d]=[t.slice(0,u),t.slice(u+1)];switch(f){case"prop":e[d]=n;return;case"attr":if(n==null||n===!1){c&&e.hasAttribute(d)&&F(t,a,n,e.getAttribute(d),e),e.removeAttribute(d);return}else if(n===!0){c&&!e.hasAttribute(d)&&F(t,a,n,null,e),e.setAttribute(d,"");return}typeof n!="string"&&(n=String(n)),c&&e.getAttribute(d)!==n&&F(t,a,n,e.getAttribute(d),e),e.setAttribute(d,n);return}}switch(t){case"style":{let f=e.style;if(n==null||n===!1)c&&f.cssText!==""&&F(t,a,n,f.cssText,e),e.removeAttribute("style");else if(n===!0)c&&f.cssText!==""&&F(t,a,"",f.cssText,e),e.setAttribute("style","");else if(typeof n=="string")f.cssText!==n&&(f.cssText=n);else{if(typeof r=="string"&&(f.cssText=""),r)for(let d in r){if(n&&d in n)continue;let p=on(d);c&&f.getPropertyValue(p)!==""&&F(t,a,null,f.getPropertyValue(p),e,`style.${d}`),f.removeProperty(p)}if(n)for(let d in n){let p=on(d),h=n[d];if(h==null)c&&f.getPropertyValue(p)!==""&&F(t,a,null,f.getPropertyValue(p),e,`style.${d}`),f.removeProperty(p);else{let w=fr(p,h);f.getPropertyValue(p)!==w&&f.setProperty(p,w)}}}break}case"class":case"className":if(t==="className"&&"class"in i)break;if(n===!0)c&&e.getAttribute("class")!==""&&F(t,a,"",e.getAttribute("class"),e),e.setAttribute("class","");else if(n==null)c&&e.hasAttribute("class")&&F(t,a,n,e.getAttribute("class"),e),e.removeAttribute("class");else if(typeof n=="object"){typeof r=="string"&&e.setAttribute("class","");let f=!1,d=c?new Set(Array.from(e.classList)):void 0,p=c?e.getAttribute("class"):void 0;if(r)for(let h in r){if(n&&n[h])continue;let w=h.split(/\s+/).filter(Boolean);e.classList.remove(...w)}if(n)for(let h in n){if(!n[h])continue;let w=h.split(/\s+/).filter(Boolean);e.classList.add(...w);for(let g of w)d&&d.has(g)?d.delete(g):c&&(f=!0)}(f||d&&d.size>0)&&F(t,a,Object.keys(n).filter(h=>n[h]).join(" "),p||"",e)}else!o&&!s?e.className!==n&&(c&&F(t,a,n,e.className,e),e.className=n):e.getAttribute("class")!==n&&(c&&F(t,a,n,e.getAttribute("class"),e),e.setAttribute("class",n));break;case"innerHTML":n!==r&&(c&&F(t,a,n,e.innerHTML,e),e.innerHTML=n);break;case"dangerouslySetInnerHTML":{let f=n&&typeof n=="object"&&"__html"in n?n.__html??"":"",d=r&&typeof r=="object"&&"__html"in r?r.__html??"":"";f!==d&&(e.innerHTML=f);break}case"htmlFor":if("for"in i)break;n==null||n===!1?e.removeAttribute("for"):e.setAttribute("for",String(n===!0?"":n));break;default:{if(t[0]==="o"&&t[1]==="n"&&t[2]===t[2].toUpperCase()&&typeof n=="function"&&(t=t.toLowerCase()),o&&t in sn&&(t=sn[t]),t in e&&!(typeof n=="string"&&typeof e[t]=="boolean")&&Wi(e,t)){let f=e[t],d=n;if((t==="src"||t==="href")&&typeof n=="string"&&typeof f=="string")try{d=new URL(n,e.baseURI).href}catch{}(d!==f||r===void 0)&&(c&&typeof e[t]=="string"&&e[t]!==n&&F(t,a,n,e[t],e),e[t]=n);return}if(n===!0)n="";else if(n==null||n===!1){c&&e.hasAttribute(t)&&F(t,a,n,e.getAttribute(t),e),e.removeAttribute(t);return}else typeof n!="string"&&(n=String(n));e.getAttribute(t)!==n&&(c&&F(t,a,n,e.getAttribute(t),e),e.setAttribute(t,n))}}}var Ui={scope({scope:e,tag:t,props:n,root:r}){switch(t){case I:{let i=r&&r.nodeType===St?r.namespaceURI:null;e=i===$e?$e:i===tt?tt:void 0;break}case"svg":e=$e;break;case"math":e=tt;break;case"foreignObject":e=void 0;break}return n.xmlns||e},create({tag:e,tagName:t,scope:n,root:r}){if(typeof e!="string")throw new Error(`Unknown tag: ${t}`);e.toLowerCase()==="svg"?n=$e:e.toLowerCase()==="math"?n=tt:e==="foreignObject"&&(n=$e);let i=Et(r);return n?i.createElementNS(n,e):i.createElement(e)},adopt({tag:e,tagName:t,node:n,root:r}){if(typeof e!="string"&&e!==I)throw new Error(`Unknown tag: ${t}`);let i=Et(r);if((n===i.body||n===i.head||n===i.documentElement||n===i)&&console.warn(`Hydrating ${n.nodeName.toLowerCase()} is discouraged as it is destructive and may remove unknown nodes.`),n==null||typeof e=="string"&&(n.nodeType!==St||e.toLowerCase()!==n.tagName.toLowerCase())){console.warn(`Expected <${t}> while hydrating but found: `,n);return}return Array.from(n.childNodes)},patch({tag:e,tagName:t,node:n,props:r,oldProps:i,scope:o,copyProps:s,quietProps:l,isHydrating:a}){if(n.nodeType!==St)throw new TypeError(`Cannot patch node: ${String(n)}`);r.class&&r.className&&M(`Both "class" and "className" set in props for <${t}>. Use one or the other.`);let c=n,u=o===$e||e==="foreignObject",f=o===tt;if(i)for(let d in i)d in r||pr(c,d,void 0,i[d],r,u,f,s,l,a);for(let d in r)pr(c,d,r[d],i?i[d]:void 0,r,u,f,s,l,a)},arrange({tag:e,node:t,props:n,children:r}){if(e===I&&(t==null||typeof t.nodeType!="number"))throw new TypeError(`<Portal> root is not a node. Received: ${String(t)}`);if(!("innerHTML"in n)&&!("dangerouslySetInnerHTML"in n)){let i=t.firstChild;for(let o=0;o<r.length;o++){let s=r[o];i===s?i=i.nextSibling:(t.insertBefore(s,i),e!==I&&i&&o+1<r.length&&i!==r[o+1]&&(i=i.nextSibling))}}},remove({node:e,parentNode:t,isNested:n}){!n&&e.parentNode===t&&t.removeChild(e)},text({value:e,oldNode:t,hydrationNodes:n,root:r}){let i=Et(r);if(n!=null){let o=n.shift();if(!o||o.nodeType!==ji)console.warn(`Expected "${e}" while hydrating but found:`,o);else{let s=o.data;if(s.length>e.length){if(s.startsWith(e))return o.data=e,n.unshift(i.createTextNode(s.slice(e.length))),o}else if(s===e)return o;console.warn(`Expected "${e}" while hydrating but found:`,JSON.stringify(s)),t=o}}return t!=null?(t.data!==e&&(t.data=e),t):i.createTextNode(e)},raw({value:e,scope:t,hydrationNodes:n,root:r}){let i;if(typeof e=="string"){let o=Et(r),s=t==null?o.createElement("div"):t===$e?o.createElementNS(t,"svg"):o.createElementNS(t,"math");s.innerHTML=e,i=Array.from(s.childNodes)}else i=e==null?[]:Array.isArray(e)?[...e]:[e];if(n!=null)for(let o=0;o<i.length;o++){let s=i[o],l=n.shift();l&&typeof l=="object"&&typeof l.nodeType=="number"&&s.isEqualNode(l)?i[o]=l:console.warn(`Expected <Raw value="${String(e)}"> while hydrating but found:`,l)}return i.length===0?void 0:i.length===1?i[0]:i}},ln=class extends yt{constructor(){super(Ui)}render(t,n,r){return hr(n),super.render(t,n,r)}hydrate(t,n,r){return hr(n),super.hydrate(t,n,r)}};function hr(e){if(e==null||typeof e=="object"&&typeof e.nodeType!="number")throw new TypeError(`Render root is not a node. Received: ${String(e)}`);if(e.nodeType!==St)throw new TypeError(`Render root must be an element node. Received: ${String(e)}`)}var gr=new ln;var Fi=Object.defineProperty,mr=(e,t)=>{for(var n in t)Fi(e,n,{get:t[n],enumerable:!0})};var zi={};mr(zi,{align:()=>ke,clear:()=>cn,complement:()=>Ki,contains:()=>Hi,difference:()=>rt,expand:()=>te,fill:()=>Gi,interleave:()=>fn,intersection:()=>un,mask:()=>dn,measure:()=>O,pushSegment:()=>S,shrink:()=>j,union:()=>xt});function O(e){let t=0,n=0,r=0;for(let i=0;i<e.length;i++){let o=e[i];t+=o,i%2===0?r+=o:n+=o}return{length:t,includedLength:n,excludedLength:r}}function S(e,t,n){if(t<0)throw new RangeError("Negative length");if(t===0)return;if(!e.length)n?e.push(0,t):e.push(t);else{let r=e.length%2===0;n===r?e[e.length-1]+=t:e.push(t)}}function Hi(e,t){if(t<0)return!1;for(let n=0;n<e.length;n++)if(t-=e[n],t<0)return n%2===1;return!1}function cn(e){let{length:t}=O(e);return t?[t]:[]}function Gi(e){let{length:t}=O(e);return t?[0,t]:[]}function Ki(e){return e[0]===0?e.slice(1):[0,...e]}function ke(e,t){if(O(e).length!==O(t).length)throw new Error("Length mismatch");let n=[];for(let r=0,i=0,o=0,s=0,l=!0,a=!0;r<e.length||i<t.length;){if(o===0){if(r>=e.length)throw new Error("Length mismatch");o=e[r++],l=!l}if(s===0){if(i>=t.length)throw new Error("Size mismatch");s=t[i++],a=!a}o<s?(o&&n.push([o,l,a]),s=s-o,o=0):o>s?(s&&n.push([s,l,a]),o=o-s,s=0):(o&&n.push([o,l,a]),o=s=0)}return n}function xt(e,t){let n=[];for(let[r,i,o]of ke(e,t))S(n,r,i||o);return n}function un(e,t){let n=[];for(let[r,i,o]of ke(e,t))S(n,r,i&&o);return n}function rt(e,t){let n=[];for(let[r,i,o]of ke(e,t))S(n,r,i&&!o);return n}function j(e,t){if(O(e).length!==O(t).length)throw new Error("Length mismatch");let n=[];for(let[r,i,o]of ke(e,t))o||S(n,r,i);return n}function te(e,t){if(O(e).length!==O(t).excludedLength)throw new Error("Length mismatch");let n=[];for(let r=0,i=0,o=0,s=!0,l=!0;i<t.length;i++){let a=t[i];if(l=!l,l)S(n,a,!1);else for(;a;){o===0&&(o=e[r++],s=!s);let c=Math.min(o,a);S(n,c,s),o-=c,a-=c}}return n}function fn(e,t){if(O(e).excludedLength!==O(t).excludedLength)throw new Error("Length mismatch");let n=[],r=[];for(let i=0,o=0,s=0,l=0,a=!0,c=!0;i<e.length||o<t.length;)if(s===0&&i<e.length&&(s=e[i++],a=!a),l===0&&o<t.length&&(l=t[o++],c=!c),a&&c)S(n,s,!0),S(n,l,!1),S(r,s,!1),S(r,l,!0),s=l=0;else if(a)S(n,s,!0),S(r,s,!1),s=0;else if(c)S(n,l,!1),S(r,l,!0),l=0;else{let u=Math.min(s,l);S(n,u,!1),S(r,u,!1),s-=u,l-=u}return[n,r]}function dn(e,t){let n=O(t).length,r=[],i=0,o=0,s=0,l=!1,a=t.length>0?t[0]:0;for(let c=0;c<e.length;c++){let u=e[c];if(c%2===0)S(r,u,!1),i+=u;else{for(;s+a<=i&&o<t.length-1;)s+=a,o++,l=o%2===1,a=t[o];S(r,u,i>0&&i<n&&l&&s<i)}}return r}var Me=class pn{constructor(t){qi(t),this.parts=t}get inserted(){let t="";for(let n=2;n<this.parts.length;n+=3){let r=this.parts[n];t+=r}return t}get deleted(){let t="";for(let n=1;n<this.parts.length;n+=3){let r=this.parts[n];t+=r}return t}operations(){let t=[],n=0;if(this.parts.length===1){let i=this.parts[0];return i>0&&t.push({type:"retain",start:0,end:i}),t}for(let i=0;i<this.parts.length-1;i+=3){let o=this.parts[i],s=this.parts[i+1],l=this.parts[i+2];o>n&&t.push({type:"retain",start:n,end:o}),s&&t.push({type:"delete",start:o,end:o+s.length,value:s}),l&&t.push({type:"insert",start:o,value:l}),n=o+s.length}let r=this.parts[this.parts.length-1];return r>n&&t.push({type:"retain",start:n,end:r}),t}apply(t){let n="",r=0,i=this.operations();for(let o=0;o<i.length;o++){let s=i[o];switch(s.type){case"retain":n+=t.slice(r,r+(s.end-s.start)),r+=s.end-s.start;break;case"delete":r+=s.end-s.start;break;case"insert":n+=s.value;break}}return n}compose(t){let[n,r,i,o]=nt(this),[s,l,a,c]=nt(t);i=te(i,n),a=te(a,i),[i,s]=fn(i,s),a=te(a,s),n=te(n,s);{let h=un(n,a);O(h).includedLength&&(i=j(i,h),r=be(n,r,h),n=j(n,h),c=be(a,c,h),a=j(a,h),s=j(s,h))}let u=xt(n,s),f=yr(n,r,s,l),d=j(xt(i,a),u),p=yr(i,o,a,c);return ye(u,f,d,p).normalize()}invert(){let[t,n,r,i]=nt(this);return r=te(r,t),t=j(t,r),ye(r,i,t,n)}transform(t){let[n,r,i,o]=nt(this),[s,l,a,c]=nt(t),u=dn(n,a),f=dn(s,i),d=O(u).includedLength>0,p=O(f).includedLength>0,h=d?j(n,u):n,w=d?be(n,r,u):r,g=p?j(s,f):s,k=p?be(s,l,f):l,[x,b]=fn(h,g),R=xt(x,b),V=te(i,R),q=te(a,R),W=rt(V,q),Ie=rt(q,V),re=un(i,a),pt=be(i,o,re),jt=be(a,c,re),Un=j(x,q),vi=j(W,q),Ei=j(vi,Un),Fn=j(b,V),Si=j(Ie,V),Ri=j(Si,Fn),Bt=ye(Un,w,Ei,pt).normalize(),Wt=ye(Fn,k,Ri,jt).normalize();if(p){let Ut=be(s,l,rt(s,f)),ze=j(f,te(a,s));Bt=ye(cn(ze),"",ze,Ut).compose(Bt)}if(d){let Ut=be(n,r,rt(n,u)),ze=j(u,te(i,n));Wt=ye(cn(ze),"",ze,Ut).compose(Wt)}return[Bt,Wt]}normalize(){let t=[],n=[],r="",i="",o,s=this.operations();for(let c=0;c<s.length;c++){let u=s[c];switch(u.type){case"insert":{o=u.value;break}case"retain":{o!==void 0&&(S(t,o.length,!0),r+=o,o=void 0),S(t,u.end-u.start,!1),S(n,u.end-u.start,!1);break}case"delete":{let f=u.end-u.start,d=u.value,p=0,h=0;if(o!==void 0){if(o===d)p=d.length;else{p=an(o,d);let w=o.slice(p),g=d.slice(p);h=Rt(w,g)}S(t,p,!1),S(t,o.length-p-h,!0),r+=o.slice(p,o.length-h)}i+=d.slice(p,d.length-h),S(n,p,!1),S(n,f-p-h,!0),S(n,h,!1),S(t,f-p-h,!1),S(t,h,!1),o=void 0;break}}}o!==void 0&&(S(t,o.length,!0),r+=o);let l=ye(t,r,n,i);if(l.parts.length<=1)return l;let a=[];for(let c=0;c<l.parts.length-1;c+=3){let u=l.parts[c],f=l.parts[c+1],d=l.parts[c+2];if(f&&d){let p=an(f,d),h=f.slice(p),w=d.slice(p),g=Rt(h,w);if(p>0||g>0){let k=f.slice(p,f.length-g),x=d.slice(p,d.length-g),b=u+p;(k||x)&&a.push(b,k,x)}else a.push(u,f,d)}else a.push(u,f,d)}return a.push(l.parts[l.parts.length-1]),new pn(a)}hasChangesBetween(t,n){let r=this.operations();for(let i of r)switch(i.type){case"delete":{if(t<=i.start&&i.start<=n||t<=i.end&&i.end<=n)return!0;break}case"insert":{if(t<=i.start&&i.start<=n)return!0;break}}return!1}static builder(t=""){let n=0,r="",i="",o=[],s=[];return{retain(l){return t!=null&&t!==""&&(l=Math.min(t.length-n,l)),l>0&&(n+=l,S(o,l,!1),S(s,l,!1)),this},delete(l){return t!=null&&t!==""&&(l=Math.min(t.length-n,l),i+=t.slice(n,n+l)),n+=l,S(o,l,!1),S(s,l,!0),this},insert(l){return S(o,l.length,!0),r+=l,this},concat(l){let a=l.operations();for(let c of a)switch(c.type){case"delete":this.delete(c.end-c.start);break;case"insert":this.insert(c.value);break;case"retain":this.retain(c.end-c.start);break}if(t!=null&&n>t.length)throw new RangeError("Edit is longer than original value");return this},build(){return t!=null&&n<t.length&&(S(o,t.length-n,!1),S(s,t.length-n,!1)),ye(o,r,s,i)}}}static diff(t,n,r){let i=an(t,n),o=Rt(t,n);return i+o>Math.min(t.length,n.length)&&(r!=null&&r>=0&&(i=Math.min(i,r)),o=Rt(t.slice(i),n.slice(i))),pn.builder(t).retain(i).insert(n.slice(i,n.length-o)).delete(t.length-i-o).retain(o).build()}};function ye(e,t,n,r){if(O(e).includedLength!==t.length)throw new Error("insertSeq and inserted string do not match in length");if(O(n).includedLength!==r.length)throw new Error("deleteSeq and deleted string do not match in length");let i=[],o=0,s=0,l=0,a=-1,c="",u="";function f(){a>=0&&(c||u)&&(i.push(a,c,u),a=-1,c="",u="")}let d=te(n,e);for(let[h,w,g]of ke(d,e)){if(w||g){let k=w?r.slice(s,s+h):"",x=g?t.slice(o,o+h):"";a>=0&&l===a+c.length?(c+=k,u+=x):(f(),a=l,c=k,u=x),w&&(s+=h),g&&(o+=h)}(!g||w)&&(l+=h)}f();let p=O(n).length;return i.push(p),new Me(i)}function an(e,t){let n=0,r=Math.min(e.length,t.length),i=r;for(;n<i;)e.slice(n,i)===t.slice(n,i)?n=i:r=i,i=Math.floor((r-n)/2+n);return i}function Rt(e,t){let n=0,r=Math.min(e.length,t.length),i=r;for(;n<i;)e.slice(e.length-i,e.length-n)===t.slice(t.length-i,t.length-n)?n=i:r=i,i=Math.floor((r-n)/2+n);return i}function nt(e){let t=[],n=[],r="",i="",o=e.operations();for(let s=0;s<o.length;s++){let l=o[s];switch(l.type){case"retain":{let a=l.end-l.start;S(t,a,!1),S(n,a,!1);break}case"delete":{let a=l.end-l.start;S(t,a,!1),S(n,a,!0),i+=l.value;break}case"insert":S(t,l.value.length,!0),r+=l.value;break}}return[t,r,n,i]}function yr(e,t,n,r){let i=0,o=0,s="";for(let[l,a,c]of ke(e,n)){if(a&&c)throw new Error("Overlapping subseqs");a?(s+=t.slice(i,i+l),i+=l):c&&(s+=r.slice(o,o+l),o+=l)}return s}function be(e,t,n){let r=0,i="";for(let[o,s,l]of ke(e,n))if(s)l||(i+=t.slice(r,r+o)),r+=o;else if(l)throw new Error("Non-overlapping subseqs");return i}function qi(e){if(e.length===0)throw new Error("Edit parts cannot be empty");if(e.length!==1&&(e.length-1)%3!==0)throw new Error(`Edit parts length ${e.length} is invalid - must be 1 or (operations * 3 + 1)`);if(e.length===1){if(typeof e[0]!="number")throw new Error("Single-element edit must be a number (final position)");if(e[0]<0)throw new Error("Final position cannot be negative");return}let t=e[e.length-1];if(typeof t!="number")throw new Error("Final position must be a number");if(t<0)throw new Error("Final position cannot be negative");let n=-1;for(let r=0;r<e.length-1;r+=3){let i=e[r],o=e[r+1],s=e[r+2];if(typeof i!="number")throw new Error(`Position at index ${r} must be a number, got ${typeof i}`);if(typeof o!="string")throw new Error(`Deleted at index ${r+1} must be a string, got ${typeof o}`);if(typeof s!="string")throw new Error(`Inserted at index ${r+2} must be a string, got ${typeof s}`);if(i<0)throw new Error(`Position ${i} at index ${r} cannot be negative`);if(i<=n)throw new Error(`Position ${i} at index ${r} must be > previous end position ${n}`);let l=i+o.length,a=r+3;if(a<e.length-1){let c=e[a];if(l>c)throw new Error(`Deletion at position ${i} extends to ${l}, exceeding next position ${c}`)}else if(l>t)throw new Error(`Deletion at position ${i} extends to ${l}, exceeding final position ${t}`);n=l}if(n>t)throw new Error(`Operations extend to position ${n}, exceeding final position ${t}`)}function Vi(e){let t=e.operations();return t.length===1&&t[0].type==="retain"}function br(e){let t=0;for(let n of e.operations())if(n.type!=="retain"&&(t++,t>1))return!0;return!1}var hn=class{current;undoStack;redoStack;constructor(){this.current=void 0,this.undoStack=[],this.redoStack=[]}checkpoint(){this.current&&(this.undoStack.push(this.current),this.current=void 0)}append(e){if(!Vi(e)){if(this.redoStack.length&&(this.redoStack.length=0),this.current){let t=this.current;if(!br(t)&&!br(e)){this.current=t.compose(e);return}else this.checkpoint()}this.current=e}}canUndo(){return!!(this.current||this.undoStack.length)}undo(){this.checkpoint();let e=this.undoStack.pop();if(e)return this.redoStack.push(e),e.invert()}canRedo(){return!!this.redoStack.length}redo(){this.checkpoint();let e=this.redoStack.pop();if(e)return this.undoStack.push(e),e}};var gn=class{nextKey;keys;constructor(){this.nextKey=0,this.keys=new Map}keyAt(e){return this.keys.has(e)||this.keys.set(e,this.nextKey++),this.keys.get(e)}transform(e){let t=e.operations();for(let n=t.length-1;n>=0;n--){let r=t[n];switch(r.type){case"delete":{for(let i=r.start+1;i<=r.end;i++)this.keys.delete(i);this.keys=Xi(this.keys,r.start,r.end-r.start);break}case"insert":{this.keys=Ji(this.keys,r.start,r.value.length);break}}}}};function Xi(e,t,n){let r=new Map;return e.forEach((i,o)=>{o>t?r.set(o-n,i):r.set(o,i)}),r}function Ji(e,t,n){let r=new Map;return e.forEach((i,o)=>{o>=t?r.set(o+n,i):r.set(o,i)}),r}function Yi(e){let t=e.operations(),n=0,r,i;for(let o of t)switch(o.type){case"retain":n+=o.end-o.start;break;case"delete":r===void 0&&(r=n),i=n;break;case"insert":r===void 0&&(r=n),n+=o.value.length,i=n;break}if(r!==void 0)return{start:r,end:i,direction:"none"}}var $t=class{#t;#e;#n;#r;#i;get value(){return this.#t}get history(){return this.#e}get keyer(){return this.#n}get selection(){return this.#r}get source(){return this.#i}constructor(e){this.#t=(e==null?void 0:e.value)??"",this.#e=new hn,this.#n=new gn,this.#r=void 0,this.#i=null}applyEdit(e,t){let n,r=!0;typeof t=="string"?n=t:t&&(n=t.source,r=t.history??!0),e=e.normalize(),this.#t=e.apply(this.#t),this.#n.transform(e),r&&n!=="history"&&this.#e.append(e),this.#r=Yi(e),this.#i=n??null}setValue(e,t){let n=Me.diff(this.#t,e);this.applyEdit(n,t)}undo(){let e=this.#e.undo();return e?(this.applyEdit(e,"history"),!0):!1}redo(){let e=this.#e.redo();return e?(this.applyEdit(e,"history"),!0):!1}canUndo(){return this.#e.canUndo()}canRedo(){return this.#e.canRedo()}checkpoint(){this.#e.checkpoint()}reset(e=""){this.#t=e,this.#e=new hn,this.#n=new gn,this.#r=void 0,this.#i="reset"}};var Ae=Symbol.for("ContentArea._cache"),je=Symbol.for("ContentArea._observer"),Lt=Symbol.for("ContentArea._onselectionchange"),ve=Symbol.for("ContentArea._value"),ne=Symbol.for("ContentArea._selectionRange"),Be=Symbol.for("ContentArea._staleValue"),pe=Symbol.for("ContentArea._slateSelectionRange"),le=Symbol.for("ContentArea._compositionBuffer"),it=Symbol.for("ContentArea._compositionStartValue"),ot=Symbol.for("ContentArea._compositionSelectionRange"),kr=class extends HTMLElement{constructor(){super(),this[Ae]=new Map,this[je]=new MutationObserver(t=>{this[le]&&this[le].push(...t),z(this,t)}),this[Lt]=()=>{this[ne]=Le(this)};let e=()=>{this.isConnected&&z(this)};this.addEventListener("keydown",e,!0),this.addEventListener("beforeinput",e,!0),this[ve]="",this[ne]={start:0,end:0,direction:"none"},this[Be]=void 0,this[pe]=void 0,this[le]=void 0,this[it]=void 0,this[ot]=void 0}connectedCallback(){this[je].observe(this,{subtree:!0,childList:!0,characterData:!0,characterDataOldValue:!0,attributes:!0,attributeOldValue:!0,attributeFilter:["data-content","data-contentbefore","data-contentafter"]}),document.addEventListener("selectionchange",this[Lt],!0),z(this),this[Lt]();let e;this.addEventListener("compositionstart",()=>{clearTimeout(e),e==null&&(this[le]=[],this[it]=this[ve],this[ot]={...this[ne]}),e=void 0});let t=()=>{if(this[le]&&this[le].length>0&&this[it]!==void 0&&this[ot]!==void 0){let n=Me.diff(this[it],this[ve],this[ot].start),r=new vr("contentchange",{detail:{edit:n,source:null,mutations:this[le]}});this.dispatchEvent(r),this[Be]=void 0,this[pe]=void 0}this[le]=void 0,this[it]=void 0,this[ot]=void 0,e=void 0};this.addEventListener("compositionend",()=>{clearTimeout(e),e=setTimeout(t)}),this.addEventListener("blur",()=>{clearTimeout(e),t()}),this.addEventListener("keydown",n=>{n.key==="Escape"&&this[le]&&(clearTimeout(e),t())})}disconnectedCallback(){this[Ae].clear(),this[ve]="",this[je].disconnect(),document&&document.removeEventListener("selectionchange",this[Lt],!0)}get value(){return z(this),this[Be]==null?this[ve]:this[Be]}get selectionStart(){return z(this),(this[pe]||this[ne]).start}set selectionStart(e){z(this);let{end:t,direction:n}=Le(this);At(this,{start:e,end:t,direction:n})}get selectionEnd(){return z(this),(this[pe]||this[ne]).end}set selectionEnd(e){z(this);let{start:t,direction:n}=Le(this);At(this,{start:t,end:e,direction:n})}get selectionDirection(){return z(this),(this[pe]||this[ne]).direction}set selectionDirection(e){z(this);let{start:t,end:n}=Le(this);At(this,{start:t,end:n,direction:e})}getSelectionRange(){return z(this),{...this[pe]||this[ne]}}setSelectionRange(e,t,n="none"){z(this),At(this,{start:e,end:t,direction:n})}indexAt(e,t){return z(this),wn(this,e,t)}nodeOffsetAt(e){return z(this),vn(this,e)}source(e){return z(this,this[je].takeRecords(),e)}},wr=Symbol.for("ContentArea.PreventDefaultSource"),vr=class extends CustomEvent{constructor(e,t){super(e,{bubbles:!0,...t})}preventDefault(){if(this.defaultPrevented)return;super.preventDefault();let e=this.target;e[Be]=e[ve],e[pe]=e[ne];let t=this.detail.mutations;for(let r=t.length-1;r>=0;r--){let i=t[r];switch(i.type){case"childList":{for(let o=0;o<i.addedNodes.length;o++){let s=i.addedNodes[o];s.parentNode&&s.parentNode.removeChild(s)}for(let o=0;o<i.removedNodes.length;o++){let s=i.removedNodes[o];i.target.insertBefore(s,i.nextSibling)}break}case"characterData":{i.oldValue!==null&&(i.target.data=i.oldValue);break}case"attributes":{i.oldValue===null?i.target.removeAttribute(i.attributeName):i.target.setAttribute(i.attributeName,i.oldValue);break}}}let n=e[je].takeRecords();z(e,n,wr)}},we=1,st=2,mn=4,We=8,Tt=16,Zi=class{constructor(e){this.f=0,this.offset=e,this.length=0,this.beforeLength=0,this.afterLength=0}};function z(e,t=e[je].takeRecords(),n=null){if(typeof e!="object"||e[Ae]==null)throw new TypeError("this is not a ContentAreaElement");if(!document.contains(e))throw new Error("ContentArea cannot be read before it is inserted into the DOM");if(!Qi(e,t))return!1;let r=e[ve],i=eo(e,r,e[ne].start);if(e[ve]=i.apply(r),e[ne]=Le(e),n!==wr&&!e[le]){let o=new vr("contentchange",{detail:{edit:i,source:n,mutations:t}});e.dispatchEvent(o),e[Be]=void 0,e[pe]=void 0}return!0}function Qi(e,t){let n=e[Ae];if(!n.get(e))return!0;let r=!1;for(let i=0;i<t.length;i++){let o=t[i];for(let l=0;l<o.addedNodes.length;l++){let a=o.addedNodes[l];yn(a,n)}for(let l=0;l<o.removedNodes.length;l++)yn(o.removedNodes[l],n);let s=o.target;if(s===e){r=!0;continue}else if(!e.contains(s)){yn(s,n);continue}for(;s!==e&&n.has(s);s=s.parentNode){let l=n.get(s);l&&(l.f&=~st),r=!0}}if(r){let i=n.get(e);i.f&=~st}return r}function yn(e,t){let n=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let r=e;r!==null;r=n.nextNode())t.delete(r)}var D=`
`;function eo(e,t,n){var c;let r=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),i=e[Ae],o=[],s,l="";for(let u=e,f=!0,d=0,p=0,h=0,w=!1;;u=r.currentNode){if(f){if(s=i.get(u),s===void 0&&(i.set(u,s=new Zi(0)),no(u)&&(s.f|=mn)),d&&!w&&s.f&mn?(w=!0,d+=D.length,l+=D,s.f&We&&(p+=D.length),s.f|=We):(s.f&We&&(p+=D.length),s.f&=~We),s.f&we){let g=p-h,k=s.offset-g;if(k<0)throw new Error("cache offset error");k>0&&(p+=k)}if(s.offset=d,f=!1,s.f&st)s.length&&(l+=t.slice(p,p+s.length),p+=s.length,d+=s.length,w=t.slice(Math.max(0,p-D.length),p)===D);else if(u.nodeType===Node.TEXT_NODE){let g=u.data;g.length&&(l+=g,d+=g.length,w=g.endsWith(D)),s.f&we&&(p+=s.length)}else if(u.nodeName==="BR")l+=D,d+=D.length,w=!0,s.f&we&&(p+=s.length);else if(u!==e&&u.hasAttribute("data-content")){let g=u.getAttribute("data-content")||"";g.length&&(l+=g,d+=g.length,w=g.endsWith(D)),s.beforeLength=0,s.afterLength=0,s.f&we&&(p+=s.length)}else{let g=u!==e&&((c=u.getAttribute)==null?void 0:c.call(u,"data-contentbefore"))||"";f=!!r.firstChild(),f?(o.push({nodeInfo:s,oldIndexRelative:h}),h=p,s.f&we&&(p+=s.beforeLength),s.beforeLength=g.length,d=g.length,g.length&&(l+=g,w=g.endsWith(D))):(g.length&&(l+=g,d+=g.length,w=g.endsWith(D)),s.f&we&&(p+=s.beforeLength),s.beforeLength=g.length)}}else{if(!o.length)throw new Error("Stack is empty");({nodeInfo:s,oldIndexRelative:h}=o.pop()),d=s.offset+d}if(!f){if(!(s.f&st)){if(u!==e&&u.nodeType===Node.ELEMENT_NODE&&u.nodeName!=="BR"&&!u.hasAttribute("data-content")){let g=u.getAttribute("data-contentafter")||"";g.length&&(l+=g,d+=g.length,w=g.endsWith(D)),s.f&we&&(p+=s.afterLength),s.afterLength=g.length}s.f&Tt&&u.nodeType===Node.ELEMENT_NODE&&!u.hasAttribute("data-content")&&(p+=D.length),!w&&s.f&mn?(l+=D,d+=D.length,w=!0,s.f|=Tt):s.f&=~Tt,s.length=d-s.offset,s.f|=st}if(s.f|=we,f=!!r.nextSibling(),!f){if(r.currentNode===e)break;r.parentNode()}}if(p>t.length)throw new Error("cache length error")}let a=Le(e).start;return Me.diff(t,l,Math.min(n,a))}var to=new Set(["block","flex","grid","flow-root","list-item","table","table-row-group","table-header-group","table-footer-group","table-row","table-caption"]);function no(e){return e.nodeType===Node.ELEMENT_NODE&&to.has(getComputedStyle(e).display.split(" ")[0])}function wn(e,t,n){let r=e[Ae];if(t==null||!e.contains(t))return-1;if(!r.has(t))for(n=0;!r.has(t);)t=t.parentNode;let i;if(t.nodeType===Node.TEXT_NODE){let o=r.get(t);i=n+o.offset,t=t.parentNode}else if(n<=0)i=0;else if(n>=t.childNodes.length){let o=r.get(t);i=o.length-o.afterLength,o.f&Tt&&(i-=D.length)}else{let o=t.childNodes[n];for(;o!==null&&!r.has(o);)o=o.previousSibling;o===null?i=0:(t=o,i=r.get(t).f&We?-D.length:0)}for(;t!==e;t=t.parentNode){let o=r.get(t);i+=o.offset}return i}function vn(e,t){if(t<0)return[null,0];let[n,r]=ro(e,t);return n&&n.nodeName==="BR"?Nt(n):[n,r]}function ro(e,t){let n=e[Ae],r=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let o=e;o!==null;){let s=n.get(o);if(s==null)return Nt(o,t>0);if(s.f&We&&(t-=1),t===s.length&&o.nodeType===Node.TEXT_NODE)return[o,o.data.length];if(t>=s.length){t-=s.length;let l=r.nextSibling();if(l===null)return o===e?[o,bn(o)]:Nt(r.currentNode,!0);o=l}else{if(o.nodeType===Node.ELEMENT_NODE){if(o.hasAttribute("data-content"))return Nt(o,t>0);let a=n.get(o);if(a.beforeLength>0){if(t<a.beforeLength)return[o,0];t-=a.beforeLength}}let l=r.firstChild();if(l===null){let a=o.nodeType===Node.TEXT_NODE?t:Math.min(t>0?1:0,bn(o));return[o,a]}else o=l}}let i=r.currentNode;return[i,bn(i)]}function bn(e){return e.nodeType===Node.TEXT_NODE?e.data.length:e.childNodes.length}function Nt(e,t=!1){let n=e.parentNode;if(n===null)return[null,0];let r=Array.from(n.childNodes).indexOf(e);return t&&r++,[n,r]}function Le(e){let t=document.getSelection();if(!t)return{start:0,end:0,direction:"none"};let{focusNode:n,focusOffset:r,anchorNode:i,anchorOffset:o,isCollapsed:s}=t,l=Math.max(0,wn(e,n,r)),a=s?l:Math.max(0,wn(e,i,o));return{start:Math.min(l,a),end:Math.max(l,a),direction:l<a?"backward":l>a?"forward":"none"}}function At(e,{start:t,end:n,direction:r}){let i=document.getSelection();if(!i)return;t=Math.max(0,t||0),n=Math.max(0,n||0),n<t&&(t=n);let[o,s]=r==="backward"?[t,n]:[n,t];if(o===s){let[l,a]=kn(e,o);i.collapse(l,a)}else{let[l,a]=kn(e,s),[c,u]=kn(e,o);l===null&&c===null?i.collapse(null):l===null?i.collapse(c,u):c===null?i.collapse(l,a):i.setBaseAndExtent(l,a,c,u)}e[ne]=Le(e),e[pe]=void 0}function kn(e,t){let[n,r]=vn(e,t);for(;n===e&&t>0&&!e.isContentEditable;)t--,[n,r]=vn(e,t);return[n,r]}function*io({state:e,children:t}){customElements.get("content-area")||customElements.define("content-area",kr);let n,r,i,o,s=!0,l=()=>{this.dispatchEvent(new Event("statechange",{bubbles:!0}))};this.addEventListener("contentchange",u=>{let{edit:f,source:d}=u.detail;if(d==="render")return;if(s){s=!1;return}r=u.target.getSelectionRange(),u.preventDefault(),e.applyEdit(f),n=r,l()});let a=()=>{o&&o.isConnected&&o.getSelectionRange()};this.addEventListener("keydown",a,{capture:!0}),this.addEventListener("beforeinput",a,{capture:!0}),this.addEventListener("beforeinput",u=>{let{inputType:f}=u;switch(f){case"historyUndo":{u.preventDefault(),e.undo()&&(i=n=e.selection,l());break}case"historyRedo":{u.preventDefault(),e.redo()&&(i=n=e.selection,l());break}}}),this.addEventListener("keydown",u=>{let f=u;if(!(f.metaKey||f.ctrlKey))return;let p=!1;f.key==="z"||f.key==="Z"?(f.preventDefault(),p=f.shiftKey?e.redo():e.undo()):f.key==="y"&&f.ctrlKey&&!f.metaKey&&(f.preventDefault(),p=e.redo()),p&&(i=n=e.selection,l())});let c=()=>{if(!o)return;let u=o.getSelectionRange();n&&(n.start!==u.start||n.end!==u.end)&&e.checkpoint(),n=u};document.addEventListener("selectionchange",c),this.cleanup(()=>{document.removeEventListener("selectionchange",c)});for({state:e,children:t}of this){let u=r??i??(o&&oo(o));r=void 0,i=void 0,this.after(f=>{if(o=f,f.source("render"),u){f.setSelectionRange(u.start,u.end,u.direction);let d=document.getSelection();if(d&&d.focusNode){let p=d.focusNode.nodeType===Node.ELEMENT_NODE?d.focusNode:d.focusNode.parentElement;p&&p.scrollIntoView({block:"nearest",inline:"nearest"})}}}),yield Y("content-area",null,t)}}function oo(e){let t=document.getSelection();if(!t||!t.anchorNode||!t.focusNode||!e.contains(t.anchorNode)||!e.contains(t.focusNode))return;let n=e.indexAt(t.anchorNode,t.anchorOffset),r=e.indexAt(t.focusNode,t.focusOffset);return n===r?{start:n,end:n,direction:"none"}:n<r?{start:n,end:r,direction:"forward"}:{start:r,end:n,direction:"backward"}}var En=io;var Er=new Map;function $r(e,...t){let n=JSON.stringify(e.raw),r=Er.get(n);if(r==null){r=so(e.raw);let s=!1;for(let l=0;l<r.targets.length;l++){let a=r.targets[l];if(a&&a.type==="error"){s=!0;break}}s||Er.set(n,r)}let{element:i,targets:o}=r;for(let s=0;s<t.length;s++){let l=t[s],a=o[s];if(a){if(a.type==="error"){let c=a.message.replace("${}",$n(l));throw new SyntaxError(a.spanIndex!=null&&a.charIndex!=null?B(c,e.raw,a.spanIndex,a.charIndex):c)}a.value=l}}return Tr(i,r.spans)}var Lr=new WeakSet,Sr=new WeakMap,Ue=/((?:\r|\n|\r\n)\s*)|(<!--[\S\s]*?(?:-->|$))|(<\s*(\/{0,2})\s*([-_$\w:]*))/g,Sn=/\s*(?:(\/?\s*>)|(\.\.\.\s*)|(?:([-_$\w:]+)\s*(=)?\s*(?:("(\\"|[\S\s])*?(?:"|$)|'(?:\\'|[\S\s])*?(?:'|$)))?))/g,Rr=/>/g,_t=/[^\\]?'/g,Rn=/[^\\]?"/g,xn=/-->/g;function xr(e,t,n,r,i){if(e.indexOf(":")!==-1&&(e.startsWith(":")||e.endsWith(":")||e.indexOf(":")!==e.lastIndexOf(":")))throw new SyntaxError(B(`Invalid ${t} name \`${e}\``,n,r,i))}function so(e){let t=Ue,n=[],r={type:"element",open:{type:"tag",slash:"",value:""},close:null,props:[],children:[]},i=[],o=!0;for(let l=0;l<e.length;l++){let a=e[l],c=l<e.length-1,u=null;for(let f=0,d=f;f<a.length;f=d){t.lastIndex=f;let p=t.exec(a);switch(d=p?p.index+p[0].length:a.length,t){case Ue:{if(p){let[,h,w,g,k,x]=p;if(f<p.index){let b=a.slice(f,p.index);o&&(b=b.replace(/^\s*/,"")),h&&(a[Math.max(0,p.index-1)]==="\\"?b=b.slice(0,-1):b&&d<a.length&&a[d]!=="<"?b+=h:b=b.replace(/\s*$/,"")),b&&r.children.push({type:"value",value:b})}if(o=!!h,w)d===a.length&&(t=xn);else if(g)if(x&&xr(x,"tag",e,l,p.index),k)if(r.close={type:"tag",slash:k,value:x,spanIndex:l,charIndex:p.index},n.length)d===a.length&&(u=r.close),r=n.pop(),t=Rr;else{if(d!==a.length)throw new SyntaxError(B(`Unmatched closing tag "${x}"`,e,l,p.index));u={type:"error",message:"Unmatched closing tag ${}",value:null,spanIndex:l,charIndex:p.index}}else{let b={type:"element",open:{type:"tag",slash:"",value:x,spanIndex:l,charIndex:p.index},close:null,props:[],children:[]};r.children.push(b),n.push(r),r=b,t=Sn,d===a.length&&(u=r.open)}}else if(f<a.length){let h=a.slice(f);c||(h=h.replace(/\s*$/,"")),h&&r.children.push({type:"value",value:h})}break}case Sn:{if(p){let[,h,w,g,k,x]=p;if(f<p.index)throw new SyntaxError(B(`Unexpected text \`${a.slice(f,p.index).trim()}\``,e,l,f));if(h)h[0]==="/"&&(r=n.pop()),t=Ue;else if(w){let b={type:"value",value:null};if(r.props.push(b),u=b,!(c&&d===a.length))throw new SyntaxError(B('Expression expected after "..."',e,l,p.index))}else if(g){xr(g,"prop",e,l,p.index);let b;if(x==null)if(!k)b={type:"value",value:!0};else{if(d<a.length)throw new SyntaxError(B(`Unexpected text \`${a.slice(d,d+20)}\``,e,l,d));if(b={type:"value",value:null},u=b,!(c&&d===a.length))throw new SyntaxError(B(`Expression expected for prop "${g}"`,e,l,p.index))}else{let V=x[0];b={type:"propString",parts:[]},b.parts.push(x),d===a.length&&(t=V==="'"?_t:Rn)}let R={type:"prop",name:g,value:b};r.props.push(R)}}else if(!c)throw f===a.length?new SyntaxError(B("Expected props but reached end of document",e,l,f)):new SyntaxError(B(`Unexpected text \`${a.slice(f,f+20).trim()}\``,e,l,f));break}case Rr:{if(p){if(f<p.index)throw new SyntaxError(B(`Unexpected text \`${a.slice(f,p.index).trim()}\``,e,l,f));t=Ue}else if(!c)throw new SyntaxError(B(`Unexpected text \`${a.slice(f,f+20).trim()}\``,e,l,f));break}case _t:case Rn:{let h=a.slice(f,d);if(r.props[r.props.length-1].value.parts.push(h),p)t=Sn;else if(!c)throw new SyntaxError(B(`Missing \`${t===_t?"'":'"'}\``,e,l,f));break}case xn:{if(p)t=Ue;else if(!c)throw new SyntaxError(B("Expected `-->` but reached end of template",e,l,f));break}}}if(c){if(u){if(i.push(u),u.type==="error")break;continue}switch(t){case Ue:{let f={type:"value",value:null};r.children.push(f),i.push(f);break}case _t:case Rn:{let f=r.props[r.props.length-1],d={type:"value",value:null};f.value.parts.push(d),i.push(d);break}case xn:i.push(null);break;default:throw new SyntaxError(B("Unexpected expression",e,l,e[l].length))}}else if(u)throw new SyntaxError(B("Expression expected",e,l,e[l].length));o=!1}if(n.length){let l=i.indexOf(r.open);if(l===-1)throw new SyntaxError(B(`Unmatched opening tag "${r.open.value}"`,e,r.open.spanIndex??0,r.open.charIndex??0));i[l]={type:"error",message:"Unmatched opening tag ${}",value:null,spanIndex:r.open.spanIndex,charIndex:r.open.charIndex}}r.children.length===1&&r.children[0].type==="element"&&(r=r.children[0]);let s=new Set;for(let l=0;l<i.length;l++){let a=i[l];a&&s.add(a)}return Ar(r,s),{element:r,targets:i,spans:e}}function Ar(e,t){let n=!t.has(e.open)&&(e.close===null||!t.has(e.close));for(let r=0;r<e.props.length;r++){let i=e.props[r];if(i.type==="value")n=!1;else if(t.has(i)||t.has(i.value))n=!1;else if(i.value.type==="propString")for(let o=0;o<i.value.parts.length;o++){let s=i.value.parts[o];typeof s=="object"&&t.has(s)&&(n=!1)}}for(let r=0;r<e.children.length;r++){let i=e.children[r];i.type==="element"?Ar(i,t)||(n=!1):t.has(i)&&(n=!1)}return n&&Lr.add(e),n}function Tr(e,t){let n=Sr.get(e);if(n)return n;if(e.close!==null&&e.close.slash!=="//"&&e.open.value!==e.close.value){let s=`Unmatched closing tag ${$n(e.close.value)}, expected ${$n(e.open.value)}`;throw new SyntaxError(t&&e.close.spanIndex!=null&&e.close.charIndex!=null?B(s,t,e.close.spanIndex,e.close.charIndex):s)}let r=[];for(let s=0;s<e.children.length;s++){let l=e.children[s];r.push(l.type==="element"?Tr(l,t):l.value)}let i=e.props.length?{}:null;for(let s=0;s<e.props.length;s++){let l=e.props[s];if(l.type==="prop"){let a;if(l.value.type==="value")a=l.value.value;else{let c="";for(let u=0;u<l.value.parts.length;u++){let f=l.value.parts[u];typeof f=="string"?c+=f:typeof f.value!="boolean"&&f.value!=null&&(c+=typeof f.value=="string"?f.value:String(f.value))}a=c.slice(1,-1).replace(/\\x[0-9a-f]{2}|\\u[0-9a-f]{4}|\\u\{[0-9a-f]+\}|\\./gi,u=>{switch(u[1]){case"b":return"\b";case"f":return"\f";case"n":return`
`;case"r":return"\r";case"t":return"	";case"v":return"\v";case"x":return String.fromCharCode(parseInt(u.slice(2),16));case"u":return u[2]==="{"?String.fromCodePoint(parseInt(u.slice(3,-1),16)):String.fromCharCode(parseInt(u.slice(2),16));case"0":return"\0";default:return u.slice(1)}})}i[l.name]=a}else i={...i,...l.value}}let o=Y(e.open.value,i,...r);return Lr.has(e)&&Sr.set(e,o),o}function $n(e){return typeof e=="function"?e.name+"()":typeof e=="string"?`"${e}"`:JSON.stringify(e)}function B(e,t,n,r){let i=t[0];for(let p=1;p<t.length;p++)i+="${}"+t[p];let o=0;for(let p=0;p<n;p++)o+=t[p].length+3;o+=r;let s=i.split(/\n/),l=0,a=o;for(let p=0;p<s.length;p++){if(a<=s[p].length){l=p;break}a-=s[p].length+1}let c=`${e}

`,u=Math.max(0,l-1),f=Math.min(s.length-1,l+1),d=String(f+1).length;for(let p=u;p<=f;p++){let h=String(p+1).padStart(d);p===l?(c+=`> ${h} | ${s[p]}
`,c+=`  ${" ".repeat(d)} | ${" ".repeat(a)}^
`):c+=`  ${h} | ${s[p]}
`}return c.trimEnd()}var lo={offset:0,line:1,column:1},ao=class{input;index;offset;line;column;markIndex;markOffset;markLine;markColumn;constructor(e,t=lo){this.input=e,this.index=0,this.offset=t.offset,this.line=t.line,this.column=t.column,this.markIndex=0,this.markOffset=t.offset,this.markLine=t.line,this.markColumn=t.column}point(){return{offset:this.offset,line:this.line,column:this.column}}pending(){return this.input.slice(this.markIndex,this.index)}peek(){return this.input[this.index]}next(){if(this.index>=this.input.length)return;let e=this.input[this.index];this.index+=1,this.offset+=1,this.column+=1,(e==="\r"&&this.input[this.index]!==`
`||e===`
`)&&(this.column=1,this.line+=1)}consumeWhile(e){if(typeof e=="string"){let n="",r=this.peek();for(;r&&!(r!==e[0]||e.length>1&&e!==this.input.slice(this.index,this.index+e.length));)n+=r,this.next(),r=this.peek();return n}if(this.peek()==null)return"";e.lastIndex=this.index;let t=e.exec(this.input);if(t!=null&&t.index===this.index){let n=this.input.slice(this.index,e.lastIndex);return this.index+=n.length,this.offset+=n.length,this.column+=n.length,n}return""}consumeUntil(e){let t="",n=this.peek();for(;n&&!(n===e[0]&&(e.length<=1||e===this.input.slice(this.index,this.index+e.length)));)t+=n,this.next(),n=this.peek();return t}reset(){this.markIndex!==this.index&&(this.markIndex=this.index,this.markOffset=this.offset,this.markLine=this.line,this.markColumn=this.column)}token(e){if(this.markIndex===this.index)return;let t=this.input.slice(this.markIndex,this.index),n={start:{offset:this.markOffset,line:this.markLine,column:this.markColumn},end:{offset:this.offset,line:this.line,column:this.column}};return this.reset(),{type:e,value:t,position:n}}},Nr=new RegExp("[\\p{L}\\p{Nd}][\\p{L}\\p{M}\\p{Nd}]*|[^\\s\\\\{}|]\\p{M}*","gu"),co=/^[\p{L}\p{Nd}]/u,uo=/[\p{L}\p{M}\p{Nd}]+/gu,fo=new RegExp("\\p{M}+","gu"),_r=new Set(["\\","{","}","|"]),Ir=Symbol("options"),E=Symbol("scanner"),Te=Symbol("flushText"),Cr=Symbol("completeTag"),Pr=Symbol("completeEscape"),Or=Symbol("readTag"),Ln=Symbol("unflushed"),An=Symbol("strayDelimiter"),Dr=Symbol("readGroupOpen"),Mr=Symbol("readGroupClose"),jr=Symbol("readEscapeOpen"),Br=Symbol("readEscape"),Wr=Symbol("readNewline"),Pt=class{input;state;constructor(e,t,{endOfInput:n=!0}={}){this.input=e,this[Ir]={endOfInput:n},this[E]=new ao(e,t&&t.point),this.state=t?{point:t.point,escape:t.escape,stack:t.stack.slice(),partial:t.partial?{...t.partial,position:{start:{...t.partial.position.start},end:{...t.partial.position.end}}}:void 0}:{point:this[E].point(),escape:"",stack:[]}}point(){return this[E].point()}*[Symbol.iterator](){let e=this.state.partial;if(e)switch(e.type){case"text":{e=void 0;break}case"tag":{let n=this[E].peek();if(e.value==="\\"&&n!=null&&_r.has(n)){this.state.stack.pop(),this[E].next();let r=this[E].point();this[E].reset(),yield{type:"text",value:n,position:{start:e.position.start,end:r}},e=void 0}else e=this[Cr](e);this.state.partial=void 0;break}case"boundary":{if(!/\|/.test(e.value))throw new Error("Invalid partial boundary node value");e=this[Pr](e),this.state.escape=this.state.escape?e.value:"",this.state.partial=void 0;break}default:throw new Error("Invalid partial node type")}let t=this[E].peek();for(;t;){if(e&&e.type!=="text"&&(yield e,e=void 0),this.state.escape)e=yield*this[Br]();else switch(t){case"\\":{e=yield*this[Or]();break}case"{":{yield*this[Dr]();break}case"}":{yield*this[Mr]();break}case"|":{e=yield*this[jr]();break}case"\r":case`
`:{yield*this[Wr](t);break}default:this[E].next()}t=this[E].peek()}return e||(e=this[Te]()),e&&(this[Ir].endOfInput?yield e:this.state.partial=e),this.state.point=this[E].point(),this.state}[Te](){let e=this.state.partial;if(e&&e.type!=="text")throw new Error("Flushing text when partial type is not text");this.state.partial=void 0;let t=this[E].token("text");if(t)return e?(e.value+=t.value,e.position.end=t.position.end,e):t;if(e)return e}[Cr](e){let t=Nr;e.name!==""&&(t=co.test(e.name)?uo:fo);let n=this[E].consumeWhile(t);return e.value+=n,e.name+=n,e.position.end=this[E].point(),this[E].reset(),e}[Pr](e){let t=this[E].consumeWhile("|");return e.value+=t,e.position.end=this[E].point(),this[E].reset(),e}*[Or](){let e=this[Te]();e&&(yield e),this[E].next();let t=this[E].peek();if(t!=null&&_r.has(t)){this[E].next();let r=this[E].token("text");r.value=t,yield r;return}this[E].consumeWhile(Nr),this.state.stack.push("tag");let n=this[E].token("tag");return n.name=n.value.slice(1),n}[Ln](){let e=this.state.partial;return(e&&e.type==="text"?e.value:"")+this[E].pending()}*[An](e){let t=this[Te]();t&&(yield t),e(),yield this[E].token("error")}*[Dr](){let e=this.state.stack[this.state.stack.length-1];if(e==="tag"&&this[Ln]()===""){this.state.stack.push("group"),this[E].next(),yield this[E].token("boundary");return}e==="tag"&&this.state.stack.pop(),this.state.stack.push("brace"),yield*this[An](()=>this[E].next())}*[Mr](){let e=this[Te]();e&&(yield e),this[E].next();let t=this.state.stack.pop();for(;t==="tag";)t=this.state.stack.pop();t==="group"?yield this[E].token("boundary"):(t&&t!=="brace"&&this.state.stack.push(t),yield this[E].token("error"))}*[jr](){let e=this.state.stack[this.state.stack.length-1];if(e==="tag"&&this[Ln]()==="")return this.state.escape=this[E].consumeWhile("|"),this[E].token("boundary");e==="tag"&&this.state.stack.pop(),yield*this[An](()=>this[E].consumeWhile("|"))}*[Br](){let e="";if(this.state.partial){if(this.state.partial.type!=="text")throw new Error("Reading escape when partial type is not text");let i=/\|+$/.exec(this.state.partial.value);if(i){e=i[0];let o=e.length;this.state.partial.value=this.state.partial.value.slice(0,-o),this.state.partial.position.end.offset-=o,this.state.partial.position.end.column-=o}}this[E].consumeUntil(this.state.escape.slice(e.length));let t=this.state.partial&&e?this.state.partial.position.end:this[E].point(),n=this[Te]();if(!n)throw new Error("Reading escape when scanner is exhausted");if(this[E].peek()!=null)yield n;else return n;this[E].consumeWhile("|");let r=this[E].token("boundary");if(r)return r.position.start=t,r.value=e+r.value,this.state.escape="",r}*[Wr](e){let t=this[Te]();t&&(yield t),this[E].next(),this.state.stack=[],e==="\r"&&this[E].peek()===`
`&&this[E].next(),yield this[E].token("newline")}};function In(e){if(e===null||typeof e!="object")return!1;let t=Object.getPrototypeOf(e);return t===Object.prototype||t===null}function Ne(e){return Array.isArray(e)?e.slice():{...e}}function _e(e,t){let n={};for(let r of Object.keys(e))n[r]=t(e[r],r);return n}function po(e,t){let n={...e};for(let r of t)delete n[r];return n}function lt(e,...t){for(let n of t)if(n!=null)for(let r of Object.keys(n)){let i=n[r];if(i===void 0)continue;let o=e[r];In(i)&&In(o)||Array.isArray(i)&&Array.isArray(o)?lt(o,i):e[r]=i}return e}function Cn(e,t){let n=t(e);if(n!==void 0)return n;if(Array.isArray(e))return e.map(r=>Cn(r,t));if(In(e)){let r={};for(let i of Object.keys(e))r[i]=Cn(e[i],t);return r}return e}function ho(e){return e==="opening"||e==="collecting"||e==="closing"}function go(e){return e==="opening"||e==="closing"}function mo(e){return Cn(e,t=>{if(t instanceof Pn)return t})}var yo={literal:()=>{},inline:()=>{},line:()=>{},block:()=>{}},bo={literal(e,t){return e.type!=="text"&&e.type!=="error"?t.contents.text:t.contents.text+e.value},inline(e,t){return e.groups.length===0?t.contents.text:t.contents.text+e.groups[e.groups.length-1].contents.text.trim()},line(e,t){return t.contents.text+e.contents.text.trim()+`
`},block(e){let t=e.contents.text.trim();return t&&t+`
`}},ko={aliases:[],childRules:[],outputs:{text:bo},collect:()=>{},getBlockName:()=>{},reviseLine:!1,endOutput:!1},It=Symbol("rules"),Tn=Symbol("ruleCache"),Ct=Symbol("completeRule"),Nn=Symbol("createRuleCache"),Ur=Symbol("updateRuleCache"),Fr=Symbol("finalize"),zr=Symbol("terminatesBelow"),Pn=class{initial;defaultRule;constructor(e=[]){this.initial={text:""},this.defaultRule=ko,this[It]=[],this[Tn]={},e.forEach(t=>this.extend(t))}extend({initial:e={},defaultRule:t={},rules:n=[]}){lt(this.initial,e),Object.keys(e).forEach(qr),this.defaultRule=this[Ct](t),this[Ur](n)}getRule(e,t){if(e==null)return;let n=this[Tn];for(let r of t){let i=n[r]&&n[r].childCache;n={...n,...i}}return n[e]&&n[e].rule}interpret(e){let t=this.interpretPartial(e,void 0,{endOfInput:!0}),n=t.scopes[0];if(n.type!=="root")throw new Error("Invalid scope");if(t.scopes.length>1)throw new Error("Length of scopes is greater than 1 at end of input");return n.contents}interpretPartial(e,t,{endOfInput:n=!1}={}){let r,i;if(t){let{scopes:o,...s}=t;r=new Pt(e,s,{endOfInput:n}),i=Ne(o)}else{r=new Pt(e,void 0,{endOfInput:n});let o=r.point();i=[{type:"root",contents:Ne(this.initial),position:{start:o,end:o},path:[],ended:!1}]}for(let o of r){let s=i.pop();switch((s.type==="block"||s.type==="root")&&(i.push(s),s={type:"line",contents:Ne(this.initial),position:{start:o.position.start,end:o.position.end},path:s.path,taggable:!0,revised:!1}),o.type){case"text":case"error":{if(s.type==="inline"){let l=i.pop();s=this.interpretInline(s,l)}else s.type==="line"&&s.taggable&&(s={...s,taggable:!o.value.trim()},s.taggable||(s=this.updateBlockScopes(s,i)));s.type==="line"&&s.taggable?s={...s,buffer:o}:s=this.interpretLiteral(o,s);break}case"tag":{if(s.type==="inline"){let l=i.pop();s=this.interpretInline(s,l)}else s.type==="line"&&s.taggable&&(s=this.updateBlockScopes(s,i,o));i.push(s),s={type:"inline",groups:[],position:{start:o.position.start,end:o.position.end},path:s.name?s.path.concat(s.name):s.path,name:o.name,tag:o};break}case"boundary":{if(s.type==="group"){s=this.closeGroup(s,o);let l=i.pop();s=this.interpretGroup(s,l)}else{if(s.type!=="inline")throw new Error("Invalid scope");if(o.value==="}"){let l=i.pop();if(s=this.interpretInline(s,l),s.type!=="group")throw new Error("Invalid scope");s=this.closeGroup(s,o);let a=i.pop();s=this.interpretGroup(s,a)}else i.push(s),s={type:"group",contents:Ne(this.initial),position:{start:o.position.start,end:o.position.end},path:s.path,name:s.name,open:o}}break}case"newline":{for(;i.length>1&&s.type!=="line";)switch(s.type){case"group":{let a=i.pop();s=this.closeGroup(s,o),s=this.interpretGroup(s,a);break}case"inline":{let a=i.pop();s=this.interpretInline(s,a);break}default:throw new Error("Invalid scope")}if(s.type!=="line")throw new Error("Invalid scope");let l;if(s.name){l=this.createBlock(s);let a=this.getRule(s.name,s.path);if(a&&a.reviseLine){let c=i.pop();if(c.type!=="block"&&c.type!=="root")throw new Error("Invalid scope");if(c.buffer){let u={...c.buffer,revised:!0};l={...l,buffer:u},c={...c,buffer:void 0}}i.push(c)}}else l=i.pop();s=this.closeLine(s,o),s=this.interpretLine(s,l);break}}i.push(s)}return n&&this[Fr](i,r.point()),{...r.state,scopes:i}}createBlock(e){let t=this.getRule(e.name,e.path),n=t&&t.getBlockName(e)||e.name;if(!n)throw new Error("Can't create block with anonymous line");return{type:"block",contents:Ne(this.initial),position:{start:e.position.start,end:e.position.end},path:e.path,name:n,tag:e.tag,inline:e.inline,line:e,revised:!1,collection:t&&t.collect(e.name,void 0)}}interpretLiteral(e,t){if(t.type!=="group"&&t.type!=="line")throw new Error("Invalid scope");let n=this.getRule(t.name,t.path)||this.defaultRule,r=(u,f)=>{let d={...t,contents:u};return _e(u,(p,h)=>n.outputs[h].literal.call(n,f,d))},i={start:t.position.start,end:e.position.end};if(t.type!=="line"||!t.separator||e.type==="newline")return{...t,contents:r(t.contents,e),position:i};let o=t.separator,s;if(e.type==="error"?e.value===o.repeat(e.value.length)&&(s=Array.from({length:e.value.length+1},()=>"")):o!=="|"&&(s=e.value.split(o)),!s||s.length===1)return{...t,contents:r(t.contents,e),cell:r(t.cell,e),position:i};let l=t.cells.slice(),a=t.cell;s.forEach((u,f)=>{f>0&&(l.push(a),a=Ne(this.initial)),u&&(a=r(a,{...e,type:"text",value:u}))});let c={...e,type:"text",value:e.value};return{...t,contents:r(t.contents,c),cells:l,cell:a,position:i}}closeGroup(e,t){return{...e,close:t.type==="boundary"?t:void 0,position:{start:e.position.start,end:t.type==="boundary"?t.position.end:t.position.start}}}interpretGroup(e,t){if(t.type!=="inline")throw new Error("Invalid scope");return{...t,groups:t.groups.concat(e),position:{start:t.position.start,end:e.position.end}}}interpretInline(e,t){if(t.type!=="group"&&t.type!=="line")throw new Error("Invalid scope");let n=this.getRule(e.name,e.path)||this.defaultRule,r=_e(this.initial,(i,o)=>n.outputs[o].inline.call(n,e,t));if(t.type==="line"&&t.cell){let i={...t,contents:t.cell};t={...t,cell:_e(this.initial,(o,s)=>n.outputs[s].inline.call(n,e,i))}}return t.type==="line"&&t.taggable&&(t={...t,taggable:!1,inline:e}),{...t,contents:r,position:{start:t.position.start,end:e.position.end}}}updateBlockScopes(e,t,n){var l;let r=t.pop();for(;t.length;){if(r.type!=="block")throw new Error("Invalid scope");let a=r.line&&r.line.name||r.name,c=this.getRule(a,r.path);if(r={...r,collection:c&&c.collect(n&&n.name,r.collection)},ho(r.collection)&&(r.collection==="closing"||!this[zr](t,n)))break;r=this.interpretBlock(r);let u=t.pop();r=this.interpretLine(r,u)}t.push(r);let i=r.type==="block"&&r.name?r.path.concat(r.name):r.path;e={...e,path:i,name:n&&n.name,tag:n};let o=r.type==="block"&&r.collection==="collecting"?(l=this.getRule(r.name,r.path))==null?void 0:l.separator:void 0;o&&(e={...e,name:void 0,tag:void 0,separator:o,cells:[],cell:Ne(this.initial)});let s=e.buffer;return s&&(e={...e,buffer:void 0},e=this.interpretLiteral(s,e)),e}closeLine(e,t){let n=e.buffer;return n&&(e={...e,buffer:void 0},e=this.interpretLiteral(n,e)),this.interpretLiteral(t,e)}interpretLine(e,t){if(t.type!=="block"&&t.type!=="root")throw new Error("Invalid scope");let n={...t,position:{start:t.position.start,end:e.position.end}};if(n.type==="block"&&go(n.collection))return n;if(n.type==="root"&&n.ended)return n;let r=n.buffer;if(n={...n,buffer:e},!r)return n;if(n.type==="root"&&!n.ended){let o=this.getRule(e.name,e.path)||this.defaultRule;n={...n,ended:o.endOutput}}let i=r.type==="line"&&this.getRule(r.name,r.path)||n.type==="block"&&this.getRule(n.name,n.path)||this.defaultRule;return{...n,contents:_e(this.initial,(o,s)=>i.outputs[s].line.call(i,r,n))}}interpretBlock(e){let t=e.type==="block"&&this.getRule(e.name,e.path)||this.defaultRule;if(e.buffer){let n=e.buffer;e={...e,buffer:void 0};let r=n.type==="line"&&this.getRule(n.name,n.path)||t;e={...e,contents:_e(this.initial,(i,o)=>r.outputs[o].line.call(r,n,e))}}return{...e,contents:_e(this.initial,(n,r)=>t.outputs[r].block.call(t,e))}}[Ct](e,t=[]){let n=e.name!=null?this.getRule(e.name,t)||this.defaultRule:this.defaultRule;n=mo(n),n.outputs=_e(this.initial,(i,o)=>lt({},yo,this.defaultRule.outputs[o],n.outputs[o],e.outputs&&e.outputs[o]));let r=new Set(e.childRules?e.childRules.map(i=>i.name):[]);return n.childRules=n.childRules.filter(i=>!r.has(i.name)).concat(e.childRules||[]).map(i=>this[Ct](i,e.name!=null?[...t,e.name]:t)),lt(n,po(e,["outputs","childRules"]))}[Nn](e){let t={};for(let n of e)if(n.name!=null){let r=this[Nn](n.childRules),i={rule:n,childCache:r};t[n.name]=i;for(let o of n.aliases)t[o]=i}return t}[Ur](e){let t=new Set(e.map(n=>n.name));this[It]=this[It].filter(n=>!t.has(n.name)).concat(e).map(n=>this[Ct](n)),lt(this[Tn],this[Nn](this[It]))}[Fr](e,t){let n=e.pop();for(;e.length&&n.type!=="root";)switch(n={...n,position:{start:n.position.start,end:t}},n.type){case"group":{let r=e.pop();n=this.interpretGroup(n,r);break}case"inline":{let r=e.pop();n=this.interpretInline(n,r);break}case"line":{let r=n.buffer;r&&(n={...n,buffer:void 0},n=this.interpretLiteral(r,n));let i=n.name?this.createBlock(n):e.pop();n=this.interpretLine(n,i);break}case"block":{let r=e.pop();n=this.interpretBlock(n),n=this.interpretLine(n,r);break}}if(n.type!=="root")throw new Error("Invalid scope");n={...n,position:{start:n.position.start,end:t}},n=this.interpretBlock(n),e.push(n)}[zr](e,t){if(!t)return!1;for(let n=e.length-1;n>=0;n--){let r=e[n];if(r.type!=="block")continue;let i=r.line&&r.line.name||r.name,o=this.getRule(i,r.path);if((o&&o.collect(t.name,r.collection))==="closing")return!0}return!1}},wo={empty:"",combine:(e,t)=>(e??"")+(t??""),trim:e=>typeof e=="string"?e.trim():e},Gr={};function Kr(e,t){Gr[e]=t}var Hr={};function Fe(e){return Gr[e]||wo}var at={raw:!1};function qr(e){e in at||Object.defineProperty(at,e,{enumerable:!0,get:()=>Fe(e).empty})}qr("text");function ct(e,t=!1){let n={};for(let r of Object.keys(e))n[r]=Fe(r).trim(e[r]);return n.raw=t,n}function Vr(e){return ct(e.contents,e.open.value!=="{")}function _n(e){let t={length:0,body:at,head:at};if(e.type==="inline"){let n=e.groups.map(Vr);t.length=n.length,n.forEach((r,i)=>t[i]=r),t.body=n.length?n[n.length-1]:at}else{if(t.body=ct(e.contents),e.type==="line"&&e.cells){let r=[...e.cells,e.cell].map(i=>ct(i));t.length=r.length,r.forEach((i,o)=>t[o]=i)}let n=e.line;n&&(t.head=ct(n.contents))}return t}function vo(e){let t={length:0,body:ct(e.contents)};if(e.inline){let n=e.inline.groups.map(Vr);t.length=n.length,n.forEach((r,i)=>t[i]=r)}return t}function ae(e){let t={};for(let r of Object.keys(e.outputs||{})){let i=e.outputs[r],o={};if(i.literal){let s=i.literal;o.literal=(l,a)=>{let c=Fe(r);return c.combine(a.contents[r],s(l,a)??c.empty)}}if(i.inline){let s=i.inline;o.inline=(l,a)=>{let c=Fe(r);return c.combine(a.contents[r],s(_n(l),l)??c.empty)}}if(i.line){let s=i.line;o.line=(l,a)=>{let c=Fe(r);return c.combine(a.contents[r],s(_n(l),l)??c.empty)}}if(i.block){let s=i.block;o.block=l=>s(_n(l),l)??Fe(r).empty}t[r]=o}let n={outputs:t};if(e.name!=null&&(n.name=e.name),e.aliases&&(n.aliases=e.aliases),e.childRules&&(n.childRules=e.childRules),e.separator!=null){if(Array.from(e.separator).length!==1||/\s|[\\{}]/.test(e.separator))throw new Error(`A separator is one character other than whitespace, "\\", "{" or "}"; got ${JSON.stringify(e.separator)}`);n.separator=e.separator}if(e.delegate!=null){let r=e.delegate;n.getBlockName=i=>typeof r=="function"?r(vo(i)):r}if(e.delimiting&&"opens"in e.delimiting){let r=e.delimiting.opens.close;n.collect=(i,o)=>o==null?"opening":o==="closing"?"closed":i===r?"closing":"collecting"}else if(e.delimiting&&"self"in e.delimiting){let r=e.delimiting.self,i=r.family??e.name,o=r.rank,s=r.heading??!1;e.name!=null&&(Hr[e.name]={family:i,rank:o}),n.collect=(l,a)=>{if(s&&a==null)return"opening";let c=l!=null?Hr[l]:void 0;return c&&c.family===i&&c.rank<=o?"closed":"collecting"}}return n}function ti(e){let t=[e.head.text,e.body.text].filter(Boolean).join(`
`);return t?t+`
`:""}var Eo=ae({name:"begin",delegate:e=>{var t;return(((t=e[0])==null?void 0:t.text)??e.body.text).trim()},delimiting:{opens:{close:"end"}}}),So={name:"end"},Ro={name:"document",endOutput:!0},xo={name:"caption",reviseLine:!0},ni=ae({name:"-",delimiting:{self:{rank:0}}}),$o={name:"ol",childRules:[ni]},Lo={name:"ul",childRules:[ni]},Ao=ae({name:"section",delimiting:{self:{rank:1,heading:!0}},outputs:{text:{block:ti}}}),To=ae({name:"subsection",delimiting:{self:{rank:2,family:"section",heading:!0}},outputs:{text:{block:ti}}}),No=[Eo,So,Ro,xo,$o,Lo,Ao,To],_o={errors:[]};function ri(e){let t=[];for(let n of e.groups)n.close||t.push({message:`Unclosed "${n.open.value}"`,position:n.open.position}),t=t.concat(n.contents.errors);return t}var Io={outputs:{errors:{literal(e,t){return e.type==="error"?t.contents.errors.concat({message:`Unexpected "${e.value}"`,position:e.position}):t.contents.errors},inline(e,t){let n=[];return this.name||n.push({message:`Unknown tag "${e.name}"`,position:e.tag.position}),t.contents.errors.concat(n,ri(e))},line(e,t){return t.contents.errors.concat(e.contents.errors)},block(e){return e.contents.errors}}}};function Co(e,t){return t.type!=="line"||!t.taggable?[{message:`"${e.name}" cannot appear here`,position:e.tag.position}]:[]}var Po=e=>({name:`h${e}`,outputs:{errors:{inline(t,n){return Co(t,n).concat(ri(t))}}}}),Oo=[1,2,3,4,5,6].map(Po),Do={html:""},Mo={outputs:{html:{literal(e,t){if(e.type!=="text"&&e.type!=="error")return t.contents.html;let n=e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");return t.contents.html+n},inline(e,t){let n=e.groups;if(n.length===0)return t.contents.html;let r=n[n.length-1].contents.html.trim();return t.contents.html+r},line(e,t){let n=e.contents.html.trim();if(e.name==="document")return n;if(n){if(e.type==="block")return t.contents.html+n}else return t.contents.html;return t.contents.html+`<p>${n}</p>`},block(e){return e.contents.html}}}},jo=(e,t)=>({name:e,outputs:{html:{line:n=>n.body.html?`<${t}>${n.body.html}</${t}>`:""}}}),On=(e,t)=>({name:e,outputs:{html:{inline:n=>n.length===0?"":`<${t}>${n.body.html}</${t}>`}}}),Bo=[...[1,2,3,4,5,6].map(e=>jo(`h${e}`,`h${e}`)),{name:"hr",outputs:{html:{inline:()=>"<hr>"}}},On("b","strong"),On("i","em"),On("strike","strike"),{name:"link",outputs:{html:{inline:e=>e.length===0?"":`<a${e[0].html?` href="${e[0].html}"`:""}>${e.body.html}</a>`}}},{name:"image",outputs:{html:{inline:e=>e.length===0?"":`<img${e[0].html?` src="${e[0].html}"`:""}${e[1]?` alt="${e[1].html}"`:""}>`}}},{name:"caption",outputs:{html:{line:(e,t)=>{let n=e.body.html;if(n){if(t.type==="block")return n;if(t.revised)return`<p>${n}</p>`}else return"";return`<figcaption>${n}</figcaption>`},block:e=>e.body.html?`<figure>${e.body.html}</figure>`:""}}},{name:"ol",outputs:{html:{line:e=>e.body.html?`<li>${e.body.html}</li>`:"",block:e=>e.body.html?`<ol>${e.body.html}</ol>`:""}}},{name:"ul",outputs:{html:{line:e=>e.body.html?`<li>${e.body.html}</li>`:"",block:e=>e.body.html?`<ul>${e.body.html}</ul>`:""}}},{name:"blockquote",outputs:{html:{block:e=>e.body.html?`<blockquote>${e.body.html}</blockquote>`:""}}},{name:"code",outputs:{html:{literal:e=>e.type!=="text"?"":e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),inline:e=>e.length===0?"":`<code>${e.body.html}</code>`}}},{name:"codeblock",outputs:{html:{literal:e=>e.type!=="text"?"":e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),inline:e=>{if(e.length===0)return"";let t=e.length>1?e[0].html:"";return`<pre><code class="${t?`language-${t}`:""}">${e.body.html}</code></pre>`},line:e=>e.body.html}}},{name:"section",outputs:{html:{block:e=>`<section><h1>${e.head.html}</h1>${e.body.html}</section>`}}},{name:"subsection",outputs:{html:{block:e=>`<section><h2>${e.head.html}</h2>${e.body.html}</section>`}}}],Wo=Bo.map(ae);function Mn(e){if(!e.length)return e;let t=e[0];typeof t=="string"&&(t=t.trimStart()),e=[t,...e.slice(1)];let n=e[e.length-1];return typeof n=="string"&&(n=n.trimEnd()),e=[...e.slice(0,-1),n],e.filter(r=>r)}function ut(e,t){if(typeof e[e.length-1]=="string"){if(typeof t=="string")return[...e.slice(0,-1),e[e.length-1]+t];if(Array.isArray(t)&&typeof t[0]=="string")return[...e.slice(0,-1),e[e.length-1]+t[0],...t.slice(1)]}return e.concat(t)}var Uo={elements:[]};Kr("elements",{empty:[],combine:ut,trim:Mn});var Fo={outputs:{elements:{literal(e,t){return e.type!=="text"&&e.type!=="error"?t.contents.elements:ut(t.contents.elements,e.value)},inline(e,t){let n=e.groups;if(!n.length)return t.contents.elements;let r=Mn(n[n.length-1].contents.elements);return ut(t.contents.elements,r)},line(e,t){let n=Mn(e.contents.elements);if(e.name==="document")return n;if(n.length){if(e.type==="block")return ut(t.contents.elements,n)}else return t.contents.elements;return ut(t.contents.elements,{type:"__line__",children:n})},block(e){return e.contents.elements}}}},zo=e=>({name:`h${e}`,outputs:{elements:{line:t=>t.body.elements.length?{type:`h${e}`,children:t.body.elements}:[]}}}),Ot=(e,t)=>({name:e,outputs:{elements:{inline:n=>n.length===0?[]:{type:t,children:n.body.elements}}}}),Ho=[...[1,2,3,4,5,6].map(zo),{name:"hr",outputs:{elements:{inline:()=>({type:"hr"})}}},Ot("b","strong"),Ot("i","em"),Ot("strike","strike"),{name:"link",outputs:{elements:{inline:e=>e.length===0?[]:{type:"link",props:{url:e[0].text},children:e.body.elements}}}},{name:"image",outputs:{elements:{inline:e=>e.length===0?[]:{type:"image",props:{url:e[0].text,description:e.body.text}}}}},{name:"caption",outputs:{elements:{line:(e,t)=>{let n=e.body.elements;if(n.length){if(t.type==="block")return n;if(t.revised)return{type:"__line__",children:n}}else return[];return{type:"__caption__",children:n}},block:e=>[{type:"caption",children:e.body.elements}]}}},{name:"ol",outputs:{elements:{line:e=>e.body.elements.length?{type:"__item__",children:e.body.elements}:[],block:e=>[{type:"ol",children:e.body.elements}]}}},{name:"ul",outputs:{elements:{line:e=>e.body.elements.length?{type:"__item__",children:e.body.elements}:[],block:e=>[{type:"ul",children:e.body.elements}]}}},{name:"blockquote",outputs:{elements:{block:e=>[{type:"blockquote",children:e.body.elements}]}}},Ot("code","code"),{name:"codeblock",outputs:{elements:{inline:e=>e.length===0?[]:{type:"codeblock",props:{language:e.length>1?e[0].text:void 0},children:e.body.elements},line:e=>e.body.elements}}},{name:"section",outputs:{elements:{block:e=>[{type:"section",children:[{type:"h1",children:e.head.elements}].concat(e.body.elements)}]}}},{name:"subsection",outputs:{elements:{block:e=>[{type:"section",children:[{type:"h2",children:e.head.elements}].concat(e.body.elements)}]}}}],Go=Ho.map(ae),Ko={metadata:{}};function ft(e){if(e==null)return e;if(typeof e=="string")return e.trim();if(e.__type__==="array"){let t=[];if(e[0]&&e[0][1]){let n={};for(let[r,i]of e)i!=null&&(i in n?(t.push(n),n={[i]:r}):n={...n,[i]:r});t.push(n)}else t=e.map(n=>n[0]);return ft(t)}else if(e.__type__){let{__type__:t,...n}=e;return ft(n)}else{if(Array.isArray(e))return e.map(ft);if(typeof e=="object"){let t={};for(let n of Object.keys(e))t[n]=ft(e[n]);return t}}return e}function qo(e){return e==null||typeof e=="object"&&!Array.isArray(e)&&!e.__type__&&Object.keys(e).length===0}function Xr(e){return Array.isArray(e)?e:[]}var Vo={outputs:{metadata:{line(e,t){let n=qo(e.contents.metadata)?e.contents.text.trim():e.contents.metadata;return Xr(t.contents.metadata).concat([[n,e.name]])},block(e){let t=Xr(e.contents.metadata);if(e.type==="root"){let r={};for(let[i,o]of t)o==null||o==="document"||(r[o]=i);return ft(r)}let n=this.dataType;if(n==="array")return Object.assign(t.slice(),{__type__:"array"});if(n==="object"){let r={__type__:"object"};for(let[i,o]of t)o!=null&&(r[o]=i);return r}return e.contents.text.trim()}}}},Xo=[];var Jo=e=>e.replace(/^(\d+)([.)])(?=\s|$)/,"$1\\$2").replace(/^([#>+-]|={3,}$)/,"\\$1");function Jr(e,t){let n=Math.max(0,...(e.match(/`+/g)||[]).map(r=>r.length));return"`".repeat(Math.max(t,n+1))}var Yo=(e,t)=>e.replace(/\n(?=[^\n])/g,`
`+t),Yr=e=>/[\s()<>]/.test(e)?`<${e.replace(/[<>]/g,"")}>`:e;var Dn=(e,t)=>({name:e,outputs:{md:{inline:n=>n.length===0||!n.body.md?"":t+n.body.md+t}}}),Zo=(e,t)=>({name:e,outputs:{md:{line:n=>n.body.md?`${"#".repeat(t)} ${n.body.md}

`:""}}}),Zr=e=>e.type==="text"?e.value:"",Qr=(e,t)=>({name:e,outputs:{md:{line:n=>n.body.md?t+Yo(n.body.md," ".repeat(t.length))+`
`:"",block:n=>n.body.md?n.body.md+`

`:""}}}),ei=(e,t)=>({name:e,outputs:{md:{block:n=>`${"#".repeat(t)} ${n.head.md}

`+(n.body.md?n.body.md+`

`:"")}}}),Qo=[...[1,2,3,4,5,6].map(e=>Zo(`h${e}`,e)),{name:"hr",outputs:{md:{inline:()=>"---"}}},Dn("b","**"),Dn("i","*"),Dn("strike","~~"),{name:"link",outputs:{md:{inline:e=>e.length===0?"":`[${e.body.md}](${Yr(e[0].text)})`}}},{name:"image",outputs:{md:{inline:e=>e.length===0?"":`![${e[1]?e[1].md:""}](${Yr(e[0].text)})`}}},{name:"caption",outputs:{md:{line:(e,t)=>{let n=e.body.md;if(n){if(t.type==="block")return n+`

`;if(t.revised)return Jo(n)+`

`}else return"";return`*${n}*

`}}}},Qr("ol","1. "),Qr("ul","- "),{name:"blockquote",outputs:{md:{block:e=>e.body.md?e.body.md.split(`
`).map(t=>t?"> "+t:">").join(`
`)+`

`:""}}},{name:"code",outputs:{md:{literal:Zr,inline:e=>{if(e.length===0)return"";let t=e.body.md,n=Jr(t,1),r=/^`|`$/.test(t)?" ":"";return n+r+t+r+n}}}},{name:"codeblock",outputs:{md:{literal:Zr,inline:e=>{if(e.length===0)return"";let t=e.length>1?e[0].text:"",n=e.body.md,r=Jr(n,3);return`${r}${t}
${n}
${r}`},line:e=>e.body.md?e.body.md+`

`:""}}},ei("section",1),ei("subsection",2)],Ol=Qo.map(ae),es={rules:No},ts={initial:_o,defaultRule:Io,rules:Oo},ns={initial:Do,defaultRule:Mo,rules:Wo},rs={initial:Uo,defaultRule:Fo,rules:Go},is={initial:Ko,defaultRule:Vo,rules:Xo};var ii=[es,ts,ns,rs,is];function oi(e,t,n){return n!=null&&(t.key=n),Y(e,t)}var si="",v=oi,K=oi;var jn={__line__:"p",__item__:"li",__caption__:"figcaption",caption:"figure",strike:"s",link:({url:e,children:t})=>v("a",{href:e,children:t}),image:({url:e,description:t})=>v("img",{src:e,alt:t??""}),codeblock:({language:e,children:t})=>v("pre",{children:v("code",{class:e?`language-${e}`:void 0,children:t})})};function li(e,t=jn){return e?e.map(n=>{if(typeof n=="string")return n;let r=t[n.type]??n.type,i=li(n.children,t);return Y(r,n.props??null,i)}):[]}function ai({elements:e,components:t}){return li(e,t?{...jn,...t}:jn)}var ci=`// These are the rules this playground adds to Sup's base rules.
// Edit them: the document on the other tab re-renders as you type.
//
// In scope:  defineRule  from "@b9g/sup"
//            jsx         Crank's template tag, for components
// Return {rules, components}.

// A tag is a rule. This one fills a slot in two outputs, so \\rating{4}
// renders as stars AND yields structured data, from the same parse.
// Slots guard against a missing group: while you are typing "\\rating",
// g[0] does not exist yet.
const rating = defineRule({
  name: "rating",
  outputs: {
    html: {
      inline: (g) =>
        g.length === 0
          ? ""
          : \`<span class="stars">\${"\u2605".repeat(+g[0].text || 0)}</span>\`,
    },
    elements: {
      inline: (g) =>
        g.length === 0
          ? []
          : [{type: "rating", props: {value: +g[0].text || 0}}],
    },
  },
});

// A block tag needs only a \`block\` slot: \\begin does the collecting.
// Try it in the document:
//
//   \\begin aside
//   Anything in here is wrapped.
//   \\end
const aside = defineRule({
  name: "aside",
  outputs: {
    html: {block: (g) => \`<aside>\${g.body.html}</aside>\`},
    elements: {block: (g) => [{type: "aside", children: g.body.elements}]},
  },
});

// How a {type: "rating"} element renders in the components panel. It is a
// real Crank component with its own state: click a star, then keep typing
// in the document, and your pick survives every re-parse.
function* Rating({value}) {
  let picked = null;
  for ({value} of this) {
    const shown = picked ?? value;
    const pick = (n) => this.refresh(() => (picked = picked === n ? null : n));
    yield jsx\`
      <span class="rating">
        \${[1, 2, 3, 4, 5].map(
          (n) => jsx\`
            <button
              type="button"
              class=\${n <= shown ? "star on" : "star"}
              onclick=\${() => pick(n)}
            >\u2605</button>
          \`,
        )}
        \${picked != null &&
          jsx\`<span class="rating-note">you picked \${picked}; the document says \${value}</span>\`}
      </span>
    \`;
  }
}

return {
  rules: [
    // Metadata tags: declared before \\begin document, they never render.
    // They become the document's structured record.
    {name: "title"},
    {name: "tags", dataType: "array"},
    {
      name: "author",
      dataType: "object",
      childRules: [{name: "name"}, {name: "email"}],
    },
    rating,
    aside,
  ],
  // Element types with no entry here render as an HTML element of the
  // same name, which is why <aside> needs nothing.
  components: {rating: Rating},
};
`;var ui=`import {
	defineOutput,
	defineRule,
	type Groups,
	type InlineScope,
	type OutputBuilder,
	type PartialRule,
	type Position,
	type RuleExtension,
	type RuleSpec,
	type Scope,
} from "./index";

// ======================================================================
// BASE
// ======================================================================

// A section's text is its heading followed by its body.
function sectionText(g: Groups): string {
	const inner = [g.head.text, g.body.text].filter(Boolean).join("\\n");
	return inner ? inner + "\\n" : "";
}

// \\begin opens a paired block, closed by \\end, and renders through the rule its
// line names (first group, else the line tail). It does only lifetime + delegation.
const beginRule = defineRule({
	name: "begin",
	delegate: (g) => (g[0]?.text ?? g.body.text).trim(),
	delimiting: {opens: {close: "end"}},
});

// \\end carries nothing \u2014 it is recognized by matching an open block's \`close\`.
const endRule: PartialRule = {name: "end"};

const documentRule: PartialRule = {name: "document", endOutput: true};

const captionRule: PartialRule = {name: "caption", reviseLine: true};

// \\- is self-delimiting: a new \\- closes the current item; the enclosing \\end
// closes it via the framework's descendant-unwind (no hard-coded closer name).
const multilineItemRule =
	defineRule({name: "-", delimiting: {self: {rank: 0}}});

// ol/ul are content blockRules delegated to by \\begin; they carry their item
// child rule but never collect themselves.
const olRule: PartialRule = {name: "ol", childRules: [multilineItemRule]};

const ulRule: PartialRule = {name: "ul", childRules: [multilineItemRule]};

// \\section is self-delimiting: it runs until the next \\section (or a shallower
// \\subsection's ancestor), or EOF, with no \\end. heading:true gates its opener
// line as the heading (g.head); the collected lines are the body (g.body). Its
// html/elements rendering lives in those rule files (merged by name), so the
// channels exist; only delimiting and text (always present) belong here.
const sectionRule = defineRule({
	name: "section",
	delimiting: {self: {rank: 1, heading: true}},
	outputs: {text: {block: sectionText}},
});

// \\subsection shares the "section" family at rank 2, so opening one nests inside
// an open \\section but is closed by the next \\section or \\subsection.
const subsectionRule = defineRule({
	name: "subsection",
	delimiting: {self: {rank: 2, family: "section", heading: true}},
	outputs: {text: {block: sectionText}},
});

const blockRules = [
	beginRule,
	endRule,
	documentRule,
	captionRule,
	olRule,
	ulRule,
	sectionRule,
	subsectionRule,
];

// ======================================================================
// ERRORS
// ======================================================================

export interface InterpreterError {
	message: string;
	position: Position;
}

const errorsInitial: {errors: InterpreterError[]} = {errors: []};

// The errors inside a tag's groups. A group still open where its line (or, for
// an escape group, the document) ends runs to there, and says so.
function groupErrors(scope: InlineScope): InterpreterError[] {
	let errors: InterpreterError[] = [];
	for (const group of scope.groups) {
		if (!group.close) {
			errors.push({
				message: \`Unclosed "\${group.open.value}"\`,
				position: group.open.position,
			});
		}

		errors = errors.concat(group.contents.errors);
	}

	return errors;
}

const errorsDefaultRule: PartialRule = {
	outputs: {
		errors: {
			literal(node, parent) {
				if (node.type === "error") {
					return parent.contents.errors.concat({
						message: \`Unexpected "\${node.value}"\`,
						position: node.position,
					});
				}
				return parent.contents.errors;
			},
			inline(scope, parent) {
				const errors: InterpreterError[] = [];
				if (!this.name) {
					errors.push({
						message: \`Unknown tag "\${scope.name}"\`,
						position: scope.tag.position,
					});
				}
				return parent.contents.errors.concat(errors, groupErrors(scope));
			},
			line(scope, parent) {
				return parent.contents.errors.concat(scope.contents.errors);
			},
			block(scope) {
				return scope.contents.errors;
			},
		},
	},
};

export function checkLineTaggable(
	scope: InlineScope,
	parent: Scope,
): InterpreterError[] {
	if (parent.type !== "line" || !parent.taggable) {
		return [
			{
				message: \`"\${scope.name}" cannot appear here\`,
				position: scope.tag.position,
			},
		];
	}
	return [];
}

// h1\u2013h6 may only lead a line; each reports that plus any errors from its groups.
const headingRule = (n: number): PartialRule => ({
	name: \`h\${n}\`,
	outputs: {
		errors: {
			inline(scope, parent) {
				return checkLineTaggable(scope, parent).concat(groupErrors(scope));
			},
		},
	},
});

const errorsRules = [1, 2, 3, 4, 5, 6].map(headingRule);

// ======================================================================
// HTML
// ======================================================================

const htmlInitial = {html: ""};

const htmlDefaultRule: PartialRule = {
	outputs: {
		html: {
			literal(node, parent) {
				// Text and stray specials (error nodes) render literally.
				if (node.type !== "text" && node.type !== "error") {
					return parent.contents.html;
				}
				// TODO: better/faster escaping
				const html = node.value
					.replace(/&/g, "&amp;")
					.replace(/</g, "&lt;")
					.replace(/>/g, "&gt;")
					.replace(/"/g, "&quot;")
					.replace(/'/g, "&#39;");
				return parent.contents.html + html;
			},
			inline(scope, parent) {
				const groups = scope.groups;
				if (groups.length === 0) {
					return parent.contents.html;
				}
				const children = groups[groups.length - 1].contents.html.trim();
				return parent.contents.html + children;
			},
			line(scope, parent) {
				const children = scope.contents.html.trim();
				if (scope.name === "document") {
					return children;
				} else if (!children) {
					return parent.contents.html;
				} else if (scope.type === "block") {
					return parent.contents.html + children;
				}
				return parent.contents.html + \`<p>\${children}</p>\`;
			},
			block(scope) {
				return scope.contents.html;
			},
		},
	},
};

// \`\\h1 text\` \u2192 \`<h1>text</h1>\`; a line rule replaces the line's default \`<p>\`.
const htmlLineWrap = (name: string, tag: string): RuleSpec => ({
	name,
	outputs: {
		html: {line: (g) => (g.body.html ? \`<\${tag}>\${g.body.html}</\${tag}>\` : "")},
	},
});

// \`\\b{x}\` \u2192 \`<strong>x</strong>\`; an inline rule wraps its last group, and with
// no group contributes nothing.
const htmlInlineWrap = (name: string, tag: string): RuleSpec => ({
	name,
	outputs: {
		html: {
			inline: (g) => (g.length === 0 ? "" : \`<\${tag}>\${g.body.html}</\${tag}>\`),
		},
	},
});

const htmlRenderRules: RuleSpec[] = [
	...[1, 2, 3, 4, 5, 6].map((n) => htmlLineWrap(\`h\${n}\`, \`h\${n}\`)),
	{name: "hr", outputs: {html: {inline: () => "<hr>"}}},
	htmlInlineWrap("b", "strong"),
	htmlInlineWrap("i", "em"),
	htmlInlineWrap("strike", "strike"),
	{
		name: "link",
		outputs: {
			html: {
				inline: (g) =>
					g.length === 0
						? ""
						: \`<a\${g[0].html ? \` href="\${g[0].html}"\` : ""}>\${g.body.html}</a>\`,
			},
		},
	},
	{
		name: "image",
		outputs: {
			html: {
				inline: (g) =>
					g.length === 0
						? ""
						: \`<img\${g[0].html ? \` src="\${g[0].html}"\` : ""}\${
							g[1] ? \` alt="\${g[1].html}"\` : ""
						}>\`,
			},
		},
	},
	{
		name: "caption",
		outputs: {
			html: {
				line: (g, scope) => {
					const children = g.body.html;
					if (!children) {
						return "";
					} else if (scope.type === "block") {
						return children;
					} else if ((scope as {revised?: boolean}).revised) {
						return \`<p>\${children}</p>\`;
					}
					return \`<figcaption>\${children}</figcaption>\`;
				},
				block: (g) => (g.body.html ? \`<figure>\${g.body.html}</figure>\` : ""),
			},
		},
	},
	{
		name: "ol",
		outputs: {
			html: {
				line: (g) => (g.body.html ? \`<li>\${g.body.html}</li>\` : ""),
				block: (g) => (g.body.html ? \`<ol>\${g.body.html}</ol>\` : ""),
			},
		},
	},
	{
		name: "ul",
		outputs: {
			html: {
				line: (g) => (g.body.html ? \`<li>\${g.body.html}</li>\` : ""),
				block: (g) => (g.body.html ? \`<ul>\${g.body.html}</ul>\` : ""),
			},
		},
	},
	{
		name: "blockquote",
		outputs: {
			html: {
				block: (g) =>
					g.body.html ? \`<blockquote>\${g.body.html}</blockquote>\` : "",
			},
		},
	},
	{
		name: "code",
		outputs: {
			html: {
				literal: (node) => node.type !== "text"
					? ""
					: node.value
						.replace(/&/g, "&amp;")
						.replace(/</g, "&lt;")
						.replace(/>/g, "&gt;"),
				inline: (g) => (g.length === 0 ? "" : \`<code>\${g.body.html}</code>\`),
			},
		},
	},
	{
		name: "codeblock",
		outputs: {
			html: {
				literal: (node) => node.type !== "text"
					? ""
					: node.value
						.replace(/&/g, "&amp;")
						.replace(/</g, "&lt;")
						.replace(/>/g, "&gt;"),
				inline: (g) => {
					if (g.length === 0) {
						return "";
					}
					const language = g.length > 1 ? g[0].html : "";
					const className = language ? \`language-\${language}\` : "";
					return \`<pre><code class="\${className}">\${g.body.html}</code></pre>\`;
				},
				line: (g) => g.body.html,
			},
		},
	},
	{
		name: "section",
		outputs: {
			html: {
				block: (g) =>
					\`<section><h1>\${g.head.html}</h1>\${g.body.html}</section>\`,
			},
		},
	},
	{
		name: "subsection",
		outputs: {
			html: {
				block: (g) =>
					\`<section><h2>\${g.head.html}</h2>\${g.body.html}</section>\`,
			},
		},
	},
];

const htmlRules: PartialRule[] = htmlRenderRules.map(defineRule);

// ======================================================================
// ELEMENTS
// ======================================================================

export interface Element {
	type: string;
	props?: {[name: string]: any};
	children?: Array<Element | string>;
}

export interface ElementRule extends PartialRule {
	outputs?: {
		elements: Partial<OutputBuilder<Array<Element | string>>>;
		[name: string]: Partial<OutputBuilder<any>>;
	};
}

export function trim(els: Array<Element | string>): Array<Element | string> {
	if (!els.length) {
		return els;
	}
	let start = els[0];
	if (typeof start === "string") {
		start = start.trimStart();
	}
	els = [start, ...els.slice(1)];
	let end = els[els.length - 1];
	if (typeof end === "string") {
		end = end.trimEnd();
	}
	els = [...els.slice(0, -1), end];
	return els.filter((el) => el);
}

export function concat(
	els: Array<Element | string>,
	els1: Element | string | Array<Element | string>,
): Array<Element | string> {
	if (typeof els[els.length - 1] === "string") {
		if (typeof els1 === "string") {
			return [...els.slice(0, -1), els[els.length - 1] + els1];
		} else if (Array.isArray(els1) && typeof els1[0] === "string") {
			return [
				...els.slice(0, -1),
				((els[els.length - 1] as string) + els1[0]) as string,
				...els1.slice(1),
			];
		}
	}
	return els.concat(els1);
}

const elementsInitial = {elements: []};

// The \`elements\` output folds arrays (smart-merging adjacent strings) and trims
// element runs, rather than concatenating strings.
defineOutput("elements", {empty: [], combine: concat, trim});

const elementsDefaultRule: ElementRule = {
	outputs: {
		elements: {
			literal(node, parent) {
				// Text and stray specials (error nodes) render literally.
				if (node.type !== "text" && node.type !== "error") {
					return parent.contents.elements;
				}
				return concat(parent.contents.elements, node.value);
			},
			inline(scope, parent) {
				const groups = scope.groups;
				if (!groups.length) {
					return parent.contents.elements;
				}
				const children = trim(groups[groups.length - 1].contents.elements);
				return concat(parent.contents.elements, children);
			},
			line(scope, parent) {
				const children = trim(scope.contents.elements);
				if (scope.name === "document") {
					return children;
				} else if (!children.length) {
					return parent.contents.elements;
				} else if (scope.type === "block") {
					return concat(parent.contents.elements, children);
				}
				return concat(parent.contents.elements, {type: "__line__", children});
			},
			block(scope) {
				return scope.contents.elements;
			},
		},
	},
};

const elementsHeading = (n: number): RuleSpec => ({
	name: \`h\${n}\`,
	outputs: {
		elements: {
			line: (g) =>
				g.body.elements.length
					? {type: \`h\${n}\`, children: g.body.elements}
					: [],
		},
	},
});

const elementsInlineWrap = (name: string, type: string): RuleSpec => ({
	name,
	outputs: {
		elements: {
			inline: (g) => g.length === 0 ? [] : {type, children: g.body.elements},
		},
	},
});

const elementsRenderRules: RuleSpec[] = [
	...[1, 2, 3, 4, 5, 6].map(elementsHeading),
	{name: "hr", outputs: {elements: {inline: () => ({type: "hr"})}}},
	elementsInlineWrap("b", "strong"),
	elementsInlineWrap("i", "em"),
	elementsInlineWrap("strike", "strike"),
	{
		name: "link",
		outputs: {
			elements: {
				inline: (g) =>
					g.length === 0
						? []
						: {
							type: "link",
							props: {url: g[0].text},
							children: g.body.elements,
						},
			},
		},
	},
	{
		name: "image",
		outputs: {
			elements: {
				inline: (g) =>
					g.length === 0
						? []
						: {
							type: "image",
							props: {url: g[0].text, description: g.body.text},
						},
			},
		},
	},
	{
		name: "caption",
		outputs: {
			elements: {
				line: (g, scope) => {
					const children = g.body.elements;
					if (!children.length) {
						return [];
					} else if (scope.type === "block") {
						return children;
					} else if ((scope as {revised?: boolean}).revised) {
						return {type: "__line__", children};
					}
					return {type: "__caption__", children};
				},
				block: (g) => [{type: "caption", children: g.body.elements}],
			},
		},
	},
	{
		name: "ol",
		outputs: {
			elements: {
				line: (g) =>
					g.body.elements.length
						? {type: "__item__", children: g.body.elements}
						: [],
				block: (g) => [{type: "ol", children: g.body.elements}],
			},
		},
	},
	{
		name: "ul",
		outputs: {
			elements: {
				line: (g) =>
					g.body.elements.length
						? {type: "__item__", children: g.body.elements}
						: [],
				block: (g) => [{type: "ul", children: g.body.elements}],
			},
		},
	},
	{
		name: "blockquote",
		outputs: {
			elements: {
				block: (g) => [{type: "blockquote", children: g.body.elements}],
			},
		},
	},
	elementsInlineWrap("code", "code"),
	{
		name: "codeblock",
		outputs: {
			elements: {
				inline: (g) =>
					g.length === 0
						? []
						: {
							type: "codeblock",
							props: {language: g.length > 1 ? g[0].text : undefined},
							children: g.body.elements,
						},
				line: (g) => g.body.elements,
			},
		},
	},
	{
		name: "section",
		outputs: {
			elements: {
				block: (g) => [
					{
						type: "section",
						children: [{type: "h1", children: g.head.elements}].concat(
							g.body.elements,
						),
					},
				],
			},
		},
	},
	{
		name: "subsection",
		outputs: {
			elements: {
				block: (g) => [
					{
						type: "section",
						children: [{type: "h2", children: g.head.elements}].concat(
							g.body.elements,
						),
					},
				],
			},
		},
	},
];

const elementsRules: PartialRule[] = elementsRenderRules.map(defineRule);

// ======================================================================
// METADATA
// ======================================================================

const metadataInitial = {metadata: {}};

// Recursively strip the internal \`__type__\` markers and trim strings, turning
// the interpreter's collected shape into the final metadata value. An \`array\`
// marker whose pairs carry keys is regrouped into records; otherwise its pairs
// collapse to their values.
export function prepareMetadata(value: any): any {
	if (value == null) {
		return value;
	} else if (typeof value === "string") {
		return value.trim();
	} else if (value.__type__ === "array") {
		let list: any[] = [];
		if (value[0] && value[0][1]) {
			let current: Record<string, any> = {};
			for (const [value1, key] of value) {
				if (key == null) {
					continue;
				}
				if (key in current) {
					list.push(current);
					current = {[key]: value1};
				} else {
					current = {...current, [key]: value1};
				}
			}
			list.push(current);
		} else {
			list = value.map((pair: any) => pair[0]);
		}
		return prepareMetadata(list);
	} else if (value.__type__) {
		const {__type__, ...rest} = value;
		return prepareMetadata(rest);
	} else if (Array.isArray(value)) {
		return value.map(prepareMetadata);
	} else if (typeof value === "object") {
		const result: Record<string, any> = {};
		for (const key of Object.keys(value)) {
			result[key] = prepareMetadata(value[key]);
		}
		return result;
	}
	return value;
}

// The metadata output is built generically from each rule's shape rather than
// per-tag reducers, so a translated set of base rules (a name table) produces the
// same metadata. A rule's \`dataType\` ("object" | "array") plus its \`childRules\`
// describe how its collected lines fold into a value; a rule without either is a
// scalar whose value is its trimmed text.
//
// Accumulation works in two moves, mirroring every other output:
//   - \`line\` folds a child into its container as a \`[value, name]\` pair, where
//     \`value\` is the child's already-built metadata (for a nested container) or
//     its trimmed text (for a scalar leaf).
//   - \`block\` reshapes a container's collected pairs by \`dataType\`: an \`object\`
//     folds them into \`{name: value}\`, an \`array\` keeps them as pairs (grouped
//     into records later by \`prepareMetadata\` when the pairs carry keys), and a
//     scalar collapses to its text. The root reshapes to an object and runs
//     \`prepareMetadata\` to strip the internal \`__type__\` markers.
//
// Content after \`\\begin document\` never reaches the root: \`document\`'s
// \`endOutput\` ends the root output before its block folds in (see base.ts), and
// the \`document\` key is dropped defensively when the root is assembled.

function isEmptyMetadata(value: any): boolean {
	return (
		value == null ||
		(typeof value === "object" &&
			!Array.isArray(value) &&
			!value.__type__ &&
			Object.keys(value).length === 0)
	);
}

function pairs(value: any): Array<[any, string | undefined]> {
	return Array.isArray(value) ? value : [];
}

const metadataDefaultRule: PartialRule = {
	outputs: {
		metadata: {
			line(scope, parent) {
				const value = isEmptyMetadata(scope.contents.metadata)
					? scope.contents.text.trim()
					: scope.contents.metadata;
				return pairs(parent.contents.metadata).concat([[value, scope.name]]);
			},
			block(scope) {
				const collected = pairs(scope.contents.metadata);
				// The interpreter also calls \`block\` with the RootScope at end of input.
				if (scope.type === "root") {
					const data: {[name: string]: any} = {};
					for (const [value, key] of collected) {
						if (key == null || key === "document") {
							continue;
						}
						data[key] = value;
					}
					return prepareMetadata(data);
				}
				const dataType = (this as any).dataType;
				if (dataType === "array") {
					return Object.assign(collected.slice(), {__type__: "array"});
				} else if (dataType === "object") {
					const data: {[name: string]: any} = {__type__: "object"};
					for (const [value, key] of collected) {
						if (key == null) {
							continue;
						}
						data[key] = value;
					}
					return data;
				}
				return scope.contents.text.trim();
			},
		},
	},
};

const metadataRules: PartialRule[] = [];

// ======================================================================
// MARKDOWN
// ======================================================================
//
// An opt-in output: \`new Interpreter([...base, md])\` adds \`result.md\`, the
// document as Markdown. It exists for places that render Markdown and nothing
// else, such as a README on GitHub or npm. It is not part of \`base\`.

const mdInitial = {md: ""};

// Characters that would start Markdown inline markup if left bare.
const mdEscape = (text: string): string =>
	text.replace(/[\\\\\`*_[\\]<]/g, (character) => "\\\\" + character);

// A line that would be read as a heading, quote, list item or rule gets its
// first character escaped so it stays a paragraph.
const mdEscapeLineStart = (line: string): string =>
	line
		.replace(/^(\\d+)([.)])(?=\\s|$)/, "$1\\\\$2")
		.replace(/^([#>+-]|={3,}$)/, "\\\\$1");

// A code span or fence must be longer than any run of backticks it contains.
function mdFence(text: string, minimum: number): string {
	const longest = Math.max(
		0,
		...(text.match(/\`+/g) || []).map((r) => r.length),
	);
	return "\`".repeat(Math.max(minimum, longest + 1));
}

// Indent every line after the first, so a list item or quote can hold several.
const mdIndent = (text: string, indent: string): string =>
	text.replace(/\\n(?=[^\\n])/g, "\\n" + indent);

const mdDestination = (url: string): string =>
	/[\\s()<>]/.test(url) ? \`<\${url.replace(/[<>]/g, "")}>\` : url;

const mdDefaultRule: PartialRule = {
	outputs: {
		md: {
			literal(node, parent) {
				if (node.type !== "text" && node.type !== "error") {
					return parent.contents.md;
				}
				return parent.contents.md + mdEscape(node.value);
			},
			inline(scope, parent) {
				const groups = scope.groups;
				if (groups.length === 0) {
					return parent.contents.md;
				}
				return (
					parent.contents.md + groups[groups.length - 1].contents.md.trim()
				);
			},
			line(scope, parent) {
				const children = scope.contents.md.trim();
				if (scope.name === "document") {
					return children && children + "\\n";
				} else if (!children) {
					return parent.contents.md;
				} else if (scope.type === "block") {
					return parent.contents.md + children + "\\n\\n";
				}
				return parent.contents.md + mdEscapeLineStart(children) + "\\n\\n";
			},
			block(scope) {
				return scope.contents.md;
			},
		},
	},
};

const mdInlineWrap = (name: string, mark: string): RuleSpec => ({
	name,
	outputs: {
		md: {
			inline: (g) =>
				g.length === 0 || !g.body.md ? "" : mark + g.body.md + mark,
		},
	},
});

const mdHeading = (name: string, level: number): RuleSpec => ({
	name,
	outputs: {
		md: {
			line: (g) => (g.body.md ? \`\${"#".repeat(level)} \${g.body.md}\\n\\n\` : ""),
		},
	},
});

// Verbatim text is written as it is: no Markdown escaping inside code.
const mdVerbatim = (node: {type: string; value?: string}): string =>
	node.type === "text" ? node.value! : "";

const mdList = (name: string, marker: string): RuleSpec => ({
	name,
	outputs: {
		md: {
			line: (g) =>
				g.body.md
					? marker + mdIndent(g.body.md, " ".repeat(marker.length)) + "\\n"
					: "",
			block: (g) => (g.body.md ? g.body.md + "\\n\\n" : ""),
		},
	},
});

const mdSection = (name: string, level: number): RuleSpec => ({
	name,
	outputs: {
		md: {
			block: (g) =>
				\`\${"#".repeat(level)} \${g.head.md}\\n\\n\` +
				(g.body.md ? g.body.md + "\\n\\n" : ""),
		},
	},
});

const mdRenderRules: RuleSpec[] = [
	...[1, 2, 3, 4, 5, 6].map((n) => mdHeading(\`h\${n}\`, n)),
	{name: "hr", outputs: {md: {inline: () => "---"}}},
	mdInlineWrap("b", "**"),
	mdInlineWrap("i", "*"),
	mdInlineWrap("strike", "~~"),
	{
		name: "link",
		outputs: {
			md: {
				inline: (g) =>
					g.length === 0 ? "" : \`[\${g.body.md}](\${mdDestination(g[0].text)})\`,
			},
		},
	},
	{
		name: "image",
		outputs: {
			md: {
				inline: (g) =>
					g.length === 0
						? ""
						: \`![\${g[1] ? g[1].md : ""}](\${mdDestination(g[0].text)})\`,
			},
		},
	},
	{
		// Markdown has no figure; a caption is an emphasized paragraph under
		// whatever it captions.
		name: "caption",
		outputs: {
			md: {
				line: (g, scope) => {
					const children = g.body.md;
					if (!children) {
						return "";
					} else if (scope.type === "block") {
						return children + "\\n\\n";
					} else if ((scope as {revised?: boolean}).revised) {
						return mdEscapeLineStart(children) + "\\n\\n";
					}
					return \`*\${children}*\\n\\n\`;
				},
			},
		},
	},
	mdList("ol", "1. "),
	mdList("ul", "- "),
	{
		name: "blockquote",
		outputs: {
			md: {
				block: (g) => g.body.md
					? g.body.md
						.split("\\n")
						.map((line: string) => (line ? "> " + line : ">"))
						.join("\\n") + "\\n\\n"
					: "",
			},
		},
	},
	{
		name: "code",
		outputs: {
			md: {
				literal: mdVerbatim,
				inline: (g) => {
					if (g.length === 0) {
						return "";
					}
					const text: string = g.body.md;
					const fence = mdFence(text, 1);
					const pad = /^\`|\`$/.test(text) ? " " : "";
					return fence + pad + text + pad + fence;
				},
			},
		},
	},
	{
		name: "codeblock",
		outputs: {
			md: {
				literal: mdVerbatim,
				inline: (g) => {
					if (g.length === 0) {
						return "";
					}
					const language = g.length > 1 ? g[0].text : "";
					const text: string = g.body.md;
					const fence = mdFence(text, 3);
					return \`\${fence}\${language}\\n\${text}\\n\${fence}\`;
				},
				line: (g) => (g.body.md ? g.body.md + "\\n\\n" : ""),
			},
		},
	},
	mdSection("section", 1),
	mdSection("subsection", 2),
];

const mdRules: PartialRule[] = mdRenderRules.map(defineRule);

// ======================================================================
// BUNDLES
// ======================================================================

export const block: RuleExtension = {rules: blockRules};
export const errors: RuleExtension = {
	initial: errorsInitial,
	defaultRule: errorsDefaultRule,
	rules: errorsRules,
};
export const html: RuleExtension = {
	initial: htmlInitial,
	defaultRule: htmlDefaultRule,
	rules: htmlRules,
};
export const elements: RuleExtension = {
	initial: elementsInitial,
	defaultRule: elementsDefaultRule,
	rules: elementsRules,
};
export const metadata: RuleExtension = {
	initial: metadataInitial,
	defaultRule: metadataDefaultRule,
	rules: metadataRules,
};

// Opt-in: add after the base rules for a Markdown rendering in \`result.md\`.
export const md: RuleExtension = {
	initial: mdInitial,
	defaultRule: mdDefaultRule,
	rules: mdRules,
};

// The base rules, in registration order: a starting set, not a required one.
export const base: RuleExtension[] = [block, errors, html, elements, metadata];
`;function ls(e,t){let n=t&&new Set(t.map(s=>{var l,a;return(a=(l=s.position)==null?void 0:l.start)==null?void 0:a.offset})),r=e.split(`
`),i=r.map(()=>[]),o=0;try{for(let s of new Pt(e)){let l=e.slice(s.position.start.offset,s.position.end.offset),a=s.type==="tag"?"t-tag":s.type==="boundary"?"t-punct":s.type==="error"?!n||n.has(s.position.start.offset)?"t-error":"t-punct":null,c=l.split(`
`);for(let u=0;u<c.length;u++)u>0&&o++,c[u]&&i[o]&&i[o].push({text:c[u],kind:a})}}catch{return r.map(s=>s?[{text:s,kind:null}]:[])}return i}var Bn=ci,di=ui;function Wn(e){let n=new Function("defineRule","jsx",e)(ae,$r),r=Array.isArray(n)?n:n==null?void 0:n.rules;if(!Array.isArray(r))throw new Error("The rules tab must return {rules: [...]}");let i=!Array.isArray(n)&&n.components||{};return{rules:r,interpreter:new Pn([...ii,{rules:r}]),components:i}}var Dt=Wn(Bn),as=Dt.interpreter,cs=Dt.components,pi=`\\title Why Sup is interesting
\\begin author
\\name Ada Lovelace
\\email ada@example.com
\\end
\\begin tags
markup
documents
structured-data
\\end
\\begin document
\\section One parse, many outputs

This document is parsed \\b{once}. Everything to the right \u2014 the rendered HTML, the element tree, and the metadata \u2014 falls out of that \\i{same} parse, together. Type, and watch them all move at once.

The tags at the top never render. They become the document's \\b{metadata}.

I rate it \\rating{4}. And \\code|\\rating| is not built in: it is defined on the \\b{rules} tab, in a few lines of JavaScript you can edit. It renders as stars \\i{and} emits structured data. In the \\b{components} panel it is a live Crank component \u2014 click a star, then keep typing.

\\begin ul
\\- edit anything, every panel updates together
\\- type a stray brace to see diagnostics appear
\\end
\\end
`;function*us({children:e}){for({children:e}of this)try{yield e}catch(t){yield K("div",{class:"pg-problem",children:["A component threw: ",(t==null?void 0:t.message)??String(t)]})}}function hi(e,t=as){try{let n=t.interpret(e);return{html:n.html,elements:n.elements,metadata:n.metadata,errors:n.errors}}catch(n){return{html:"",elements:[],metadata:{},errors:[{message:(n==null?void 0:n.message)??String(n)}]}}}function gi({source:e,keyOf:t,diagnostics:n}){let r=e.split(`
`);e.endsWith(`
`)&&r.pop();let i=ls(e,n),o=0;return r.map((s,l)=>{let a=t?t(l,o):void 0;o+=s.length+1;let c=i[l]??[];return v("div",{children:c.length?c.map(u=>u.kind?v("span",{class:u.kind,children:u.text}):u.text):v("br",{})},a)})}function dt({name:e,note:t,grow:n,children:r}){return K("section",{class:"pg-panel",style:`flex: ${n??1} 1 0;`,children:[K("header",{class:"pg-panel-head",children:[v("span",{class:"pg-panel-name",children:e}),v("span",{class:"pg-panel-note",children:t})]}),v("div",{class:"pg-panel-body",children:r})]})}function mi({out:e,elapsed:t,using:n=cs}){let r=e.errors.length;return K(si,{children:[K("div",{class:"pg-arrow",children:[v("div",{class:"pg-arrow-line"}),K("div",{class:"pg-arrow-label",children:["one parse",v("br",{}),K("span",{class:"pg-arrow-time",children:[t,"ms"]})]}),v("div",{class:"pg-arrow-line"})]}),K("div",{class:"pg-outputs",children:[K("div",{class:"pg-row",style:"flex: 3 1 0;",children:[v(dt,{name:"html",note:"a string, set as innerHTML",children:v("div",{class:"pg-render",innerHTML:e.html})}),v(dt,{name:"components",note:"elements \u2192 live Crank components",children:v("div",{class:"pg-render",children:v(us,{children:v(ai,{elements:e.elements,components:n})})})})]}),v(dt,{name:"elements",note:"structured tree",grow:2,children:v("pre",{class:"pg-code",children:JSON.stringify(e.elements,null,1)})}),v(dt,{name:"metadata",note:"extracted record",grow:1,children:v("pre",{class:"pg-code",children:JSON.stringify(e.metadata,null,1)})}),v(dt,{name:r?`errors (${r})`:"errors",note:"diagnostics",grow:1,children:r?v("ul",{class:"pg-error-list",children:e.errors.map(i=>v("li",{children:i.message}))}):v("div",{class:"pg-empty",children:"none \u2014 the document is well-formed"})})]})]})}var fi=[{id:"document",label:"document",note:"highlighted by the real tokenizer"},{id:"rules",label:"rules",note:"this playground's tags \u2014 edit them"},{id:"base",label:"base rules",note:"what ships with Sup, read-only"}];function yi({tab:e="document",onselect:t}){let n=fi.find(({id:r})=>r===e);return K("header",{class:"pg-panel-head pg-tabs",children:[fi.map(({id:r,label:i})=>v("button",{type:"button",class:r===e?"pg-tab on":"pg-tab","aria-pressed":r===e?"true":"false",onclick:t&&(()=>t(r)),children:i})),v("span",{class:"pg-panel-note",children:n.note})]})}function bi({source:e,keyOf:t}){let n=e.split(`
`);e.endsWith(`
`)&&n.pop();let r=0;return n.map((i,o)=>{let s=t?t(o,r):void 0;return r+=i.length+1,v("div",{children:i||v("br",{})},s)})}var ki=e=>e.endsWith(`
`)?e:e+`
`,fs=250;function*wi({initial:e=pi}){let t=new $t({value:ki(e)}),n=new $t({value:ki(Bn)}),r="document",i=!1,o=Dt,s=n.value,l=null,a,c=()=>{s=n.value;try{o=Wn(n.value),l=null}catch(d){l=(d==null?void 0:d.message)??String(d)}};this.addEventListener("statechange",()=>{i=!0,this.refresh(),n.value!==s&&(clearTimeout(a),a=setTimeout(()=>this.refresh(c),fs))}),this.cleanup(()=>clearTimeout(a));let u=d=>this.refresh(()=>r=d),f=!0;for({}of this){let d=f||i&&r==="document",p=f||i&&r==="rules";f=!1,i=!1;let h=Date.now(),w=hi(t.value,o.interpreter),g=Date.now()-h;yield K("div",{class:"pg",children:[K("section",{class:"pg-source",children:[v(yi,{tab:r,onselect:u}),l&&K("div",{class:"pg-problem",children:["rules: ",l]}),v("div",{class:"pg-pane",hidden:r!=="document",children:d?v(En,{state:t,children:v("pre",{class:"pg-editor",contenteditable:"true",spellcheck:"false",children:v(gi,{source:t.value,keyOf:(k,x)=>t.keyer.keyAt(x),diagnostics:w.errors})})}):v(De,{})}),v("div",{class:"pg-pane",hidden:r!=="rules",children:p?v(En,{state:n,children:v("pre",{class:"pg-editor pg-nowrap",contenteditable:"true",spellcheck:"false",children:v(bi,{source:n.value,keyOf:(k,x)=>n.keyer.keyAt(x)})})}):v(De,{})}),v("div",{class:"pg-pane",hidden:r!=="base",children:v("pre",{class:"pg-editor pg-nowrap pg-readonly",children:di})})]}),v(mi,{out:w,elapsed:g,using:o.components})]})}}var Mt=document.getElementById("playground");if(Mt){let e=Mt.getAttribute("data-initial")??void 0;Mt.innerHTML="",gr.render(v(wi,{initial:e}),Mt)}
