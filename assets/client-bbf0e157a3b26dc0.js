function qn(e){return e!=null&&typeof e.addEventListener=="function"&&typeof e.removeEventListener=="function"&&typeof e.dispatchEvent=="function"}function Q(e,t,n){Object.defineProperty(e,t,{value:n,writable:!1,configurable:!0})}function Hn(e){return typeof e=="function"||e!==null&&typeof e=="object"&&typeof e.handleEvent=="function"}function Kn(e){return typeof e=="boolean"?{capture:e}:e??{}}var qe=Symbol.for("CustomEventTarget.parent"),ue=Symbol.for("CustomEventTarget.listeners"),ge=Symbol.for("CustomEventTarget.delegates"),Gt=Symbol.for("CustomEventTarget.dispatchSelf"),Oe=class{constructor(t=null){this[qe]=t,this[ue]=[],this[ge]=new Set}addEventListener(t,n,r){if(!Hn(n))return;let i=this[ue];r=Kn(r);let o;typeof n=="function"?o=n:o=l=>n.handleEvent(l);let s={type:t,listener:n,callback:o,options:r};if(r.once&&(s.callback=function(){let l=i.indexOf(s);return l!==-1&&i.splice(l,1),o.apply(this,arguments)}),!i.some(l=>s.type===l.type&&s.listener===l.listener&&!s.options.capture==!l.options.capture)){i.push(s);for(let l of this[ge])l.addEventListener(t,s.callback,s.options)}}removeEventListener(t,n,r){let i=this[ue];if(i==null||!Hn(n))return;let o=Kn(r),s=i.findIndex(a=>a.type===t&&a.listener===n&&!a.options.capture==!o.capture);if(s===-1)return;let l=i[s];i.splice(s,1);for(let a of this[ge])a.removeEventListener(l.type,l.callback,l.options)}dispatchEvent(t){let n=[];for(let l=this[qe];l;l=l[qe])n.push(l);let r=!1,i=!1,o=t.stopPropagation;Q(t,"stopPropagation",()=>(r=!0,o.call(t)));let s=t.stopImmediatePropagation;Q(t,"stopImmediatePropagation",()=>(i=!0,s.call(t))),Q(t,"target",this);try{Q(t,"eventPhase",1);for(let l=n.length-1;l>=0;l--){let a=n[l],c=a[ue];Q(t,"currentTarget",a);for(let u=0;u<c.length;u++){let f=c[u];if(f.type===t.type&&f.options.capture){try{f.callback.call(a,t)}catch(d){console.error(d)}if(i)return!0}}if(r)return!0}{if(Q(t,"eventPhase",2),Q(t,"currentTarget",this),this[Gt](t),i)return!0;let l=this[ue];for(let a=0;a<l.length;a++){let c=l[a];if(c.type===t.type){try{c.callback.call(this,t)}catch(u){console.error(u)}if(i)return!0}}if(r)return!0}if(t.bubbles){Q(t,"eventPhase",3);for(let l=0;l<n.length;l++){let a=n[l];Q(t,"currentTarget",a);let c=a[ue];for(let u=0;u<c.length;u++){let f=c[u];if(f.type===t.type&&!f.options.capture){try{f.callback.call(a,t)}catch(d){console.error(d)}if(i)return!0}}if(r)return!0}}}finally{return Q(t,"eventPhase",0),Q(t,"currentTarget",null),!t.defaultPrevented}}[Gt](t){}};Oe.dispatchEventOnSelf=Gt;function Ht(e,t,n=r=>e===r){for(let r=e;r&&n(r);r=r[qe])for(let i=0;i<t.length;i++){let o=t[i];if(!(!qn(o)||r[ge].has(o))){r[ge].add(o);for(let s of r[ue])o.addEventListener(s.type,s.callback,s.options)}}}function Vn(e,t,n=r=>e===r){for(let r=e;r&&n(r);r=r[qe])for(let i=0;i<t.length;i++){let o=t[i];if(!(!qn(o)||!r[ge].has(o))){r[ge].delete(o);for(let s of r[ue])o.removeEventListener(s.type,s.callback,s.options)}}}function Kt(e){let t=e[ue],n=e[ge];for(let r=0;r<t.length;r++){let i=t[r];for(let o of n)o.removeEventListener(i.type,i.callback,i.options)}t.length=0,n.clear()}var vs=typeof performance<"u"&&typeof performance.mark=="function",Xn=!1;function oe(e){Xn&&performance.mark("\u2699 "+e)}function G(e){if(Xn){let t="\u2699 "+e;try{performance.measure(t,t)}catch{}performance.clearMarks(t)}}function Vt(e){return e===void 0?[]:Array.isArray(e)?e:[e]}function me(e){return e.length===0?void 0:e.length===1?e[0]:e}function Jn(e){return e==null?[]:Array.isArray(e)?e:typeof e=="string"||typeof e[Symbol.iterator]!="function"?[e]:[...e]}function Yn(e){return e!=null&&typeof e.next=="function"}function $(e){return e!=null&&typeof e.then=="function"}function Ti(e){let t=new Set,n={deferreds:t,settled:!1};return Promise.resolve(e).then(r=>{for(let{resolve:i}of t)i(r);t.clear(),n.settled=!0},r=>{for(let{reject:i}of t)i(r);t.clear(),n.settled=!0}),n}var qt=new WeakMap;function Ve(e){let t;return new Promise((r,i)=>{t={resolve:r,reject:i};for(let o of e){if(!$(o)){Promise.resolve(o).then(r,i);continue}let s=qt.get(o);s===void 0?(s=Ti(o),s.deferreds.add(t),qt.set(o,s)):s.settled?Promise.resolve(o).then(r,i):s.deferreds.add(t)}}).finally(()=>{for(let r of e)if($(r)){let i=qt.get(r);i&&i.deferreds.delete(t)}})}function M(e,...t){let n=Error.stackTraceLimit;Error.stackTraceLimit=50;let r=new Error(e);typeof Error.captureStackTrace=="function"&&Error.captureStackTrace(r,M),Error.stackTraceLimit=n,console.error(r,...t)}var se=()=>{};function T(e){return typeof e=="function"?e.name||"Anonymous":typeof e=="string"?e:e.description||"Anonymous"}var pe="",N=Symbol.for("crank.Portal"),Me=Symbol.for("crank.Copy"),ye=Symbol.for("crank.Text"),bt=Symbol.for("crank.Raw"),sr=Symbol.for("crank.Element"),Ze=class{constructor(t,n){this.tag=t,this.props=n}};Ze.prototype.$$typeof=sr;function lr(e){return e!=null&&e.$$typeof===sr}var Zn=["crank-","c-","$"],Qn=["key","ref","static","copy"];function Y(e,t,...n){t==null&&(t={}),"static"in t&&(M("The `static` prop is deprecated. Use `copy` instead."),t.copy=t.static,delete t.static);for(let r=0;r<Zn.length;r++){let i=Zn[r];for(let o=0;o<Qn.length;o++){let s=Qn[o],l=i+s;if(l in t){let a=s==="static"?"copy":s;M(`The \`${l}\` prop is deprecated. Use \`${a}\` instead.`),t[a]=t[l],delete t[l]}}}return n.length>1?t={...t,children:n}:n.length===1&&(t={...t,children:n[0]}),new Ze(e,t)}function Ii(e){if(!lr(e))throw new TypeError(`Cannot clone non-element: ${String(e)}`);return new Ze(e.tag,{...e.props})}function tn(e){if(!(typeof e=="boolean"||e==null)){{if(typeof e=="string"||lr(e))return e;if(typeof e[Symbol.iterator]=="function")return Y(pe,null,e)}return e.toString()}}var te=1,H=2,Pe=4,Qe=8,A=16,Je=32,ee=64,er=128,U=256,O=512,nn=1024,Le=2048,Ae=4096,et=8192,fe=16384,X=32768,De=65536,Xe=1<<17,mt=1<<18;function y(e,t){return!!(e.f&t)}function m(e,t,n=!0){n?e.f|=t:e.f&=~t}var le=class{constructor(t){this.f=0,this.el=t,this.ctx=void 0,this.children=void 0,this.fallback=void 0,this.value=void 0,this.oldProps=void 0,this.pendingDiff=void 0,this.onNextDiff=void 0,this.graveyard=void 0,this.lingerers=void 0}};function ar(e){let t=new le(e.el);return t.f=e.f,t.ctx=e.ctx,t.children=e.children,t.fallback=e.fallback,t.value=e.value,t.scope=e.scope,t.oldProps=e.oldProps,t.pendingDiff=e.pendingDiff,t.onNextDiff=e.onNextDiff,t.graveyard=e.graveyard,t.lingerers=e.lingerers,t}function L(e,t=!1,n){return y(e,ee)&&t?e.fallback?L(e.fallback,t,n):void 0:e.fallback&&!y(e,te)?e.fallback?L(e.fallback,t,n):e.fallback:e.el.tag===N?void 0:e.el.tag===pe||typeof e.el.tag=="function"?(n!=null&&e.ctx&&(e.ctx.index=n),me(de(e,n))):e.value}function de(e,t){let n=[],r=e.lingerers,i=e.children,o=Array.isArray(i),s=i===void 0?0:o?i.length:1,l=t;for(let a=0;a<s;a++){if(r!=null&&r[a]!=null){let u=r[a];for(let f of u){let d=L(f,!0,l);if(Array.isArray(d)){for(let p=0;p<d.length;p++)n.push(d[p]);l!=null&&(l+=d.length)}else d&&(n.push(d),l!=null&&l++)}}let c=o?i[a]:i;if(c){let u=L(c,!0,l);if(Array.isArray(u)){for(let f=0;f<u.length;f++)n.push(u[f]);l!=null&&(l+=u.length)}else u&&(n.push(u),l!=null&&l++)}}if(r!=null&&r.length>s)for(let a=s;a<r.length;a++){let c=r[a];if(c!=null)for(let u of c){let f=L(u,!0,l);if(Array.isArray(f)){for(let d=0;d<f.length;d++)n.push(f[d]);l!=null&&(l+=f.length)}else f&&(n.push(f),l!=null&&l++)}}return n}function St(e){let t,n;return{key:t,ref:t,copy:t,hydrate:t,children:t,...n}=e,n}var _i={create(){throw new Error("adapter must implement create")},adopt(){throw new Error("adapter must implement adopt() for hydration")},scope:({scope:e})=>e,read:e=>e,text:({value:e})=>e,raw:({value:e})=>e,patch:se,arrange:se,remove:se,finalize:se},kt=class{constructor(t){this.cache=new WeakMap,this.adapter={..._i,...t}}render(t,n,r){let i=tr(this,r,{children:t,root:n});return nr(this.adapter,n,i,t)}hydrate(t,n,r){let i=tr(this,r,{children:t,root:n,hydrate:!0});return nr(this.adapter,n,i,t)}};function tr(e,t,{children:n,root:r,hydrate:i}){let o,s=t&&t[C];typeof r=="object"&&r!==null&&(o=e.cache.get(r));let l=e.adapter;if(o===void 0)o=new le(Y(N,{children:n,root:r,hydrate:i})),o.value=r,o.ctx=s,o.scope=l.scope({tag:N,tagName:T(N),props:St(o.el.props),scope:void 0,root:r}),typeof r=="object"&&r!==null&&n!=null&&e.cache.set(r,o);else{if(o.ctx!==s)throw new Error("A previous call to render() was passed a different context");o.el=Y(N,{children:n,root:r,hydrate:i}),typeof r=="object"&&r!==null&&n==null&&e.cache.delete(r)}return o}function nr(e,t,n,r){let i="commit ("+T(n.el.tag)+")";oe("diff");let o=rt(e,t,n,n.ctx,n.scope,n,r),s=[];return $(o)?o.then(()=>(G("diff"),oe(i),Yt(e,n,n,n.ctx,n.scope,t,0,s,void 0),G(i),s.length>0?Promise.all(s).then(()=>((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(me(de(n))))):((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(me(de(n)))))):(G("diff"),oe(i),Yt(e,n,n,n.ctx,n.scope,t,0,s,void 0),G(i),s.length>0?Promise.all(s).then(()=>((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(me(de(n))))):((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(me(de(n)))))}function Ni(e,t,n,r,i,o,s){let l=tn(s),a=o.children,c,u;if(typeof l=="object"){let f=!1,d=typeof a=="object"?a.el.props.key:void 0,p=l.props.key;if(d!==p&&(typeof a=="object"&&(c=c||[]).push(a),a=void 0),l.tag===Me)f=!0;else if(typeof a=="object"&&a.el===l&&y(a,H))f=!0;else{if(a&&a.el.tag===l.tag)a.el=l,l.props.copy&&typeof l.props.copy!="string"&&(f=!0);else if(a){let h=!1;for(let w=a,g=a.fallback;g;w=g,g=g.fallback)if(g.el.tag===l.tag){let k=ar(g);m(k,nn),w.fallback=k;let x=a;a=g,a.el=l,a.fallback=x,m(a,te,!1),h=!0;break}if(!h){let w=a;a=new le(l),a.fallback=w}}else a=new le(l);f&&y(a,H)||l.tag===bt||l.tag===ye||(l.tag===pe?u=rt(e,t,n,r,i,a,a.el.props.children):typeof l.tag=="function"?u=sn(e,t,n,r,i,a):u=cr(e,t,r,i,a))}typeof a=="object"&&(f?(m(a,Pe),u=rn(a)):m(a,Pe,!1))}else typeof l=="string"?typeof a=="object"&&a.el.tag===ye?a.el.props.value=l:(typeof a=="object"&&(c=c||[]).push(a),a=new le(Y(ye,{value:l}))):(typeof a=="object"&&(c=c||[]).push(a),a=void 0);if(o.children=a,$(u)){let f=u.finally(()=>{if(m(o,te),c)if(o.graveyard)for(let h=0;h<c.length;h++)o.graveyard.push(c[h]);else o.graveyard=c}),d,p=o.pendingDiff=Ve([f,new Promise(h=>d=h)]);return o.onNextDiff&&o.onNextDiff(p),o.onNextDiff=d,p}else{if(m(o,te),c)if(o.graveyard)for(let f=0;f<c.length;f++)o.graveyard.push(c[f]);else o.graveyard=c;o.onNextDiff&&(o.onNextDiff(u),o.onNextDiff=void 0),o.pendingDiff=void 0}}function rt(e,t,n,r,i,o,s){if(!Array.isArray(s)&&(typeof s!="object"||s===null||typeof s[Symbol.iterator]!="function")&&!Array.isArray(o.children))return Ni(e,t,n,r,i,o,s);let l=Vt(o.children),a=[],c=Jn(s),u=[],f,d,p=!1,h=0,w=l.length,g;for(let k=0,x=c.length;k<x;k++){let b=h>=w?void 0:l[h],R=tn(c[k]);{let q=typeof b=="object"?b.el.props.key:void 0,W=typeof R=="object"?R.props.key:void 0;if(W!==void 0&&d&&d.has(W)&&(M(`Duplicate key found in <${T(o.el.tag)}>`,W),R=Ii(R),W=R.props.key=void 0),q===W)f!==void 0&&W!==void 0&&f.delete(W),h++;else if(f=f||Ci(l,h),W===void 0){for(;b!==void 0&&q!==void 0;)h++,b=l[h],q=typeof b=="object"?b.el.props.key:void 0;h++}else b=f.get(W),b!==void 0&&f.delete(W),(d=d||new Set).add(W)}let V;if(typeof R=="object"){let q=!1;if(R.tag===Me)q=!0;else if(typeof b=="object"&&b.el===R&&y(b,H))q=!0;else{if(b&&b.el.tag===R.tag)b.el=R,R.props.copy&&typeof R.props.copy!="string"&&(q=!0);else if(b){let W=!1;for(let Ce=b,ie=b.fallback;ie;Ce=ie,ie=ie.fallback)if(ie.el.tag===R.tag){let gt=ar(ie);m(gt,nn),Ce.fallback=gt;let Wt=b;b=ie,b.el=R,b.fallback=Wt,m(b,te,!1),W=!0;break}if(!W){let Ce=b;b=new le(R),b.fallback=Ce}}else b=new le(R);q&&y(b,H)||R.tag===bt||R.tag===ye||(R.tag===pe?V=rt(e,t,n,r,i,b,b.el.props.children):typeof R.tag=="function"?V=sn(e,t,n,r,i,b):V=cr(e,t,r,i,b))}typeof b=="object"&&(q?(m(b,Pe),V=rn(b)):m(b,Pe,!1)),$(V)&&(p=!0)}else typeof R=="string"?typeof b=="object"&&b.el.tag===ye?b.el.props.value=R:(typeof b=="object"&&(g=g||[]).push(b),b=new le(Y(ye,{value:R}))):(typeof b=="object"&&(g=g||[]).push(b),b=void 0);u[k]=V,a[k]=b}for(;h<w;h++){let k=l[h];typeof k=="object"&&(typeof k.el.props.key>"u"||!d||!d.has(k.el.props.key))&&(g=g||[]).push(k)}if(f!==void 0&&f.size>0){g=g||[];for(let k of f.values())g.push(k)}if(o.children=me(a),p){let k=Promise.all(u).then(()=>{}).finally(()=>{if(m(o,te),g)if(o.graveyard)for(let R=0;R<g.length;R++)o.graveyard.push(g[R]);else o.graveyard=g}),x,b=o.pendingDiff=Ve([k,new Promise(R=>x=R)]);return o.onNextDiff&&o.onNextDiff(b),o.onNextDiff=x,b}else{if(m(o,te),g)if(o.graveyard)for(let k=0;k<g.length;k++)o.graveyard.push(g[k]);else o.graveyard=g;o.onNextDiff&&(o.onNextDiff(u),o.onNextDiff=void 0),o.pendingDiff=void 0}}function rn(e){if(e.ctx&&e.ctx.inflight)return e.ctx.inflight[1];if(e.pendingDiff)return e.pendingDiff}function Ci(e,t){let n=new Map;for(let r=t;r<e.length;r++){let i=e[r];typeof i=="object"&&typeof i.el.props.key<"u"&&n.set(i.el.props.key,i)}return n}function cr(e,t,n,r,i){let o=i.el,s=o.tag;return o.tag===N&&(t=i.value=o.props.root),y(i,H)?r=i.scope:r=i.scope=e.scope({tag:s,tagName:T(s),props:o.props,scope:r,root:t}),rt(e,t,i,n,r,i,i.el.props.children)}function Yt(e,t,n,r,i,o,s,l,a){if(y(n,Pe)&&y(n,H))return L(n);let c=n.el,u=c.tag;(typeof u=="function"||u===pe||u===N||u===bt||u===ye)&&(typeof c.props.copy=="string"&&M(`String copy prop ignored for <${T(u)}>. Use booleans instead.`),typeof c.props.hydrate=="string"&&M(`String hydrate prop ignored for <${T(u)}>. Use booleans instead.`));let f,d;return a&&c.props.hydrate!=null&&!c.props.hydrate&&typeof c.props.hydrate!="string"&&(d=a,a=void 0),typeof u=="function"?(n.ctx.index=s,f=$e(n.ctx,l,a)):(u===pe?f=on(e,t,r,i,o,n,s,l,a):u===ye?f=Oi(e,n,c,i,a,o):u===bt?f=Pi(e,t,n,i,a,o):f=Di(e,n,r,o,l,a),n.fallback&&(J(e,t,r,o,n.fallback,!1),n.fallback=void 0)),d&&d.splice(0,f==null?0:Array.isArray(f)?f.length:1),y(n,H)||(m(n,H),typeof u!="function"&&u!==pe&&u!==N&&typeof c.props.ref=="function"&&c.props.ref(e.read(f))),f}function on(e,t,n,r,i,o,s,l,a){let c=[],u=o.children,f=Array.isArray(u),d=u===void 0?0:f?u.length:1;for(let p=0;p<d;p++){let h=f?u[p]:u,w,g=!1;for(;h&&(!y(h,te)&&h.fallback||y(h,ee));){if(y(h,ee)&&h.ctx.schedule&&((w=w||[]).push(h.ctx.schedule.promise),g=!0),!y(h,te)&&y(h,H))for(let k of de(h))e.remove({node:k,parentNode:t.value,isNested:!1,root:i});if(h=h.fallback,w&&g&&h){if(y(h,te))w=void 0;else{let k=rn(h);w.push(k)}y(h,er)?g=!0:(m(h,er,!0),g=!1)}}if(w&&w.length>1&&l.push(Ve(w)),h){let k=Yt(e,t,h,n,r,i,s,l,a);if(Array.isArray(k)){for(let x=0;x<k.length;x++)c.push(k[x]);s+=k.length}else k&&(c.push(k),s++)}}if(o.graveyard){for(let p=0;p<o.graveyard.length;p++){let h=o.graveyard[p];J(e,t,n,i,h,!1)}o.graveyard=void 0}return o.lingerers&&(c=de(o)),c}function Oi(e,t,n,r,i,o){let s=e.text({value:n.props.value,scope:r,oldNode:t.value,hydrationNodes:i,root:o});return t.value=s,s}function Pi(e,t,n,r,i,o){if(!n.oldProps||n.oldProps.value!==n.el.props.value){let s=Vt(n.value);for(let l=0;l<s.length;l++){let a=s[l];e.remove({node:a,parentNode:t.value,isNested:!1,root:o})}n.value=e.raw({value:n.el.props.value,scope:r,hydrationNodes:i,root:o})}return n.oldProps=St(n.el.props),n.value}function Di(e,t,n,r,i,o){if(y(t,Pe)&&y(t,H))return L(t);let s=t.el.tag,l=St(t.el.props),a=t.oldProps,c=t.value,u,f=!1;if(a){for(let g in l)l[g]===Me&&(l[g]=a[g],(u=u||new Set).add(g));if(typeof t.el.props.copy=="string"){let g=new wt("copy",t.el.props.copy);if(g.include)for(let k of g.props)k in a&&(l[k]=a[k],(u=u||new Set).add(k));else for(let k in a)g.props.has(k)||(l[k]=a[k],(u=u||new Set).add(k));f=g.includes("children")}}let d=t.scope,p,h,w;if(!y(t,H))if(s===N){if(t.el.props.hydrate&&typeof t.el.props.hydrate!="string"&&(p=e.adopt({tag:s,tagName:T(s),node:c,props:l,scope:d,root:r}),p))for(let g=0;g<p.length;g++)e.remove({node:p[g],parentNode:c,isNested:!1,root:r})}else{if(!c&&o){let g=o.shift();if(typeof t.el.props.hydrate=="string")if(w=new wt("hydration",t.el.props.hydrate),w.include){h=new Set(Object.keys(l));for(let k of w.props)h.delete(k)}else h=w.props;if(p=e.adopt({tag:s,tagName:T(s),node:g,props:l,scope:d,root:r}),p){c=g;for(let k=0;k<p.length;k++)e.remove({node:p[k],parentNode:c,isNested:!1,root:r})}}c||(c=e.create({tag:s,tagName:T(s),props:l,scope:d,root:r})),t.value=c}if(s!==N&&e.patch({tag:s,tagName:T(s),node:c,props:l,oldProps:a,scope:d,root:r,copyProps:u,isHydrating:!!p,quietProps:h}),!f){let g=on(e,t,n,d,s===N?c:r,t,0,i,w&&!w.includes("children")?void 0:p);e.arrange({tag:s,tagName:T(s),node:c,props:l,children:g,oldProps:a,scope:d,root:r})}if(t.oldProps=l,s===N){fr(e,t.value);return}return c}var wt=class{constructor(t,n){this.include=!0,this.props=new Set;let r=!0,i=!0,o=n.split(/[,\s]+/);for(let s=0;s<o.length;s++){let l=o[s].trim();if(l)l.startsWith("!")?(r=!1,this.props.add(l.slice(1))):(i=!1,this.props.add(l));else continue}!i&&!r?(M(`Invalid ${t} prop "${n}".
Use prop or !prop but not both.`),this.include=!0,this.props.clear()):this.include=r}includes(t){return this.include?this.props.has(t):!this.props.has(t)}};function Mi(e,t){for(let n=t;n!==void 0;n=n.parent)if(n===e)return!0;return!1}var ur={};function fr(e,t,n){t!=null&&e.finalize(t),(typeof t!="object"||t===null)&&(t=ur);let r=Ye.get(t);if(r){let i=new Map;for(let[o,s]of r)(y(o.ret,ee)||n&&!Mi(n,o))&&(r.delete(o),i.set(o,s));i.size?Ye.set(t,i):Ye.delete(t);for(let[o,s]of r){let l=e.read(L(o.ret));for(let a of s)a(l)}}}function J(e,t,n,r,i,o){if(i.fallback&&(J(e,t,n,r,i.fallback,o),i.fallback=void 0),!y(i,nn)){if(i.lingerers){for(let s=0;s<i.lingerers.length;s++){let l=i.lingerers[s];if(l)for(let a of l)J(e,t,n,r,a,o)}i.lingerers=void 0}typeof i.el.tag=="function"?Bi(i.ctx,o):i.el.tag===pe?yt(e,t,n,r,i,o):i.el.tag===N?(yt(e,i,n,i.value,i,!1),i.value!=null&&e.finalize(i.value)):(yt(e,i,n,r,i,!0),y(i,H)&&(n&&Vn(n.ctx,[i.value],s=>s[C].host===t),e.remove({node:i.value,parentNode:t.value,isNested:o,root:r})))}}function yt(e,t,n,r,i,o){if(i.graveyard){for(let l=0;l<i.graveyard.length;l++){let a=i.graveyard[l];J(e,t,n,r,a,o)}i.graveyard=void 0}let s=i.children;if(Array.isArray(s))for(let l=0;l<s.length;l++){let a=s[l];typeof a=="object"&&J(e,t,n,r,a,o)}else s!==void 0&&J(e,t,n,r,s,o)}var Xt=new WeakMap,vt=new WeakMap,Et=new WeakMap,Ye=new WeakMap,Zt=class{constructor(t,n,r,i,o,s){this.adapter=t,this.root=n,this.host=r,this.parent=i,this.ctx=new Qt(this),this.scope=o,this.ret=s,this.iterator=void 0,this.inflight=void 0,this.enqueued=void 0,this.onPropsProvided=void 0,this.onPropsRequested=void 0,this.pull=void 0,this.index=0,this.schedule=void 0}},C=Symbol.for("crank.ContextState"),Qt=class extends Oe{constructor(t){super(t.parent?t.parent.ctx:null),this[C]=t}get props(){return this[C].ret.el.props}get value(){return console.warn("Context.value is deprecated."),this[C].adapter.read(L(this[C].ret))}get isExecuting(){return y(this[C].ret,A)}get isUnmounted(){return y(this[C].ret,U)}*[Symbol.iterator](){let t=this[C];m(t.ret,et);try{for(;!y(t.ret,U)&&!y(t.ret,O);){if(y(t.ret,X))throw new Error(`<${T(t.ret.el.tag)}> context iterated twice without a yield`);m(t.ret,X),yield t.ret.el.props}}finally{m(t.ret,et,!1)}}async*[Symbol.asyncIterator](){let t=this[C];m(t.ret,fe);try{for(;!y(t.ret,U)&&!y(t.ret,O);){if(y(t.ret,X))throw new Error(`<${T(t.ret.el.tag)}> context iterated twice without a yield`);if(m(t.ret,X),y(t.ret,De))m(t.ret,De,!1),yield t.ret.el.props;else{let n=await new Promise(r=>t.onPropsProvided=r);if(y(t.ret,U)||y(t.ret,O))break;yield n}t.onPropsRequested&&(t.onPropsRequested(),t.onPropsRequested=void 0)}}finally{m(t.ret,fe,!1),t.onPropsRequested&&(t.onPropsRequested(),t.onPropsRequested=void 0)}}refresh(t){let n=this[C];if(y(n.ret,U))return M(`Component <${T(n.ret.el.tag)}> is unmounted. Check the isUnmounted property if necessary.`),n.adapter.read(L(n.ret));if(y(n.ret,A))return M(`Component <${T(n.ret.el.tag)}> is already executing Check the isExecuting property if necessary.`),n.adapter.read(L(n.ret));if(t){let s=t();if($(s))return Promise.resolve(s).then(()=>y(n.ret,U)?n.adapter.read(L(n.ret)):this.refresh())}y(n.ret,ee)&&m(n.ret,Xe);let r="commit ("+T(n.ret.el.tag)+")",i,o=[];try{if(m(n.ret,Je),n.inflight&&m(n.ret,mt),i=dr(n),$(i))return i.then(()=>{oe(r);let l=$e(n,o);return G(r),n.adapter.read(l)}).then(l=>o.length?Promise.all(o).then(()=>n.adapter.read(L(n.ret))):l).catch(l=>{let a=nt(n,l,o);return a?a.then(()=>o.length?Promise.all(o).then(()=>n.adapter.read(L(n.ret))):n.adapter.read(L(n.ret))):o.length?Promise.all(o).then(()=>n.adapter.read(L(n.ret))):n.adapter.read(L(n.ret))}).finally(()=>m(n.ret,Je,!1));oe(r);let s=n.adapter.read($e(n,o));return G(r),o.length?Promise.all(o).then(()=>n.adapter.read(L(n.ret))):s}catch(s){let l=nt(n,s,o);return l?l.then(()=>{if(o.length)return Promise.all(o).then(()=>n.adapter.read(L(n.ret)))}).then(()=>n.adapter.read(L(n.ret))):o.length?Promise.all(o).then(()=>n.adapter.read(L(n.ret))):n.adapter.read(L(n.ret))}finally{$(i)||m(n.ret,Je,!1)}}schedule(t){if(!t)return new Promise(i=>this.schedule(i));let n=this[C],r=vt.get(n);r||(r=new Set,vt.set(n,r)),r.add(t)}after(t){if(!t)return new Promise(s=>this.after(s));let n=this[C],r=n.root||ur,i=Ye.get(r);i||(i=new Map,Ye.set(r,i));let o=i.get(n);o||(o=new Set,i.set(n,o)),o.add(t)}flush(t){M("Context.flush() method has been renamed to after()"),this.after(t)}cleanup(t){if(!t)return new Promise(i=>this.cleanup(i));let n=this[C];if(y(n.ret,U)){let i=n.adapter.read(L(n.ret));t(i);return}let r=Et.get(n);r||(r=new Set,Et.set(n,r)),r.add(t)}consume(t){for(let n=this[C].parent;n!==void 0;n=n.parent){let r=Xt.get(n);if(r&&r.has(t))return r.get(t)}}provide(t,n){let r=this[C],i=Xt.get(r);i||(i=new Map,Xt.set(r,i)),i.set(t,n)}[Oe.dispatchEventOnSelf](t){let n=this[C],r=n.ret.el.props["on"+t.type];if(typeof r=="function")r(t);else for(let i in n.ret.el.props)i.toLowerCase()==="on"+t.type.toLowerCase()&&(r=n.ret.el.props[i],typeof r=="function"&&r(t))}};function sn(e,t,n,r,i,o){let s;if(o.ctx){if(s=o.ctx,y(s.ret,A)){M(`Component <${T(s.ret.el.tag)}> is already executing`);return}else if(s.schedule)return s.schedule.promise.then(()=>sn(e,t,n,r,i,o))}else s=o.ctx=new Zt(e,t,n,r,i,o);return m(s.ret,Qe),dr(s)}function xe(e,t,n){if(y(e.ret,U)||y(e.ret,O))return;t===void 0&&M(`Component <${T(e.ret.el.tag)}> has ${n?"yielded":"returned"} undefined. If this was intentional, ${n?"yield":"return"} null instead.`);let r;try{m(e.ret,A),r=rt(e.adapter,e.root,e.host,e,e.scope,e.ret,tn(t)),r&&(r=r.catch(i=>en(e,i)))}catch(i){r=en(e,i)}finally{m(e.ret,A,!1)}return r}function dr(e){if(e.inflight){if(!e.enqueued){let t;e.enqueued=[new Promise(n=>t=n).finally(()=>rr(e)),e.inflight[0].finally(()=>{let[n,r]=ir(e);return t(n),r})]}}else{let[t,n]=ir(e);return t&&(e.inflight=[t.finally(()=>rr(e)),n]),n}return e.enqueued[1]}function rr(e){e.inflight=e.enqueued,e.enqueued=void 0}function ir(e){if(y(e.ret,U))return[void 0,void 0];let t=e.ret,n=!e.iterator,r=T(t.el.tag);if(m(e.ret,mt,!1),n){m(e.ret,A),Kt(e.ctx);let o;try{oe(r),o=t.el.tag.call(e.ctx,t.el.props,e.ctx)}catch(s){throw m(e.ret,O),s}finally{m(e.ret,A,!1)}if(Yn(o))e.iterator=o;else if($(o)){let s=o instanceof Promise?o:Promise.resolve(o);return s.then(()=>G(r),()=>G(r)),[s.catch(se),s.then(l=>xe(e,l,!1),l=>{throw m(e.ret,O),l})]}else return G(r),[void 0,xe(e,o,!1)]}let i;if(n){try{m(e.ret,A),oe(r),i=e.iterator.next()}catch(o){throw m(e.ret,O),o}finally{m(e.ret,A,!1)}$(i)?m(e.ret,Ae):m(e.ret,Le)}if(y(e.ret,Le)){if(n)G(r);else try{m(e.ret,A);let l=e.adapter.read(L(e.ret));oe(r),i=e.iterator.next(l),G(r)}catch(l){throw m(e.ret,O),l}finally{m(e.ret,A,!1)}if($(i))throw new Error("Mixed generator component");y(e.ret,et)&&!y(e.ret,X)&&!y(e.ret,U)&&!y(e.ret,Xe)&&M(`Component <${T(e.ret.el.tag)}> yielded/returned more than once in for...of loop`),m(e.ret,X,!1),m(e.ret,Xe,!1),i.done&&(m(e.ret,Le,!1),e.iterator=void 0);let o=xe(e,i.value,!i.done);return[$(o)?o.catch(se):void 0,o]}else{if(y(e.ret,fe))return G(r),or(e,i),[tt(e),e.pull&&e.pull.diff];{if(tt(e),!n)try{m(e.ret,A);let a=e.adapter.read(L(e.ret));oe(r),i=e.iterator.next(a)}catch(a){throw m(e.ret,O),a}finally{m(e.ret,A,!1)}if(!$(i))throw new Error("Mixed generator component");i.then(()=>G(r),()=>G(r));let o,s=i.then(a=>(y(e.ret,fe)?or(e,a):y(e.ret,et)&&!y(e.ret,X)&&!y(e.ret,U)&&!y(e.ret,Xe)&&M(`Component <${T(e.ret.el.tag)}> yielded/returned more than once in for...of loop`),m(e.ret,X,!1),m(e.ret,Xe,!1),a.done&&(m(e.ret,Ae,!1),e.iterator=void 0),y(e.ret,mt)&&!a.done?(m(e.ret,mt,!1),e.enqueued?e.enqueued[1]:void 0):o=xe(e,a.value,!a.done)),a=>{throw m(e.ret,O),a});return[i.then(()=>o,()=>{}).catch(se),s]}}}function tt(e){if(e.onPropsProvided)e.onPropsProvided(e.ret.el.props),e.onPropsProvided=void 0,m(e.ret,De,!1);else if(m(e.ret,De),y(e.ret,fe))return new Promise(t=>e.onPropsRequested=t);return e.pull&&e.pull.iterationP&&e.pull.iterationP.then(se,se)}async function or(e,t){if(!t||e.pull)return;e.pull={iterationP:void 0,diff:void 0,onChildError:void 0};let n=!1;try{let r;for(;!n;){$(t)&&(e.pull.iterationP=t);let i;e.pull.diff=new Promise(a=>i=a).then(()=>{y(e.ret,Qe)||y(e.ret,Je)||$e(e,[])},a=>{if(!(y(e.ret,Qe)||y(e.ret,Je))||!y(e.ret,X))return nt(e,a,[]);throw a});let o;try{o=await t}catch(a){n=!0,m(e.ret,O),m(e.ret,X,!1),i(Promise.reject(a));break}let s;{let a=!0,c=new Promise((u,f)=>{e.ctx.schedule(u),e.pull.onChildError=d=>{if(f(d),a)return r=d,tt(e),e.pull.diff}});c.catch(se),s=Object.create(c),s.then=function(u,f){return a=!1,c.then(u,f)},s.catch=function(u){return a=!1,c.catch(u)}}if(r!=null)try{if(m(e.ret,A),typeof e.iterator.throw!="function")throw r;o=await e.iterator.throw(r)}catch(a){n=!0,m(e.ret,O),m(e.ret,X,!1),i(Promise.reject(a));break}finally{r=void 0,m(e.ret,A,!1)}y(e.ret,fe)||m(e.ret,De,!1),n=!!o.done;let l;try{$(t)?!y(e.ret,X)&&y(e.ret,De)&&y(e.ret,fe)?l=void 0:l=xe(e,o.value,!o.done):l=void 0}catch(a){i(Promise.reject(a))}finally{i(l),m(e.ret,X,!1)}if(y(e.ret,U)){for(;(!o||!o.done)&&e.iterator&&y(e.ret,fe);)try{m(e.ret,A),o=await e.iterator.next(s)}catch(a){throw m(e.ret,O),a}finally{m(e.ret,A,!1)}if((!o||!o.done)&&e.iterator&&typeof e.iterator.return=="function")try{m(e.ret,A),await e.iterator.return()}catch(a){throw m(e.ret,O),a}finally{m(e.ret,A,!1)}break}else if(y(e.ret,fe)){if(!o.done)try{m(e.ret,A),t=e.iterator.next(s)}finally{m(e.ret,A,!1)}}else break}}finally{n&&(m(e.ret,Ae,!1),e.iterator=void 0),e.pull=void 0}}function $e(e,t,n){if(e.schedule)return e.schedule.promise.then(()=>{$e(e,[]),Jt(e)}),L(e.ret);let r=on(e.adapter,e.host,e,e.scope,e.root,e.ret,e.index,t,n);if(y(e.ret,U))return;Ht(e.ctx,r);let i=y(e.ret,ee),o,s=vt.get(e);if(s){vt.delete(e),m(e.ret,ee);let l=e.adapter.read(me(r));for(let a of s){let c=a(l);$(c)&&(o=o||[]).push(c)}if(o&&!y(e.ret,H)){let a=Promise.all(o).then(()=>{m(e.ret,ee,i),Jt(e),e.ret.fallback&&J(e.adapter,e.host,e.parent,e.root,e.ret.fallback,!1),e.ret.fallback=void 0}),c,u=Ve([a,new Promise(f=>c=f)]).finally(()=>{e.schedule=void 0});e.schedule={promise:u,onAbort:c},t.push(u)}else m(e.ret,ee,i)}else m(e.ret,ee,i);return y(e.ret,ee)||(y(e.ret,Qe)||Jt(e),e.ret.fallback&&J(e.adapter,e.host,e.parent,e.root,e.ret.fallback,!1),e.ret.fallback=void 0,m(e.ret,Qe,!1)),m(e.ret,H),L(e.ret,!0)}function ji(e,t){let n=[t];for(;n.length>0;){let r=n.pop();if(r===e)return!0;let i=r!==t&&(typeof r.el.tag=="string"&&r.el.tag!==pe||r.el.tag===N);if(r.children&&!i)if(Array.isArray(r.children))for(let o of r.children)o&&n.push(o);else n.push(r.children);r.fallback&&!y(r,te)&&n.push(r.fallback)}return!1}function Jt(e){let t=de(e.ret,e.index);Ht(e.ctx,t,s=>s[C].host===e.host);let n=e.host,r=e.ret;if(!ji(r,n)||!y(n,H))return;let i=St(n.el.props),o=de(n,0);e.adapter.arrange({tag:n.el.tag,tagName:T(n.el.tag),node:n.value,props:i,oldProps:i,children:o,scope:n.scope,root:e.root}),fr(e.adapter,e.root,e)}async function Bi(e,t){if(y(e.ret,U))return;let n,r=Et.get(e);if(r){let o=e.adapter.read(L(e.ret));Et.delete(e);for(let s of r){let l=s(o);$(l)&&(n=n||[]).push(l)}}let i=!1;if(!t&&n){i=!0;let o=e.index,s=e.host.lingerers||(e.host.lingerers=[]),l=s[o];l==null&&(l=new Set,s[o]=l),l.add(e.ret),await Promise.all(n),l.delete(e.ret),l.size===0&&(s[o]=void 0),s.some(Boolean)||(e.host.lingerers=void 0)}if(!y(e.ret,U)&&(m(e.ret,U),e.schedule&&(e.schedule.onAbort(),e.schedule=void 0),Kt(e.ctx),yt(e.adapter,e.host,e,e.root,e.ret,t),i&&e.root!=null&&e.adapter.finalize(e.root),e.iterator)){if(e.pull){tt(e);return}e.inflight&&await e.inflight[1];let o;if(y(e.ret,et))try{m(e.ret,A);let s=e.adapter.read(L(e.ret)),l=e.iterator.next(s);if($(l)){if(!y(e.ret,Ae))throw new Error("Mixed generator component");o=await l}else{if(!y(e.ret,Le))throw new Error("Mixed generator component");o=l}}catch(s){throw m(e.ret,O),s}finally{m(e.ret,A,!1)}if((!o||!o.done)&&e.iterator&&typeof e.iterator.return=="function")try{m(e.ret,A);let s=e.iterator.return();if($(s)){if(!y(e.ret,Ae))throw new Error("Mixed generator component");o=await s}else{if(!y(e.ret,Le))throw new Error("Mixed generator component");o=s}}catch(s){throw m(e.ret,O),s}finally{m(e.ret,A,!1)}}}function en(e,t){if(!e.iterator)throw t;if(e.pull)return e.pull.onChildError(t),e.pull.diff;if(!e.iterator.throw)throw t;tt(e);let n;try{m(e.ret,A),n=e.iterator.throw(t)}catch(r){throw m(e.ret,O),r}finally{m(e.ret,A,!1)}return $(n)?n.then(r=>(r.done&&(m(e.ret,Le,!1),m(e.ret,Ae,!1),e.iterator=void 0),xe(e,r.value,!r.done)),r=>{throw m(e.ret,O),r}):(n.done&&(m(e.ret,Le,!1),m(e.ret,Ae,!1),e.iterator=void 0),xe(e,n.value,!n.done))}function nt(e,t,n){let r=e.parent;if(!r)throw t;let i;try{i=en(r,t)}catch(o){return nt(r,o,n)}if($(i))return i.then(()=>{$e(r,n)},o=>nt(r,o,n));$e(r,n)}function ln(e){return e.startsWith("--")?e:/^[A-Z]/.test(e)?`-${e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`).slice(1)}`:e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`)}var Wi=new Set(["animation-iteration-count","aspect-ratio","border-image-outset","border-image-slice","border-image-width","box-flex","box-flex-group","box-ordinal-group","column-count","columns","flex","flex-grow","flex-positive","flex-shrink","flex-negative","flex-order","fill-opacity","flood-opacity","font-weight","grid-area","grid-column","grid-column-end","grid-column-span","grid-column-start","grid-row","grid-row-end","grid-row-span","grid-row-start","line-clamp","line-height","opacity","order","orphans","scale","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-miterlimit","stroke-opacity","stroke-width","tab-size","widows","z-index","zoom"]),Ui=/^-(?:webkit|moz|ms|o)-/;function pr(e,t){return typeof t=="number"?e.startsWith("--")||Wi.has(e.replace(Ui,""))?String(t):`${t}px`:String(t)}var an={accentHeight:"accent-height",alignmentBaseline:"alignment-baseline",arabicForm:"arabic-form",baselineShift:"baseline-shift",capHeight:"cap-height",clipPath:"clip-path",clipRule:"clip-rule",colorInterpolation:"color-interpolation",colorInterpolationFilters:"color-interpolation-filters",colorProfile:"color-profile",colorRendering:"color-rendering",dominantBaseline:"dominant-baseline",enableBackground:"enable-background",fillOpacity:"fill-opacity",fillRule:"fill-rule",floodColor:"flood-color",floodOpacity:"flood-opacity",fontFamily:"font-family",fontSize:"font-size",fontSizeAdjust:"font-size-adjust",fontStretch:"font-stretch",fontStyle:"font-style",fontVariant:"font-variant",fontWeight:"font-weight",glyphName:"glyph-name",glyphOrientationHorizontal:"glyph-orientation-horizontal",glyphOrientationVertical:"glyph-orientation-vertical",horizAdvX:"horiz-adv-x",horizOriginX:"horiz-origin-x",imageRendering:"image-rendering",letterSpacing:"letter-spacing",lightingColor:"lighting-color",markerEnd:"marker-end",markerMid:"marker-mid",markerStart:"marker-start",overlinePosition:"overline-position",overlineThickness:"overline-thickness",paintOrder:"paint-order",pointerEvents:"pointer-events",renderingIntent:"rendering-intent",shapeRendering:"shape-rendering",stopColor:"stop-color",stopOpacity:"stop-opacity",strikethroughPosition:"strikethrough-position",strikethroughThickness:"strikethrough-thickness",strokeDasharray:"stroke-dasharray",strokeDashoffset:"stroke-dashoffset",strokeLinecap:"stroke-linecap",strokeLinejoin:"stroke-linejoin",strokeMiterlimit:"stroke-miterlimit",strokeOpacity:"stroke-opacity",strokeWidth:"stroke-width",textAnchor:"text-anchor",textDecoration:"text-decoration",textRendering:"text-rendering",transformOrigin:"transform-origin",underlinePosition:"underline-position",underlineThickness:"underline-thickness",unicodeBidi:"unicode-bidi",unicodeRange:"unicode-range",unitsPerEm:"units-per-em",vAlphabetic:"v-alphabetic",vHanging:"v-hanging",vIdeographic:"v-ideographic",vMathematical:"v-mathematical",vectorEffect:"vector-effect",vertAdvY:"vert-adv-y",vertOriginX:"vert-origin-x",vertOriginY:"vert-origin-y",wordSpacing:"word-spacing",writingMode:"writing-mode",xHeight:"x-height",xlinkActuate:"xlink:actuate",xlinkArcrole:"xlink:arcrole",xlinkHref:"xlink:href",xlinkRole:"xlink:role",xlinkShow:"xlink:show",xlinkTitle:"xlink:title",xlinkType:"xlink:type",xmlBase:"xml:base",xmlLang:"xml:lang",xmlSpace:"xml:space",xmlnsXlink:"xmlns:xlink"};var Te="http://www.w3.org/2000/svg",it="http://www.w3.org/1998/Math/MathML",xt=1,Fi=3,zi=9;function Rt(e){return e&&e.ownerDocument?e.ownerDocument:e&&e.nodeType===zi?e:document}var hr=new WeakMap;function Gi(e,t){if(Object.prototype.hasOwnProperty.call(e,t)){let s=Object.getOwnPropertyDescriptor(e,t);return s!=null&&(s.writable===!0||s.set!==void 0)}let n=e.constructor,r=hr.get(n);if(r!==void 0){let s=r.get(t);if(s!==void 0)return s}let i=Object.getPrototypeOf(e);for(;i!==null&&!Object.prototype.hasOwnProperty.call(i,t);)i=Object.getPrototypeOf(i);let o=!1;if(i!==null){let s=Object.getOwnPropertyDescriptor(i,t);o=s!=null&&(s.writable===!0||s.set!==void 0)}return r===void 0&&(r=new Map,hr.set(n,r)),r.set(t,o),o}function F(e,t,n,r,i,o){let s=e,l=o||e;if(!t||!t.has(s))if(n===null||n===!1)console.warn(`Expected "${l}" to be missing but found ${JSON.stringify(r)} while hydrating:`,i);else if(n===!0||n==="")console.warn(`Expected "${l}" to be ${n===!0?"present":'""'} but found ${JSON.stringify(r)} while hydrating:`,i);else{let a=i.ownerDocument.defaultView;if(a&&a.location){let c=a.location.origin;if(new URL(n,c).href===new URL(r,c).href)return}console.warn(`Expected "${l}" to be ${JSON.stringify(n)} but found ${JSON.stringify(r)} while hydrating:`,i)}}function gr(e,t,n,r,i,o,s,l,a,c){if(l!=null&&l.has(t))return;let u=t.indexOf(":");if(u!==-1){let[f,d]=[t.slice(0,u),t.slice(u+1)];switch(f){case"prop":e[d]=n;return;case"attr":if(n==null||n===!1){c&&e.hasAttribute(d)&&F(t,a,n,e.getAttribute(d),e),e.removeAttribute(d);return}else if(n===!0){c&&!e.hasAttribute(d)&&F(t,a,n,null,e),e.setAttribute(d,"");return}typeof n!="string"&&(n=String(n)),c&&e.getAttribute(d)!==n&&F(t,a,n,e.getAttribute(d),e),e.setAttribute(d,n);return}}switch(t){case"style":{let f=e.style;if(n==null||n===!1)c&&f.cssText!==""&&F(t,a,n,f.cssText,e),e.removeAttribute("style");else if(n===!0)c&&f.cssText!==""&&F(t,a,"",f.cssText,e),e.setAttribute("style","");else if(typeof n=="string")f.cssText!==n&&(f.cssText=n);else{if(typeof r=="string"&&(f.cssText=""),r)for(let d in r){if(n&&d in n)continue;let p=ln(d);c&&f.getPropertyValue(p)!==""&&F(t,a,null,f.getPropertyValue(p),e,`style.${d}`),f.removeProperty(p)}if(n)for(let d in n){let p=ln(d),h=n[d];if(h==null)c&&f.getPropertyValue(p)!==""&&F(t,a,null,f.getPropertyValue(p),e,`style.${d}`),f.removeProperty(p);else{let w=pr(p,h);f.getPropertyValue(p)!==w&&f.setProperty(p,w)}}}break}case"class":case"className":if(t==="className"&&"class"in i)break;if(n===!0)c&&e.getAttribute("class")!==""&&F(t,a,"",e.getAttribute("class"),e),e.setAttribute("class","");else if(n==null)c&&e.hasAttribute("class")&&F(t,a,n,e.getAttribute("class"),e),e.removeAttribute("class");else if(typeof n=="object"){typeof r=="string"&&e.setAttribute("class","");let f=!1,d=c?new Set(Array.from(e.classList)):void 0,p=c?e.getAttribute("class"):void 0;if(r)for(let h in r){if(n&&n[h])continue;let w=h.split(/\s+/).filter(Boolean);e.classList.remove(...w)}if(n)for(let h in n){if(!n[h])continue;let w=h.split(/\s+/).filter(Boolean);e.classList.add(...w);for(let g of w)d&&d.has(g)?d.delete(g):c&&(f=!0)}(f||d&&d.size>0)&&F(t,a,Object.keys(n).filter(h=>n[h]).join(" "),p||"",e)}else!o&&!s?e.className!==n&&(c&&F(t,a,n,e.className,e),e.className=n):e.getAttribute("class")!==n&&(c&&F(t,a,n,e.getAttribute("class"),e),e.setAttribute("class",n));break;case"innerHTML":n!==r&&(c&&F(t,a,n,e.innerHTML,e),e.innerHTML=n);break;case"dangerouslySetInnerHTML":{let f=n&&typeof n=="object"&&"__html"in n?n.__html??"":"",d=r&&typeof r=="object"&&"__html"in r?r.__html??"":"";f!==d&&(e.innerHTML=f);break}case"htmlFor":if("for"in i)break;n==null||n===!1?e.removeAttribute("for"):e.setAttribute("for",String(n===!0?"":n));break;default:{if(t[0]==="o"&&t[1]==="n"&&t[2]===t[2].toUpperCase()&&typeof n=="function"&&(t=t.toLowerCase()),o&&t in an&&(t=an[t]),t in e&&!(typeof n=="string"&&typeof e[t]=="boolean")&&Gi(e,t)){let f=e[t],d=n;if((t==="src"||t==="href")&&typeof n=="string"&&typeof f=="string")try{d=new URL(n,e.baseURI).href}catch{}(d!==f||r===void 0)&&(c&&typeof e[t]=="string"&&e[t]!==n&&F(t,a,n,e[t],e),e[t]=n);return}if(n===!0)n="";else if(n==null||n===!1){c&&e.hasAttribute(t)&&F(t,a,n,e.getAttribute(t),e),e.removeAttribute(t);return}else typeof n!="string"&&(n=String(n));e.getAttribute(t)!==n&&(c&&F(t,a,n,e.getAttribute(t),e),e.setAttribute(t,n))}}}var Hi={scope({scope:e,tag:t,props:n,root:r}){switch(t){case N:{let i=r&&r.nodeType===xt?r.namespaceURI:null;e=i===Te?Te:i===it?it:void 0;break}case"svg":e=Te;break;case"math":e=it;break;case"foreignObject":e=void 0;break}return n.xmlns||e},create({tag:e,tagName:t,scope:n,root:r}){if(typeof e!="string")throw new Error(`Unknown tag: ${t}`);e.toLowerCase()==="svg"?n=Te:e.toLowerCase()==="math"?n=it:e==="foreignObject"&&(n=Te);let i=Rt(r);return n?i.createElementNS(n,e):i.createElement(e)},adopt({tag:e,tagName:t,node:n,root:r}){if(typeof e!="string"&&e!==N)throw new Error(`Unknown tag: ${t}`);let i=Rt(r);if((n===i.body||n===i.head||n===i.documentElement||n===i)&&console.warn(`Hydrating ${n.nodeName.toLowerCase()} is discouraged as it is destructive and may remove unknown nodes.`),n==null||typeof e=="string"&&(n.nodeType!==xt||e.toLowerCase()!==n.tagName.toLowerCase())){console.warn(`Expected <${t}> while hydrating but found: `,n);return}return Array.from(n.childNodes)},patch({tag:e,tagName:t,node:n,props:r,oldProps:i,scope:o,copyProps:s,quietProps:l,isHydrating:a}){if(n.nodeType!==xt)throw new TypeError(`Cannot patch node: ${String(n)}`);r.class&&r.className&&M(`Both "class" and "className" set in props for <${t}>. Use one or the other.`);let c=n,u=o===Te||e==="foreignObject",f=o===it;if(i)for(let d in i)d in r||gr(c,d,void 0,i[d],r,u,f,s,l,a);for(let d in r)gr(c,d,r[d],i?i[d]:void 0,r,u,f,s,l,a)},arrange({tag:e,node:t,props:n,children:r}){if(e===N&&(t==null||typeof t.nodeType!="number"))throw new TypeError(`<Portal> root is not a node. Received: ${String(t)}`);if(!("innerHTML"in n)&&!("dangerouslySetInnerHTML"in n)){let i=t.firstChild;for(let o=0;o<r.length;o++){let s=r[o];i===s?i=i.nextSibling:(t.insertBefore(s,i),e!==N&&i&&o+1<r.length&&i!==r[o+1]&&(i=i.nextSibling))}}},remove({node:e,parentNode:t,isNested:n}){!n&&e.parentNode===t&&t.removeChild(e)},text({value:e,oldNode:t,hydrationNodes:n,root:r}){let i=Rt(r);if(n!=null){let o=n.shift();if(!o||o.nodeType!==Fi)console.warn(`Expected "${e}" while hydrating but found:`,o);else{let s=o.data;if(s.length>e.length){if(s.startsWith(e))return o.data=e,n.unshift(i.createTextNode(s.slice(e.length))),o}else if(s===e)return o;console.warn(`Expected "${e}" while hydrating but found:`,JSON.stringify(s)),t=o}}return t!=null?(t.data!==e&&(t.data=e),t):i.createTextNode(e)},raw({value:e,scope:t,hydrationNodes:n,root:r}){let i;if(typeof e=="string"){let o=Rt(r),s=t==null?o.createElement("div"):t===Te?o.createElementNS(t,"svg"):o.createElementNS(t,"math");s.innerHTML=e,i=Array.from(s.childNodes)}else i=e==null?[]:Array.isArray(e)?[...e]:[e];if(n!=null)for(let o=0;o<i.length;o++){let s=i[o],l=n.shift();l&&typeof l=="object"&&typeof l.nodeType=="number"&&s.isEqualNode(l)?i[o]=l:console.warn(`Expected <Raw value="${String(e)}"> while hydrating but found:`,l)}return i.length===0?void 0:i.length===1?i[0]:i}},cn=class extends kt{constructor(){super(Hi)}render(t,n,r){return mr(n),super.render(t,n,r)}hydrate(t,n,r){return mr(n),super.hydrate(t,n,r)}};function mr(e){if(e==null||typeof e=="object"&&typeof e.nodeType!="number")throw new TypeError(`Render root is not a node. Received: ${String(e)}`);if(e.nodeType!==xt)throw new TypeError(`Render root must be an element node. Received: ${String(e)}`)}var yr=new cn;var Ki=Object.defineProperty,br=(e,t)=>{for(var n in t)Ki(e,n,{get:t[n],enumerable:!0})};var qi={};br(qi,{align:()=>we,clear:()=>fn,complement:()=>Ji,contains:()=>Vi,difference:()=>st,expand:()=>ne,fill:()=>Xi,interleave:()=>pn,intersection:()=>dn,mask:()=>hn,measure:()=>P,pushSegment:()=>S,shrink:()=>j,union:()=>At});function P(e){let t=0,n=0,r=0;for(let i=0;i<e.length;i++){let o=e[i];t+=o,i%2===0?r+=o:n+=o}return{length:t,includedLength:n,excludedLength:r}}function S(e,t,n){if(t<0)throw new RangeError("Negative length");if(t===0)return;if(!e.length)n?e.push(0,t):e.push(t);else{let r=e.length%2===0;n===r?e[e.length-1]+=t:e.push(t)}}function Vi(e,t){if(t<0)return!1;for(let n=0;n<e.length;n++)if(t-=e[n],t<0)return n%2===1;return!1}function fn(e){let{length:t}=P(e);return t?[t]:[]}function Xi(e){let{length:t}=P(e);return t?[0,t]:[]}function Ji(e){return e[0]===0?e.slice(1):[0,...e]}function we(e,t){if(P(e).length!==P(t).length)throw new Error("Length mismatch");let n=[];for(let r=0,i=0,o=0,s=0,l=!0,a=!0;r<e.length||i<t.length;){if(o===0){if(r>=e.length)throw new Error("Length mismatch");o=e[r++],l=!l}if(s===0){if(i>=t.length)throw new Error("Size mismatch");s=t[i++],a=!a}o<s?(o&&n.push([o,l,a]),s=s-o,o=0):o>s?(s&&n.push([s,l,a]),o=o-s,s=0):(o&&n.push([o,l,a]),o=s=0)}return n}function At(e,t){let n=[];for(let[r,i,o]of we(e,t))S(n,r,i||o);return n}function dn(e,t){let n=[];for(let[r,i,o]of we(e,t))S(n,r,i&&o);return n}function st(e,t){let n=[];for(let[r,i,o]of we(e,t))S(n,r,i&&!o);return n}function j(e,t){if(P(e).length!==P(t).length)throw new Error("Length mismatch");let n=[];for(let[r,i,o]of we(e,t))o||S(n,r,i);return n}function ne(e,t){if(P(e).length!==P(t).excludedLength)throw new Error("Length mismatch");let n=[];for(let r=0,i=0,o=0,s=!0,l=!0;i<t.length;i++){let a=t[i];if(l=!l,l)S(n,a,!1);else for(;a;){o===0&&(o=e[r++],s=!s);let c=Math.min(o,a);S(n,c,s),o-=c,a-=c}}return n}function pn(e,t){if(P(e).excludedLength!==P(t).excludedLength)throw new Error("Length mismatch");let n=[],r=[];for(let i=0,o=0,s=0,l=0,a=!0,c=!0;i<e.length||o<t.length;)if(s===0&&i<e.length&&(s=e[i++],a=!a),l===0&&o<t.length&&(l=t[o++],c=!c),a&&c)S(n,s,!0),S(n,l,!1),S(r,s,!1),S(r,l,!0),s=l=0;else if(a)S(n,s,!0),S(r,s,!1),s=0;else if(c)S(n,l,!1),S(r,l,!0),l=0;else{let u=Math.min(s,l);S(n,u,!1),S(r,u,!1),s-=u,l-=u}return[n,r]}function hn(e,t){let n=P(t).length,r=[],i=0,o=0,s=0,l=!1,a=t.length>0?t[0]:0;for(let c=0;c<e.length;c++){let u=e[c];if(c%2===0)S(r,u,!1),i+=u;else{for(;s+a<=i&&o<t.length-1;)s+=a,o++,l=o%2===1,a=t[o];S(r,u,i>0&&i<n&&l&&s<i)}}return r}var je=class gn{constructor(t){Yi(t),this.parts=t}get inserted(){let t="";for(let n=2;n<this.parts.length;n+=3){let r=this.parts[n];t+=r}return t}get deleted(){let t="";for(let n=1;n<this.parts.length;n+=3){let r=this.parts[n];t+=r}return t}operations(){let t=[],n=0;if(this.parts.length===1){let i=this.parts[0];return i>0&&t.push({type:"retain",start:0,end:i}),t}for(let i=0;i<this.parts.length-1;i+=3){let o=this.parts[i],s=this.parts[i+1],l=this.parts[i+2];o>n&&t.push({type:"retain",start:n,end:o}),s&&t.push({type:"delete",start:o,end:o+s.length,value:s}),l&&t.push({type:"insert",start:o,value:l}),n=o+s.length}let r=this.parts[this.parts.length-1];return r>n&&t.push({type:"retain",start:n,end:r}),t}apply(t){let n="",r=0,i=this.operations();for(let o=0;o<i.length;o++){let s=i[o];switch(s.type){case"retain":n+=t.slice(r,r+(s.end-s.start)),r+=s.end-s.start;break;case"delete":r+=s.end-s.start;break;case"insert":n+=s.value;break}}return n}compose(t){let[n,r,i,o]=ot(this),[s,l,a,c]=ot(t);i=ne(i,n),a=ne(a,i),[i,s]=pn(i,s),a=ne(a,s),n=ne(n,s);{let h=dn(n,a);P(h).includedLength&&(i=j(i,h),r=ke(n,r,h),n=j(n,h),c=ke(a,c,h),a=j(a,h),s=j(s,h))}let u=At(n,s),f=kr(n,r,s,l),d=j(At(i,a),u),p=kr(i,o,a,c);return be(u,f,d,p).normalize()}invert(){let[t,n,r,i]=ot(this);return r=ne(r,t),t=j(t,r),be(r,i,t,n)}transform(t){let[n,r,i,o]=ot(this),[s,l,a,c]=ot(t),u=hn(n,a),f=hn(s,i),d=P(u).includedLength>0,p=P(f).includedLength>0,h=d?j(n,u):n,w=d?ke(n,r,u):r,g=p?j(s,f):s,k=p?ke(s,l,f):l,[x,b]=pn(h,g),R=At(x,b),V=ne(i,R),q=ne(a,R),W=st(V,q),Ce=st(q,V),ie=dn(i,a),gt=ke(i,o,ie),Wt=ke(a,c,ie),zn=j(x,q),xi=j(W,q),Li=j(xi,zn),Gn=j(b,V),Ai=j(Ce,V),$i=j(Ai,Gn),Ut=be(zn,w,Li,gt).normalize(),Ft=be(Gn,k,$i,Wt).normalize();if(p){let zt=ke(s,l,st(s,f)),Ke=j(f,ne(a,s));Ut=be(fn(Ke),"",Ke,zt).compose(Ut)}if(d){let zt=ke(n,r,st(n,u)),Ke=j(u,ne(i,n));Ft=be(fn(Ke),"",Ke,zt).compose(Ft)}return[Ut,Ft]}normalize(){let t=[],n=[],r="",i="",o,s=this.operations();for(let c=0;c<s.length;c++){let u=s[c];switch(u.type){case"insert":{o=u.value;break}case"retain":{o!==void 0&&(S(t,o.length,!0),r+=o,o=void 0),S(t,u.end-u.start,!1),S(n,u.end-u.start,!1);break}case"delete":{let f=u.end-u.start,d=u.value,p=0,h=0;if(o!==void 0){if(o===d)p=d.length;else{p=un(o,d);let w=o.slice(p),g=d.slice(p);h=Lt(w,g)}S(t,p,!1),S(t,o.length-p-h,!0),r+=o.slice(p,o.length-h)}i+=d.slice(p,d.length-h),S(n,p,!1),S(n,f-p-h,!0),S(n,h,!1),S(t,f-p-h,!1),S(t,h,!1),o=void 0;break}}}o!==void 0&&(S(t,o.length,!0),r+=o);let l=be(t,r,n,i);if(l.parts.length<=1)return l;let a=[];for(let c=0;c<l.parts.length-1;c+=3){let u=l.parts[c],f=l.parts[c+1],d=l.parts[c+2];if(f&&d){let p=un(f,d),h=f.slice(p),w=d.slice(p),g=Lt(h,w);if(p>0||g>0){let k=f.slice(p,f.length-g),x=d.slice(p,d.length-g),b=u+p;(k||x)&&a.push(b,k,x)}else a.push(u,f,d)}else a.push(u,f,d)}return a.push(l.parts[l.parts.length-1]),new gn(a)}hasChangesBetween(t,n){let r=this.operations();for(let i of r)switch(i.type){case"delete":{if(t<=i.start&&i.start<=n||t<=i.end&&i.end<=n)return!0;break}case"insert":{if(t<=i.start&&i.start<=n)return!0;break}}return!1}static builder(t=""){let n=0,r="",i="",o=[],s=[];return{retain(l){return t!=null&&t!==""&&(l=Math.min(t.length-n,l)),l>0&&(n+=l,S(o,l,!1),S(s,l,!1)),this},delete(l){return t!=null&&t!==""&&(l=Math.min(t.length-n,l),i+=t.slice(n,n+l)),n+=l,S(o,l,!1),S(s,l,!0),this},insert(l){return S(o,l.length,!0),r+=l,this},concat(l){let a=l.operations();for(let c of a)switch(c.type){case"delete":this.delete(c.end-c.start);break;case"insert":this.insert(c.value);break;case"retain":this.retain(c.end-c.start);break}if(t!=null&&n>t.length)throw new RangeError("Edit is longer than original value");return this},build(){return t!=null&&n<t.length&&(S(o,t.length-n,!1),S(s,t.length-n,!1)),be(o,r,s,i)}}}static diff(t,n,r){let i=un(t,n),o=Lt(t,n);return i+o>Math.min(t.length,n.length)&&(r!=null&&r>=0&&(i=Math.min(i,r)),o=Lt(t.slice(i),n.slice(i))),gn.builder(t).retain(i).insert(n.slice(i,n.length-o)).delete(t.length-i-o).retain(o).build()}};function be(e,t,n,r){if(P(e).includedLength!==t.length)throw new Error("insertSeq and inserted string do not match in length");if(P(n).includedLength!==r.length)throw new Error("deleteSeq and deleted string do not match in length");let i=[],o=0,s=0,l=0,a=-1,c="",u="";function f(){a>=0&&(c||u)&&(i.push(a,c,u),a=-1,c="",u="")}let d=ne(n,e);for(let[h,w,g]of we(d,e)){if(w||g){let k=w?r.slice(s,s+h):"",x=g?t.slice(o,o+h):"";a>=0&&l===a+c.length?(c+=k,u+=x):(f(),a=l,c=k,u=x),w&&(s+=h),g&&(o+=h)}(!g||w)&&(l+=h)}f();let p=P(n).length;return i.push(p),new je(i)}function un(e,t){let n=0,r=Math.min(e.length,t.length),i=r;for(;n<i;)e.slice(n,i)===t.slice(n,i)?n=i:r=i,i=Math.floor((r-n)/2+n);return i}function Lt(e,t){let n=0,r=Math.min(e.length,t.length),i=r;for(;n<i;)e.slice(e.length-i,e.length-n)===t.slice(t.length-i,t.length-n)?n=i:r=i,i=Math.floor((r-n)/2+n);return i}function ot(e){let t=[],n=[],r="",i="",o=e.operations();for(let s=0;s<o.length;s++){let l=o[s];switch(l.type){case"retain":{let a=l.end-l.start;S(t,a,!1),S(n,a,!1);break}case"delete":{let a=l.end-l.start;S(t,a,!1),S(n,a,!0),i+=l.value;break}case"insert":S(t,l.value.length,!0),r+=l.value;break}}return[t,r,n,i]}function kr(e,t,n,r){let i=0,o=0,s="";for(let[l,a,c]of we(e,n)){if(a&&c)throw new Error("Overlapping subseqs");a?(s+=t.slice(i,i+l),i+=l):c&&(s+=r.slice(o,o+l),o+=l)}return s}function ke(e,t,n){let r=0,i="";for(let[o,s,l]of we(e,n))if(s)l||(i+=t.slice(r,r+o)),r+=o;else if(l)throw new Error("Non-overlapping subseqs");return i}function Yi(e){if(e.length===0)throw new Error("Edit parts cannot be empty");if(e.length!==1&&(e.length-1)%3!==0)throw new Error(`Edit parts length ${e.length} is invalid - must be 1 or (operations * 3 + 1)`);if(e.length===1){if(typeof e[0]!="number")throw new Error("Single-element edit must be a number (final position)");if(e[0]<0)throw new Error("Final position cannot be negative");return}let t=e[e.length-1];if(typeof t!="number")throw new Error("Final position must be a number");if(t<0)throw new Error("Final position cannot be negative");let n=-1;for(let r=0;r<e.length-1;r+=3){let i=e[r],o=e[r+1],s=e[r+2];if(typeof i!="number")throw new Error(`Position at index ${r} must be a number, got ${typeof i}`);if(typeof o!="string")throw new Error(`Deleted at index ${r+1} must be a string, got ${typeof o}`);if(typeof s!="string")throw new Error(`Inserted at index ${r+2} must be a string, got ${typeof s}`);if(i<0)throw new Error(`Position ${i} at index ${r} cannot be negative`);if(i<=n)throw new Error(`Position ${i} at index ${r} must be > previous end position ${n}`);let l=i+o.length,a=r+3;if(a<e.length-1){let c=e[a];if(l>c)throw new Error(`Deletion at position ${i} extends to ${l}, exceeding next position ${c}`)}else if(l>t)throw new Error(`Deletion at position ${i} extends to ${l}, exceeding final position ${t}`);n=l}if(n>t)throw new Error(`Operations extend to position ${n}, exceeding final position ${t}`)}function Zi(e){let t=e.operations();return t.length===1&&t[0].type==="retain"}function wr(e){let t=0;for(let n of e.operations())if(n.type!=="retain"&&(t++,t>1))return!0;return!1}var mn=class{current;undoStack;redoStack;constructor(){this.current=void 0,this.undoStack=[],this.redoStack=[]}checkpoint(){this.current&&(this.undoStack.push(this.current),this.current=void 0)}append(e){if(!Zi(e)){if(this.redoStack.length&&(this.redoStack.length=0),this.current){let t=this.current;if(!wr(t)&&!wr(e)){this.current=t.compose(e);return}else this.checkpoint()}this.current=e}}canUndo(){return!!(this.current||this.undoStack.length)}undo(){this.checkpoint();let e=this.undoStack.pop();if(e)return this.redoStack.push(e),e.invert()}canRedo(){return!!this.redoStack.length}redo(){this.checkpoint();let e=this.redoStack.pop();if(e)return this.undoStack.push(e),e}};var yn=class{nextKey;keys;constructor(){this.nextKey=0,this.keys=new Map}keyAt(e){return this.keys.has(e)||this.keys.set(e,this.nextKey++),this.keys.get(e)}transform(e){let t=e.operations();for(let n=t.length-1;n>=0;n--){let r=t[n];switch(r.type){case"delete":{for(let i=r.start+1;i<=r.end;i++)this.keys.delete(i);this.keys=Qi(this.keys,r.start,r.end-r.start);break}case"insert":{this.keys=eo(this.keys,r.start,r.value.length);break}}}}};function Qi(e,t,n){let r=new Map;return e.forEach((i,o)=>{o>t?r.set(o-n,i):r.set(o,i)}),r}function eo(e,t,n){let r=new Map;return e.forEach((i,o)=>{o>=t?r.set(o+n,i):r.set(o,i)}),r}function to(e){let t=e.operations(),n=0,r,i;for(let o of t)switch(o.type){case"retain":n+=o.end-o.start;break;case"delete":r===void 0&&(r=n),i=n;break;case"insert":r===void 0&&(r=n),n+=o.value.length,i=n;break}if(r!==void 0)return{start:r,end:i,direction:"none"}}var $t=class{#t;#e;#n;#r;#i;get value(){return this.#t}get history(){return this.#e}get keyer(){return this.#n}get selection(){return this.#r}get source(){return this.#i}constructor(e){this.#t=(e==null?void 0:e.value)??"",this.#e=new mn,this.#n=new yn,this.#r=void 0,this.#i=null}applyEdit(e,t){let n,r=!0;typeof t=="string"?n=t:t&&(n=t.source,r=t.history??!0),e=e.normalize(),this.#t=e.apply(this.#t),this.#n.transform(e),r&&n!=="history"&&this.#e.append(e),this.#r=to(e),this.#i=n??null}setValue(e,t){let n=je.diff(this.#t,e);this.applyEdit(n,t)}undo(){let e=this.#e.undo();return e?(this.applyEdit(e,"history"),!0):!1}redo(){let e=this.#e.redo();return e?(this.applyEdit(e,"history"),!0):!1}canUndo(){return this.#e.canUndo()}canRedo(){return this.#e.canRedo()}checkpoint(){this.#e.checkpoint()}reset(e=""){this.#t=e,this.#e=new mn,this.#n=new yn,this.#r=void 0,this.#i="reset"}};var _e=Symbol.for("ContentArea._cache"),Be=Symbol.for("ContentArea._observer"),Tt=Symbol.for("ContentArea._onselectionchange"),Ee=Symbol.for("ContentArea._value"),re=Symbol.for("ContentArea._selectionRange"),We=Symbol.for("ContentArea._staleValue"),he=Symbol.for("ContentArea._slateSelectionRange"),ae=Symbol.for("ContentArea._compositionBuffer"),lt=Symbol.for("ContentArea._compositionStartValue"),at=Symbol.for("ContentArea._compositionSelectionRange"),vr=class extends HTMLElement{constructor(){super(),this[_e]=new Map,this[Be]=new MutationObserver(t=>{this[ae]&&this[ae].push(...t),z(this,t)}),this[Tt]=()=>{this[re]=Ie(this)};let e=()=>{this.isConnected&&z(this)};this.addEventListener("keydown",e,!0),this.addEventListener("beforeinput",e,!0),this[Ee]="",this[re]={start:0,end:0,direction:"none"},this[We]=void 0,this[he]=void 0,this[ae]=void 0,this[lt]=void 0,this[at]=void 0}connectedCallback(){this[Be].observe(this,{subtree:!0,childList:!0,characterData:!0,characterDataOldValue:!0,attributes:!0,attributeOldValue:!0,attributeFilter:["data-content","data-contentbefore","data-contentafter"]}),document.addEventListener("selectionchange",this[Tt],!0),z(this),this[Tt]();let e;this.addEventListener("compositionstart",()=>{clearTimeout(e),e==null&&(this[ae]=[],this[lt]=this[Ee],this[at]={...this[re]}),e=void 0});let t=()=>{if(this[ae]&&this[ae].length>0&&this[lt]!==void 0&&this[at]!==void 0){let n=je.diff(this[lt],this[Ee],this[at].start),r=new Sr("contentchange",{detail:{edit:n,source:null,mutations:this[ae]}});this.dispatchEvent(r),this[We]=void 0,this[he]=void 0}this[ae]=void 0,this[lt]=void 0,this[at]=void 0,e=void 0};this.addEventListener("compositionend",()=>{clearTimeout(e),e=setTimeout(t)}),this.addEventListener("blur",()=>{clearTimeout(e),t()}),this.addEventListener("keydown",n=>{n.key==="Escape"&&this[ae]&&(clearTimeout(e),t())})}disconnectedCallback(){this[_e].clear(),this[Ee]="",this[Be].disconnect(),document&&document.removeEventListener("selectionchange",this[Tt],!0)}get value(){return z(this),this[We]==null?this[Ee]:this[We]}get selectionStart(){return z(this),(this[he]||this[re]).start}set selectionStart(e){z(this);let{end:t,direction:n}=Ie(this);It(this,{start:e,end:t,direction:n})}get selectionEnd(){return z(this),(this[he]||this[re]).end}set selectionEnd(e){z(this);let{start:t,direction:n}=Ie(this);It(this,{start:t,end:e,direction:n})}get selectionDirection(){return z(this),(this[he]||this[re]).direction}set selectionDirection(e){z(this);let{start:t,end:n}=Ie(this);It(this,{start:t,end:n,direction:e})}getSelectionRange(){return z(this),{...this[he]||this[re]}}setSelectionRange(e,t,n="none"){z(this),It(this,{start:e,end:t,direction:n})}indexAt(e,t){return z(this),En(this,e,t)}nodeOffsetAt(e){return z(this),Sn(this,e)}source(e){return z(this,this[Be].takeRecords(),e)}},Er=Symbol.for("ContentArea.PreventDefaultSource"),Sr=class extends CustomEvent{constructor(e,t){super(e,{bubbles:!0,...t})}preventDefault(){if(this.defaultPrevented)return;super.preventDefault();let e=this.target;e[We]=e[Ee],e[he]=e[re];let t=this.detail.mutations;for(let r=t.length-1;r>=0;r--){let i=t[r];switch(i.type){case"childList":{for(let o=0;o<i.addedNodes.length;o++){let s=i.addedNodes[o];s.parentNode&&s.parentNode.removeChild(s)}for(let o=0;o<i.removedNodes.length;o++){let s=i.removedNodes[o];i.target.insertBefore(s,i.nextSibling)}break}case"characterData":{i.oldValue!==null&&(i.target.data=i.oldValue);break}case"attributes":{i.oldValue===null?i.target.removeAttribute(i.attributeName):i.target.setAttribute(i.attributeName,i.oldValue);break}}}let n=e[Be].takeRecords();z(e,n,Er)}},ve=1,ct=2,bn=4,Ue=8,_t=16,no=class{constructor(e){this.f=0,this.offset=e,this.length=0,this.beforeLength=0,this.afterLength=0}};function z(e,t=e[Be].takeRecords(),n=null){if(typeof e!="object"||e[_e]==null)throw new TypeError("this is not a ContentAreaElement");if(!document.contains(e))throw new Error("ContentArea cannot be read before it is inserted into the DOM");if(!ro(e,t))return!1;let r=e[Ee],i=io(e,r,e[re].start);if(e[Ee]=i.apply(r),e[re]=Ie(e),n!==Er&&!e[ae]){let o=new Sr("contentchange",{detail:{edit:i,source:n,mutations:t}});e.dispatchEvent(o),e[We]=void 0,e[he]=void 0}return!0}function ro(e,t){let n=e[_e];if(!n.get(e))return!0;let r=!1;for(let i=0;i<t.length;i++){let o=t[i];for(let l=0;l<o.addedNodes.length;l++){let a=o.addedNodes[l];kn(a,n)}for(let l=0;l<o.removedNodes.length;l++)kn(o.removedNodes[l],n);let s=o.target;if(s===e){r=!0;continue}else if(!e.contains(s)){kn(s,n);continue}for(;s!==e&&n.has(s);s=s.parentNode){let l=n.get(s);l&&(l.f&=~ct),r=!0}}if(r){let i=n.get(e);i.f&=~ct}return r}function kn(e,t){let n=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let r=e;r!==null;r=n.nextNode())t.delete(r)}var D=`
`;function io(e,t,n){var c;let r=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),i=e[_e],o=[],s,l="";for(let u=e,f=!0,d=0,p=0,h=0,w=!1;;u=r.currentNode){if(f){if(s=i.get(u),s===void 0&&(i.set(u,s=new no(0)),so(u)&&(s.f|=bn)),d&&!w&&s.f&bn?(w=!0,d+=D.length,l+=D,s.f&Ue&&(p+=D.length),s.f|=Ue):(s.f&Ue&&(p+=D.length),s.f&=~Ue),s.f&ve){let g=p-h,k=s.offset-g;if(k<0)throw new Error("cache offset error");k>0&&(p+=k)}if(s.offset=d,f=!1,s.f&ct)s.length&&(l+=t.slice(p,p+s.length),p+=s.length,d+=s.length,w=t.slice(Math.max(0,p-D.length),p)===D);else if(u.nodeType===Node.TEXT_NODE){let g=u.data;g.length&&(l+=g,d+=g.length,w=g.endsWith(D)),s.f&ve&&(p+=s.length)}else if(u.nodeName==="BR")l+=D,d+=D.length,w=!0,s.f&ve&&(p+=s.length);else if(u!==e&&u.hasAttribute("data-content")){let g=u.getAttribute("data-content")||"";g.length&&(l+=g,d+=g.length,w=g.endsWith(D)),s.beforeLength=0,s.afterLength=0,s.f&ve&&(p+=s.length)}else{let g=u!==e&&((c=u.getAttribute)==null?void 0:c.call(u,"data-contentbefore"))||"";f=!!r.firstChild(),f?(o.push({nodeInfo:s,oldIndexRelative:h}),h=p,s.f&ve&&(p+=s.beforeLength),s.beforeLength=g.length,d=g.length,g.length&&(l+=g,w=g.endsWith(D))):(g.length&&(l+=g,d+=g.length,w=g.endsWith(D)),s.f&ve&&(p+=s.beforeLength),s.beforeLength=g.length)}}else{if(!o.length)throw new Error("Stack is empty");({nodeInfo:s,oldIndexRelative:h}=o.pop()),d=s.offset+d}if(!f){if(!(s.f&ct)){if(u!==e&&u.nodeType===Node.ELEMENT_NODE&&u.nodeName!=="BR"&&!u.hasAttribute("data-content")){let g=u.getAttribute("data-contentafter")||"";g.length&&(l+=g,d+=g.length,w=g.endsWith(D)),s.f&ve&&(p+=s.afterLength),s.afterLength=g.length}s.f&_t&&u.nodeType===Node.ELEMENT_NODE&&!u.hasAttribute("data-content")&&(p+=D.length),!w&&s.f&bn?(l+=D,d+=D.length,w=!0,s.f|=_t):s.f&=~_t,s.length=d-s.offset,s.f|=ct}if(s.f|=ve,f=!!r.nextSibling(),!f){if(r.currentNode===e)break;r.parentNode()}}if(p>t.length)throw new Error("cache length error")}let a=Ie(e).start;return je.diff(t,l,Math.min(n,a))}var oo=new Set(["block","flex","grid","flow-root","list-item","table","table-row-group","table-header-group","table-footer-group","table-row","table-caption"]);function so(e){return e.nodeType===Node.ELEMENT_NODE&&oo.has(getComputedStyle(e).display.split(" ")[0])}function En(e,t,n){let r=e[_e];if(t==null||!e.contains(t))return-1;if(!r.has(t))for(n=0;!r.has(t);)t=t.parentNode;let i;if(t.nodeType===Node.TEXT_NODE){let o=r.get(t);i=n+o.offset,t=t.parentNode}else if(n<=0)i=0;else if(n>=t.childNodes.length){let o=r.get(t);i=o.length-o.afterLength,o.f&_t&&(i-=D.length)}else{let o=t.childNodes[n];for(;o!==null&&!r.has(o);)o=o.previousSibling;o===null?i=0:(t=o,i=r.get(t).f&Ue?-D.length:0)}for(;t!==e;t=t.parentNode){let o=r.get(t);i+=o.offset}return i}function Sn(e,t){if(t<0)return[null,0];let[n,r]=lo(e,t);return n&&n.nodeName==="BR"?Nt(n):[n,r]}function lo(e,t){let n=e[_e],r=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let o=e;o!==null;){let s=n.get(o);if(s==null)return Nt(o,t>0);if(s.f&Ue&&(t-=1),t===s.length&&o.nodeType===Node.TEXT_NODE)return[o,o.data.length];if(t>=s.length){t-=s.length;let l=r.nextSibling();if(l===null)return o===e?[o,wn(o)]:Nt(r.currentNode,!0);o=l}else{if(o.nodeType===Node.ELEMENT_NODE){if(o.hasAttribute("data-content"))return Nt(o,t>0);let a=n.get(o);if(a.beforeLength>0){if(t<a.beforeLength)return[o,0];t-=a.beforeLength}}let l=r.firstChild();if(l===null){let a=o.nodeType===Node.TEXT_NODE?t:Math.min(t>0?1:0,wn(o));return[o,a]}else o=l}}let i=r.currentNode;return[i,wn(i)]}function wn(e){return e.nodeType===Node.TEXT_NODE?e.data.length:e.childNodes.length}function Nt(e,t=!1){let n=e.parentNode;if(n===null)return[null,0];let r=Array.from(n.childNodes).indexOf(e);return t&&r++,[n,r]}function Ie(e){let t=document.getSelection();if(!t)return{start:0,end:0,direction:"none"};let{focusNode:n,focusOffset:r,anchorNode:i,anchorOffset:o,isCollapsed:s}=t,l=Math.max(0,En(e,n,r)),a=s?l:Math.max(0,En(e,i,o));return{start:Math.min(l,a),end:Math.max(l,a),direction:l<a?"backward":l>a?"forward":"none"}}function It(e,{start:t,end:n,direction:r}){let i=document.getSelection();if(!i)return;t=Math.max(0,t||0),n=Math.max(0,n||0),n<t&&(t=n);let[o,s]=r==="backward"?[t,n]:[n,t];if(o===s){let[l,a]=vn(e,o);i.collapse(l,a)}else{let[l,a]=vn(e,s),[c,u]=vn(e,o);l===null&&c===null?i.collapse(null):l===null?i.collapse(c,u):c===null?i.collapse(l,a):i.setBaseAndExtent(l,a,c,u)}e[re]=Ie(e),e[he]=void 0}function vn(e,t){let[n,r]=Sn(e,t);for(;n===e&&t>0&&!e.isContentEditable;)t--,[n,r]=Sn(e,t);return[n,r]}function*ao({state:e,children:t}){customElements.get("content-area")||customElements.define("content-area",vr);let n,r,i,o,s=!0,l=()=>{this.dispatchEvent(new Event("statechange",{bubbles:!0}))};this.addEventListener("contentchange",u=>{let{edit:f,source:d}=u.detail;if(d==="render")return;if(s){s=!1;return}r=u.target.getSelectionRange(),u.preventDefault(),e.applyEdit(f),n=r,l()});let a=()=>{o&&o.isConnected&&o.getSelectionRange()};this.addEventListener("keydown",a,{capture:!0}),this.addEventListener("beforeinput",a,{capture:!0}),this.addEventListener("beforeinput",u=>{let{inputType:f}=u;switch(f){case"historyUndo":{u.preventDefault(),e.undo()&&(i=n=e.selection,l());break}case"historyRedo":{u.preventDefault(),e.redo()&&(i=n=e.selection,l());break}}}),this.addEventListener("keydown",u=>{let f=u;if(!(f.metaKey||f.ctrlKey))return;let p=!1;f.key==="z"||f.key==="Z"?(f.preventDefault(),p=f.shiftKey?e.redo():e.undo()):f.key==="y"&&f.ctrlKey&&!f.metaKey&&(f.preventDefault(),p=e.redo()),p&&(i=n=e.selection,l())});let c=()=>{if(!o)return;let u=o.getSelectionRange();n&&(n.start!==u.start||n.end!==u.end)&&e.checkpoint(),n=u};document.addEventListener("selectionchange",c),this.cleanup(()=>{document.removeEventListener("selectionchange",c)});for({state:e,children:t}of this){let u=r??i??(o&&co(o));r=void 0,i=void 0,this.after(f=>{if(o=f,f.source("render"),u){f.setSelectionRange(u.start,u.end,u.direction);let d=document.getSelection();if(d&&d.focusNode){let p=d.focusNode.nodeType===Node.ELEMENT_NODE?d.focusNode:d.focusNode.parentElement;p&&p.scrollIntoView({block:"nearest",inline:"nearest"})}}}),yield Y("content-area",null,t)}}function co(e){let t=document.getSelection();if(!t||!t.anchorNode||!t.focusNode||!e.contains(t.anchorNode)||!e.contains(t.focusNode))return;let n=e.indexAt(t.anchorNode,t.anchorOffset),r=e.indexAt(t.focusNode,t.focusOffset);return n===r?{start:n,end:n,direction:"none"}:n<r?{start:n,end:r,direction:"forward"}:{start:r,end:n,direction:"backward"}}var Rn=ao;var Rr=new Map;function $r(e,...t){let n=JSON.stringify(e.raw),r=Rr.get(n);if(r==null){r=uo(e.raw);let s=!1;for(let l=0;l<r.targets.length;l++){let a=r.targets[l];if(a&&a.type==="error"){s=!0;break}}s||Rr.set(n,r)}let{element:i,targets:o}=r;for(let s=0;s<t.length;s++){let l=t[s],a=o[s];if(a){if(a.type==="error"){let c=a.message.replace("${}",$n(l));throw new SyntaxError(a.spanIndex!=null&&a.charIndex!=null?B(c,e.raw,a.spanIndex,a.charIndex):c)}a.value=l}}return _r(i,r.spans)}var Tr=new WeakSet,xr=new WeakMap,Fe=/((?:\r|\n|\r\n)\s*)|(<!--[\S\s]*?(?:-->|$))|(<\s*(\/{0,2})\s*([-_$\w:]*))/g,xn=/\s*(?:(\/?\s*>)|(\.\.\.\s*)|(?:([-_$\w:]+)\s*(=)?\s*(?:("(\\"|[\S\s])*?(?:"|$)|'(?:\\'|[\S\s])*?(?:'|$)))?))/g,Lr=/>/g,Ct=/[^\\]?'/g,Ln=/[^\\]?"/g,An=/-->/g;function Ar(e,t,n,r,i){if(e.indexOf(":")!==-1&&(e.startsWith(":")||e.endsWith(":")||e.indexOf(":")!==e.lastIndexOf(":")))throw new SyntaxError(B(`Invalid ${t} name \`${e}\``,n,r,i))}function uo(e){let t=Fe,n=[],r={type:"element",open:{type:"tag",slash:"",value:""},close:null,props:[],children:[]},i=[],o=!0;for(let l=0;l<e.length;l++){let a=e[l],c=l<e.length-1,u=null;for(let f=0,d=f;f<a.length;f=d){t.lastIndex=f;let p=t.exec(a);switch(d=p?p.index+p[0].length:a.length,t){case Fe:{if(p){let[,h,w,g,k,x]=p;if(f<p.index){let b=a.slice(f,p.index);o&&(b=b.replace(/^\s*/,"")),h&&(a[Math.max(0,p.index-1)]==="\\"?b=b.slice(0,-1):b&&d<a.length&&a[d]!=="<"?b+=h:b=b.replace(/\s*$/,"")),b&&r.children.push({type:"value",value:b})}if(o=!!h,w)d===a.length&&(t=An);else if(g)if(x&&Ar(x,"tag",e,l,p.index),k)if(r.close={type:"tag",slash:k,value:x,spanIndex:l,charIndex:p.index},n.length)d===a.length&&(u=r.close),r=n.pop(),t=Lr;else{if(d!==a.length)throw new SyntaxError(B(`Unmatched closing tag "${x}"`,e,l,p.index));u={type:"error",message:"Unmatched closing tag ${}",value:null,spanIndex:l,charIndex:p.index}}else{let b={type:"element",open:{type:"tag",slash:"",value:x,spanIndex:l,charIndex:p.index},close:null,props:[],children:[]};r.children.push(b),n.push(r),r=b,t=xn,d===a.length&&(u=r.open)}}else if(f<a.length){let h=a.slice(f);c||(h=h.replace(/\s*$/,"")),h&&r.children.push({type:"value",value:h})}break}case xn:{if(p){let[,h,w,g,k,x]=p;if(f<p.index)throw new SyntaxError(B(`Unexpected text \`${a.slice(f,p.index).trim()}\``,e,l,f));if(h)h[0]==="/"&&(r=n.pop()),t=Fe;else if(w){let b={type:"value",value:null};if(r.props.push(b),u=b,!(c&&d===a.length))throw new SyntaxError(B('Expression expected after "..."',e,l,p.index))}else if(g){Ar(g,"prop",e,l,p.index);let b;if(x==null)if(!k)b={type:"value",value:!0};else{if(d<a.length)throw new SyntaxError(B(`Unexpected text \`${a.slice(d,d+20)}\``,e,l,d));if(b={type:"value",value:null},u=b,!(c&&d===a.length))throw new SyntaxError(B(`Expression expected for prop "${g}"`,e,l,p.index))}else{let V=x[0];b={type:"propString",parts:[]},b.parts.push(x),d===a.length&&(t=V==="'"?Ct:Ln)}let R={type:"prop",name:g,value:b};r.props.push(R)}}else if(!c)throw f===a.length?new SyntaxError(B("Expected props but reached end of document",e,l,f)):new SyntaxError(B(`Unexpected text \`${a.slice(f,f+20).trim()}\``,e,l,f));break}case Lr:{if(p){if(f<p.index)throw new SyntaxError(B(`Unexpected text \`${a.slice(f,p.index).trim()}\``,e,l,f));t=Fe}else if(!c)throw new SyntaxError(B(`Unexpected text \`${a.slice(f,f+20).trim()}\``,e,l,f));break}case Ct:case Ln:{let h=a.slice(f,d);if(r.props[r.props.length-1].value.parts.push(h),p)t=xn;else if(!c)throw new SyntaxError(B(`Missing \`${t===Ct?"'":'"'}\``,e,l,f));break}case An:{if(p)t=Fe;else if(!c)throw new SyntaxError(B("Expected `-->` but reached end of template",e,l,f));break}}}if(c){if(u){if(i.push(u),u.type==="error")break;continue}switch(t){case Fe:{let f={type:"value",value:null};r.children.push(f),i.push(f);break}case Ct:case Ln:{let f=r.props[r.props.length-1],d={type:"value",value:null};f.value.parts.push(d),i.push(d);break}case An:i.push(null);break;default:throw new SyntaxError(B("Unexpected expression",e,l,e[l].length))}}else if(u)throw new SyntaxError(B("Expression expected",e,l,e[l].length));o=!1}if(n.length){let l=i.indexOf(r.open);if(l===-1)throw new SyntaxError(B(`Unmatched opening tag "${r.open.value}"`,e,r.open.spanIndex??0,r.open.charIndex??0));i[l]={type:"error",message:"Unmatched opening tag ${}",value:null,spanIndex:r.open.spanIndex,charIndex:r.open.charIndex}}r.children.length===1&&r.children[0].type==="element"&&(r=r.children[0]);let s=new Set;for(let l=0;l<i.length;l++){let a=i[l];a&&s.add(a)}return Ir(r,s),{element:r,targets:i,spans:e}}function Ir(e,t){let n=!t.has(e.open)&&(e.close===null||!t.has(e.close));for(let r=0;r<e.props.length;r++){let i=e.props[r];if(i.type==="value")n=!1;else if(t.has(i)||t.has(i.value))n=!1;else if(i.value.type==="propString")for(let o=0;o<i.value.parts.length;o++){let s=i.value.parts[o];typeof s=="object"&&t.has(s)&&(n=!1)}}for(let r=0;r<e.children.length;r++){let i=e.children[r];i.type==="element"?Ir(i,t)||(n=!1):t.has(i)&&(n=!1)}return n&&Tr.add(e),n}function _r(e,t){let n=xr.get(e);if(n)return n;if(e.close!==null&&e.close.slash!=="//"&&e.open.value!==e.close.value){let s=`Unmatched closing tag ${$n(e.close.value)}, expected ${$n(e.open.value)}`;throw new SyntaxError(t&&e.close.spanIndex!=null&&e.close.charIndex!=null?B(s,t,e.close.spanIndex,e.close.charIndex):s)}let r=[];for(let s=0;s<e.children.length;s++){let l=e.children[s];r.push(l.type==="element"?_r(l,t):l.value)}let i=e.props.length?{}:null;for(let s=0;s<e.props.length;s++){let l=e.props[s];if(l.type==="prop"){let a;if(l.value.type==="value")a=l.value.value;else{let c="";for(let u=0;u<l.value.parts.length;u++){let f=l.value.parts[u];typeof f=="string"?c+=f:typeof f.value!="boolean"&&f.value!=null&&(c+=typeof f.value=="string"?f.value:String(f.value))}a=c.slice(1,-1).replace(/\\x[0-9a-f]{2}|\\u[0-9a-f]{4}|\\u\{[0-9a-f]+\}|\\./gi,u=>{switch(u[1]){case"b":return"\b";case"f":return"\f";case"n":return`
`;case"r":return"\r";case"t":return"	";case"v":return"\v";case"x":return String.fromCharCode(parseInt(u.slice(2),16));case"u":return u[2]==="{"?String.fromCodePoint(parseInt(u.slice(3,-1),16)):String.fromCharCode(parseInt(u.slice(2),16));case"0":return"\0";default:return u.slice(1)}})}i[l.name]=a}else i={...i,...l.value}}let o=Y(e.open.value,i,...r);return Tr.has(e)&&xr.set(e,o),o}function $n(e){return typeof e=="function"?e.name+"()":typeof e=="string"?`"${e}"`:JSON.stringify(e)}function B(e,t,n,r){let i=t[0];for(let p=1;p<t.length;p++)i+="${}"+t[p];let o=0;for(let p=0;p<n;p++)o+=t[p].length+3;o+=r;let s=i.split(/\n/),l=0,a=o;for(let p=0;p<s.length;p++){if(a<=s[p].length){l=p;break}a-=s[p].length+1}let c=`${e}

`,u=Math.max(0,l-1),f=Math.min(s.length-1,l+1),d=String(f+1).length;for(let p=u;p<=f;p++){let h=String(p+1).padStart(d);p===l?(c+=`> ${h} | ${s[p]}
`,c+=`  ${" ".repeat(d)} | ${" ".repeat(a)}^
`):c+=`  ${h} | ${s[p]}
`}return c.trimEnd()}var fo={offset:0,line:1,column:1},po=class{input;index;offset;line;column;markIndex;markOffset;markLine;markColumn;constructor(e,t=fo){this.input=e,this.index=0,this.offset=t.offset,this.line=t.line,this.column=t.column,this.markIndex=0,this.markOffset=t.offset,this.markLine=t.line,this.markColumn=t.column}point(){return{offset:this.offset,line:this.line,column:this.column}}pending(){return this.input.slice(this.markIndex,this.index)}peek(){return this.input[this.index]}next(){if(this.index>=this.input.length)return;let e=this.input[this.index];this.index+=1,this.offset+=1,this.column+=1,(e==="\r"&&this.input[this.index]!==`
`||e===`
`)&&(this.column=1,this.line+=1)}consumeWhile(e){if(typeof e=="string"){let n="",r=this.peek();for(;r&&!(r!==e[0]||e.length>1&&e!==this.input.slice(this.index,this.index+e.length));)n+=r,this.next(),r=this.peek();return n}if(this.peek()==null)return"";e.lastIndex=this.index;let t=e.exec(this.input);if(t!=null&&t.index===this.index){let n=this.input.slice(this.index,e.lastIndex);return this.index+=n.length,this.offset+=n.length,this.column+=n.length,n}return""}consumeUntil(e){let t="",n=this.peek();for(;n&&!(n===e[0]&&(e.length<=1||e===this.input.slice(this.index,this.index+e.length)));)t+=n,this.next(),n=this.peek();return t}reset(){this.markIndex!==this.index&&(this.markIndex=this.index,this.markOffset=this.offset,this.markLine=this.line,this.markColumn=this.column)}token(e){if(this.markIndex===this.index)return;let t=this.input.slice(this.markIndex,this.index),n={start:{offset:this.markOffset,line:this.markLine,column:this.markColumn},end:{offset:this.offset,line:this.line,column:this.column}};return this.reset(),{type:e,value:t,position:n}}},Nr=new RegExp("[\\p{L}\\p{Nd}][\\p{L}\\p{M}\\p{Nd}]*|[^\\s\\\\{}|]\\p{M}*","gu"),ho=/^[\p{L}\p{Nd}]/u,go=/[\p{L}\p{M}\p{Nd}]+/gu,mo=new RegExp("\\p{M}+","gu"),Cr=new Set(["\\","{","}","|"]),Or=Symbol("options"),E=Symbol("scanner"),Ne=Symbol("flushText"),Pr=Symbol("completeTag"),Dr=Symbol("completeEscape"),Mr=Symbol("readTag"),Tn=Symbol("unflushed"),In=Symbol("strayDelimiter"),jr=Symbol("readGroupOpen"),Br=Symbol("readGroupClose"),Wr=Symbol("readEscapeOpen"),Ur=Symbol("readEscape"),Fr=Symbol("readNewline"),Dt=class{input;state;constructor(e,t,{endOfInput:n=!0}={}){this.input=e,this[Or]={endOfInput:n},this[E]=new po(e,t&&t.point),this.state=t?{point:t.point,escape:t.escape,stack:t.stack.slice(),partial:t.partial?{...t.partial,position:{start:{...t.partial.position.start},end:{...t.partial.position.end}}}:void 0}:{point:this[E].point(),escape:"",stack:[]}}point(){return this[E].point()}*[Symbol.iterator](){let e=this.state.partial;if(e)switch(e.type){case"text":{e=void 0;break}case"tag":{let n=this[E].peek();if(e.value==="\\"&&n!=null&&Cr.has(n)){this.state.stack.pop(),this[E].next();let r=this[E].point();this[E].reset(),yield{type:"text",value:n,position:{start:e.position.start,end:r}},e=void 0}else e=this[Pr](e);this.state.partial=void 0;break}case"boundary":{if(!/\|/.test(e.value))throw new Error("Invalid partial boundary node value");e=this[Dr](e),this.state.escape=this.state.escape?e.value:"",this.state.partial=void 0;break}default:throw new Error("Invalid partial node type")}let t=this[E].peek();for(;t;){if(e&&e.type!=="text"&&(yield e,e=void 0),this.state.escape)e=yield*this[Ur]();else switch(t){case"\\":{e=yield*this[Mr]();break}case"{":{yield*this[jr]();break}case"}":{yield*this[Br]();break}case"|":{e=yield*this[Wr]();break}case"\r":case`
`:{yield*this[Fr](t);break}default:this[E].next()}t=this[E].peek()}return e||(e=this[Ne]()),e&&(this[Or].endOfInput?yield e:this.state.partial=e),this.state.point=this[E].point(),this.state}[Ne](){let e=this.state.partial;if(e&&e.type!=="text")throw new Error("Flushing text when partial type is not text");this.state.partial=void 0;let t=this[E].token("text");if(t)return e?(e.value+=t.value,e.position.end=t.position.end,e):t;if(e)return e}[Pr](e){let t=Nr;e.name!==""&&(t=ho.test(e.name)?go:mo);let n=this[E].consumeWhile(t);return e.value+=n,e.name+=n,e.position.end=this[E].point(),this[E].reset(),e}[Dr](e){let t=this[E].consumeWhile("|");return e.value+=t,e.position.end=this[E].point(),this[E].reset(),e}*[Mr](){let e=this[Ne]();e&&(yield e),this[E].next();let t=this[E].peek();if(t!=null&&Cr.has(t)){this[E].next();let r=this[E].token("text");r.value=t,yield r;return}this[E].consumeWhile(Nr),this.state.stack.push("tag");let n=this[E].token("tag");return n.name=n.value.slice(1),n}[Tn](){let e=this.state.partial;return(e&&e.type==="text"?e.value:"")+this[E].pending()}*[In](e){let t=this[Ne]();t&&(yield t),e(),yield this[E].token("error")}*[jr](){let e=this.state.stack[this.state.stack.length-1];if(e==="tag"&&this[Tn]()===""){this.state.stack.push("group"),this[E].next(),yield this[E].token("boundary");return}e==="tag"&&this.state.stack.pop(),this.state.stack.push("brace"),yield*this[In](()=>this[E].next())}*[Br](){let e=this[Ne]();e&&(yield e),this[E].next();let t=this.state.stack.pop();for(;t==="tag";)t=this.state.stack.pop();t==="group"?yield this[E].token("boundary"):(t&&t!=="brace"&&this.state.stack.push(t),yield this[E].token("error"))}*[Wr](){let e=this.state.stack[this.state.stack.length-1];if(e==="tag"&&this[Tn]()==="")return this.state.escape=this[E].consumeWhile("|"),this[E].token("boundary");e==="tag"&&this.state.stack.pop(),yield*this[In](()=>this[E].consumeWhile("|"))}*[Ur](){let e="";if(this.state.partial){if(this.state.partial.type!=="text")throw new Error("Reading escape when partial type is not text");let i=/\|+$/.exec(this.state.partial.value);if(i){e=i[0];let o=e.length;this.state.partial.value=this.state.partial.value.slice(0,-o),this.state.partial.position.end.offset-=o,this.state.partial.position.end.column-=o}}this[E].consumeUntil(this.state.escape.slice(e.length));let t=this.state.partial&&e?this.state.partial.position.end:this[E].point(),n=this[Ne]();if(!n)throw new Error("Reading escape when scanner is exhausted");if(this[E].peek()!=null)yield n;else return n;this[E].consumeWhile("|");let r=this[E].token("boundary");if(r)return r.position.start=t,r.value=e+r.value,this.state.escape="",r}*[Fr](e){let t=this[Ne]();t&&(yield t),this[E].next(),this.state.stack=[],e==="\r"&&this[E].peek()===`
`&&this[E].next(),yield this[E].token("newline")}};function Cn(e){if(e===null||typeof e!="object")return!1;let t=Object.getPrototypeOf(e);return t===Object.prototype||t===null}function Se(e){return Array.isArray(e)?e.slice():{...e}}function Re(e,t){let n={};for(let r of Object.keys(e))n[r]=t(e[r],r);return n}function yo(e,t){let n={...e};for(let r of t)delete n[r];return n}function ut(e,...t){for(let n of t)if(n!=null)for(let r of Object.keys(n)){let i=n[r];if(i===void 0)continue;let o=e[r];Cn(i)&&Cn(o)||Array.isArray(i)&&Array.isArray(o)?ut(o,i):e[r]=i}return e}function On(e,t){let n=t(e);if(n!==void 0)return n;if(Array.isArray(e))return e.map(r=>On(r,t));if(Cn(e)){let r={};for(let i of Object.keys(e))r[i]=On(e[i],t);return r}return e}function bo(e){return e==="opening"||e==="collecting"||e==="closing"}function ko(e){return e==="opening"||e==="closing"}var qr=new WeakSet;function wo(e){return e!=null&&Object.values(e.outputs).some(t=>qr.has(t.line))}function vo(e){return On(e,t=>{if(t instanceof Pn)return t})}var Eo={literal:()=>{},inline:()=>{},line:()=>{},block:()=>{}},So={literal(e,t){return e.type!=="text"&&e.type!=="error"?t.contents.text:t.contents.text+e.value},inline(e,t){return e.groups.length===0?t.contents.text:t.contents.text+e.groups[e.groups.length-1].contents.text.trim()},line(e,t){return t.contents.text+e.contents.text.trim()+`
`},block(e){let t=e.contents.text.trim();return t&&t+`
`}},Ro={aliases:[],childRules:[],outputs:{text:So},collect:()=>{},getBlockName:()=>{},reviseLine:!1,endOutput:!1},Ot=Symbol("rules"),_n=Symbol("ruleCache"),Pt=Symbol("completeRule"),Nn=Symbol("createRuleCache"),zr=Symbol("updateRuleCache"),Gr=Symbol("finalize"),Hr=Symbol("terminatesBelow"),Pn=class{initial;defaultRule;constructor(e=[]){this.initial={text:""},this.defaultRule=Ro,this[Ot]=[],this[_n]={},e.forEach(t=>this.extend(t))}extend({initial:e={},defaultRule:t={},rules:n=[]}){ut(this.initial,e),Object.keys(e).forEach(Jr),this.defaultRule=this[Pt](t),this[zr](n)}getRule(e,t){if(e==null)return;let n=this[_n];for(let r of t){let i=n[r]&&n[r].childCache;n={...n,...i}}return n[e]&&n[e].rule}interpret(e){let t=this.interpretPartial(e,void 0,{endOfInput:!0}),n=t.scopes[0];if(n.type!=="root")throw new Error("Invalid scope");if(t.scopes.length>1)throw new Error("Length of scopes is greater than 1 at end of input");return n.contents}interpretPartial(e,t,{endOfInput:n=!1}={}){let r,i;if(t){let{scopes:o,...s}=t;r=new Dt(e,s,{endOfInput:n}),i=Se(o)}else{r=new Dt(e,void 0,{endOfInput:n});let o=r.point();i=[{type:"root",contents:Se(this.initial),position:{start:o,end:o},path:[],ended:!1}]}for(let o of r){let s=i.pop();switch((s.type==="block"||s.type==="root")&&(i.push(s),s={type:"line",contents:Se(this.initial),position:{start:o.position.start,end:o.position.end},path:s.path,taggable:!0,revised:!1}),o.type){case"text":case"error":{if(s.type==="inline"){let l=i.pop();s=this.interpretInline(s,l)}else s.type==="line"&&s.taggable&&(s={...s,taggable:!o.value.trim()},s.taggable||(s=this.updateBlockScopes(s,i)));s.type==="line"&&s.taggable?s={...s,buffer:o}:s=this.interpretLiteral(o,s);break}case"tag":{if(s.type==="inline"){let l=i.pop();s=this.interpretInline(s,l)}else s.type==="line"&&s.taggable&&(s=this.updateBlockScopes(s,i,o));i.push(s),s={type:"inline",groups:[],position:{start:o.position.start,end:o.position.end},path:s.name?s.path.concat(s.name):s.path,name:o.name,tag:o};break}case"boundary":{if(s.type==="group"){s=this.closeGroup(s,o);let l=i.pop();s=this.interpretGroup(s,l)}else{if(s.type!=="inline")throw new Error("Invalid scope");if(o.value==="}"){let l=i.pop();if(s=this.interpretInline(s,l),s.type!=="group")throw new Error("Invalid scope");s=this.closeGroup(s,o);let a=i.pop();s=this.interpretGroup(s,a)}else i.push(s),s={type:"group",contents:Se(this.initial),position:{start:o.position.start,end:o.position.end},path:s.path,name:s.name,open:o}}break}case"newline":{for(;i.length>1&&s.type!=="line";)switch(s.type){case"group":{let a=i.pop();s=this.closeGroup(s,o),s=this.interpretGroup(s,a);break}case"inline":{let a=i.pop();s=this.interpretInline(s,a);break}default:throw new Error("Invalid scope")}if(s.type!=="line")throw new Error("Invalid scope");let l;if(s.name){l=this.createBlock(s);let a=this.getRule(s.name,s.path);if(a&&a.reviseLine){let c=i.pop();if(c.type!=="block"&&c.type!=="root")throw new Error("Invalid scope");if(c.buffer){let u={...c.buffer,revised:!0};l={...l,buffer:u},c={...c,buffer:void 0}}i.push(c)}}else l=i.pop();s=this.closeLine(s,o),s=this.interpretLine(s,l);break}}i.push(s)}return n&&this[Gr](i,r.point()),{...r.state,scopes:i}}createBlock(e){let t=this.getRule(e.name,e.path),n=t&&t.getBlockName(e)||e.name;if(!n)throw new Error("Can't create block with anonymous line");return{type:"block",contents:Se(this.initial),position:{start:e.position.start,end:e.position.end},path:e.path,name:n,tag:e.tag,inline:e.inline,line:e,revised:!1,collection:t&&t.collect(e.name,void 0)}}interpretLiteral(e,t){if(t.type!=="group"&&t.type!=="line")throw new Error("Invalid scope");let n=this.getRule(t.name,t.path)||this.defaultRule,r=(u,f)=>{let d={...t,contents:u};return Re(u,(p,h)=>n.outputs[h].literal.call(n,f,d))},i={start:t.position.start,end:e.position.end};if(t.type!=="line"||!t.separator||e.type==="newline"){let u={...t,contents:r(t.contents,e),position:i};return u.type==="line"&&u.rest&&(u.rest=r(u.rest,e)),u}let o=t.separator,s;if(e.type==="error"?e.value===o.repeat(e.value.length)&&(s=Array.from({length:e.value.length+1},()=>"")):o!=="|"&&(s=e.value.split(o)),!s||s.length===1)return{...t,contents:r(t.contents,e),cell:r(t.cell,e),position:i};let l=t.cells.slice(),a=t.cell;s.forEach((u,f)=>{f>0&&(l.push(a),a=Se(this.initial)),u&&(a=r(a,{...e,type:"text",value:u}))});let c={...e,type:"text",value:e.value};return{...t,contents:r(t.contents,c),cells:l,cell:a,position:i}}closeGroup(e,t){return{...e,close:t.type==="boundary"?t:void 0,position:{start:e.position.start,end:t.type==="boundary"?t.position.end:t.position.start}}}interpretGroup(e,t){if(t.type!=="inline")throw new Error("Invalid scope");return{...t,groups:t.groups.concat(e),position:{start:t.position.start,end:e.position.end}}}interpretInline(e,t){if(t.type!=="group"&&t.type!=="line")throw new Error("Invalid scope");let n=this.getRule(e.name,e.path)||this.defaultRule,r=Re(this.initial,(i,o)=>n.outputs[o].inline.call(n,e,t));if(t.type==="line"&&t.cell){let i={...t,contents:t.cell};t={...t,cell:Re(this.initial,(o,s)=>n.outputs[s].inline.call(n,e,i))}}if(t.type==="line"&&t.rest){let i={...t,contents:t.rest};t={...t,rest:Re(this.initial,(o,s)=>n.outputs[s].inline.call(n,e,i))}}return t.type==="line"&&t.taggable&&(t={...t,taggable:!1,inline:e},!t.separator&&wo(this.getRule(t.name,t.path))&&(t.rest=Se(this.initial))),{...t,contents:r,position:{start:t.position.start,end:e.position.end}}}updateBlockScopes(e,t,n){var l;let r=t.pop();for(;t.length;){if(r.type!=="block")throw new Error("Invalid scope");let a=r.line&&r.line.name||r.name,c=this.getRule(a,r.path);if(r={...r,collection:c&&c.collect(n&&n.name,r.collection)},bo(r.collection)&&(r.collection==="closing"||!this[Hr](t,n)))break;r=this.interpretBlock(r);let u=t.pop();r=this.interpretLine(r,u)}t.push(r);let i=r.type==="block"&&r.name?r.path.concat(r.name):r.path;e={...e,path:i,name:n&&n.name,tag:n};let o=r.type==="block"&&r.collection==="collecting"?(l=this.getRule(r.name,r.path))==null?void 0:l.separator:void 0;o&&(e={...e,name:void 0,tag:void 0,separator:o,cells:[],cell:Se(this.initial)});let s=e.buffer;return s&&(e={...e,buffer:void 0},e=this.interpretLiteral(s,e)),e}closeLine(e,t){let n=e.buffer;return n&&(e={...e,buffer:void 0},e=this.interpretLiteral(n,e)),this.interpretLiteral(t,e)}interpretLine(e,t){if(t.type!=="block"&&t.type!=="root")throw new Error("Invalid scope");let n={...t,position:{start:t.position.start,end:e.position.end}};if(n.type==="block"&&ko(n.collection))return n;if(n.type==="root"&&n.ended)return n;let r=n.buffer;if(n={...n,buffer:e},!r)return n;if(n.type==="root"&&!n.ended){let o=this.getRule(e.name,e.path)||this.defaultRule;n={...n,ended:o.endOutput}}let i=r.type==="line"&&this.getRule(r.name,r.path)||n.type==="block"&&this.getRule(n.name,n.path)||this.defaultRule;return{...n,contents:Re(this.initial,(o,s)=>i.outputs[s].line.call(i,r,n))}}interpretBlock(e){let t=e.type==="block"&&this.getRule(e.name,e.path)||this.defaultRule;if(e.buffer){let n=e.buffer;e={...e,buffer:void 0};let r=n.type==="line"&&this.getRule(n.name,n.path)||t;e={...e,contents:Re(this.initial,(i,o)=>r.outputs[o].line.call(r,n,e))}}return{...e,contents:Re(this.initial,(n,r)=>t.outputs[r].block.call(t,e))}}[Pt](e,t=[]){let n=e.name!=null?this.getRule(e.name,t)||this.defaultRule:this.defaultRule;n=vo(n),n.outputs=Re(this.initial,(i,o)=>ut({},Eo,this.defaultRule.outputs[o],n.outputs[o],e.outputs&&e.outputs[o]));let r=new Set(e.childRules?e.childRules.map(i=>i.name):[]);return n.childRules=n.childRules.filter(i=>!r.has(i.name)).concat(e.childRules||[]).map(i=>this[Pt](i,e.name!=null?[...t,e.name]:t)),ut(n,yo(e,["outputs","childRules"]))}[Nn](e){let t={};for(let n of e)if(n.name!=null){let r=this[Nn](n.childRules),i={rule:n,childCache:r};t[n.name]=i;for(let o of n.aliases)t[o]=i}return t}[zr](e){let t=new Set(e.map(n=>n.name));this[Ot]=this[Ot].filter(n=>!t.has(n.name)).concat(e).map(n=>this[Pt](n)),ut(this[_n],this[Nn](this[Ot]))}[Gr](e,t){let n=e.pop();for(;e.length&&n.type!=="root";)switch(n={...n,position:{start:n.position.start,end:t}},n.type){case"group":{let r=e.pop();n=this.interpretGroup(n,r);break}case"inline":{let r=e.pop();n=this.interpretInline(n,r);break}case"line":{let r=n.buffer;r&&(n={...n,buffer:void 0},n=this.interpretLiteral(r,n));let i=n.name?this.createBlock(n):e.pop();n=this.interpretLine(n,i);break}case"block":{let r=e.pop();n=this.interpretBlock(n),n=this.interpretLine(n,r);break}}if(n.type!=="root")throw new Error("Invalid scope");n={...n,position:{start:n.position.start,end:t}},n=this.interpretBlock(n),e.push(n)}[Hr](e,t){if(!t)return!1;for(let n=e.length-1;n>=0;n--){let r=e[n];if(r.type!=="block")continue;let i=r.line&&r.line.name||r.name,o=this.getRule(i,r.path);if((o&&o.collect(t.name,r.collection))==="closing")return!0}return!1}},xo={empty:"",combine:(e,t)=>(e??"")+(t??""),trim:e=>typeof e=="string"?e.trim():e},Vr={};function Xr(e,t){Vr[e]=t}var Kr={};function ze(e){return Vr[e]||xo}var Ge={raw:!1};function Jr(e){e in Ge||Object.defineProperty(Ge,e,{enumerable:!0,get:()=>ze(e).empty})}Jr("text");function He(e,t=!1){let n={};for(let r of Object.keys(e))n[r]=ze(r).trim(e[r]);return n.raw=t,n}function Dn(e){return He(e.contents,e.open.value!=="{")}function ft(e){let t={length:0,body:Ge,head:Ge};if(e.type==="inline"){let n=e.groups.map(Dn);t.length=n.length,n.forEach((r,i)=>t[i]=r),t.body=n.length?n[n.length-1]:Ge}else{if(t.body=He(e.contents),e.type==="line"&&e.cells){let r=[...e.cells,e.cell].map(i=>He(i));t.length=r.length,r.forEach((i,o)=>t[o]=i)}let n=e.line;n&&(t.head=He(n.contents))}return t}function Lo(e){let t=e.inline.groups.map(Dn),n={length:t.length,body:He(e.rest),head:Ge};return t.forEach((r,i)=>n[i]=r),n}function Ao(e){let t={length:0,body:He(e.contents)};if(e.inline){let n=e.inline.groups.map(Dn);t.length=n.length,n.forEach((r,i)=>t[i]=r)}return t}function ce(e){let t={};for(let r of Object.keys(e.outputs||{})){let i=e.outputs[r],o={};if(i.literal){let s=i.literal;o.literal=(l,a)=>{let c=ze(r);return c.combine(a.contents[r],s(l,a)??c.empty)}}if(i.inline){let s=i.inline;o.inline=(l,a)=>{let c=ze(r);return c.combine(a.contents[r],s(ft(l),l)??c.empty)}}if(i.line){let s=i.line;o.line=function(l,a){let c=ze(r),f=e.name!=null&&l.type==="line"&&l.rest!=null&&(l.name===this.name||this.aliases.includes(l.name))?Lo(l):ft(l);return c.combine(a.contents[r],s(f,l)??c.empty)},qr.add(o.line)}if(i.block){let s=i.block;o.block=l=>s(ft(l),l)??ze(r).empty}t[r]=o}let n={outputs:t};if(e.name!=null&&(n.name=e.name),e.aliases&&(n.aliases=e.aliases),e.childRules&&(n.childRules=e.childRules),e.separator!=null){if(Array.from(e.separator).length!==1||/\s|[\\{}]/.test(e.separator))throw new Error(`A separator is one character other than whitespace, "\\", "{" or "}"; got ${JSON.stringify(e.separator)}`);n.separator=e.separator}if(e.delegate!=null){let r=e.delegate;n.getBlockName=i=>typeof r=="function"?r(Ao(i)):r}if(e.delimiting&&"opens"in e.delimiting){let r=e.delimiting.opens.close;n.collect=(i,o)=>o==null?"opening":o==="closing"?"closed":i===r?"closing":"collecting"}else if(e.delimiting&&"self"in e.delimiting){let r=e.delimiting.self,i=r.family??e.name,o=r.rank,s=r.heading??!1;e.name!=null&&(Kr[e.name]={family:i,rank:o}),n.collect=(l,a)=>{if(s&&a==null)return"opening";let c=l!=null?Kr[l]:void 0;return c&&c.family===i&&c.rank<=o?"closed":"collecting"}}return n}function Z(e){return(t,n)=>e(ft(n).body,n)}function oi(e){let t=[e.head.text,e.body.text].filter(Boolean).join(`
`);return t?t+`
`:""}var $o=ce({name:"begin",delegate:e=>{var t;return(((t=e[0])==null?void 0:t.text)??e.body.text).trim()},delimiting:{opens:{close:"end"}}}),To={name:"end"},Io={name:"document",endOutput:!0},_o={name:"caption",reviseLine:!0},si=ce({name:"-",delimiting:{self:{rank:0}}}),No={name:"ol",childRules:[si]},Co={name:"ul",childRules:[si]},Oo=ce({name:"section",delimiting:{self:{rank:1,heading:!0}},outputs:{text:{block:oi}}}),Po=ce({name:"subsection",delimiting:{self:{rank:2,family:"section",heading:!0}},outputs:{text:{block:oi}}}),Do=[$o,To,Io,_o,No,Co,Oo,Po],Mo={errors:[]};function li(e){let t=[];for(let n of e.groups)n.close||t.push({message:`Unclosed "${n.open.value}"`,position:n.open.position}),t=t.concat(n.contents.errors);return t}var jo={outputs:{errors:{literal(e,t){return e.type==="error"?t.contents.errors.concat({message:`Unexpected "${e.value}"`,position:e.position}):t.contents.errors},inline(e,t){let n=[];return this.name||n.push({message:`Unknown tag "${e.name}"`,position:e.tag.position}),t.contents.errors.concat(n,li(e))},line(e,t){return t.contents.errors.concat(e.contents.errors)},block(e){return e.contents.errors}}}};function Bo(e,t){return t.type!=="line"||!t.taggable?[{message:`"${e.name}" cannot appear here`,position:e.tag.position}]:[]}var Wo=e=>({name:`h${e}`,outputs:{errors:{inline(t,n){return Bo(t,n).concat(li(t))}}}}),Uo=[1,2,3,4,5,6].map(Wo),Fo={html:""},zo={outputs:{html:{literal(e,t){if(e.type!=="text"&&e.type!=="error")return t.contents.html;let n=e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");return t.contents.html+n},inline(e,t){let n=e.groups;if(n.length===0)return t.contents.html;let r=n[n.length-1].contents.html.trim();return t.contents.html+r},line(e,t){let n=e.contents.html.trim();if(e.name==="document")return n;if(n){if(e.type==="block")return t.contents.html+n}else return t.contents.html;return t.contents.html+`<p>${n}</p>`},block(e){return e.contents.html}}}},Go=(e,t)=>({name:e,outputs:{html:{line:Z(n=>n.html?`<${t}>${n.html}</${t}>`:"")}}}),Mn=(e,t)=>({name:e,outputs:{html:{inline:n=>n.length===0?"":`<${t}>${n.body.html}</${t}>`}}}),Yr=Z(e=>{let t=e.html;return t?`<li>${t.startsWith("<p>")&&t.indexOf("</p>")===t.length-4?t.slice(3,-4):t}</li>`:""}),Ho=[...[1,2,3,4,5,6].map(e=>Go(`h${e}`,`h${e}`)),{name:"hr",outputs:{html:{inline:()=>"<hr>"}}},Mn("b","strong"),Mn("i","em"),Mn("strike","strike"),{name:"link",outputs:{html:{inline:e=>e.length===0?"":`<a${e[0].html?` href="${e[0].html}"`:""}>${e.body.html}</a>`}}},{name:"image",outputs:{html:{inline:e=>e.length===0?"":`<img${e[0].html?` src="${e[0].html}"`:""}${e[1]?` alt="${e[1].html}"`:""}>`}}},{name:"caption",outputs:{html:{line:Z((e,t)=>{let n=e.html;if(n){if(t.type==="block")return n;if(t.revised)return`<p>${n}</p>`}else return"";return`<figcaption>${n}</figcaption>`}),block:e=>e.body.html?`<figure>${e.body.html}</figure>`:""}}},{name:"ol",outputs:{html:{line:Yr,block:e=>e.body.html?`<ol>${e.body.html}</ol>`:""}}},{name:"ul",outputs:{html:{line:Yr,block:e=>e.body.html?`<ul>${e.body.html}</ul>`:""}}},{name:"blockquote",outputs:{html:{block:e=>e.body.html?`<blockquote>${e.body.html}</blockquote>`:""}}},{name:"code",outputs:{html:{literal:e=>e.type!=="text"?"":e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),inline:e=>e.length===0?"":`<code>${e.body.html}</code>`}}},{name:"codeblock",outputs:{html:{literal:e=>e.type!=="text"?"":e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),inline:e=>{if(e.length===0)return"";let t=e.length>1?e[0].html:"";return`<pre><code class="${t?`language-${t}`:""}">${e.body.html}</code></pre>`},line:Z(e=>e.html)}}},{name:"section",outputs:{html:{block:e=>`<section><h1>${e.head.html}</h1>${e.body.html}</section>`}}},{name:"subsection",outputs:{html:{block:e=>`<section><h2>${e.head.html}</h2>${e.body.html}</section>`}}}],Ko=Ho.map(ce);function Bn(e){if(!e.length)return e;let t=e[0];typeof t=="string"&&(t=t.trimStart()),e=[t,...e.slice(1)];let n=e[e.length-1];return typeof n=="string"&&(n=n.trimEnd()),e=[...e.slice(0,-1),n],e.filter(r=>r)}function dt(e,t){if(typeof e[e.length-1]=="string"){if(typeof t=="string")return[...e.slice(0,-1),e[e.length-1]+t];if(Array.isArray(t)&&typeof t[0]=="string")return[...e.slice(0,-1),e[e.length-1]+t[0],...t.slice(1)]}return e.concat(t)}var qo={elements:[]};Xr("elements",{empty:[],combine:dt,trim:Bn});var Vo={outputs:{elements:{literal(e,t){return e.type!=="text"&&e.type!=="error"?t.contents.elements:dt(t.contents.elements,e.value)},inline(e,t){let n=e.groups;if(!n.length)return t.contents.elements;let r=Bn(n[n.length-1].contents.elements);return dt(t.contents.elements,r)},line(e,t){let n=Bn(e.contents.elements);if(e.name==="document")return n;if(n.length){if(e.type==="block")return dt(t.contents.elements,n)}else return t.contents.elements;return dt(t.contents.elements,{type:"__line__",children:n})},block(e){return e.contents.elements}}}},Xo=e=>({name:`h${e}`,outputs:{elements:{line:Z(t=>t.elements.length?{type:`h${e}`,children:t.elements}:[])}}}),Mt=(e,t)=>({name:e,outputs:{elements:{inline:n=>n.length===0?[]:{type:t,children:n.body.elements}}}}),Zr=Z(e=>{let t=e.elements;if(!t.length)return[];let[n]=t;return{type:"__item__",children:t.length===1&&typeof n!="string"&&n.type==="__line__"?n.children:t}}),Jo=[...[1,2,3,4,5,6].map(Xo),{name:"hr",outputs:{elements:{inline:()=>({type:"hr"})}}},Mt("b","strong"),Mt("i","em"),Mt("strike","strike"),{name:"link",outputs:{elements:{inline:e=>e.length===0?[]:{type:"link",props:{url:e[0].text},children:e.body.elements}}}},{name:"image",outputs:{elements:{inline:e=>e.length===0?[]:{type:"image",props:{url:e[0].text,description:e.body.text}}}}},{name:"caption",outputs:{elements:{line:Z((e,t)=>{let n=e.elements;if(n.length){if(t.type==="block")return n;if(t.revised)return{type:"__line__",children:n}}else return[];return{type:"__caption__",children:n}}),block:e=>[{type:"caption",children:e.body.elements}]}}},{name:"ol",outputs:{elements:{line:Zr,block:e=>[{type:"ol",children:e.body.elements}]}}},{name:"ul",outputs:{elements:{line:Zr,block:e=>[{type:"ul",children:e.body.elements}]}}},{name:"blockquote",outputs:{elements:{block:e=>[{type:"blockquote",children:e.body.elements}]}}},Mt("code","code"),{name:"codeblock",outputs:{elements:{inline:e=>e.length===0?[]:{type:"codeblock",props:{language:e.length>1?e[0].text:void 0},children:e.body.elements},line:Z(e=>e.elements)}}},{name:"section",outputs:{elements:{block:e=>[{type:"section",children:[{type:"h1",children:e.head.elements}].concat(e.body.elements)}]}}},{name:"subsection",outputs:{elements:{block:e=>[{type:"section",children:[{type:"h2",children:e.head.elements}].concat(e.body.elements)}]}}}],Yo=Jo.map(ce),Zo={metadata:{}};function pt(e){if(e==null)return e;if(typeof e=="string")return e.trim();if(e.__type__==="array"){let t=[];if(e[0]&&e[0][1]){let n={};for(let[r,i]of e)i!=null&&(i in n?(t.push(n),n={[i]:r}):n={...n,[i]:r});t.push(n)}else t=e.map(n=>n[0]);return pt(t)}else if(e.__type__){let{__type__:t,...n}=e;return pt(n)}else{if(Array.isArray(e))return e.map(pt);if(typeof e=="object"){let t={};for(let n of Object.keys(e))t[n]=pt(e[n]);return t}}return e}function Qo(e){return e==null||typeof e=="object"&&!Array.isArray(e)&&!e.__type__&&Object.keys(e).length===0}function Qr(e){return Array.isArray(e)?e:[]}var es={outputs:{metadata:{line(e,t){let n=Qo(e.contents.metadata)?e.contents.text.trim():e.contents.metadata;return Qr(t.contents.metadata).concat([[n,e.name]])},block(e){let t=Qr(e.contents.metadata);if(e.type==="root"){let r={};for(let[i,o]of t)o==null||o==="document"||(r[o]=i);return pt(r)}let n=this.dataType;if(n==="array")return Object.assign(t.slice(),{__type__:"array"});if(n==="object"){let r={__type__:"object"};for(let[i,o]of t)o!=null&&(r[o]=i);return r}return e.contents.text.trim()}}}},ts=[];var ns=e=>e.replace(/^(\d+)([.)])(?=\s|$)/,"$1\\$2").replace(/^([#>+-]|={3,}$)/,"\\$1");function ei(e,t){let n=Math.max(0,...(e.match(/`+/g)||[]).map(r=>r.length));return"`".repeat(Math.max(t,n+1))}var rs=(e,t)=>e.replace(/\n(?=[^\n])/g,`
`+t),ti=e=>/[\s()<>]/.test(e)?`<${e.replace(/[<>]/g,"")}>`:e;var jn=(e,t)=>({name:e,outputs:{md:{inline:n=>n.length===0||!n.body.md?"":t+n.body.md+t}}}),is=(e,t)=>({name:e,outputs:{md:{line:Z(n=>n.md?`${"#".repeat(t)} ${n.md}

`:"")}}}),ni=e=>e.type==="text"?e.value:"",ri=(e,t)=>({name:e,outputs:{md:{line:Z(n=>n.md?t+rs(n.md," ".repeat(t.length))+`
`:""),block:n=>n.body.md?n.body.md+`

`:""}}}),ii=(e,t)=>({name:e,outputs:{md:{block:n=>`${"#".repeat(t)} ${n.head.md}

`+(n.body.md?n.body.md+`

`:"")}}}),os=[...[1,2,3,4,5,6].map(e=>is(`h${e}`,e)),{name:"hr",outputs:{md:{inline:()=>"---"}}},jn("b","**"),jn("i","*"),jn("strike","~~"),{name:"link",outputs:{md:{inline:e=>e.length===0?"":`[${e.body.md}](${ti(e[0].text)})`}}},{name:"image",outputs:{md:{inline:e=>e.length===0?"":`![${e[1]?e[1].md:""}](${ti(e[0].text)})`}}},{name:"caption",outputs:{md:{line:Z((e,t)=>{let n=e.md;if(n){if(t.type==="block")return n+`

`;if(t.revised)return ns(n)+`

`}else return"";return`*${n}*

`})}}},ri("ol","1. "),ri("ul","- "),{name:"blockquote",outputs:{md:{block:e=>e.body.md?e.body.md.split(`
`).map(t=>t?"> "+t:">").join(`
`)+`

`:""}}},{name:"code",outputs:{md:{literal:ni,inline:e=>{if(e.length===0)return"";let t=e.body.md,n=ei(t,1),r=/^`|`$/.test(t)?" ":"";return n+r+t+r+n}}}},{name:"codeblock",outputs:{md:{literal:ni,inline:e=>{if(e.length===0)return"";let t=e.length>1?e[0].text:"",n=e.body.md,r=ei(n,3);return`${r}${t}
${n}
${r}`},line:Z(e=>e.md?e.md+`

`:"")}}},ii("section",1),ii("subsection",2)],Ul=os.map(ce),ss={rules:Do},ls={initial:Mo,defaultRule:jo,rules:Uo},as={initial:Fo,defaultRule:zo,rules:Ko},cs={initial:qo,defaultRule:Vo,rules:Yo},us={initial:Zo,defaultRule:es,rules:ts};var ai=[ss,ls,as,cs,us];function ci(e,t,n){return n!=null&&(t.key=n),Y(e,t)}var ui="",v=ci,K=ci;var Wn={__line__:"p",__item__:"li",__caption__:"figcaption",caption:"figure",strike:"s",link:({url:e,children:t})=>v("a",{href:e,children:t}),image:({url:e,description:t})=>v("img",{src:e,alt:t??""}),codeblock:({language:e,children:t})=>v("pre",{children:v("code",{class:e?`language-${e}`:void 0,children:t})})};function fi(e,t=Wn){return e?e.map(n=>{if(typeof n=="string")return n;let r=t[n.type]??n.type,i=fi(n.children,t);return Y(r,n.props??null,i)}):[]}function di({elements:e,components:t}){return fi(e,t?{...Wn,...t}:Wn)}var pi=`// These are the rules this playground adds to Sup's base rules.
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
`;var hi=`import {
	defineOutput,
	defineRule,
	type Groups,
	groupsOf,
	type GroupView,
	type InlineScope,
	type OutputBuilder,
	type PartialRule,
	type Position,
	type RuleExtension,
	type RuleSpec,
	type Scope,
	type Slot,
} from "./index.ts";

// ======================================================================
// BASE
// ======================================================================

// A \`line\` slot that renders its whole line alike, groups and all, so that
// \`\\h1{Title}\` and \`\\h1 Title\` are the same heading.
function wholeLine(render: (body: GroupView, scope: Scope) => any): Slot {
	return (_, scope) => render(groupsOf(scope).body, scope);
}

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
		html: {
			line: wholeLine((body) =>
				body.html ? \`<\${tag}>\${body.html}</\${tag}>\` : "",
			),
		},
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

// An item that is a single paragraph is tight: its text goes straight in the
// <li>. One that holds more keeps its paragraphs. Text is escaped, so a "<p>"
// here is always a paragraph.
const htmlItem = wholeLine((body) => {
	const html: string = body.html;
	if (!html) {
		return "";
	}
	const tight =
		html.startsWith("<p>") && html.indexOf("</p>") === html.length - 4;
	return \`<li>\${tight ? html.slice(3, -4) : html}</li>\`;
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
				line: wholeLine((body, scope) => {
					const children = body.html;
					if (!children) {
						return "";
					} else if (scope.type === "block") {
						return children;
					} else if ((scope as {revised?: boolean}).revised) {
						return \`<p>\${children}</p>\`;
					}
					return \`<figcaption>\${children}</figcaption>\`;
				}),
				block: (g) => (g.body.html ? \`<figure>\${g.body.html}</figure>\` : ""),
			},
		},
	},
	{
		name: "ol",
		outputs: {
			html: {
				line: htmlItem,
				block: (g) => (g.body.html ? \`<ol>\${g.body.html}</ol>\` : ""),
			},
		},
	},
	{
		name: "ul",
		outputs: {
			html: {
				line: htmlItem,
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
				line: wholeLine((body) => body.html),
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
			line: wholeLine((body) =>
				body.elements.length ? {type: \`h\${n}\`, children: body.elements} : [],
			),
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

// As in html: an item that is a single line holds its content directly.
const elementsItem = wholeLine((body) => {
	const children: Array<Element | string> = body.elements;
	if (!children.length) {
		return [];
	}
	const [only] = children;
	const tight =
		children.length === 1 &&
		typeof only !== "string" &&
		only.type === "__line__";
	return {type: "__item__", children: tight ? only.children : children};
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
				line: wholeLine((body, scope) => {
					const children = body.elements;
					if (!children.length) {
						return [];
					} else if (scope.type === "block") {
						return children;
					} else if ((scope as {revised?: boolean}).revised) {
						return {type: "__line__", children};
					}
					return {type: "__caption__", children};
				}),
				block: (g) => [{type: "caption", children: g.body.elements}],
			},
		},
	},
	{
		name: "ol",
		outputs: {
			elements: {
				line: elementsItem,
				block: (g) => [{type: "ol", children: g.body.elements}],
			},
		},
	},
	{
		name: "ul",
		outputs: {
			elements: {
				line: elementsItem,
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
				line: wholeLine((body) => body.elements),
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
				const dataType = this.dataType;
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
			line: wholeLine((body) =>
				body.md ? \`\${"#".repeat(level)} \${body.md}\\n\\n\` : "",
			),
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
			line: wholeLine((body) =>
				body.md
					? marker + mdIndent(body.md, " ".repeat(marker.length)) + "\\n"
					: "",
			),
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
				line: wholeLine((body, scope) => {
					const children = body.md;
					if (!children) {
						return "";
					} else if (scope.type === "block") {
						return children + "\\n\\n";
					} else if ((scope as {revised?: boolean}).revised) {
						return mdEscapeLineStart(children) + "\\n\\n";
					}
					return \`*\${children}*\\n\\n\`;
				}),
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
				line: wholeLine((body) => (body.md ? body.md + "\\n\\n" : "")),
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
`;function ps(e,t){let n=t&&new Set(t.map(s=>{var l,a;return(a=(l=s.position)==null?void 0:l.start)==null?void 0:a.offset})),r=e.split(`
`),i=r.map(()=>[]),o=0;try{for(let s of new Dt(e)){let l=e.slice(s.position.start.offset,s.position.end.offset),a=s.type==="tag"?"t-tag":s.type==="boundary"?"t-punct":s.type==="error"?!n||n.has(s.position.start.offset)?"t-error":"t-punct":null,c=l.split(`
`);for(let u=0;u<c.length;u++)u>0&&o++,c[u]&&i[o]&&i[o].push({text:c[u],kind:a})}}catch{return r.map(s=>s?[{text:s,kind:null}]:[])}return i}var Un=pi,mi=hi;function Fn(e){let n=new Function("defineRule","jsx",e)(ce,$r),r=Array.isArray(n)?n:n==null?void 0:n.rules;if(!Array.isArray(r))throw new Error("The rules tab must return {rules: [...]}");let i=!Array.isArray(n)&&n.components||{};return{rules:r,interpreter:new Pn([...ai,{rules:r}]),components:i}}var jt=Fn(Un),hs=jt.interpreter,gs=jt.components,yi=`\\title Why Sup is interesting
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
`;function*ms({children:e}){for({children:e}of this)try{yield e}catch(t){yield K("div",{class:"pg-problem",children:["A component threw: ",(t==null?void 0:t.message)??String(t)]})}}function bi(e,t=hs){try{let n=t.interpret(e);return{html:n.html,elements:n.elements,metadata:n.metadata,errors:n.errors}}catch(n){return{html:"",elements:[],metadata:{},errors:[{message:(n==null?void 0:n.message)??String(n)}]}}}function ki({source:e,keyOf:t,diagnostics:n}){let r=e.split(`
`);e.endsWith(`
`)&&r.pop();let i=ps(e,n),o=0;return r.map((s,l)=>{let a=t?t(l,o):void 0;o+=s.length+1;let c=i[l]??[];return v("div",{children:c.length?c.map(u=>u.kind?v("span",{class:u.kind,children:u.text}):u.text):v("br",{})},a)})}function ht({name:e,note:t,grow:n,children:r}){return K("section",{class:"pg-panel",style:`flex: ${n??1} 1 0;`,children:[K("header",{class:"pg-panel-head",children:[v("span",{class:"pg-panel-name",children:e}),v("span",{class:"pg-panel-note",children:t})]}),v("div",{class:"pg-panel-body",children:r})]})}function wi({out:e,elapsed:t,using:n=gs}){let r=e.errors.length;return K(ui,{children:[K("div",{class:"pg-arrow",children:[v("div",{class:"pg-arrow-line"}),K("div",{class:"pg-arrow-label",children:["one parse",v("br",{}),K("span",{class:"pg-arrow-time",children:[t,"ms"]})]}),v("div",{class:"pg-arrow-line"})]}),K("div",{class:"pg-outputs",children:[K("div",{class:"pg-row",style:"flex: 3 1 0;",children:[v(ht,{name:"html",note:"a string, set as innerHTML",children:v("div",{class:"pg-render",innerHTML:e.html})}),v(ht,{name:"components",note:"elements \u2192 live Crank components",children:v("div",{class:"pg-render",children:v(ms,{children:v(di,{elements:e.elements,components:n})})})})]}),v(ht,{name:"elements",note:"structured tree",grow:2,children:v("pre",{class:"pg-code",children:JSON.stringify(e.elements,null,1)})}),v(ht,{name:"metadata",note:"extracted record",grow:1,children:v("pre",{class:"pg-code",children:JSON.stringify(e.metadata,null,1)})}),v(ht,{name:r?`errors (${r})`:"errors",note:"diagnostics",grow:1,children:r?v("ul",{class:"pg-error-list",children:e.errors.map(i=>v("li",{children:i.message}))}):v("div",{class:"pg-empty",children:"none \u2014 the document is well-formed"})})]})]})}var gi=[{id:"document",label:"document",note:"highlighted by the real tokenizer"},{id:"rules",label:"rules",note:"this playground's tags \u2014 edit them"},{id:"base",label:"base rules",note:"what ships with Sup, read-only"}];function vi({tab:e="document",onselect:t}){let n=gi.find(({id:r})=>r===e);return K("header",{class:"pg-panel-head pg-tabs",children:[gi.map(({id:r,label:i})=>v("button",{type:"button",class:r===e?"pg-tab on":"pg-tab","aria-pressed":r===e?"true":"false",onclick:t&&(()=>t(r)),children:i})),v("span",{class:"pg-panel-note",children:n.note})]})}function Ei({source:e,keyOf:t}){let n=e.split(`
`);e.endsWith(`
`)&&n.pop();let r=0;return n.map((i,o)=>{let s=t?t(o,r):void 0;return r+=i.length+1,v("div",{children:i||v("br",{})},s)})}var Si=e=>e.endsWith(`
`)?e:e+`
`,ys=250;function*Ri({initial:e=yi}){let t=new $t({value:Si(e)}),n=new $t({value:Si(Un)}),r="document",i=!1,o=jt,s=n.value,l=null,a,c=()=>{s=n.value;try{o=Fn(n.value),l=null}catch(d){l=(d==null?void 0:d.message)??String(d)}};this.addEventListener("statechange",()=>{i=!0,this.refresh(),n.value!==s&&(clearTimeout(a),a=setTimeout(()=>this.refresh(c),ys))}),this.cleanup(()=>clearTimeout(a));let u=d=>this.refresh(()=>r=d),f=!0;for({}of this){let d=f||i&&r==="document",p=f||i&&r==="rules";f=!1,i=!1;let h=Date.now(),w=bi(t.value,o.interpreter),g=Date.now()-h;yield K("div",{class:"pg",children:[K("section",{class:"pg-source",children:[v(vi,{tab:r,onselect:u}),l&&K("div",{class:"pg-problem",children:["rules: ",l]}),v("div",{class:"pg-pane",hidden:r!=="document",children:d?v(Rn,{state:t,children:v("pre",{class:"pg-editor",contenteditable:"true",spellcheck:"false",children:v(ki,{source:t.value,keyOf:(k,x)=>t.keyer.keyAt(x),diagnostics:w.errors})})}):v(Me,{})}),v("div",{class:"pg-pane",hidden:r!=="rules",children:p?v(Rn,{state:n,children:v("pre",{class:"pg-editor pg-nowrap",contenteditable:"true",spellcheck:"false",children:v(Ei,{source:n.value,keyOf:(k,x)=>n.keyer.keyAt(x)})})}):v(Me,{})}),v("div",{class:"pg-pane",hidden:r!=="base",children:v("pre",{class:"pg-editor pg-nowrap pg-readonly",children:mi})})]}),v(wi,{out:w,elapsed:g,using:o.components})]})}}var Bt=document.getElementById("playground");if(Bt){let e=Bt.getAttribute("data-initial")??void 0;Bt.innerHTML="",yr.render(v(Ri,{initial:e}),Bt)}
