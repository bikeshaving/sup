function Zn(e){return e!=null&&typeof e.addEventListener=="function"&&typeof e.removeEventListener=="function"&&typeof e.dispatchEvent=="function"}function Z(e,t,n){Object.defineProperty(e,t,{value:n,writable:!1,configurable:!0})}function Jn(e){return typeof e=="function"||e!==null&&typeof e=="object"&&typeof e.handleEvent=="function"}function Yn(e){return typeof e=="boolean"?{capture:e}:e??{}}var ze=Symbol.for("CustomEventTarget.parent"),ae=Symbol.for("CustomEventTarget.listeners"),he=Symbol.for("CustomEventTarget.delegates"),Gt=Symbol.for("CustomEventTarget.dispatchSelf"),Oe=class{constructor(t=null){this[ze]=t,this[ae]=[],this[he]=new Set}addEventListener(t,n,r){if(!Jn(n))return;let i=this[ae];r=Yn(r);let o;typeof n=="function"?o=n:o=l=>n.handleEvent(l);let s={type:t,listener:n,callback:o,options:r};if(r.once&&(s.callback=function(){let l=i.indexOf(s);return l!==-1&&i.splice(l,1),o.apply(this,arguments)}),!i.some(l=>s.type===l.type&&s.listener===l.listener&&!s.options.capture==!l.options.capture)){i.push(s);for(let l of this[he])l.addEventListener(t,s.callback,s.options)}}removeEventListener(t,n,r){let i=this[ae];if(i==null||!Jn(n))return;let o=Yn(r),s=i.findIndex(a=>a.type===t&&a.listener===n&&!a.options.capture==!o.capture);if(s===-1)return;let l=i[s];i.splice(s,1);for(let a of this[he])a.removeEventListener(l.type,l.callback,l.options)}dispatchEvent(t){let n=[];for(let l=this[ze];l;l=l[ze])n.push(l);let r=!1,i=!1,o=t.stopPropagation;Z(t,"stopPropagation",()=>(r=!0,o.call(t)));let s=t.stopImmediatePropagation;Z(t,"stopImmediatePropagation",()=>(i=!0,s.call(t))),Z(t,"target",this);try{Z(t,"eventPhase",1);for(let l=n.length-1;l>=0;l--){let a=n[l],c=a[ae];Z(t,"currentTarget",a);for(let d=0;d<c.length;d++){let u=c[d];if(u.type===t.type&&u.options.capture){try{u.callback.call(a,t)}catch(f){console.error(f)}if(i)return!0}}if(r)return!0}{if(Z(t,"eventPhase",2),Z(t,"currentTarget",this),this[Gt](t),i)return!0;let l=this[ae];for(let a=0;a<l.length;a++){let c=l[a];if(c.type===t.type){try{c.callback.call(this,t)}catch(d){console.error(d)}if(i)return!0}}if(r)return!0}if(t.bubbles){Z(t,"eventPhase",3);for(let l=0;l<n.length;l++){let a=n[l];Z(t,"currentTarget",a);let c=a[ae];for(let d=0;d<c.length;d++){let u=c[d];if(u.type===t.type&&!u.options.capture){try{u.callback.call(a,t)}catch(f){console.error(f)}if(i)return!0}}if(r)return!0}}}finally{return Z(t,"eventPhase",0),Z(t,"currentTarget",null),!t.defaultPrevented}}[Gt](t){}};Oe.dispatchEventOnSelf=Gt;function qt(e,t,n=r=>e===r){for(let r=e;r&&n(r);r=r[ze])for(let i=0;i<t.length;i++){let o=t[i];if(!(!Zn(o)||r[he].has(o))){r[he].add(o);for(let s of r[ae])o.addEventListener(s.type,s.callback,s.options)}}}function Qn(e,t,n=r=>e===r){for(let r=e;r&&n(r);r=r[ze])for(let i=0;i<t.length;i++){let o=t[i];if(!(!Zn(o)||!r[he].has(o))){r[he].delete(o);for(let s of r[ae])o.removeEventListener(s.type,s.callback,s.options)}}}function Kt(e){let t=e[ae],n=e[he];for(let r=0;r<t.length;r++){let i=t[r];for(let o of n)o.removeEventListener(i.type,i.callback,i.options)}t.length=0,n.clear()}var Bs=typeof performance<"u"&&typeof performance.mark=="function",er=!1;function ie(e){er&&performance.mark("\u2699 "+e)}function G(e){if(er){let t="\u2699 "+e;try{performance.measure(t,t)}catch{}performance.clearMarks(t)}}function Xt(e){return e===void 0?[]:Array.isArray(e)?e:[e]}function pe(e){return e.length===0?void 0:e.length===1?e[0]:e}function tr(e){return e==null?[]:Array.isArray(e)?e:typeof e=="string"||typeof e[Symbol.iterator]!="function"?[e]:[...e]}function nr(e){return e!=null&&typeof e.next=="function"}function L(e){return e!=null&&typeof e.then=="function"}function Pi(e){let t=new Set,n={deferreds:t,settled:!1};return Promise.resolve(e).then(r=>{for(let{resolve:i}of t)i(r);t.clear(),n.settled=!0},r=>{for(let{reject:i}of t)i(r);t.clear(),n.settled=!0}),n}var Vt=new WeakMap;function Ge(e){let t;return new Promise((r,i)=>{t={resolve:r,reject:i};for(let o of e){if(!L(o)){Promise.resolve(o).then(r,i);continue}let s=Vt.get(o);s===void 0?(s=Pi(o),s.deferreds.add(t),Vt.set(o,s)):s.settled?Promise.resolve(o).then(r,i):s.deferreds.add(t)}}).finally(()=>{for(let r of e)if(L(r)){let i=Vt.get(r);i&&i.deferreds.delete(t)}})}function D(e,...t){let n=Error.stackTraceLimit;Error.stackTraceLimit=50;let r=new Error(e);typeof Error.captureStackTrace=="function"&&Error.captureStackTrace(r,D),Error.stackTraceLimit=n,console.error(r,...t)}var oe=()=>{};function $(e){return typeof e=="function"?e.name||"Anonymous":typeof e=="string"?e:e.description||"Anonymous"}var ue="",I=Symbol.for("crank.Portal"),nn=Symbol.for("crank.Copy"),ge=Symbol.for("crank.Text"),bt=Symbol.for("crank.Raw"),ur=Symbol.for("crank.Element"),Xe=class{constructor(t,n){this.tag=t,this.props=n}};Xe.prototype.$$typeof=ur;function fr(e){return e!=null&&e.$$typeof===ur}var rr=["crank-","c-","$"],ir=["key","ref","static","copy"];function Y(e,t,...n){t==null&&(t={}),"static"in t&&(D("The `static` prop is deprecated. Use `copy` instead."),t.copy=t.static,delete t.static);for(let r=0;r<rr.length;r++){let i=rr[r];for(let o=0;o<ir.length;o++){let s=ir[o],l=i+s;if(l in t){let a=s==="static"?"copy":s;D(`The \`${l}\` prop is deprecated. Use \`${a}\` instead.`),t[a]=t[l],delete t[l]}}}return n.length>1?t={...t,children:n}:n.length===1&&(t={...t,children:n[0]}),new Xe(e,t)}function _i(e){if(!fr(e))throw new TypeError(`Cannot clone non-element: ${String(e)}`);return new Xe(e.tag,{...e.props})}function rn(e){if(!(typeof e=="boolean"||e==null)){{if(typeof e=="string"||fr(e))return e;if(typeof e[Symbol.iterator]=="function")return Y(ue,null,e)}return e.toString()}}var ee=1,q=2,Pe=4,Je=8,A=16,Ke=32,Q=64,or=128,F=256,P=512,on=1024,Se=2048,xe=4096,Ye=8192,ce=16384,X=32768,_e=65536,qe=1<<17,mt=1<<18;function y(e,t){return!!(e.f&t)}function m(e,t,n=!0){n?e.f|=t:e.f&=~t}var se=class{constructor(t){this.f=0,this.el=t,this.ctx=void 0,this.children=void 0,this.fallback=void 0,this.value=void 0,this.oldProps=void 0,this.pendingDiff=void 0,this.onNextDiff=void 0,this.graveyard=void 0,this.lingerers=void 0}};function hr(e){let t=new se(e.el);return t.f=e.f,t.ctx=e.ctx,t.children=e.children,t.fallback=e.fallback,t.value=e.value,t.scope=e.scope,t.oldProps=e.oldProps,t.pendingDiff=e.pendingDiff,t.onNextDiff=e.onNextDiff,t.graveyard=e.graveyard,t.lingerers=e.lingerers,t}function R(e,t=!1,n){return y(e,Q)&&t?e.fallback?R(e.fallback,t,n):void 0:e.fallback&&!y(e,ee)?e.fallback?R(e.fallback,t,n):e.fallback:e.el.tag===I?void 0:e.el.tag===ue||typeof e.el.tag=="function"?(n!=null&&e.ctx&&(e.ctx.index=n),pe(de(e,n))):e.value}function de(e,t){let n=[],r=e.lingerers,i=e.children,o=Array.isArray(i),s=i===void 0?0:o?i.length:1,l=t;for(let a=0;a<s;a++){if(r!=null&&r[a]!=null){let d=r[a];for(let u of d){let f=R(u,!0,l);if(Array.isArray(f)){for(let h=0;h<f.length;h++)n.push(f[h]);l!=null&&(l+=f.length)}else f&&(n.push(f),l!=null&&l++)}}let c=o?i[a]:i;if(c){let d=R(c,!0,l);if(Array.isArray(d)){for(let u=0;u<d.length;u++)n.push(d[u]);l!=null&&(l+=d.length)}else d&&(n.push(d),l!=null&&l++)}}if(r!=null&&r.length>s)for(let a=s;a<r.length;a++){let c=r[a];if(c!=null)for(let d of c){let u=R(d,!0,l);if(Array.isArray(u)){for(let f=0;f<u.length;f++)n.push(u[f]);l!=null&&(l+=u.length)}else u&&(n.push(u),l!=null&&l++)}}return n}function St(e){let t,n;return{key:t,ref:t,copy:t,hydrate:t,children:t,...n}=e,n}var ji={create(){throw new Error("adapter must implement create")},adopt(){throw new Error("adapter must implement adopt() for hydration")},scope:({scope:e})=>e,read:e=>e,text:({value:e})=>e,raw:({value:e})=>e,patch:oe,arrange:oe,remove:oe,finalize:oe},kt=class{constructor(t){this.cache=new WeakMap,this.adapter={...ji,...t}}render(t,n,r){let i=sr(this,r,{children:t,root:n});return lr(this.adapter,n,i,t)}hydrate(t,n,r){let i=sr(this,r,{children:t,root:n,hydrate:!0});return lr(this.adapter,n,i,t)}};function sr(e,t,{children:n,root:r,hydrate:i}){let o,s=t&&t[O];typeof r=="object"&&r!==null&&(o=e.cache.get(r));let l=e.adapter;if(o===void 0)o=new se(Y(I,{children:n,root:r,hydrate:i})),o.value=r,o.ctx=s,o.scope=l.scope({tag:I,tagName:$(I),props:St(o.el.props),scope:void 0,root:r}),typeof r=="object"&&r!==null&&n!=null&&e.cache.set(r,o);else{if(o.ctx!==s)throw new Error("A previous call to render() was passed a different context");o.el=Y(I,{children:n,root:r,hydrate:i}),typeof r=="object"&&r!==null&&n==null&&e.cache.delete(r)}return o}function lr(e,t,n,r){let i="commit ("+$(n.el.tag)+")";ie("diff");let o=et(e,t,n,n.ctx,n.scope,n,r),s=[];return L(o)?o.then(()=>(G("diff"),ie(i),Zt(e,n,n,n.ctx,n.scope,t,0,s,void 0),G(i),s.length>0?Promise.all(s).then(()=>((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(pe(de(n))))):((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(pe(de(n)))))):(G("diff"),ie(i),Zt(e,n,n,n.ctx,n.scope,t,0,s,void 0),G(i),s.length>0?Promise.all(s).then(()=>((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(pe(de(n))))):((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(pe(de(n)))))}function Mi(e,t,n,r,i,o,s){let l=rn(s),a=o.children,c,d;if(typeof l=="object"){let u=!1,f=typeof a=="object"?a.el.props.key:void 0,h=l.props.key;if(f!==h&&(typeof a=="object"&&(c=c||[]).push(a),a=void 0),l.tag===nn)u=!0;else if(typeof a=="object"&&a.el===l&&y(a,q))u=!0;else{if(a&&a.el.tag===l.tag)a.el=l,l.props.copy&&typeof l.props.copy!="string"&&(u=!0);else if(a){let p=!1;for(let w=a,g=a.fallback;g;w=g,g=g.fallback)if(g.el.tag===l.tag){let k=hr(g);m(k,on),w.fallback=k;let T=a;a=g,a.el=l,a.fallback=T,m(a,ee,!1),p=!0;break}if(!p){let w=a;a=new se(l),a.fallback=w}}else a=new se(l);u&&y(a,q)||l.tag===bt||l.tag===ge||(l.tag===ue?d=et(e,t,n,r,i,a,a.el.props.children):typeof l.tag=="function"?d=an(e,t,n,r,i,a):d=pr(e,t,r,i,a))}typeof a=="object"&&(u?(m(a,Pe),d=sn(a)):m(a,Pe,!1))}else typeof l=="string"?typeof a=="object"&&a.el.tag===ge?a.el.props.value=l:(typeof a=="object"&&(c=c||[]).push(a),a=new se(Y(ge,{value:l}))):(typeof a=="object"&&(c=c||[]).push(a),a=void 0);if(o.children=a,L(d)){let u=d.finally(()=>{if(m(o,ee),c)if(o.graveyard)for(let p=0;p<c.length;p++)o.graveyard.push(c[p]);else o.graveyard=c}),f,h=o.pendingDiff=Ge([u,new Promise(p=>f=p)]);return o.onNextDiff&&o.onNextDiff(h),o.onNextDiff=f,h}else{if(m(o,ee),c)if(o.graveyard)for(let u=0;u<c.length;u++)o.graveyard.push(c[u]);else o.graveyard=c;o.onNextDiff&&(o.onNextDiff(d),o.onNextDiff=void 0),o.pendingDiff=void 0}}function et(e,t,n,r,i,o,s){if(!Array.isArray(s)&&(typeof s!="object"||s===null||typeof s[Symbol.iterator]!="function")&&!Array.isArray(o.children))return Mi(e,t,n,r,i,o,s);let l=Xt(o.children),a=[],c=tr(s),d=[],u,f,h=!1,p=0,w=l.length,g;for(let k=0,T=c.length;k<T;k++){let b=p>=w?void 0:l[p],x=rn(c[k]);{let K=typeof b=="object"?b.el.props.key:void 0,U=typeof x=="object"?x.props.key:void 0;if(U!==void 0&&f&&f.has(U)&&(D(`Duplicate key found in <${$(o.el.tag)}>`,U),x=_i(x),U=x.props.key=void 0),K===U)u!==void 0&&U!==void 0&&u.delete(U),p++;else if(u=u||Di(l,p),U===void 0){for(;b!==void 0&&K!==void 0;)p++,b=l[p],K=typeof b=="object"?b.el.props.key:void 0;p++}else b=u.get(U),b!==void 0&&u.delete(U),(f=f||new Set).add(U)}let V;if(typeof x=="object"){let K=!1;if(x.tag===nn)K=!0;else if(typeof b=="object"&&b.el===x&&y(b,q))K=!0;else{if(b&&b.el.tag===x.tag)b.el=x,x.props.copy&&typeof x.props.copy!="string"&&(K=!0);else if(b){let U=!1;for(let Ie=b,re=b.fallback;re;Ie=re,re=re.fallback)if(re.el.tag===x.tag){let gt=hr(re);m(gt,on),Ie.fallback=gt;let Ut=b;b=re,b.el=x,b.fallback=Ut,m(b,ee,!1),U=!0;break}if(!U){let Ie=b;b=new se(x),b.fallback=Ie}}else b=new se(x);K&&y(b,q)||x.tag===bt||x.tag===ge||(x.tag===ue?V=et(e,t,n,r,i,b,b.el.props.children):typeof x.tag=="function"?V=an(e,t,n,r,i,b):V=pr(e,t,r,i,b))}typeof b=="object"&&(K?(m(b,Pe),V=sn(b)):m(b,Pe,!1)),L(V)&&(h=!0)}else typeof x=="string"?typeof b=="object"&&b.el.tag===ge?b.el.props.value=x:(typeof b=="object"&&(g=g||[]).push(b),b=new se(Y(ge,{value:x}))):(typeof b=="object"&&(g=g||[]).push(b),b=void 0);d[k]=V,a[k]=b}for(;p<w;p++){let k=l[p];typeof k=="object"&&(typeof k.el.props.key>"u"||!f||!f.has(k.el.props.key))&&(g=g||[]).push(k)}if(u!==void 0&&u.size>0){g=g||[];for(let k of u.values())g.push(k)}if(o.children=pe(a),h){let k=Promise.all(d).then(()=>{}).finally(()=>{if(m(o,ee),g)if(o.graveyard)for(let x=0;x<g.length;x++)o.graveyard.push(g[x]);else o.graveyard=g}),T,b=o.pendingDiff=Ge([k,new Promise(x=>T=x)]);return o.onNextDiff&&o.onNextDiff(b),o.onNextDiff=T,b}else{if(m(o,ee),g)if(o.graveyard)for(let k=0;k<g.length;k++)o.graveyard.push(g[k]);else o.graveyard=g;o.onNextDiff&&(o.onNextDiff(d),o.onNextDiff=void 0),o.pendingDiff=void 0}}function sn(e){if(e.ctx&&e.ctx.inflight)return e.ctx.inflight[1];if(e.pendingDiff)return e.pendingDiff}function Di(e,t){let n=new Map;for(let r=t;r<e.length;r++){let i=e[r];typeof i=="object"&&typeof i.el.props.key<"u"&&n.set(i.el.props.key,i)}return n}function pr(e,t,n,r,i){let o=i.el,s=o.tag;return o.tag===I&&(t=i.value=o.props.root),y(i,q)?r=i.scope:r=i.scope=e.scope({tag:s,tagName:$(s),props:o.props,scope:r,root:t}),et(e,t,i,n,r,i,i.el.props.children)}function Zt(e,t,n,r,i,o,s,l,a){if(y(n,Pe)&&y(n,q))return R(n);let c=n.el,d=c.tag;(typeof d=="function"||d===ue||d===I||d===bt||d===ge)&&(typeof c.props.copy=="string"&&D(`String copy prop ignored for <${$(d)}>. Use booleans instead.`),typeof c.props.hydrate=="string"&&D(`String hydrate prop ignored for <${$(d)}>. Use booleans instead.`));let u,f;return a&&c.props.hydrate!=null&&!c.props.hydrate&&typeof c.props.hydrate!="string"&&(f=a,a=void 0),typeof d=="function"?(n.ctx.index=s,u=Te(n.ctx,l,a)):(d===ue?u=ln(e,t,r,i,o,n,s,l,a):d===ge?u=Bi(e,n,c,i,a,o):d===bt?u=Wi(e,t,n,i,a,o):u=Ui(e,n,r,o,l,a),n.fallback&&(J(e,t,r,o,n.fallback,!1),n.fallback=void 0)),f&&f.splice(0,u==null?0:Array.isArray(u)?u.length:1),y(n,q)||(m(n,q),typeof d!="function"&&d!==ue&&d!==I&&typeof c.props.ref=="function"&&c.props.ref(e.read(u))),u}function ln(e,t,n,r,i,o,s,l,a){let c=[],d=o.children,u=Array.isArray(d),f=d===void 0?0:u?d.length:1;for(let h=0;h<f;h++){let p=u?d[h]:d,w,g=!1;for(;p&&(!y(p,ee)&&p.fallback||y(p,Q));){if(y(p,Q)&&p.ctx.schedule&&((w=w||[]).push(p.ctx.schedule.promise),g=!0),!y(p,ee)&&y(p,q))for(let k of de(p))e.remove({node:k,parentNode:t.value,isNested:!1,root:i});if(p=p.fallback,w&&g&&p){if(y(p,ee))w=void 0;else{let k=sn(p);w.push(k)}y(p,or)?g=!0:(m(p,or,!0),g=!1)}}if(w&&w.length>1&&l.push(Ge(w)),p){let k=Zt(e,t,p,n,r,i,s,l,a);if(Array.isArray(k)){for(let T=0;T<k.length;T++)c.push(k[T]);s+=k.length}else k&&(c.push(k),s++)}}if(o.graveyard){for(let h=0;h<o.graveyard.length;h++){let p=o.graveyard[h];J(e,t,n,i,p,!1)}o.graveyard=void 0}return o.lingerers&&(c=de(o)),c}function Bi(e,t,n,r,i,o){let s=e.text({value:n.props.value,scope:r,oldNode:t.value,hydrationNodes:i,root:o});return t.value=s,s}function Wi(e,t,n,r,i,o){if(!n.oldProps||n.oldProps.value!==n.el.props.value){let s=Xt(n.value);for(let l=0;l<s.length;l++){let a=s[l];e.remove({node:a,parentNode:t.value,isNested:!1,root:o})}n.value=e.raw({value:n.el.props.value,scope:r,hydrationNodes:i,root:o})}return n.oldProps=St(n.el.props),n.value}function Ui(e,t,n,r,i,o){if(y(t,Pe)&&y(t,q))return R(t);let s=t.el.tag,l=St(t.el.props),a=t.oldProps,c=t.value,d,u=!1;if(a){for(let g in l)l[g]===nn&&(l[g]=a[g],(d=d||new Set).add(g));if(typeof t.el.props.copy=="string"){let g=new wt("copy",t.el.props.copy);if(g.include)for(let k of g.props)k in a&&(l[k]=a[k],(d=d||new Set).add(k));else for(let k in a)g.props.has(k)||(l[k]=a[k],(d=d||new Set).add(k));u=g.includes("children")}}let f=t.scope,h,p,w;if(!y(t,q))if(s===I){if(t.el.props.hydrate&&typeof t.el.props.hydrate!="string"&&(h=e.adopt({tag:s,tagName:$(s),node:c,props:l,scope:f,root:r}),h))for(let g=0;g<h.length;g++)e.remove({node:h[g],parentNode:c,isNested:!1,root:r})}else{if(!c&&o){let g=o.shift();if(typeof t.el.props.hydrate=="string")if(w=new wt("hydration",t.el.props.hydrate),w.include){p=new Set(Object.keys(l));for(let k of w.props)p.delete(k)}else p=w.props;if(h=e.adopt({tag:s,tagName:$(s),node:g,props:l,scope:f,root:r}),h){c=g;for(let k=0;k<h.length;k++)e.remove({node:h[k],parentNode:c,isNested:!1,root:r})}}c||(c=e.create({tag:s,tagName:$(s),props:l,scope:f,root:r})),t.value=c}if(s!==I&&e.patch({tag:s,tagName:$(s),node:c,props:l,oldProps:a,scope:f,root:r,copyProps:d,isHydrating:!!h,quietProps:p}),!u){let g=ln(e,t,n,f,s===I?c:r,t,0,i,w&&!w.includes("children")?void 0:h);e.arrange({tag:s,tagName:$(s),node:c,props:l,children:g,oldProps:a,scope:f,root:r})}if(t.oldProps=l,s===I){mr(e,t.value);return}return c}var wt=class{constructor(t,n){this.include=!0,this.props=new Set;let r=!0,i=!0,o=n.split(/[,\s]+/);for(let s=0;s<o.length;s++){let l=o[s].trim();if(l)l.startsWith("!")?(r=!1,this.props.add(l.slice(1))):(i=!1,this.props.add(l));else continue}!i&&!r?(D(`Invalid ${t} prop "${n}".
Use prop or !prop but not both.`),this.include=!0,this.props.clear()):this.include=r}includes(t){return this.include?this.props.has(t):!this.props.has(t)}};function Fi(e,t){for(let n=t;n!==void 0;n=n.parent)if(n===e)return!0;return!1}var gr={};function mr(e,t,n){t!=null&&e.finalize(t),(typeof t!="object"||t===null)&&(t=gr);let r=Ve.get(t);if(r){let i=new Map;for(let[o,s]of r)(y(o.ret,Q)||n&&!Fi(n,o))&&(r.delete(o),i.set(o,s));i.size?Ve.set(t,i):Ve.delete(t);for(let[o,s]of r){let l=e.read(R(o.ret));for(let a of s)a(l)}}}function J(e,t,n,r,i,o){if(i.fallback&&(J(e,t,n,r,i.fallback,o),i.fallback=void 0),!y(i,on)){if(i.lingerers){for(let s=0;s<i.lingerers.length;s++){let l=i.lingerers[s];if(l)for(let a of l)J(e,t,n,r,a,o)}i.lingerers=void 0}typeof i.el.tag=="function"?zi(i.ctx,o):i.el.tag===ue?yt(e,t,n,r,i,o):i.el.tag===I?(yt(e,i,n,i.value,i,!1),i.value!=null&&e.finalize(i.value)):(yt(e,i,n,r,i,!0),y(i,q)&&(n&&Qn(n.ctx,[i.value],s=>s[O].host===t),e.remove({node:i.value,parentNode:t.value,isNested:o,root:r})))}}function yt(e,t,n,r,i,o){if(i.graveyard){for(let l=0;l<i.graveyard.length;l++){let a=i.graveyard[l];J(e,t,n,r,a,o)}i.graveyard=void 0}let s=i.children;if(Array.isArray(s))for(let l=0;l<s.length;l++){let a=s[l];typeof a=="object"&&J(e,t,n,r,a,o)}else s!==void 0&&J(e,t,n,r,s,o)}var Jt=new WeakMap,vt=new WeakMap,Et=new WeakMap,Ve=new WeakMap,Qt=class{constructor(t,n,r,i,o,s){this.adapter=t,this.root=n,this.host=r,this.parent=i,this.ctx=new en(this),this.scope=o,this.ret=s,this.iterator=void 0,this.inflight=void 0,this.enqueued=void 0,this.onPropsProvided=void 0,this.onPropsRequested=void 0,this.pull=void 0,this.index=0,this.schedule=void 0}},O=Symbol.for("crank.ContextState"),en=class extends Oe{constructor(t){super(t.parent?t.parent.ctx:null),this[O]=t}get props(){return this[O].ret.el.props}get value(){return console.warn("Context.value is deprecated."),this[O].adapter.read(R(this[O].ret))}get isExecuting(){return y(this[O].ret,A)}get isUnmounted(){return y(this[O].ret,F)}*[Symbol.iterator](){let t=this[O];m(t.ret,Ye);try{for(;!y(t.ret,F)&&!y(t.ret,P);){if(y(t.ret,X))throw new Error(`<${$(t.ret.el.tag)}> context iterated twice without a yield`);m(t.ret,X),yield t.ret.el.props}}finally{m(t.ret,Ye,!1)}}async*[Symbol.asyncIterator](){let t=this[O];m(t.ret,ce);try{for(;!y(t.ret,F)&&!y(t.ret,P);){if(y(t.ret,X))throw new Error(`<${$(t.ret.el.tag)}> context iterated twice without a yield`);if(m(t.ret,X),y(t.ret,_e))m(t.ret,_e,!1),yield t.ret.el.props;else{let n=await new Promise(r=>t.onPropsProvided=r);if(y(t.ret,F)||y(t.ret,P))break;yield n}t.onPropsRequested&&(t.onPropsRequested(),t.onPropsRequested=void 0)}}finally{m(t.ret,ce,!1),t.onPropsRequested&&(t.onPropsRequested(),t.onPropsRequested=void 0)}}refresh(t){let n=this[O];if(y(n.ret,F))return D(`Component <${$(n.ret.el.tag)}> is unmounted. Check the isUnmounted property if necessary.`),n.adapter.read(R(n.ret));if(y(n.ret,A))return D(`Component <${$(n.ret.el.tag)}> is already executing Check the isExecuting property if necessary.`),n.adapter.read(R(n.ret));if(t){let s=t();if(L(s))return Promise.resolve(s).then(()=>y(n.ret,F)?n.adapter.read(R(n.ret)):this.refresh())}y(n.ret,Q)&&m(n.ret,qe);let r="commit ("+$(n.ret.el.tag)+")",i,o=[];try{if(m(n.ret,Ke),n.inflight&&m(n.ret,mt),i=yr(n),L(i))return i.then(()=>{ie(r);let l=Te(n,o);return G(r),n.adapter.read(l)}).then(l=>o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):l).catch(l=>{let a=Qe(n,l,o);return a?a.then(()=>o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):n.adapter.read(R(n.ret))):o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):n.adapter.read(R(n.ret))}).finally(()=>m(n.ret,Ke,!1));ie(r);let s=n.adapter.read(Te(n,o));return G(r),o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):s}catch(s){let l=Qe(n,s,o);return l?l.then(()=>{if(o.length)return Promise.all(o).then(()=>n.adapter.read(R(n.ret)))}).then(()=>n.adapter.read(R(n.ret))):o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):n.adapter.read(R(n.ret))}finally{L(i)||m(n.ret,Ke,!1)}}schedule(t){if(!t)return new Promise(i=>this.schedule(i));let n=this[O],r=vt.get(n);r||(r=new Set,vt.set(n,r)),r.add(t)}after(t){if(!t)return new Promise(s=>this.after(s));let n=this[O],r=n.root||gr,i=Ve.get(r);i||(i=new Map,Ve.set(r,i));let o=i.get(n);o||(o=new Set,i.set(n,o)),o.add(t)}flush(t){D("Context.flush() method has been renamed to after()"),this.after(t)}cleanup(t){if(!t)return new Promise(i=>this.cleanup(i));let n=this[O];if(y(n.ret,F)){let i=n.adapter.read(R(n.ret));t(i);return}let r=Et.get(n);r||(r=new Set,Et.set(n,r)),r.add(t)}consume(t){for(let n=this[O].parent;n!==void 0;n=n.parent){let r=Jt.get(n);if(r&&r.has(t))return r.get(t)}}provide(t,n){let r=this[O],i=Jt.get(r);i||(i=new Map,Jt.set(r,i)),i.set(t,n)}[Oe.dispatchEventOnSelf](t){let n=this[O],r=n.ret.el.props["on"+t.type];if(typeof r=="function")r(t);else for(let i in n.ret.el.props)i.toLowerCase()==="on"+t.type.toLowerCase()&&(r=n.ret.el.props[i],typeof r=="function"&&r(t))}};function an(e,t,n,r,i,o){let s;if(o.ctx){if(s=o.ctx,y(s.ret,A)){D(`Component <${$(s.ret.el.tag)}> is already executing`);return}else if(s.schedule)return s.schedule.promise.then(()=>an(e,t,n,r,i,o))}else s=o.ctx=new Qt(e,t,n,r,i,o);return m(s.ret,Je),yr(s)}function Ee(e,t,n){if(y(e.ret,F)||y(e.ret,P))return;t===void 0&&D(`Component <${$(e.ret.el.tag)}> has ${n?"yielded":"returned"} undefined. If this was intentional, ${n?"yield":"return"} null instead.`);let r;try{m(e.ret,A),r=et(e.adapter,e.root,e.host,e,e.scope,e.ret,rn(t)),r&&(r=r.catch(i=>tn(e,i)))}catch(i){r=tn(e,i)}finally{m(e.ret,A,!1)}return r}function yr(e){if(e.inflight){if(!e.enqueued){let t;e.enqueued=[new Promise(n=>t=n).finally(()=>ar(e)),e.inflight[0].finally(()=>{let[n,r]=cr(e);return t(n),r})]}}else{let[t,n]=cr(e);return t&&(e.inflight=[t.finally(()=>ar(e)),n]),n}return e.enqueued[1]}function ar(e){e.inflight=e.enqueued,e.enqueued=void 0}function cr(e){if(y(e.ret,F))return[void 0,void 0];let t=e.ret,n=!e.iterator,r=$(t.el.tag);if(m(e.ret,mt,!1),n){m(e.ret,A),Kt(e.ctx);let o;try{ie(r),o=t.el.tag.call(e.ctx,t.el.props,e.ctx)}catch(s){throw m(e.ret,P),s}finally{m(e.ret,A,!1)}if(nr(o))e.iterator=o;else if(L(o)){let s=o instanceof Promise?o:Promise.resolve(o);return s.then(()=>G(r),()=>G(r)),[s.catch(oe),s.then(l=>Ee(e,l,!1),l=>{throw m(e.ret,P),l})]}else return G(r),[void 0,Ee(e,o,!1)]}let i;if(n){try{m(e.ret,A),ie(r),i=e.iterator.next()}catch(o){throw m(e.ret,P),o}finally{m(e.ret,A,!1)}L(i)?m(e.ret,xe):m(e.ret,Se)}if(y(e.ret,Se)){if(n)G(r);else try{m(e.ret,A);let l=e.adapter.read(R(e.ret));ie(r),i=e.iterator.next(l),G(r)}catch(l){throw m(e.ret,P),l}finally{m(e.ret,A,!1)}if(L(i))throw new Error("Mixed generator component");y(e.ret,Ye)&&!y(e.ret,X)&&!y(e.ret,F)&&!y(e.ret,qe)&&D(`Component <${$(e.ret.el.tag)}> yielded/returned more than once in for...of loop`),m(e.ret,X,!1),m(e.ret,qe,!1),i.done&&(m(e.ret,Se,!1),e.iterator=void 0);let o=Ee(e,i.value,!i.done);return[L(o)?o.catch(oe):void 0,o]}else{if(y(e.ret,ce))return G(r),dr(e,i),[Ze(e),e.pull&&e.pull.diff];{if(Ze(e),!n)try{m(e.ret,A);let a=e.adapter.read(R(e.ret));ie(r),i=e.iterator.next(a)}catch(a){throw m(e.ret,P),a}finally{m(e.ret,A,!1)}if(!L(i))throw new Error("Mixed generator component");i.then(()=>G(r),()=>G(r));let o,s=i.then(a=>(y(e.ret,ce)?dr(e,a):y(e.ret,Ye)&&!y(e.ret,X)&&!y(e.ret,F)&&!y(e.ret,qe)&&D(`Component <${$(e.ret.el.tag)}> yielded/returned more than once in for...of loop`),m(e.ret,X,!1),m(e.ret,qe,!1),a.done&&(m(e.ret,xe,!1),e.iterator=void 0),y(e.ret,mt)&&!a.done?(m(e.ret,mt,!1),e.enqueued?e.enqueued[1]:void 0):o=Ee(e,a.value,!a.done)),a=>{throw m(e.ret,P),a});return[i.then(()=>o,()=>{}).catch(oe),s]}}}function Ze(e){if(e.onPropsProvided)e.onPropsProvided(e.ret.el.props),e.onPropsProvided=void 0,m(e.ret,_e,!1);else if(m(e.ret,_e),y(e.ret,ce))return new Promise(t=>e.onPropsRequested=t);return e.pull&&e.pull.iterationP&&e.pull.iterationP.then(oe,oe)}async function dr(e,t){if(!t||e.pull)return;e.pull={iterationP:void 0,diff:void 0,onChildError:void 0};let n=!1;try{let r;for(;!n;){L(t)&&(e.pull.iterationP=t);let i;e.pull.diff=new Promise(a=>i=a).then(()=>{y(e.ret,Je)||y(e.ret,Ke)||Te(e,[])},a=>{if(!(y(e.ret,Je)||y(e.ret,Ke))||!y(e.ret,X))return Qe(e,a,[]);throw a});let o;try{o=await t}catch(a){n=!0,m(e.ret,P),m(e.ret,X,!1),i(Promise.reject(a));break}let s;{let a=!0,c=new Promise((d,u)=>{e.ctx.schedule(d),e.pull.onChildError=f=>{if(u(f),a)return r=f,Ze(e),e.pull.diff}});c.catch(oe),s=Object.create(c),s.then=function(d,u){return a=!1,c.then(d,u)},s.catch=function(d){return a=!1,c.catch(d)}}if(r!=null)try{if(m(e.ret,A),typeof e.iterator.throw!="function")throw r;o=await e.iterator.throw(r)}catch(a){n=!0,m(e.ret,P),m(e.ret,X,!1),i(Promise.reject(a));break}finally{r=void 0,m(e.ret,A,!1)}y(e.ret,ce)||m(e.ret,_e,!1),n=!!o.done;let l;try{L(t)?!y(e.ret,X)&&y(e.ret,_e)&&y(e.ret,ce)?l=void 0:l=Ee(e,o.value,!o.done):l=void 0}catch(a){i(Promise.reject(a))}finally{i(l),m(e.ret,X,!1)}if(y(e.ret,F)){for(;(!o||!o.done)&&e.iterator&&y(e.ret,ce);)try{m(e.ret,A),o=await e.iterator.next(s)}catch(a){throw m(e.ret,P),a}finally{m(e.ret,A,!1)}if((!o||!o.done)&&e.iterator&&typeof e.iterator.return=="function")try{m(e.ret,A),await e.iterator.return()}catch(a){throw m(e.ret,P),a}finally{m(e.ret,A,!1)}break}else if(y(e.ret,ce)){if(!o.done)try{m(e.ret,A),t=e.iterator.next(s)}finally{m(e.ret,A,!1)}}else break}}finally{n&&(m(e.ret,xe,!1),e.iterator=void 0),e.pull=void 0}}function Te(e,t,n){if(e.schedule)return e.schedule.promise.then(()=>{Te(e,[]),Yt(e)}),R(e.ret);let r=ln(e.adapter,e.host,e,e.scope,e.root,e.ret,e.index,t,n);if(y(e.ret,F))return;qt(e.ctx,r);let i=y(e.ret,Q),o,s=vt.get(e);if(s){vt.delete(e),m(e.ret,Q);let l=e.adapter.read(pe(r));for(let a of s){let c=a(l);L(c)&&(o=o||[]).push(c)}if(o&&!y(e.ret,q)){let a=Promise.all(o).then(()=>{m(e.ret,Q,i),Yt(e),e.ret.fallback&&J(e.adapter,e.host,e.parent,e.root,e.ret.fallback,!1),e.ret.fallback=void 0}),c,d=Ge([a,new Promise(u=>c=u)]).finally(()=>{e.schedule=void 0});e.schedule={promise:d,onAbort:c},t.push(d)}else m(e.ret,Q,i)}else m(e.ret,Q,i);return y(e.ret,Q)||(y(e.ret,Je)||Yt(e),e.ret.fallback&&J(e.adapter,e.host,e.parent,e.root,e.ret.fallback,!1),e.ret.fallback=void 0,m(e.ret,Je,!1)),m(e.ret,q),R(e.ret,!0)}function Hi(e,t){let n=[t];for(;n.length>0;){let r=n.pop();if(r===e)return!0;let i=r!==t&&(typeof r.el.tag=="string"&&r.el.tag!==ue||r.el.tag===I);if(r.children&&!i)if(Array.isArray(r.children))for(let o of r.children)o&&n.push(o);else n.push(r.children);r.fallback&&!y(r,ee)&&n.push(r.fallback)}return!1}function Yt(e){let t=de(e.ret,e.index);qt(e.ctx,t,s=>s[O].host===e.host);let n=e.host,r=e.ret;if(!Hi(r,n)||!y(n,q))return;let i=St(n.el.props),o=de(n,0);e.adapter.arrange({tag:n.el.tag,tagName:$(n.el.tag),node:n.value,props:i,oldProps:i,children:o,scope:n.scope,root:e.root}),mr(e.adapter,e.root,e)}async function zi(e,t){if(y(e.ret,F))return;let n,r=Et.get(e);if(r){let o=e.adapter.read(R(e.ret));Et.delete(e);for(let s of r){let l=s(o);L(l)&&(n=n||[]).push(l)}}let i=!1;if(!t&&n){i=!0;let o=e.index,s=e.host.lingerers||(e.host.lingerers=[]),l=s[o];l==null&&(l=new Set,s[o]=l),l.add(e.ret),await Promise.all(n),l.delete(e.ret),l.size===0&&(s[o]=void 0),s.some(Boolean)||(e.host.lingerers=void 0)}if(!y(e.ret,F)&&(m(e.ret,F),e.schedule&&(e.schedule.onAbort(),e.schedule=void 0),Kt(e.ctx),yt(e.adapter,e.host,e,e.root,e.ret,t),i&&e.root!=null&&e.adapter.finalize(e.root),e.iterator)){if(e.pull){Ze(e);return}e.inflight&&await e.inflight[1];let o;if(y(e.ret,Ye))try{m(e.ret,A);let s=e.adapter.read(R(e.ret)),l=e.iterator.next(s);if(L(l)){if(!y(e.ret,xe))throw new Error("Mixed generator component");o=await l}else{if(!y(e.ret,Se))throw new Error("Mixed generator component");o=l}}catch(s){throw m(e.ret,P),s}finally{m(e.ret,A,!1)}if((!o||!o.done)&&e.iterator&&typeof e.iterator.return=="function")try{m(e.ret,A);let s=e.iterator.return();if(L(s)){if(!y(e.ret,xe))throw new Error("Mixed generator component");o=await s}else{if(!y(e.ret,Se))throw new Error("Mixed generator component");o=s}}catch(s){throw m(e.ret,P),s}finally{m(e.ret,A,!1)}}}function tn(e,t){if(!e.iterator)throw t;if(e.pull)return e.pull.onChildError(t),e.pull.diff;if(!e.iterator.throw)throw t;Ze(e);let n;try{m(e.ret,A),n=e.iterator.throw(t)}catch(r){throw m(e.ret,P),r}finally{m(e.ret,A,!1)}return L(n)?n.then(r=>(r.done&&(m(e.ret,Se,!1),m(e.ret,xe,!1),e.iterator=void 0),Ee(e,r.value,!r.done)),r=>{throw m(e.ret,P),r}):(n.done&&(m(e.ret,Se,!1),m(e.ret,xe,!1),e.iterator=void 0),Ee(e,n.value,!n.done))}function Qe(e,t,n){let r=e.parent;if(!r)throw t;let i;try{i=tn(r,t)}catch(o){return Qe(r,o,n)}if(L(i))return i.then(()=>{Te(r,n)},o=>Qe(r,o,n));Te(r,n)}function cn(e){return e.startsWith("--")?e:/^[A-Z]/.test(e)?`-${e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`).slice(1)}`:e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`)}var Gi=new Set(["animation-iteration-count","aspect-ratio","border-image-outset","border-image-slice","border-image-width","box-flex","box-flex-group","box-ordinal-group","column-count","columns","flex","flex-grow","flex-positive","flex-shrink","flex-negative","flex-order","fill-opacity","flood-opacity","font-weight","grid-area","grid-column","grid-column-end","grid-column-span","grid-column-start","grid-row","grid-row-end","grid-row-span","grid-row-start","line-clamp","line-height","opacity","order","orphans","scale","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-miterlimit","stroke-opacity","stroke-width","tab-size","widows","z-index","zoom"]),qi=/^-(?:webkit|moz|ms|o)-/;function br(e,t){return typeof t=="number"?e.startsWith("--")||Gi.has(e.replace(qi,""))?String(t):`${t}px`:String(t)}var dn={accentHeight:"accent-height",alignmentBaseline:"alignment-baseline",arabicForm:"arabic-form",baselineShift:"baseline-shift",capHeight:"cap-height",clipPath:"clip-path",clipRule:"clip-rule",colorInterpolation:"color-interpolation",colorInterpolationFilters:"color-interpolation-filters",colorProfile:"color-profile",colorRendering:"color-rendering",dominantBaseline:"dominant-baseline",enableBackground:"enable-background",fillOpacity:"fill-opacity",fillRule:"fill-rule",floodColor:"flood-color",floodOpacity:"flood-opacity",fontFamily:"font-family",fontSize:"font-size",fontSizeAdjust:"font-size-adjust",fontStretch:"font-stretch",fontStyle:"font-style",fontVariant:"font-variant",fontWeight:"font-weight",glyphName:"glyph-name",glyphOrientationHorizontal:"glyph-orientation-horizontal",glyphOrientationVertical:"glyph-orientation-vertical",horizAdvX:"horiz-adv-x",horizOriginX:"horiz-origin-x",imageRendering:"image-rendering",letterSpacing:"letter-spacing",lightingColor:"lighting-color",markerEnd:"marker-end",markerMid:"marker-mid",markerStart:"marker-start",overlinePosition:"overline-position",overlineThickness:"overline-thickness",paintOrder:"paint-order",pointerEvents:"pointer-events",renderingIntent:"rendering-intent",shapeRendering:"shape-rendering",stopColor:"stop-color",stopOpacity:"stop-opacity",strikethroughPosition:"strikethrough-position",strikethroughThickness:"strikethrough-thickness",strokeDasharray:"stroke-dasharray",strokeDashoffset:"stroke-dashoffset",strokeLinecap:"stroke-linecap",strokeLinejoin:"stroke-linejoin",strokeMiterlimit:"stroke-miterlimit",strokeOpacity:"stroke-opacity",strokeWidth:"stroke-width",textAnchor:"text-anchor",textDecoration:"text-decoration",textRendering:"text-rendering",transformOrigin:"transform-origin",underlinePosition:"underline-position",underlineThickness:"underline-thickness",unicodeBidi:"unicode-bidi",unicodeRange:"unicode-range",unitsPerEm:"units-per-em",vAlphabetic:"v-alphabetic",vHanging:"v-hanging",vIdeographic:"v-ideographic",vMathematical:"v-mathematical",vectorEffect:"vector-effect",vertAdvY:"vert-adv-y",vertOriginX:"vert-origin-x",vertOriginY:"vert-origin-y",wordSpacing:"word-spacing",writingMode:"writing-mode",xHeight:"x-height",xlinkActuate:"xlink:actuate",xlinkArcrole:"xlink:arcrole",xlinkHref:"xlink:href",xlinkRole:"xlink:role",xlinkShow:"xlink:show",xlinkTitle:"xlink:title",xlinkType:"xlink:type",xmlBase:"xml:base",xmlLang:"xml:lang",xmlSpace:"xml:space",xmlnsXlink:"xmlns:xlink"};var Re="http://www.w3.org/2000/svg",tt="http://www.w3.org/1998/Math/MathML",Tt=1,Ki=3,Vi=9;function xt(e){return e&&e.ownerDocument?e.ownerDocument:e&&e.nodeType===Vi?e:document}var kr=new WeakMap;function Xi(e,t){if(Object.prototype.hasOwnProperty.call(e,t)){let s=Object.getOwnPropertyDescriptor(e,t);return s!=null&&(s.writable===!0||s.set!==void 0)}let n=e.constructor,r=kr.get(n);if(r!==void 0){let s=r.get(t);if(s!==void 0)return s}let i=Object.getPrototypeOf(e);for(;i!==null&&!Object.prototype.hasOwnProperty.call(i,t);)i=Object.getPrototypeOf(i);let o=!1;if(i!==null){let s=Object.getOwnPropertyDescriptor(i,t);o=s!=null&&(s.writable===!0||s.set!==void 0)}return r===void 0&&(r=new Map,kr.set(n,r)),r.set(t,o),o}function H(e,t,n,r,i,o){let s=e,l=o||e;if(!t||!t.has(s))if(n===null||n===!1)console.warn(`Expected "${l}" to be missing but found ${JSON.stringify(r)} while hydrating:`,i);else if(n===!0||n==="")console.warn(`Expected "${l}" to be ${n===!0?"present":'""'} but found ${JSON.stringify(r)} while hydrating:`,i);else{let a=i.ownerDocument.defaultView;if(a&&a.location){let c=a.location.origin;if(new URL(n,c).href===new URL(r,c).href)return}console.warn(`Expected "${l}" to be ${JSON.stringify(n)} but found ${JSON.stringify(r)} while hydrating:`,i)}}function wr(e,t,n,r,i,o,s,l,a,c){if(l!=null&&l.has(t))return;let d=t.indexOf(":");if(d!==-1){let[u,f]=[t.slice(0,d),t.slice(d+1)];switch(u){case"prop":e[f]=n;return;case"attr":if(n==null||n===!1){c&&e.hasAttribute(f)&&H(t,a,n,e.getAttribute(f),e),e.removeAttribute(f);return}else if(n===!0){c&&!e.hasAttribute(f)&&H(t,a,n,null,e),e.setAttribute(f,"");return}typeof n!="string"&&(n=String(n)),c&&e.getAttribute(f)!==n&&H(t,a,n,e.getAttribute(f),e),e.setAttribute(f,n);return}}switch(t){case"style":{let u=e.style;if(n==null||n===!1)c&&u.cssText!==""&&H(t,a,n,u.cssText,e),e.removeAttribute("style");else if(n===!0)c&&u.cssText!==""&&H(t,a,"",u.cssText,e),e.setAttribute("style","");else if(typeof n=="string")u.cssText!==n&&(u.cssText=n);else{if(typeof r=="string"&&(u.cssText=""),r)for(let f in r){if(n&&f in n)continue;let h=cn(f);c&&u.getPropertyValue(h)!==""&&H(t,a,null,u.getPropertyValue(h),e,`style.${f}`),u.removeProperty(h)}if(n)for(let f in n){let h=cn(f),p=n[f];if(p==null)c&&u.getPropertyValue(h)!==""&&H(t,a,null,u.getPropertyValue(h),e,`style.${f}`),u.removeProperty(h);else{let w=br(h,p);u.getPropertyValue(h)!==w&&u.setProperty(h,w)}}}break}case"class":case"className":if(t==="className"&&"class"in i)break;if(n===!0)c&&e.getAttribute("class")!==""&&H(t,a,"",e.getAttribute("class"),e),e.setAttribute("class","");else if(n==null)c&&e.hasAttribute("class")&&H(t,a,n,e.getAttribute("class"),e),e.removeAttribute("class");else if(typeof n=="object"){typeof r=="string"&&e.setAttribute("class","");let u=!1,f=c?new Set(Array.from(e.classList)):void 0,h=c?e.getAttribute("class"):void 0;if(r)for(let p in r){if(n&&n[p])continue;let w=p.split(/\s+/).filter(Boolean);e.classList.remove(...w)}if(n)for(let p in n){if(!n[p])continue;let w=p.split(/\s+/).filter(Boolean);e.classList.add(...w);for(let g of w)f&&f.has(g)?f.delete(g):c&&(u=!0)}(u||f&&f.size>0)&&H(t,a,Object.keys(n).filter(p=>n[p]).join(" "),h||"",e)}else!o&&!s?e.className!==n&&(c&&H(t,a,n,e.className,e),e.className=n):e.getAttribute("class")!==n&&(c&&H(t,a,n,e.getAttribute("class"),e),e.setAttribute("class",n));break;case"innerHTML":n!==r&&(c&&H(t,a,n,e.innerHTML,e),e.innerHTML=n);break;case"dangerouslySetInnerHTML":{let u=n&&typeof n=="object"&&"__html"in n?n.__html??"":"",f=r&&typeof r=="object"&&"__html"in r?r.__html??"":"";u!==f&&(e.innerHTML=u);break}case"htmlFor":if("for"in i)break;n==null||n===!1?e.removeAttribute("for"):e.setAttribute("for",String(n===!0?"":n));break;default:{if(t[0]==="o"&&t[1]==="n"&&t[2]===t[2].toUpperCase()&&typeof n=="function"&&(t=t.toLowerCase()),o&&t in dn&&(t=dn[t]),t in e&&!(typeof n=="string"&&typeof e[t]=="boolean")&&Xi(e,t)){let u=e[t],f=n;if((t==="src"||t==="href")&&typeof n=="string"&&typeof u=="string")try{f=new URL(n,e.baseURI).href}catch{}(f!==u||r===void 0)&&(c&&typeof e[t]=="string"&&e[t]!==n&&H(t,a,n,e[t],e),e[t]=n);return}if(n===!0)n="";else if(n==null||n===!1){c&&e.hasAttribute(t)&&H(t,a,n,e.getAttribute(t),e),e.removeAttribute(t);return}else typeof n!="string"&&(n=String(n));e.getAttribute(t)!==n&&(c&&H(t,a,n,e.getAttribute(t),e),e.setAttribute(t,n))}}}var Ji={scope({scope:e,tag:t,props:n,root:r}){switch(t){case I:{let i=r&&r.nodeType===Tt?r.namespaceURI:null;e=i===Re?Re:i===tt?tt:void 0;break}case"svg":e=Re;break;case"math":e=tt;break;case"foreignObject":e=void 0;break}return n.xmlns||e},create({tag:e,tagName:t,scope:n,root:r}){if(typeof e!="string")throw new Error(`Unknown tag: ${t}`);e.toLowerCase()==="svg"?n=Re:e.toLowerCase()==="math"?n=tt:e==="foreignObject"&&(n=Re);let i=xt(r);return n?i.createElementNS(n,e):i.createElement(e)},adopt({tag:e,tagName:t,node:n,root:r}){if(typeof e!="string"&&e!==I)throw new Error(`Unknown tag: ${t}`);let i=xt(r);if((n===i.body||n===i.head||n===i.documentElement||n===i)&&console.warn(`Hydrating ${n.nodeName.toLowerCase()} is discouraged as it is destructive and may remove unknown nodes.`),n==null||typeof e=="string"&&(n.nodeType!==Tt||e.toLowerCase()!==n.tagName.toLowerCase())){console.warn(`Expected <${t}> while hydrating but found: `,n);return}return Array.from(n.childNodes)},patch({tag:e,tagName:t,node:n,props:r,oldProps:i,scope:o,copyProps:s,quietProps:l,isHydrating:a}){if(n.nodeType!==Tt)throw new TypeError(`Cannot patch node: ${String(n)}`);r.class&&r.className&&D(`Both "class" and "className" set in props for <${t}>. Use one or the other.`);let c=n,d=o===Re||e==="foreignObject",u=o===tt;if(i)for(let f in i)f in r||wr(c,f,void 0,i[f],r,d,u,s,l,a);for(let f in r)wr(c,f,r[f],i?i[f]:void 0,r,d,u,s,l,a)},arrange({tag:e,node:t,props:n,children:r}){if(e===I&&(t==null||typeof t.nodeType!="number"))throw new TypeError(`<Portal> root is not a node. Received: ${String(t)}`);if(!("innerHTML"in n)&&!("dangerouslySetInnerHTML"in n)){let i=t.firstChild;for(let o=0;o<r.length;o++){let s=r[o];i===s?i=i.nextSibling:(t.insertBefore(s,i),e!==I&&i&&o+1<r.length&&i!==r[o+1]&&(i=i.nextSibling))}}},remove({node:e,parentNode:t,isNested:n}){!n&&e.parentNode===t&&t.removeChild(e)},text({value:e,oldNode:t,hydrationNodes:n,root:r}){let i=xt(r);if(n!=null){let o=n.shift();if(!o||o.nodeType!==Ki)console.warn(`Expected "${e}" while hydrating but found:`,o);else{let s=o.data;if(s.length>e.length){if(s.startsWith(e))return o.data=e,n.unshift(i.createTextNode(s.slice(e.length))),o}else if(s===e)return o;console.warn(`Expected "${e}" while hydrating but found:`,JSON.stringify(s)),t=o}}return t!=null?(t.data!==e&&(t.data=e),t):i.createTextNode(e)},raw({value:e,scope:t,hydrationNodes:n,root:r}){let i;if(typeof e=="string"){let o=xt(r),s=t==null?o.createElement("div"):t===Re?o.createElementNS(t,"svg"):o.createElementNS(t,"math");s.innerHTML=e,i=Array.from(s.childNodes)}else i=e==null?[]:Array.isArray(e)?[...e]:[e];if(n!=null)for(let o=0;o<i.length;o++){let s=i[o],l=n.shift();l&&typeof l=="object"&&typeof l.nodeType=="number"&&s.isEqualNode(l)?i[o]=l:console.warn(`Expected <Raw value="${String(e)}"> while hydrating but found:`,l)}return i.length===0?void 0:i.length===1?i[0]:i}},un=class extends kt{constructor(){super(Ji)}render(t,n,r){return vr(n),super.render(t,n,r)}hydrate(t,n,r){return vr(n),super.hydrate(t,n,r)}};function vr(e){if(e==null||typeof e=="object"&&typeof e.nodeType!="number")throw new TypeError(`Render root is not a node. Received: ${String(e)}`);if(e.nodeType!==Tt)throw new TypeError(`Render root must be an element node. Received: ${String(e)}`)}var Er=new un;var Yi={offset:0,line:1,column:1},Zi=class{input;index;offset;line;column;markIndex;markOffset;markLine;markColumn;constructor(e,t=Yi){this.input=e,this.index=0,this.offset=t.offset,this.line=t.line,this.column=t.column,this.markIndex=0,this.markOffset=t.offset,this.markLine=t.line,this.markColumn=t.column}point(){return{offset:this.offset,line:this.line,column:this.column}}pending(){return this.input.slice(this.markIndex,this.index)}peek(){return this.input[this.index]}next(){if(this.index>=this.input.length)return;let e=this.input[this.index];this.index+=1,this.offset+=1,this.column+=1,(e==="\r"&&this.input[this.index]!==`
`||e===`
`)&&(this.column=1,this.line+=1)}consumeWhile(e){if(typeof e=="string"){let n="",r=this.peek();for(;r&&!(r!==e[0]||e.length>1&&e!==this.input.slice(this.index,this.index+e.length));)n+=r,this.next(),r=this.peek();return n}if(this.peek()==null)return"";e.lastIndex=this.index;let t=e.exec(this.input);if(t!=null&&t.index===this.index){let n=this.input.slice(this.index,e.lastIndex);return this.index+=n.length,this.offset+=n.length,this.column+=n.length,n}return""}consumeUntil(e){let t="",n=this.peek();for(;n&&!(n===e[0]&&(e.length<=1||e===this.input.slice(this.index,this.index+e.length)));)t+=n,this.next(),n=this.peek();return t}reset(){this.markIndex!==this.index&&(this.markIndex=this.index,this.markOffset=this.offset,this.markLine=this.line,this.markColumn=this.column)}token(e){if(this.markIndex===this.index)return;let t=this.input.slice(this.markIndex,this.index),n={start:{offset:this.markOffset,line:this.markLine,column:this.markColumn},end:{offset:this.offset,line:this.line,column:this.column}};return this.reset(),{type:e,value:t,position:n}}},Sr=new RegExp("[\\p{L}\\p{Nd}][\\p{L}\\p{M}\\p{Nd}]*|[^\\s\\\\{}|]\\p{M}*","gu"),Qi=/^[\p{L}\p{Nd}]/u,eo=/[\p{L}\p{M}\p{Nd}]+/gu,to=new RegExp("\\p{M}+","gu"),xr=new Set(["\\","{","}","|"]),Tr=Symbol("options"),v=Symbol("scanner"),Ae=Symbol("flushText"),Rr=Symbol("completeTag"),Ar=Symbol("completeEscape"),Lr=Symbol("readTag"),fn=Symbol("unflushed"),hn=Symbol("strayDelimiter"),$r=Symbol("readGroupOpen"),Nr=Symbol("readGroupClose"),Cr=Symbol("readEscapeOpen"),Ir=Symbol("readEscape"),Or=Symbol("readNewline"),Lt=class{input;state;constructor(e,t,{endOfInput:n=!0}={}){this.input=e,this[Tr]={endOfInput:n},this[v]=new Zi(e,t&&t.point),this.state=t?{point:t.point,escape:t.escape,stack:t.stack.slice(),partial:t.partial?{...t.partial,position:{start:{...t.partial.position.start},end:{...t.partial.position.end}}}:void 0}:{point:this[v].point(),escape:"",stack:[]}}point(){return this[v].point()}*[Symbol.iterator](){let e=this.state.partial;if(e)switch(e.type){case"text":{e=void 0;break}case"tag":{let n=this[v].peek();if(e.value==="\\"&&n!=null&&xr.has(n)){this.state.stack.pop(),this[v].next();let r=this[v].point();this[v].reset(),yield{type:"text",value:n,position:{start:e.position.start,end:r}},e=void 0}else e=this[Rr](e);this.state.partial=void 0;break}case"boundary":{if(!/\|/.test(e.value))throw new Error("Invalid partial boundary node value");e=this[Ar](e),this.state.escape=this.state.escape?e.value:"",this.state.partial=void 0;break}default:throw new Error("Invalid partial node type")}let t=this[v].peek();for(;t;){if(e&&e.type!=="text"&&(yield e,e=void 0),this.state.escape)e=yield*this[Ir]();else switch(t){case"\\":{e=yield*this[Lr]();break}case"{":{yield*this[$r]();break}case"}":{yield*this[Nr]();break}case"|":{e=yield*this[Cr]();break}case"\r":case`
`:{yield*this[Or](t);break}default:this[v].next()}t=this[v].peek()}return e||(e=this[Ae]()),e&&(this[Tr].endOfInput?yield e:this.state.partial=e),this.state.point=this[v].point(),this.state}[Ae](){let e=this.state.partial;if(e&&e.type!=="text")throw new Error("Flushing text when partial type is not text");this.state.partial=void 0;let t=this[v].token("text");if(t)return e?(e.value+=t.value,e.position.end=t.position.end,e):t;if(e)return e}[Rr](e){let t=Sr;e.name!==""&&(t=Qi.test(e.name)?eo:to);let n=this[v].consumeWhile(t);return e.value+=n,e.name+=n,e.position.end=this[v].point(),this[v].reset(),e}[Ar](e){let t=this[v].consumeWhile("|");return e.value+=t,e.position.end=this[v].point(),this[v].reset(),e}*[Lr](){let e=this[Ae]();e&&(yield e),this[v].next();let t=this[v].peek();if(t!=null&&xr.has(t)){this[v].next();let r=this[v].token("text");r.value=t,yield r;return}this[v].consumeWhile(Sr),this.state.stack.push("tag");let n=this[v].token("tag");return n.name=n.value.slice(1),n}[fn](){let e=this.state.partial;return(e&&e.type==="text"?e.value:"")+this[v].pending()}*[hn](e){let t=this[Ae]();t&&(yield t),e(),yield this[v].token("error")}*[$r](){let e=this.state.stack[this.state.stack.length-1];if(e==="tag"&&this[fn]()===""){this.state.stack.push("group"),this[v].next(),yield this[v].token("boundary");return}e==="tag"&&this.state.stack.pop(),this.state.stack.push("brace"),yield*this[hn](()=>this[v].next())}*[Nr](){let e=this[Ae]();e&&(yield e),this[v].next();let t=this.state.stack.pop();for(;t==="tag";)t=this.state.stack.pop();t==="group"?yield this[v].token("boundary"):(t&&t!=="brace"&&this.state.stack.push(t),yield this[v].token("error"))}*[Cr](){let e=this.state.stack[this.state.stack.length-1];if(e==="tag"&&this[fn]()==="")return this.state.escape=this[v].consumeWhile("|"),this[v].token("boundary");e==="tag"&&this.state.stack.pop(),yield*this[hn](()=>this[v].consumeWhile("|"))}*[Ir](){let e="";if(this.state.partial){if(this.state.partial.type!=="text")throw new Error("Reading escape when partial type is not text");let i=/\|+$/.exec(this.state.partial.value);if(i){e=i[0];let o=e.length;this.state.partial.value=this.state.partial.value.slice(0,-o),this.state.partial.position.end.offset-=o,this.state.partial.position.end.column-=o}}this[v].consumeUntil(this.state.escape.slice(e.length));let t=this.state.partial&&e?this.state.partial.position.end:this[v].point(),n=this[Ae]();if(!n)throw new Error("Reading escape when scanner is exhausted");if(this[v].peek()!=null)yield n;else return n;this[v].consumeWhile("|");let r=this[v].token("boundary");if(r)return r.position.start=t,r.value=e+r.value,this.state.escape="",r}*[Or](e){let t=this[Ae]();t&&(yield t),this[v].next(),this.state.stack=[],e==="\r"&&this[v].peek()===`
`&&this[v].next(),yield this[v].token("newline")}};function yn(e){if(e===null||typeof e!="object")return!1;let t=Object.getPrototypeOf(e);return t===Object.prototype||t===null}function Le(e){return Array.isArray(e)?e.slice():{...e}}function $e(e,t){let n={};for(let r of Object.keys(e))n[r]=t(e[r],r);return n}function no(e,t){let n={...e};for(let r of t)delete n[r];return n}function nt(e,...t){for(let n of t)if(n!=null)for(let r of Object.keys(n)){let i=n[r];if(i===void 0)continue;let o=e[r];yn(i)&&yn(o)||Array.isArray(i)&&Array.isArray(o)?nt(o,i):e[r]=i}return e}function bn(e,t){let n=t(e);if(n!==void 0)return n;if(Array.isArray(e))return e.map(r=>bn(r,t));if(yn(e)){let r={};for(let i of Object.keys(e))r[i]=bn(e[i],t);return r}return e}function ro(e){return e==="opening"||e==="collecting"||e==="closing"}function io(e){return e==="opening"||e==="closing"}function oo(e){return bn(e,t=>{if(t instanceof ot)return t})}var so={literal:()=>{},inline:()=>{},line:()=>{},block:()=>{}},lo={literal(e,t){return e.type!=="text"&&e.type!=="error"?t.contents.text:t.contents.text+e.value},inline(e,t){return e.groups.length===0?t.contents.text:t.contents.text+e.groups[e.groups.length-1].contents.text.trim()},line(e,t){return t.contents.text+e.contents.text.trim()+`
`},block(e){let t=e.contents.text.trim();return t&&t+`
`}},ao={aliases:[],childRules:[],outputs:{text:lo},collect:()=>{},getBlockName:()=>{},reviseLine:!1,endOutput:!1},Rt=Symbol("rules"),pn=Symbol("ruleCache"),At=Symbol("completeRule"),gn=Symbol("createRuleCache"),Pr=Symbol("updateRuleCache"),_r=Symbol("finalize"),jr=Symbol("terminatesBelow"),ot=class{initial;defaultRule;constructor(e=[]){this.initial={text:""},this.defaultRule=ao,this[Rt]=[],this[pn]={},e.forEach(t=>this.extend(t))}extend({initial:e={},defaultRule:t={},rules:n=[]}){nt(this.initial,e),Object.keys(e).forEach(Wr),this.defaultRule=this[At](t),this[Pr](n)}getRule(e,t){if(e==null)return;let n=this[pn];for(let r of t){let i=n[r]&&n[r].childCache;n={...n,...i}}return n[e]&&n[e].rule}interpret(e){let t=this.interpretPartial(e,void 0,{endOfInput:!0}),n=t.scopes[0];if(n.type!=="root")throw new Error("Invalid scope");if(t.scopes.length>1)throw new Error("Length of scopes is greater than 1 at end of input");return n.contents}interpretPartial(e,t,{endOfInput:n=!1}={}){let r,i;if(t){let{scopes:o,...s}=t;r=new Lt(e,s,{endOfInput:n}),i=Le(o)}else{r=new Lt(e,void 0,{endOfInput:n});let o=r.point();i=[{type:"root",contents:Le(this.initial),position:{start:o,end:o},path:[],ended:!1}]}for(let o of r){let s=i.pop();switch((s.type==="block"||s.type==="root")&&(i.push(s),s={type:"line",contents:Le(this.initial),position:{start:o.position.start,end:o.position.end},path:s.path,taggable:!0,revised:!1}),o.type){case"text":case"error":{if(s.type==="inline"){let l=i.pop();s=this.interpretInline(s,l)}else s.type==="line"&&s.taggable&&(s={...s,taggable:!o.value.trim()},s.taggable||(s=this.updateBlockScopes(s,i)));s.type==="line"&&s.taggable?s={...s,buffer:o}:s=this.interpretLiteral(o,s);break}case"tag":{if(s.type==="inline"){let l=i.pop();s=this.interpretInline(s,l)}else s.type==="line"&&s.taggable&&(s=this.updateBlockScopes(s,i,o));i.push(s),s={type:"inline",groups:[],position:{start:o.position.start,end:o.position.end},path:s.name?s.path.concat(s.name):s.path,name:o.name,tag:o};break}case"boundary":{if(s.type==="group"){s=this.closeGroup(s,o);let l=i.pop();s=this.interpretGroup(s,l)}else{if(s.type!=="inline")throw new Error("Invalid scope");if(o.value==="}"){let l=i.pop();if(s=this.interpretInline(s,l),s.type!=="group")throw new Error("Invalid scope");s=this.closeGroup(s,o);let a=i.pop();s=this.interpretGroup(s,a)}else i.push(s),s={type:"group",contents:Le(this.initial),position:{start:o.position.start,end:o.position.end},path:s.path,name:s.name,open:o}}break}case"newline":{for(;i.length>1&&s.type!=="line";)switch(s.type){case"group":{let a=i.pop();s=this.closeGroup(s,o),s=this.interpretGroup(s,a);break}case"inline":{let a=i.pop();s=this.interpretInline(s,a);break}default:throw new Error("Invalid scope")}if(s.type!=="line")throw new Error("Invalid scope");let l;if(s.name){l=this.createBlock(s);let a=this.getRule(s.name,s.path);if(a&&a.reviseLine){let c=i.pop();if(c.type!=="block"&&c.type!=="root")throw new Error("Invalid scope");if(c.buffer){let d={...c.buffer,revised:!0};l={...l,buffer:d},c={...c,buffer:void 0}}i.push(c)}}else l=i.pop();s=this.closeLine(s,o),s=this.interpretLine(s,l);break}}i.push(s)}return n&&this[_r](i,r.point()),{...r.state,scopes:i}}createBlock(e){let t=this.getRule(e.name,e.path),n=t&&t.getBlockName(e)||e.name;if(!n)throw new Error("Can't create block with anonymous line");return{type:"block",contents:Le(this.initial),position:{start:e.position.start,end:e.position.end},path:e.path,name:n,tag:e.tag,inline:e.inline,line:e,revised:!1,collection:t&&t.collect(e.name,void 0)}}interpretLiteral(e,t){if(t.type!=="group"&&t.type!=="line")throw new Error("Invalid scope");let n=this.getRule(t.name,t.path)||this.defaultRule,r=(d,u)=>{let f={...t,contents:d};return $e(d,(h,p)=>n.outputs[p].literal.call(n,u,f))},i={start:t.position.start,end:e.position.end};if(t.type!=="line"||!t.separator||e.type==="newline")return{...t,contents:r(t.contents,e),position:i};let o=t.separator,s;if(e.type==="error"?e.value===o.repeat(e.value.length)&&(s=Array.from({length:e.value.length+1},()=>"")):o!=="|"&&(s=e.value.split(o)),!s||s.length===1)return{...t,contents:r(t.contents,e),cell:r(t.cell,e),position:i};let l=t.cells.slice(),a=t.cell;s.forEach((d,u)=>{u>0&&(l.push(a),a=Le(this.initial)),d&&(a=r(a,{...e,type:"text",value:d}))});let c={...e,type:"text",value:e.value};return{...t,contents:r(t.contents,c),cells:l,cell:a,position:i}}closeGroup(e,t){return{...e,close:t.type==="boundary"?t:void 0,position:{start:e.position.start,end:t.type==="boundary"?t.position.end:t.position.start}}}interpretGroup(e,t){if(t.type!=="inline")throw new Error("Invalid scope");return{...t,groups:t.groups.concat(e),position:{start:t.position.start,end:e.position.end}}}interpretInline(e,t){if(t.type!=="group"&&t.type!=="line")throw new Error("Invalid scope");let n=this.getRule(e.name,e.path)||this.defaultRule,r=$e(this.initial,(i,o)=>n.outputs[o].inline.call(n,e,t));if(t.type==="line"&&t.cell){let i={...t,contents:t.cell};t={...t,cell:$e(this.initial,(o,s)=>n.outputs[s].inline.call(n,e,i))}}return t.type==="line"&&t.taggable&&(t={...t,taggable:!1,inline:e}),{...t,contents:r,position:{start:t.position.start,end:e.position.end}}}updateBlockScopes(e,t,n){var l;let r=t.pop();for(;t.length;){if(r.type!=="block")throw new Error("Invalid scope");let a=r.line&&r.line.name||r.name,c=this.getRule(a,r.path);if(r={...r,collection:c&&c.collect(n&&n.name,r.collection)},ro(r.collection)&&(r.collection==="closing"||!this[jr](t,n)))break;r=this.interpretBlock(r);let d=t.pop();r=this.interpretLine(r,d)}t.push(r);let i=r.type==="block"&&r.name?r.path.concat(r.name):r.path;e={...e,path:i,name:n&&n.name,tag:n};let o=r.type==="block"&&r.collection==="collecting"?(l=this.getRule(r.name,r.path))==null?void 0:l.separator:void 0;o&&(e={...e,name:void 0,tag:void 0,separator:o,cells:[],cell:Le(this.initial)});let s=e.buffer;return s&&(e={...e,buffer:void 0},e=this.interpretLiteral(s,e)),e}closeLine(e,t){let n=e.buffer;return n&&(e={...e,buffer:void 0},e=this.interpretLiteral(n,e)),this.interpretLiteral(t,e)}interpretLine(e,t){if(t.type!=="block"&&t.type!=="root")throw new Error("Invalid scope");let n={...t,position:{start:t.position.start,end:e.position.end}};if(n.type==="block"&&io(n.collection))return n;if(n.type==="root"&&n.ended)return n;let r=n.buffer;if(n={...n,buffer:e},!r)return n;if(n.type==="root"&&!n.ended){let o=this.getRule(e.name,e.path)||this.defaultRule;n={...n,ended:o.endOutput}}let i=r.type==="line"&&this.getRule(r.name,r.path)||n.type==="block"&&this.getRule(n.name,n.path)||this.defaultRule;return{...n,contents:$e(this.initial,(o,s)=>i.outputs[s].line.call(i,r,n))}}interpretBlock(e){let t=e.type==="block"&&this.getRule(e.name,e.path)||this.defaultRule;if(e.buffer){let n=e.buffer;e={...e,buffer:void 0};let r=n.type==="line"&&this.getRule(n.name,n.path)||t;e={...e,contents:$e(this.initial,(i,o)=>r.outputs[o].line.call(r,n,e))}}return{...e,contents:$e(this.initial,(n,r)=>t.outputs[r].block.call(t,e))}}[At](e,t=[]){let n=e.name!=null?this.getRule(e.name,t)||this.defaultRule:this.defaultRule;n=oo(n),n.outputs=$e(this.initial,(i,o)=>nt({},so,this.defaultRule.outputs[o],n.outputs[o],e.outputs&&e.outputs[o]));let r=new Set(e.childRules?e.childRules.map(i=>i.name):[]);return n.childRules=n.childRules.filter(i=>!r.has(i.name)).concat(e.childRules||[]).map(i=>this[At](i,e.name!=null?[...t,e.name]:t)),nt(n,no(e,["outputs","childRules"]))}[gn](e){let t={};for(let n of e)if(n.name!=null){let r=this[gn](n.childRules),i={rule:n,childCache:r};t[n.name]=i;for(let o of n.aliases)t[o]=i}return t}[Pr](e){let t=new Set(e.map(n=>n.name));this[Rt]=this[Rt].filter(n=>!t.has(n.name)).concat(e).map(n=>this[At](n)),nt(this[pn],this[gn](this[Rt]))}[_r](e,t){let n=e.pop();for(;e.length&&n.type!=="root";)switch(n={...n,position:{start:n.position.start,end:t}},n.type){case"group":{let r=e.pop();n=this.interpretGroup(n,r);break}case"inline":{let r=e.pop();n=this.interpretInline(n,r);break}case"line":{let r=n.buffer;r&&(n={...n,buffer:void 0},n=this.interpretLiteral(r,n));let i=n.name?this.createBlock(n):e.pop();n=this.interpretLine(n,i);break}case"block":{let r=e.pop();n=this.interpretBlock(n),n=this.interpretLine(n,r);break}}if(n.type!=="root")throw new Error("Invalid scope");n={...n,position:{start:n.position.start,end:t}},n=this.interpretBlock(n),e.push(n)}[jr](e,t){if(!t)return!1;for(let n=e.length-1;n>=0;n--){let r=e[n];if(r.type!=="block")continue;let i=r.line&&r.line.name||r.name,o=this.getRule(i,r.path);if((o&&o.collect(t.name,r.collection))==="closing")return!0}return!1}},co={empty:"",combine:(e,t)=>(e??"")+(t??""),trim:e=>typeof e=="string"?e.trim():e},Dr={};function Br(e,t){Dr[e]=t}var Mr={};function je(e){return Dr[e]||co}var rt={raw:!1};function Wr(e){e in rt||Object.defineProperty(rt,e,{enumerable:!0,get:()=>je(e).empty})}Wr("text");function it(e,t=!1){let n={};for(let r of Object.keys(e))n[r]=je(r).trim(e[r]);return n.raw=t,n}function Ur(e){return it(e.contents,e.open.value!=="{")}function mn(e){let t={length:0,body:rt,head:rt};if(e.type==="inline"){let n=e.groups.map(Ur);t.length=n.length,n.forEach((r,i)=>t[i]=r),t.body=n.length?n[n.length-1]:rt}else{if(t.body=it(e.contents),e.type==="line"&&e.cells){let r=[...e.cells,e.cell].map(i=>it(i));t.length=r.length,r.forEach((i,o)=>t[o]=i)}let n=e.line;n&&(t.head=it(n.contents))}return t}function uo(e){let t={length:0,body:it(e.contents)};if(e.inline){let n=e.inline.groups.map(Ur);t.length=n.length,n.forEach((r,i)=>t[i]=r)}return t}function _(e){let t={};for(let r of Object.keys(e.outputs||{})){let i=e.outputs[r],o={};if(i.literal){let s=i.literal;o.literal=(l,a)=>{let c=je(r);return c.combine(a.contents[r],s(l,a)??c.empty)}}if(i.inline){let s=i.inline;o.inline=(l,a)=>{let c=je(r);return c.combine(a.contents[r],s(mn(l),l)??c.empty)}}if(i.line){let s=i.line;o.line=(l,a)=>{let c=je(r);return c.combine(a.contents[r],s(mn(l),l)??c.empty)}}if(i.block){let s=i.block;o.block=l=>s(mn(l),l)??je(r).empty}t[r]=o}let n={outputs:t};if(e.name!=null&&(n.name=e.name),e.aliases&&(n.aliases=e.aliases),e.childRules&&(n.childRules=e.childRules),e.separator!=null){if(Array.from(e.separator).length!==1||/\s|[\\{}]/.test(e.separator))throw new Error(`A separator is one character other than whitespace, "\\", "{" or "}"; got ${JSON.stringify(e.separator)}`);n.separator=e.separator}if(e.delegate!=null){let r=e.delegate;n.getBlockName=i=>typeof r=="function"?r(uo(i)):r}if(e.delimiting&&"opens"in e.delimiting){let r=e.delimiting.opens.close;n.collect=(i,o)=>o==null?"opening":o==="closing"?"closed":i===r?"closing":"collecting"}else if(e.delimiting&&"self"in e.delimiting){let r=e.delimiting.self,i=r.family??e.name,o=r.rank,s=r.heading??!1;e.name!=null&&(Mr[e.name]={family:i,rank:o}),n.collect=(l,a)=>{if(s&&a==null)return"opening";let c=l!=null?Mr[l]:void 0;return c&&c.family===i&&c.rank<=o?"closed":"collecting"}}return n}function Vr(e){let t=[e.head.text,e.body.text].filter(Boolean).join(`
`);return t?t+`
`:""}var fo=_({name:"begin",delegate:e=>{var t;return(((t=e[0])==null?void 0:t.text)??e.body.text).trim()},delimiting:{opens:{close:"end"}}}),ho={name:"end"},po={name:"document",endOutput:!0},go={name:"caption",reviseLine:!0},Xr=_({name:"-",delimiting:{self:{rank:0}}}),mo={name:"ol",childRules:[Xr]},yo={name:"ul",childRules:[Xr]},bo=_({name:"section",delimiting:{self:{rank:1,heading:!0}},outputs:{text:{block:Vr}}}),ko=_({name:"subsection",delimiting:{self:{rank:2,family:"section",heading:!0}},outputs:{text:{block:Vr}}}),wo=[fo,ho,po,go,mo,yo,bo,ko],vo={errors:[]};function Jr(e){let t=[];for(let n of e.groups)n.close||t.push({message:`Unclosed "${n.open.value}"`,position:n.open.position}),t=t.concat(n.contents.errors);return t}var Eo={outputs:{errors:{literal(e,t){return e.type==="error"?t.contents.errors.concat({message:`Unexpected "${e.value}"`,position:e.position}):t.contents.errors},inline(e,t){let n=[];return this.name||n.push({message:`Unknown tag "${e.name}"`,position:e.tag.position}),t.contents.errors.concat(n,Jr(e))},line(e,t){return t.contents.errors.concat(e.contents.errors)},block(e){return e.contents.errors}}}};function So(e,t){return t.type!=="line"||!t.taggable?[{message:`"${e.name}" cannot appear here`,position:e.tag.position}]:[]}var xo=e=>({name:`h${e}`,outputs:{errors:{inline(t,n){return So(t,n).concat(Jr(t))}}}}),To=[1,2,3,4,5,6].map(xo),Ro={html:""},Ao={outputs:{html:{literal(e,t){if(e.type!=="text"&&e.type!=="error")return t.contents.html;let n=e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");return t.contents.html+n},inline(e,t){let n=e.groups;if(n.length===0)return t.contents.html;let r=n[n.length-1].contents.html.trim();return t.contents.html+r},line(e,t){let n=e.contents.html.trim();if(e.name==="document")return n;if(n){if(e.type==="block")return t.contents.html+n}else return t.contents.html;return t.contents.html+`<p>${n}</p>`},block(e){return e.contents.html}}}},Lo=(e,t)=>({name:e,outputs:{html:{line:n=>n.body.html?`<${t}>${n.body.html}</${t}>`:""}}}),kn=(e,t)=>({name:e,outputs:{html:{inline:n=>n.length===0?"":`<${t}>${n.body.html}</${t}>`}}}),$o=[...[1,2,3,4,5,6].map(e=>Lo(`h${e}`,`h${e}`)),{name:"hr",outputs:{html:{inline:()=>"<hr>"}}},kn("b","strong"),kn("i","em"),kn("strike","strike"),{name:"link",outputs:{html:{inline:e=>e.length===0?"":`<a${e[0].html?` href="${e[0].html}"`:""}>${e.body.html}</a>`}}},{name:"image",outputs:{html:{inline:e=>e.length===0?"":`<img${e[0].html?` src="${e[0].html}"`:""}${e[1]?` alt="${e[1].html}"`:""}>`}}},{name:"caption",outputs:{html:{line:(e,t)=>{let n=e.body.html;if(n){if(t.type==="block")return n;if(t.revised)return`<p>${n}</p>`}else return"";return`<figcaption>${n}</figcaption>`},block:e=>e.body.html?`<figure>${e.body.html}</figure>`:""}}},{name:"ol",outputs:{html:{line:e=>e.body.html?`<li>${e.body.html}</li>`:"",block:e=>e.body.html?`<ol>${e.body.html}</ol>`:""}}},{name:"ul",outputs:{html:{line:e=>e.body.html?`<li>${e.body.html}</li>`:"",block:e=>e.body.html?`<ul>${e.body.html}</ul>`:""}}},{name:"blockquote",outputs:{html:{block:e=>e.body.html?`<blockquote>${e.body.html}</blockquote>`:""}}},{name:"code",outputs:{html:{literal:e=>e.type!=="text"?"":e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),inline:e=>e.length===0?"":`<code>${e.body.html}</code>`}}},{name:"codeblock",outputs:{html:{literal:e=>e.type!=="text"?"":e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),inline:e=>{if(e.length===0)return"";let t=e.length>1?e[0].html:"";return`<pre><code class="${t?`language-${t}`:""}">${e.body.html}</code></pre>`},line:e=>e.body.html}}},{name:"section",outputs:{html:{block:e=>`<section><h1>${e.head.html}</h1>${e.body.html}</section>`}}},{name:"subsection",outputs:{html:{block:e=>`<section><h2>${e.head.html}</h2>${e.body.html}</section>`}}}],No=$o.map(_);function vn(e){if(!e.length)return e;let t=e[0];typeof t=="string"&&(t=t.trimStart()),e=[t,...e.slice(1)];let n=e[e.length-1];return typeof n=="string"&&(n=n.trimEnd()),e=[...e.slice(0,-1),n],e.filter(r=>r)}function st(e,t){if(typeof e[e.length-1]=="string"){if(typeof t=="string")return[...e.slice(0,-1),e[e.length-1]+t];if(Array.isArray(t)&&typeof t[0]=="string")return[...e.slice(0,-1),e[e.length-1]+t[0],...t.slice(1)]}return e.concat(t)}var Co={elements:[]};Br("elements",{empty:[],combine:st,trim:vn});var Io={outputs:{elements:{literal(e,t){return e.type!=="text"&&e.type!=="error"?t.contents.elements:st(t.contents.elements,e.value)},inline(e,t){let n=e.groups;if(!n.length)return t.contents.elements;let r=vn(n[n.length-1].contents.elements);return st(t.contents.elements,r)},line(e,t){let n=vn(e.contents.elements);if(e.name==="document")return n;if(n.length){if(e.type==="block")return st(t.contents.elements,n)}else return t.contents.elements;return st(t.contents.elements,{type:"__line__",children:n})},block(e){return e.contents.elements}}}},Oo=e=>({name:`h${e}`,outputs:{elements:{line:t=>t.body.elements.length?{type:`h${e}`,children:t.body.elements}:[]}}}),$t=(e,t)=>({name:e,outputs:{elements:{inline:n=>n.length===0?[]:{type:t,children:n.body.elements}}}}),Po=[...[1,2,3,4,5,6].map(Oo),{name:"hr",outputs:{elements:{inline:()=>({type:"hr"})}}},$t("b","strong"),$t("i","em"),$t("strike","strike"),{name:"link",outputs:{elements:{inline:e=>e.length===0?[]:{type:"link",props:{url:e[0].text},children:e.body.elements}}}},{name:"image",outputs:{elements:{inline:e=>e.length===0?[]:{type:"image",props:{url:e[0].text,description:e.body.text}}}}},{name:"caption",outputs:{elements:{line:(e,t)=>{let n=e.body.elements;if(n.length){if(t.type==="block")return n;if(t.revised)return{type:"__line__",children:n}}else return[];return{type:"__caption__",children:n}},block:e=>[{type:"caption",children:e.body.elements}]}}},{name:"ol",outputs:{elements:{line:e=>e.body.elements.length?{type:"__item__",children:e.body.elements}:[],block:e=>[{type:"ol",children:e.body.elements}]}}},{name:"ul",outputs:{elements:{line:e=>e.body.elements.length?{type:"__item__",children:e.body.elements}:[],block:e=>[{type:"ul",children:e.body.elements}]}}},{name:"blockquote",outputs:{elements:{block:e=>[{type:"blockquote",children:e.body.elements}]}}},$t("code","code"),{name:"codeblock",outputs:{elements:{inline:e=>e.length===0?[]:{type:"codeblock",props:{language:e.length>1?e[0].text:void 0},children:e.body.elements},line:e=>e.body.elements}}},{name:"section",outputs:{elements:{block:e=>[{type:"section",children:[{type:"h1",children:e.head.elements}].concat(e.body.elements)}]}}},{name:"subsection",outputs:{elements:{block:e=>[{type:"section",children:[{type:"h2",children:e.head.elements}].concat(e.body.elements)}]}}}],_o=Po.map(_),jo={metadata:{}};function lt(e){if(e==null)return e;if(typeof e=="string")return e.trim();if(e.__type__==="array"){let t=[];if(e[0]&&e[0][1]){let n={};for(let[r,i]of e)i!=null&&(i in n?(t.push(n),n={[i]:r}):n={...n,[i]:r});t.push(n)}else t=e.map(n=>n[0]);return lt(t)}else if(e.__type__){let{__type__:t,...n}=e;return lt(n)}else{if(Array.isArray(e))return e.map(lt);if(typeof e=="object"){let t={};for(let n of Object.keys(e))t[n]=lt(e[n]);return t}}return e}function Mo(e){return e==null||typeof e=="object"&&!Array.isArray(e)&&!e.__type__&&Object.keys(e).length===0}function Fr(e){return Array.isArray(e)?e:[]}var Do={outputs:{metadata:{line(e,t){let n=Mo(e.contents.metadata)?e.contents.text.trim():e.contents.metadata;return Fr(t.contents.metadata).concat([[n,e.name]])},block(e){let t=Fr(e.contents.metadata);if(e.type==="root"){let r={};for(let[i,o]of t)o==null||o==="document"||(r[o]=i);return lt(r)}let n=this.dataType;if(n==="array")return Object.assign(t.slice(),{__type__:"array"});if(n==="object"){let r={__type__:"object"};for(let[i,o]of t)o!=null&&(r[o]=i);return r}return e.contents.text.trim()}}}},Bo=[];var Wo=e=>e.replace(/^(\d+)([.)])(?=\s|$)/,"$1\\$2").replace(/^([#>+-]|={3,}$)/,"\\$1");function Hr(e,t){let n=Math.max(0,...(e.match(/`+/g)||[]).map(r=>r.length));return"`".repeat(Math.max(t,n+1))}var Uo=(e,t)=>e.replace(/\n(?=[^\n])/g,`
`+t),zr=e=>/[\s()<>]/.test(e)?`<${e.replace(/[<>]/g,"")}>`:e;var wn=(e,t)=>({name:e,outputs:{md:{inline:n=>n.length===0||!n.body.md?"":t+n.body.md+t}}}),Fo=(e,t)=>({name:e,outputs:{md:{line:n=>n.body.md?`${"#".repeat(t)} ${n.body.md}

`:""}}}),Gr=e=>e.type==="text"?e.value:"",qr=(e,t)=>({name:e,outputs:{md:{line:n=>n.body.md?t+Uo(n.body.md," ".repeat(t.length))+`
`:"",block:n=>n.body.md?n.body.md+`

`:""}}}),Kr=(e,t)=>({name:e,outputs:{md:{block:n=>`${"#".repeat(t)} ${n.head.md}

`+(n.body.md?n.body.md+`

`:"")}}}),Ho=[...[1,2,3,4,5,6].map(e=>Fo(`h${e}`,e)),{name:"hr",outputs:{md:{inline:()=>"---"}}},wn("b","**"),wn("i","*"),wn("strike","~~"),{name:"link",outputs:{md:{inline:e=>e.length===0?"":`[${e.body.md}](${zr(e[0].text)})`}}},{name:"image",outputs:{md:{inline:e=>e.length===0?"":`![${e[1]?e[1].md:""}](${zr(e[0].text)})`}}},{name:"caption",outputs:{md:{line:(e,t)=>{let n=e.body.md;if(n){if(t.type==="block")return n+`

`;if(t.revised)return Wo(n)+`

`}else return"";return`*${n}*

`}}}},qr("ol","1. "),qr("ul","- "),{name:"blockquote",outputs:{md:{block:e=>e.body.md?e.body.md.split(`
`).map(t=>t?"> "+t:">").join(`
`)+`

`:""}}},{name:"code",outputs:{md:{literal:Gr,inline:e=>{if(e.length===0)return"";let t=e.body.md,n=Hr(t,1),r=/^`|`$/.test(t)?" ":"";return n+r+t+r+n}}}},{name:"codeblock",outputs:{md:{literal:Gr,inline:e=>{if(e.length===0)return"";let t=e.length>1?e[0].text:"",n=e.body.md,r=Hr(n,3);return`${r}${t}
${n}
${r}`},line:e=>e.body.md?e.body.md+`

`:""}}},Kr("section",1),Kr("subsection",2)],ml=Ho.map(_),zo={rules:wo},Go={initial:vo,defaultRule:Eo,rules:To},qo={initial:Ro,defaultRule:Ao,rules:No},Ko={initial:Co,defaultRule:Io,rules:_o},Vo={initial:jo,defaultRule:Do,rules:Bo};var Nt=[zo,Go,qo,Ko,Vo];function Yr(e,t,n){return n!=null&&(t.key=n),Y(e,t)}var S=Yr,at=Yr;var En={__line__:"p",__item__:"li",__caption__:"figcaption",caption:"figure",strike:"s",link:({url:e,children:t})=>S("a",{href:e,children:t}),image:({url:e,description:t})=>S("img",{src:e,alt:t??""}),codeblock:({language:e,children:t})=>S("pre",{children:S("code",{class:e?`language-${e}`:void 0,children:t})})};function Zr(e,t=En){return e?e.map(n=>{if(typeof n=="string")return n;let r=t[n.type]??n.type,i=Zr(n.children,t);return Y(r,n.props??null,i)}):[]}function Ct({elements:e,components:t}){return Zr(e,t?{...En,...t}:En)}var Qr=new Map;function ri(e,...t){let n=JSON.stringify(e.raw),r=Qr.get(n);if(r==null){r=Xo(e.raw);let s=!1;for(let l=0;l<r.targets.length;l++){let a=r.targets[l];if(a&&a.type==="error"){s=!0;break}}s||Qr.set(n,r)}let{element:i,targets:o}=r;for(let s=0;s<t.length;s++){let l=t[s],a=o[s];if(a){if(a.type==="error"){let c=a.message.replace("${}",Rn(l));throw new SyntaxError(a.spanIndex!=null&&a.charIndex!=null?B(c,e.raw,a.spanIndex,a.charIndex):c)}a.value=l}}return si(i,r.spans)}var ii=new WeakSet,ei=new WeakMap,Me=/((?:\r|\n|\r\n)\s*)|(<!--[\S\s]*?(?:-->|$))|(<\s*(\/{0,2})\s*([-_$\w:]*))/g,Sn=/\s*(?:(\/?\s*>)|(\.\.\.\s*)|(?:([-_$\w:]+)\s*(=)?\s*(?:("(\\"|[\S\s])*?(?:"|$)|'(?:\\'|[\S\s])*?(?:'|$)))?))/g,ti=/>/g,It=/[^\\]?'/g,xn=/[^\\]?"/g,Tn=/-->/g;function ni(e,t,n,r,i){if(e.indexOf(":")!==-1&&(e.startsWith(":")||e.endsWith(":")||e.indexOf(":")!==e.lastIndexOf(":")))throw new SyntaxError(B(`Invalid ${t} name \`${e}\``,n,r,i))}function Xo(e){let t=Me,n=[],r={type:"element",open:{type:"tag",slash:"",value:""},close:null,props:[],children:[]},i=[],o=!0;for(let l=0;l<e.length;l++){let a=e[l],c=l<e.length-1,d=null;for(let u=0,f=u;u<a.length;u=f){t.lastIndex=u;let h=t.exec(a);switch(f=h?h.index+h[0].length:a.length,t){case Me:{if(h){let[,p,w,g,k,T]=h;if(u<h.index){let b=a.slice(u,h.index);o&&(b=b.replace(/^\s*/,"")),p&&(a[Math.max(0,h.index-1)]==="\\"?b=b.slice(0,-1):b&&f<a.length&&a[f]!=="<"?b+=p:b=b.replace(/\s*$/,"")),b&&r.children.push({type:"value",value:b})}if(o=!!p,w)f===a.length&&(t=Tn);else if(g)if(T&&ni(T,"tag",e,l,h.index),k)if(r.close={type:"tag",slash:k,value:T,spanIndex:l,charIndex:h.index},n.length)f===a.length&&(d=r.close),r=n.pop(),t=ti;else{if(f!==a.length)throw new SyntaxError(B(`Unmatched closing tag "${T}"`,e,l,h.index));d={type:"error",message:"Unmatched closing tag ${}",value:null,spanIndex:l,charIndex:h.index}}else{let b={type:"element",open:{type:"tag",slash:"",value:T,spanIndex:l,charIndex:h.index},close:null,props:[],children:[]};r.children.push(b),n.push(r),r=b,t=Sn,f===a.length&&(d=r.open)}}else if(u<a.length){let p=a.slice(u);c||(p=p.replace(/\s*$/,"")),p&&r.children.push({type:"value",value:p})}break}case Sn:{if(h){let[,p,w,g,k,T]=h;if(u<h.index)throw new SyntaxError(B(`Unexpected text \`${a.slice(u,h.index).trim()}\``,e,l,u));if(p)p[0]==="/"&&(r=n.pop()),t=Me;else if(w){let b={type:"value",value:null};if(r.props.push(b),d=b,!(c&&f===a.length))throw new SyntaxError(B('Expression expected after "..."',e,l,h.index))}else if(g){ni(g,"prop",e,l,h.index);let b;if(T==null)if(!k)b={type:"value",value:!0};else{if(f<a.length)throw new SyntaxError(B(`Unexpected text \`${a.slice(f,f+20)}\``,e,l,f));if(b={type:"value",value:null},d=b,!(c&&f===a.length))throw new SyntaxError(B(`Expression expected for prop "${g}"`,e,l,h.index))}else{let V=T[0];b={type:"propString",parts:[]},b.parts.push(T),f===a.length&&(t=V==="'"?It:xn)}let x={type:"prop",name:g,value:b};r.props.push(x)}}else if(!c)throw u===a.length?new SyntaxError(B("Expected props but reached end of document",e,l,u)):new SyntaxError(B(`Unexpected text \`${a.slice(u,u+20).trim()}\``,e,l,u));break}case ti:{if(h){if(u<h.index)throw new SyntaxError(B(`Unexpected text \`${a.slice(u,h.index).trim()}\``,e,l,u));t=Me}else if(!c)throw new SyntaxError(B(`Unexpected text \`${a.slice(u,u+20).trim()}\``,e,l,u));break}case It:case xn:{let p=a.slice(u,f);if(r.props[r.props.length-1].value.parts.push(p),h)t=Sn;else if(!c)throw new SyntaxError(B(`Missing \`${t===It?"'":'"'}\``,e,l,u));break}case Tn:{if(h)t=Me;else if(!c)throw new SyntaxError(B("Expected `-->` but reached end of template",e,l,u));break}}}if(c){if(d){if(i.push(d),d.type==="error")break;continue}switch(t){case Me:{let u={type:"value",value:null};r.children.push(u),i.push(u);break}case It:case xn:{let u=r.props[r.props.length-1],f={type:"value",value:null};u.value.parts.push(f),i.push(f);break}case Tn:i.push(null);break;default:throw new SyntaxError(B("Unexpected expression",e,l,e[l].length))}}else if(d)throw new SyntaxError(B("Expression expected",e,l,e[l].length));o=!1}if(n.length){let l=i.indexOf(r.open);if(l===-1)throw new SyntaxError(B(`Unmatched opening tag "${r.open.value}"`,e,r.open.spanIndex??0,r.open.charIndex??0));i[l]={type:"error",message:"Unmatched opening tag ${}",value:null,spanIndex:r.open.spanIndex,charIndex:r.open.charIndex}}r.children.length===1&&r.children[0].type==="element"&&(r=r.children[0]);let s=new Set;for(let l=0;l<i.length;l++){let a=i[l];a&&s.add(a)}return oi(r,s),{element:r,targets:i,spans:e}}function oi(e,t){let n=!t.has(e.open)&&(e.close===null||!t.has(e.close));for(let r=0;r<e.props.length;r++){let i=e.props[r];if(i.type==="value")n=!1;else if(t.has(i)||t.has(i.value))n=!1;else if(i.value.type==="propString")for(let o=0;o<i.value.parts.length;o++){let s=i.value.parts[o];typeof s=="object"&&t.has(s)&&(n=!1)}}for(let r=0;r<e.children.length;r++){let i=e.children[r];i.type==="element"?oi(i,t)||(n=!1):t.has(i)&&(n=!1)}return n&&ii.add(e),n}function si(e,t){let n=ei.get(e);if(n)return n;if(e.close!==null&&e.close.slash!=="//"&&e.open.value!==e.close.value){let s=`Unmatched closing tag ${Rn(e.close.value)}, expected ${Rn(e.open.value)}`;throw new SyntaxError(t&&e.close.spanIndex!=null&&e.close.charIndex!=null?B(s,t,e.close.spanIndex,e.close.charIndex):s)}let r=[];for(let s=0;s<e.children.length;s++){let l=e.children[s];r.push(l.type==="element"?si(l,t):l.value)}let i=e.props.length?{}:null;for(let s=0;s<e.props.length;s++){let l=e.props[s];if(l.type==="prop"){let a;if(l.value.type==="value")a=l.value.value;else{let c="";for(let d=0;d<l.value.parts.length;d++){let u=l.value.parts[d];typeof u=="string"?c+=u:typeof u.value!="boolean"&&u.value!=null&&(c+=typeof u.value=="string"?u.value:String(u.value))}a=c.slice(1,-1).replace(/\\x[0-9a-f]{2}|\\u[0-9a-f]{4}|\\u\{[0-9a-f]+\}|\\./gi,d=>{switch(d[1]){case"b":return"\b";case"f":return"\f";case"n":return`
`;case"r":return"\r";case"t":return"	";case"v":return"\v";case"x":return String.fromCharCode(parseInt(d.slice(2),16));case"u":return d[2]==="{"?String.fromCodePoint(parseInt(d.slice(3,-1),16)):String.fromCharCode(parseInt(d.slice(2),16));case"0":return"\0";default:return d.slice(1)}})}i[l.name]=a}else i={...i,...l.value}}let o=Y(e.open.value,i,...r);return ii.has(e)&&ei.set(e,o),o}function Rn(e){return typeof e=="function"?e.name+"()":typeof e=="string"?`"${e}"`:JSON.stringify(e)}function B(e,t,n,r){let i=t[0];for(let h=1;h<t.length;h++)i+="${}"+t[h];let o=0;for(let h=0;h<n;h++)o+=t[h].length+3;o+=r;let s=i.split(/\n/),l=0,a=o;for(let h=0;h<s.length;h++){if(a<=s[h].length){l=h;break}a-=s[h].length+1}let c=`${e}

`,d=Math.max(0,l-1),u=Math.min(s.length-1,l+1),f=String(u+1).length;for(let h=d;h<=u;h++){let p=String(h+1).padStart(f);h===l?(c+=`> ${p} | ${s[h]}
`,c+=`  ${" ".repeat(f)} | ${" ".repeat(a)}^
`):c+=`  ${p} | ${s[h]}
`}return c.trimEnd()}var li=`// These are the rules this playground adds to Sup's base rules.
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
`;function An(e,t){let n=t&&new Set(t.map(s=>{var l,a;return(a=(l=s.position)==null?void 0:l.start)==null?void 0:a.offset})),r=e.split(`
`),i=r.map(()=>[]),o=0;try{for(let s of new Lt(e)){let l=e.slice(s.position.start.offset,s.position.end.offset),a=s.type==="tag"?"t-tag":s.type==="boundary"?"t-punct":s.type==="error"?!n||n.has(s.position.start.offset)?"t-error":"t-punct":null,c=l.split(`
`);for(let d=0;d<c.length;d++)d>0&&o++,c[d]&&i[o]&&i[o].push({text:c[d],kind:a})}}catch{return r.map(s=>s?[{text:s,kind:null}]:[])}return i}var Yo=li;function Zo(e){let n=new Function("defineRule","jsx",e)(_,ri),r=Array.isArray(n)?n:n==null?void 0:n.rules;if(!Array.isArray(r))throw new Error("The rules tab must return {rules: [...]}");let i=!Array.isArray(n)&&n.components||{};return{rules:r,interpreter:new ot([...Nt,{rules:r}]),components:i}}var ct=Zo(Yo),Wl=ct.interpreter,Ul=ct.components;function ai({source:e,keyOf:t,diagnostics:n}){let r=e.split(`
`);e.endsWith(`
`)&&r.pop();let i=An(e,n),o=0;return r.map((s,l)=>{let a=t?t(l,o):void 0;o+=s.length+1;let c=i[l]??[];return S("div",{children:c.length?c.map(d=>d.kind?S("span",{class:d.kind,children:d.text}):d.text):S("br",{})},a)})}var ci=`\\title Sup \u2014 a simple markup language
\\description Sup is an ergonomic and extensible markup language. One document, parsed once, projects into HTML, a structured element tree, metadata, and diagnostics at the same time.
\\begin document
\\begin hero
\\headline A simple \\accent{markup language.}
Sup is an ergonomic and extensible markup language. A document is parsed once and becomes HTML, a structured tree, metadata, and diagnostics at the same time.
\\actions \\button{/play/}{Open the playground} \\install|npm install @b9g/sup|
\\end
\\section One parse, many outputs

A Sup document is parsed \\b{once} and projects \\b{simultaneously} into every output its rules define: rendered HTML, a structured element tree, extracted metadata, and diagnostics. Your content and your data are the same document.

\\codeblock{javascript}|||
import {Interpreter} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const interpreter = new Interpreter(base);
const result = interpreter.interpret("\\\\h1 Hello, \\\\b{world}");

result.html;      // "<h1>Hello, <strong>world</strong></h1>"
result.text;      // "Hello, world\\n"
result.elements;  // [{type: "h1", children: [...]}]
result.metadata;  // whatever your rules extract
result.errors;    // non-fatal diagnostics, with source positions
|||

There is no separate pass for the HTML, the tree, and the data. One call hands you all of them, built together.

\\section The syntax

A tag starts with a backslash and a name, and may be followed by groups in braces. When a tag begins a line, it acts on the whole line. One line is one paragraph.

\\example|||
\\h1 This line is a heading.
The following word is in \\i{italics}. \\b{This sentence is in bold.}
\\link{https://example.com}{This sentence is a link.}
|||

For content that runs across many lines, \\code|\\begin| and \\code|\\end| gather every line between them into one block, named by the word after \\code|\\begin|:

\\example|||
\\begin ul
\\- one source
\\- many representations
\\end
|||

\\section Nothing is built in

The interpreter hard-codes no tags and no output types. It has no special knowledge of \\code|\\h1|, \\code|\\b|, or even \\code|\\begin|. Each is an ordinary rule, and the base rules are one set you can extend, trim, or replace.

\\begin ul
\\- Add a tag by writing a rule.
\\- Add an output the same way: no output is privileged.
\\- Translate the whole vocabulary into another language without touching the engine.
\\end

\\section One tag, every output

A rule fills a slot per output, so the same tag both renders and yields structured data, from the same parse:

\\codeblock{javascript}|||
const rating = defineRule({
  name: "rating",
  outputs: {
    html: {inline: (g) => "\u2605".repeat(+g[0].text)},
    elements: {inline: (g) => [{type: "rating", props: {value: +g[0].text}}]},
  },
});
|||

That element tree maps straight onto components. This page is itself a Sup document, rendered as \\link{https://crank.js.org}{Crank} components from its \\code|elements| output, and the stars here are a live component written with \\code|\\rating{4}|: \\rating{4}

\\begin blockquote
Sup also runs in an editor. Interpretation is incremental, and the highlighter is the real tokenizer. Try it in the \\link{/play/}{playground}.
\\end
\\end
`;var di=`\\description Sup is an ergonomic and extensible markup language. One document, parsed once, projects into HTML, a structured element tree, metadata, and diagnostics at the same time.
\\begin document
\\tagline A simple \\b{markup language.}
\\begin nav
\\link{/guide/}{Guide}
\\link{/rule-system/}{Rule system}
\\link{/play/}{Playground}
\\link{/spec/}{Spec}
\\link{https://github.com/bikeshaving/sup}{GitHub}
\\end
\\begin footer
This site is written in Sup. \\link{/spec/}{Specification} \xB7 \\link{https://github.com/bikeshaving/sup}{GitHub}
\\end
\\end
`;var ui=`\\title Sup: a guide
\\description What Sup is, how to write it, how to define your own tags, and why the word-free core matters.
\\begin document

Sup is an extensible markup language. This guide is for someone who has never used it. For the normative rules see \\link{/spec/}{the specification}; for how the rule engine is built see \\link{/rule-system/}{the rule system}.

\\section What Sup is

Most markup languages compile a document into \\b{one} output: Markdown gives you HTML, LaTeX gives you a PDF. Sup treats a document as a source that projects \\b{simultaneously} into \\i{several} typed outputs from a single parse:

\\begin ul
\\- rendered \\b{HTML}
\\- a structured \\b{element tree}
\\- extracted \\b{metadata}
\\- non-fatal \\b{diagnostics}, with source positions
\\- plain \\b{text}
\\end

There is no separate pass for each. One \\code|interpret()| call builds them together. That is the whole idea: your content and your data are the same document, and you never have to choose between prose ergonomics and structured data.

\\section Your first parse

\\codeblock{shell}|||
npm install @b9g/sup
|||

\\codeblock{javascript}|||
import {Interpreter} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const interpreter = new Interpreter(base);
const result = interpreter.interpret("\\\\h1 Hello, \\\\b{world}");

result.html;      // "<h1>Hello, <strong>world</strong></h1>"
result.text;      // "Hello, world\\n"
result.elements;  // [{type: "h1", children: [...]}]
result.metadata;  // whatever your rules extract
result.errors;    // [] \u2014 non-fatal diagnostics
|||

An \\code|Interpreter| is built from a list of \\b{rule extensions}. \\code|base| is the set of base rules that ships with Sup; it is a starting point, not a requirement, and you can extend, trim, or replace it.

The same module has one output that is not in \\code|base|: \\code|md|, the document as Markdown, for places that render Markdown and nothing else. Add it when you want it:

\\codeblock{javascript}|||
import {base, md} from "@b9g/sup/rules";

new Interpreter([...base, md]).interpret("\\\\h1 Hello, \\\\b{world}").md;
// "# Hello, **world**\\n\\n"
|||

Sup's own README is written in Sup and published that way: \\code|npx sup README.sup --output md|.

\\section Writing Sup

A tag is a backslash and a name. A name is a word, made of letters and digits in any script, or a single symbol such as \\code|\\-|. It ends where the word ends, so the full stop in \\code|\\TeX.| is ordinary text. A tag may be followed by brace groups:

\\note The examples on this page are live. Edit the source and the result follows.

\\example|||
The next word is \\i{italic}. \\b{This sentence is bold.}
\\link{https://example.com}{This is a link.}
|||

A group must touch its tag, or the group before it, with no space between. \\code|\\b{bold}| is bold; in \\code|\\b {bold}| the braces are stray characters. Whitespace \\i{inside} a group is trimmed, so \\code|\\b{ bold }| and \\code|\\b{bold}| are the same.

When certain tags lead a line, they act on the whole line. \\b{Newlines are significant: one line is one paragraph.} You cannot hard-wrap a paragraph.

\\example|||
\\h1 This line is a heading.
This is an ordinary paragraph.
|||

Brace groups cannot span lines. For content that runs across many lines, \\code|\\begin| and \\code|\\end| gather the lines between them into a block named by the word after \\code|\\begin|:

\\example|||
\\begin ul
\\- one source
\\- many representations
\\end
|||

A backslash before a significant character (\\code|\\|, \\code|{|, \\code|}|, \\code{\\|}) escapes it, so \\code|\\{| is a literal brace. When a tag needs text exactly as written, delimit its group with pipes instead of braces; the contents are left unparsed:

\\example|||
\\code|\\b{this is not interpreted}|
|||

Broken input is never fatal. A stray brace renders literally \\i{and} reports a diagnostic in \\code|errors| \u2014 the document still produces complete output. Stray braces pair up, so in \\code|\\b{x {y} z}| the bold still runs to the last brace. A group left open runs to the end of its line, so \\code|\\b{abc| is still bold, and \\code|errors| notes the unclosed brace.

\\section Define your own tags

A rule binds a tag name to a contribution in \\b{any} output. Because a rule can fill more than one output, the \\i{same} tag can render \\b{and} yield structured data \u2014 from the same parse:

\\codeblock{javascript}|||
import {Interpreter, defineRule} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const rating = defineRule({
  name: "rating",
  outputs: {
    html: {
      inline: (g) =>
        g.length === 0
          ? ""
          : \`<span class="stars">\${"\u2605".repeat(+g[0].text)}</span>\`,
    },
    elements: {
      inline: (g) =>
        g.length === 0 ? [] : [{type: "rating", props: {value: +g[0].text}}],
    },
  },
});

const interpreter = new Interpreter([...base, {rules: [rating]}]);
const result = interpreter.interpret("I rate it \\\\rating{5}.");

result.html;      // '<p>I rate it <span class="stars">\u2605\u2605\u2605\u2605\u2605</span>.</p>'
result.elements;  // [..., {type: "rating", props: {value: 5}}, ...]
|||

This site defines that tag, so here it is, live. In the browser it renders as a component: click a star.

\\example|||
I rate it \\rating{4}.
|||

A rule fills \\b{slots} per output. The slots are the levels a tag can occupy:

\\begin table
\\th{slot}{when it applies}{example}
\\td{\\code|inline|}{a span inside a line}{\\code|\\b{bold}|}
\\td{\\code|line|}{the tag leads a line, and replaces the line's default \\code|<p>|}{\\code|\\h1 Title|}
\\td{\\code|block|}{wraps the lines collected by a block}{\\code|\\begin ul \u2026 \\end|}
\\td{\\code|literal|}{a raw token (used for escaping)}{text inside \\code|\\code|}
\\end

\\code|g| gives you the tag's groups: \\code|g[0]|, \\code|g[1]|, \u2026 are positional, and \\code|g.body| is the primary one. Each group exposes \\b{every} output, so a rule can read one output to build another \u2014 \\code|\\link| takes its URL from \\code|g[0].text| and its body from \\code|g[1].html|.

\\begin note
\\b{Guard your slots.} In an editor a document is half-typed: while the user is typing \\code|\\rating|, the group does not exist yet. Always handle \\code|g.length === 0|.
\\end

\\section Blocks: how \\code|\\begin| and \\code|\\end| work

A tag that wraps many lines needs only a \\code|block| slot. It receives everything the block collected and returns the wrapper:

\\codeblock{javascript}|||
import {Interpreter, defineRule} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const aside = defineRule({
  name: "aside",
  outputs: {
    html: {block: (g) => \`<aside>\${g.body.html}</aside>\`},
  },
});

const interpreter = new Interpreter([...base, {rules: [aside]}]);

interpreter.interpret(
  "\\\\begin aside\\nFirst \\\\b{line}.\\n\\\\h2 A heading\\n\\\\end\\n",
).html;
// "<aside><p>First <strong>line</strong>.</p><h2>A heading</h2></aside>"
|||

This site defines \\code|aside| too:

\\example|||
\\begin aside
First \\b{line}.
\\h2 A heading
\\end
|||

The \\code|aside| rule contains no open or close logic, and it never learns that it was inside a \\code|\\begin|. That works because the engine asks the rule of whichever tag starts a line two separate questions, and \\code|\\begin| is simply a rule that answers both:

\\codeblock{javascript}|||
defineRule({
  name: "begin",
  delegate: (g) => (g[0]?.text ?? g.body.text).trim(),
  delimiting: {opens: {close: "end"}},
});
|||

\\begin ul
\\- \\b{\\code|delegate| \u2014 who renders this block?} \\code|\\begin aside| answers \\code|"aside"|, read from its own line (or from a group, so \\code|\\begin{aside}| works too). A rule with no \\code|delegate| renders its own block.
\\- \\b{\\code|delimiting| \u2014 how long does this block last?} \\code|opens: {close: "end"}| says: keep collecting lines until one starts with the tag named \\code|end|.
\\end

So every block carries two names. The \\b{opener} (\\code|begin|) decides its lifetime; the \\b{block name} (\\code|aside|) decides how it renders.

\\subsection Grouping

A block moves through four phases. Each time a new line starts, the engine asks the opener's rule for the next phase, given the tag that starts the incoming line:

\\begin table
\\th{situation}{phase}{effect}
\\td{the block was just created}{\\code|opening|}{the \\code|\\begin aside| line contributes nothing}
\\td{a line that does not start with \\code|\\end|}{\\code|collecting|}{the line goes inside the block}
\\td{a line that starts with \\code|\\end|}{\\code|closing|}{the \\code|\\end| line contributes nothing}
\\td{the line after that}{\\code|closed|}{the block renders and is handed to its parent}
\\end

\\code|\\end| is an empty rule. It is recognized only because its name matches the \\code|close| that the opener declared \u2014 which is why the engine never has to know the words \\code|begin| or \\code|end|, and why you can rename or translate them.

A line-leading tag with no \\code|delimiting| takes the same path: its block is never collecting, so it closes on the next line. That is why \\code|\\aside one line| works with no extra code.

\\subsection Delegation

Once a block is named \\code|aside|, that name is used for three things:

\\begin ul
\\- \\b{The wrapper.} When the block closes, \\code|aside|'s \\code|block| slot runs for every output.
\\- \\b{The plain lines inside.} They render through \\code|aside|'s \\code|line| slot if it has one, and otherwise become \\code|<p>|. A tagged line inside, like \\code|\\h2|, uses its own rule.
\\- \\b{Scope.} Lines inside are scoped to \\code|aside|, so a rule can declare \\code|childRules| \u2014 tags that exist only inside it, the way \\code|\\-| exists only inside a list.
\\end

Filling \\code|line| as well as \\code|block| is how the lists turn plain lines into items:

\\codeblock{javascript}|||
const checklist = defineRule({
  name: "checklist",
  outputs: {html: {
    block: (g) => \`<ul class="checklist">\${g.body.html}</ul>\`,
    line: (g) => \`<li>\${g.body.html}</li>\`,
  }},
});
// \\begin checklist
// Buy milk
// Walk dog
// \\end
// \u2192 <ul class="checklist"><li>Buy milk</li><li>Walk dog</li></ul>
|||

\\subsection Nesting, and blocks without \\code|\\end|

Open blocks sit on a stack, and an incoming line is checked against the innermost one first, so an \\code|\\end| closes the nearest \\code|\\begin|. A block still open at the end of the document is closed there and renders normally.

A rule can also delimit itself. \\code|\\section| and \\code|\\-| declare \\code|delimiting: {self: {rank}}|: the block runs until the next tag of the same family at the same or a shallower rank, with no \\code|\\end|. A self-delimiting block also closes when a block that encloses it does, so the last \\code|\\-| of a list ends at the list's \\code|\\end| without either rule naming the other.

\\subsection Lines as cells

A block rule can also ask for its lines in pieces. Declare a \\code|separator| \u2014 one character \u2014 and each line of the block arrives split at it: the \\code|line| slot gets the cells as \\code|g[0]|, \\code|g[1]|, \u2026, exactly like the groups of an inline tag. \\code|g.body| is still the whole line.

\\codeblock{js}|||
const csv = defineRule({
  name: "csv",
  separator: ",",
  outputs: {
    html: {
      line: (g) =>
        \`<tr>\${Array.from({length: g.length}, (_, i) => \`<td>\${g[i].html}</td>\`).join("")}</tr>\`,
      block: (g) => \`<table>\${g.body.html}</table>\`,
    },
  },
});
|||

A cell is a group like any other, so it holds any inline markup, and a separator inside a tag's group belongs to that tag, not to the row. This site defines a \\code|csv| block that way, with a comma as its separator:

\\example|||
\\begin csv
\\code|\\b|, \\code|\\b{bold}|, \\b{bold}
\\code|\\link|, \\code|\\link{/play/}{here}|, \\link{/play/}{here}
\\code|\\rating|, \\code|\\rating{3}|, \\rating{3}
\\end
|||

Reach for a separator when a block holds data. For prose, groups are the better tool: a cell written as a brace group can contain commas and any other punctuation a sentence uses, with no separator to avoid, which is why this site's tables are one tag per row and one group per cell.

\\example|||
\\begin table
\\th{tag}{what it is}
\\td{\\code|\\th|}{a row of header cells}
\\td{\\code|\\td|}{a row of data cells, which can hold commas; semicolons; anything a sentence needs}
\\end
|||

Three rules keep this predictable:

\\begin ul
\\- \\b{Only the block's own lines are split.} Outside the block the separator is an ordinary character.
\\- \\b{The block owns its lines.} A tag that leads a line is an inline tag in the first cell; only the block's closer (\\code|\\end|) still acts as a line tag.
\\- \\b{A pipe that touches a tag is still verbatim.} \\code{\\\\code\\|x\\|} inside a cell works as it does anywhere, even when the separator is a pipe. For a literal pipe in such a cell, escape it: \\code{\\\\\\|}.
\\end

The \\link{/rule-system/}{rule-system reference} has the full \\code|defineRule| contract.

\\section Metadata

Tags declared \\b{before \\code|\\begin document|} never render \u2014 they become the document's structured record. A rule with a \\code|dataType| collects the lines under it:

\\codeblock{sup}|||
\\title Why Sup is interesting
\\begin author
\\name Ada Lovelace
\\email ada@example.com
\\end
\\begin tags
markup
documents
\\end
\\begin document
The body of the document goes here.
\\end
|||

With rules for \\code|title|, \\code|author| (an \\code|object|) and \\code|tags| (an \\code|array|):

\\codeblock{javascript}|||
const rules = [
  {name: "title"},
  {name: "tags", dataType: "array"},
  {name: "author", dataType: "object",
   childRules: [{name: "name"}, {name: "email"}]},
];
|||

\\code|result.metadata| is:

\\codeblock{json}|||
{
  "title": "Why Sup is interesting",
  "author": {"name": "Ada Lovelace", "email": "ada@example.com"},
  "tags": ["markup", "documents"]
}
|||

The prose and the record come out of the same parse. There is no front matter to keep in sync with the body.

\\section Why the word-free core matters

The interpreter hard-codes \\b{no tag names and no output types}. It knows about slots, groups, outputs, and block phases \u2014 never about \\code|\\h1| or \\code|\\b|. Even \\code|\\begin| is an ordinary rule.

That is not a purity exercise. It means the entire vocabulary is a \\b{swappable name table}, so you can translate the language itself without touching the engine:

\\codeblock{javascript}|||
import {Interpreter, defineRule} from "@b9g/sup";
import {block, html} from "@b9g/sup/rules";

const gras = defineRule({
  name: "gras",
  outputs: {html: {inline: (g) =>
    g.length === 0 ? "" : \`<strong>\${g.body.html}</strong>\`}},
});
const titre = defineRule({
  name: "titre",
  outputs: {html: {line: (g) =>
    g.body.html ? \`<h1>\${g.body.html}</h1>\` : ""}},
});

// Same engine, same HTML machinery \u2014 a different name table.
const french = new Interpreter([
  block,
  {initial: html.initial, defaultRule: html.defaultRule, rules: [gras, titre]},
]);

french.interpret("\\\\titre Bonjour\\nLe mot est \\\\gras{important}.").html;
// "<h1>Bonjour</h1><p>Le mot est <strong>important</strong>.</p>"
|||

Note the shape: \\code|html.initial| and \\code|html.defaultRule| are the \\i{output's} machinery (escaping, paragraph wrapping); the rules are the \\i{vocabulary}. Swap the vocabulary and you have a different language on the same engine. The same move lets a platform define a domain-specific tag set instead of bending Markdown.

\\section Using Sup in an editor

Interpretation is \\b{incremental}. \\code|interpretPartial| returns a small state you can keep per line and resume from, so an editor can reinterpret a document as it is typed rather than reparsing the whole thing.

\\codeblock{javascript}|||
const state = interpreter.interpretPartial(textUpToThisLine);
// state is plain JSON \u2014 serialize it, keep one per line
const snapshot = JSON.parse(JSON.stringify(state));

// Later, resume from that line. The result is identical to a full parse.
const final = interpreter.interpretPartial(rest, snapshot, {endOfInput: true});
|||

Two guarantees make this usable:

\\begin ul
\\- The state is \\b{plain data} \u2014 it survives JSON serialization.
\\- Resuming is \\b{non-destructive} \u2014 it does not mutate the snapshot you pass, so you can reuse the same per-line states on every edit.
\\end

Newlines reset the lexer's stack, so \\b{line boundaries are natural resume points}. For syntax highlighting, use the real tokenizer so your highlighter can never drift from the parser:

\\codeblock{javascript}|||
import {Lexer} from "@b9g/sup";
Array.from(new Lexer("\\\\b{hi}"));
// tag:"\\b"  boundary:"{"  text:"hi"  boundary:"}"
|||

\\section Where to go next

\\begin ul
\\- The \\link{/play/}{playground} \u2014 one document, every output, side by side, with rules you can edit.
\\- The \\link{/spec/}{specification} \u2014 the normative rules and the conformance suite.
\\- The \\link{/rule-system/}{rule system} \u2014 how the engine and \\code|defineRule| work.
\\end
\\end
`;var fi=`\\title Rule system
\\description How the rule and extension system is built, and the full defineRule contract.
\\begin document

The \\link{/spec/}{specification} says what a Sup document means. This page covers the other half: how rules give tags their meaning, and the full \\code|defineRule| contract. The engine and \\code|defineRule| are \\code|@b9g/sup|; the base rules are \\code|@b9g/sup/rules|. To start writing rules, read the \\link{/guide/}{guide} first, or skip to \\link{#writing-a-rule}{Writing a rule}.

One invariant shapes everything here: \\b{the interpreter hard-codes no tags and no output types.} Every tag \u2014 including \\code|\\begin|, \\code|\\end|, \\code|\\section| \u2014 is an ordinary base rule. The engine refers to no tag by name; the base rules are one set of rules over a word-free core, and you can extend, replace or translate them.

\\section Terminology

\\begin table
\\th{term}{meaning}
\\td{\\b{tag}}{the \\code|\\name| an author types \u2014 pure surface syntax}
\\td{\\b{rule}}{a registered transform bound to a tag name (an entry in a rule set)}
\\td{\\b{output}}{a named result stream: \\code|text| \xB7 \\code|html| \xB7 \\code|elements| \xB7 \\code|errors| \xB7 \\code|metadata|}
\\td{\\b{slot}}{a rendering granularity a rule fills in: \\code|literal| \xB7 \\code|inline| \xB7 \\code|line| \xB7 \\code|block|}
\\td{\\b{group}}{a body after a tag: brace \\code|{}|, verbatim \\code{\\|\u2026\\|}, the line tail, or a collected block}
\\td{\\b{verbatim}}{a group whose contents are unparsed \u2014 a property of the \\code{\\|} delimiter, never declared on a rule}
\\end

\\section The render model: a (slot \xD7 output) matrix

A rule does not pick a single "position." It fills in \\b{slots} \u2014 \\code|literal|, \\code|inline|, \\code|line|, \\code|block| \u2014 \\b{per output}. A rule fills whatever cells it needs and the rest fall back to a default cascade (\\code|noop \u2190 default \u2190 rule|). Filling the \\code|line| slot is no more special than filling the \\code|text| output.

The three structural slots are genuinely distinct \\b{levels}, not interchangeable:

\\begin ul
\\- \\b{\\code|inline|} \u2014 a span \\i{within} a line. \\code|\\b{x}| \u2192 \\code|<strong>x</strong>|, embedded inside whatever wraps the line. Body comes from a group.
\\- \\b{\\code|line|} \u2014 a \\i{single line's block-level element}, \\b{replacing} the line's default \\code|<p>| wrapper. \\code|\\h1 text| \u2192 \\code|<h1>text</h1>| (no enclosing \\code|<p>|); a plain line defaults to \\code|<p>\u2026</p>|. This is the level an inline rule cannot reach.
\\- \\b{\\code|block|} \u2014 a wrapper around a \\i{collection} of lines. \\code|\\blockquote \u2026| \u2192 \\code|<blockquote>\u2026</blockquote>|.
\\end

\\code|literal| is the fourth slot: how raw text/error nodes fold (escaping lives here).

\\subsection What the \\code|line| slot governs: the lines a rule \\i{owns}

The \\code|line| slot renders the lines a rule owns, and "owns" depends on whether the rule is a leaf or a container:

\\begin ul
\\- \\b{Leaf} (\\code|h1|): owns its own single line \u2192 \\code|<h1>\u2026</h1>|.
\\- \\b{Container} (\\code|ol|): owns its \\i{plain, untagged} child lines \u2192 \\code|<li>\u2026</li>| each.
\\end

It is optional, with a \\code|<p>| default. A container that fills only the \\code|block| slot lets its plain children fall through to \\code|<p>| \u2014 that is \\code|blockquote|. A container that also fills \\code|line| overrides them \u2014 that is \\code|ol| (\\code|<li>|). A \\b{named} child renders via \\i{its own} rule's \\code|line| slot, not the container's:

\\codeblock{sup}|||
\\begin blockquote
This is a very \\b{important} quote.
\\h2 This is a second line.
\\end
\u2192 <blockquote><p>This is a very <strong>important</strong> quote.</p><h2>This is a second line.</h2></blockquote>
|||

The plain line gets the container's default \\code|<p>|; the \\code|\\h2| child uses h2's own \\code|line| slot.

\\subsection Cross-output composition

Each slot function reads any output of its groups: \\code|g[0].text|, \\code|g.body.html|, \\code|g[1].elements|. \\code|\\link| draws group 0's \\i{text} for the href and the body group's \\i{rendered html} for the content, at once. This is why Sup keeps every output live simultaneously instead of building one tree and rendering it per target, as Pollen and Typst do. It is Sup's one deliberate divergence from that prior art.

\\section Delegation: the essence of \\code|\\begin|

\\code|\\begin| does only one thing: it \\b{collects lines and hands the body to another rule}, named from its own line. \\code|\\begin blockquote| opens a block \\i{named} \\code|blockquote|; the collected lines accumulate; \\code|blockquote|'s \\code|block| slot renders the result. \\code|blockquote| never learns it was inside a block \u2014 it just renders a body.

The delegating rule still forms structure \u2014 it creates the block node in the scope tree \u2014 and delegates only \\i{how that node renders}. So delegation is two roles on one node: \\code|\\begin| forms + names, the named rule renders.

Delegation is not special to \\code|\\begin|. Any rule may declare \\code|delegate| and render its body through the rule it names; \\code|\\begin| reads the name from its first group, or else from the rest of its line.

\\section Block grouping: framework-owned, word-free

A content rule never writes open/close logic. The framework owns block lifetime as a phase it sets on the block scope:

\\codeblock{ts}|||
type CollectionPhase = "opening" | "collecting" | "closing" | "closed";
|||

\\code|opening|/\\code|closing| lines are boundaries that emit nothing; \\code|collecting| folds; the block leaves the stack at \\code|closed|. A rule's only say in a block's lifetime is a declaration:

\\codeblock{ts}|||
// Delegation (who renders) is separate from delimiting (lifetime): \\begin does
// both; \\section self-delimits and renders itself.
delegate?: string | ((g: Groups) => string);   // render this block through the named rule
type Delimiting =
  | { opens: { close: string } }                                  // \\begin: paired
  | { self: { rank: number; family?: string; heading?: boolean } }; // \\section, \\-
|||

There are two kinds of grouping, and neither needs the engine to know a tag's name:

\\begin ul
\\- \\b{Paired} (\\code|\\begin| / \\code|\\end|): two rules. The opener names its closer (\\code|close: "end"|); the closer carries nothing and is recognized by \\i{matching} an open block's declared \\code|close|. That is why the \\code|\\end| rule is empty: it is referred to, and refers to nothing. Nesting: an \\code|\\end| closes the nearest open block expecting it.
\\- \\b{Self-delimiting} (\\code|\\section|, \\code|\\-|): one rule that is its own delimiter. The next occurrence \u2014 or a shallower-rank one, or EOF \u2014 ends it. \\code|\\-| is the single-level case: it closes on its own recurrence. \\code|\\section| and \\code|\\subsection| add ranks.
\\end

What the framework owns (the rule only declares data):

\\begin ol
\\- \\b{The phase machine} \u2014 synthesized per \\code|Delimiting| variant.
\\- \\b{Closer matching} \u2014 by the opener's declared \\code|close| name.
\\- \\b{Scoped rank comparison} \u2014 a self-delimiter's \\code|rank| is compared only against open self-delimiters \\i{in the same block scope}, never across the whole document.
\\- \\b{Descendant unwinding} (\\code|terminatesBelow|) \u2014 closing a block first closes its open descendants, so \\code|\\-| closes when its enclosing \\code|\\end| fires without naming it. Only a paired close (\u2192 \\code|"closing"|) unwinds descendants; a self-sibling close (\u2192 \\code|"closed"|, the next \\code|\\-|) stays scoped to its own list.
\\- \\b{Boundary gating} \u2014 \\code|opens|/closer lines emit nothing; a self-delimiter's line renders (it carries the item content), unless \\code|heading: true| gates it as \\code|g.head|.
\\end

\\section Separated lines: \\code|separator|

A block rule may declare \\code|separator|, one character other than whitespace, \\code{\\\\}, \\code|{| or \\code|}|. While the block is collecting, the engine folds each of its lines twice: once whole, as always, and once cell by cell, starting a new cell at every separator in the line's own text. The \\code|line| slot then sees the cells as \\code|g[0]|\u2026\\code|g[n]| and the whole line as \\code|g.body|. Outputs that do not define a \\code|line| slot for the rule are unaffected.

\\begin ul
\\- \\b{A cell is a group.} It carries every output and is trimmed like a brace group. A separator inside a tag's group belongs to that tag and does not split the row.
\\- \\b{The lexer does not change.} The scanner still knows nothing about rules. A significant separator (\\code{\\|}) reaches the interpreter as the same stray-character token it always was; inside a block that declares it, the interpreter reads it as a cell boundary and reports no diagnostic. A pipe that touches a tag opens a verbatim group as usual, and an escaped \\code{\\\\\\|} is text.
\\- \\b{The block owns its lines.} A tag leading one of its lines is inline, in the first cell. Only the tag that closes the block is still a line tag.
\\end

\\section \\code|\\section| \u2014 self-delimiting, ranked

\\code|\\section|/\\code|\\subsection| are self-delimiting rules \u2014 no \\code|\\end|:

\\begin ul
\\- They declare \\code|delimiting: { self: { rank, family: "section", heading: true } }| \u2014 \\code|\\section| rank 1, \\code|\\subsection| rank 2 \u2014 sharing the \\code|"section"| family.
\\- Opening a \\code|\\section| (rank 1) first closes any open section of rank \u2265 1, so an open \\code|\\subsection| (rank 2) and an open \\code|\\section| both close; a \\code|\\subsection| (rank 2) closes only opens of rank \u2265 2, so it \\i{nests} inside an open \\code|\\section|.
\\- \\code|heading: true| gates the opener line as \\code|g.head| (the heading); the following lines collect as \\code|g.body|.
\\- html \\code|<section><h1>{g.head}</h1>{g.body}</section>|; elements a \\code|section| element with an \\code|h1|/\\code|h2| heading child. Closed by a peer/ancestor section, a descendant unwind, or EOF \u2014 never \\code|\\end|. See \\code|test/fixtures/section|.
\\end

\\section Writing a rule

A rule is a \\code|RuleSpec| passed to \\code|defineRule|:

\\codeblock{ts}|||
interface RuleSpec {
  name?: string;                     // the tag (\\name); omit for the default rule
  aliases?: string[];
  outputs?: { [output: string]: {    // text \xB7 html \xB7 elements \xB7 errors \xB7 metadata
    literal?: (node, scope) => contribution;  // raw text/nodes \u2014 escaping lives here
    inline?:  (g, scope)    => contribution;  // \\b{x} \u2014 a span within a line
    line?:    (g, scope)    => contribution;  // \\h1 x \u2014 the line's block element, replaces <p>
    block?:   (g, scope)    => contribution;  // a collected block's wrapper
  } };
  childRules?: RuleSpec[];           // tags scoped inside this rule's block (\\- in ol)
  delegate?:  string | ((g) => string);   // render this block through the named rule
  delimiting?:
    | { opens: { close: string } }                                  // paired
    | { self: { rank: number; family?: string; heading?: boolean } }; // self
  separator?: string;                // split this block's lines into cells
}
|||

A slot returns its \\b{contribution}; the framework folds it into the parent (no manual \\code|parent + \u2026|). Returning the output's empty value contributes nothing.

\\code|g| is the rule's groups, with every output exposed at once:

\\begin ul
\\- \\code|g[0]|, \\code|g[1]|, \u2026 \u2014 the positional groups: an inline tag's brace or verbatim groups, or the cells of a separated line. Each has \\code|.text|, \\code|.html|, \\code|.elements|, and any other output, and \\code|.raw|: true when the group was written between pipes, so its text is exactly what was typed, and false when it was written between braces. A rule can read it to treat the two differently.
\\- \\code|g.body| \u2014 the primary group: the last inline group, or a line's or block's collected content.
\\- \\code|g.head| \u2014 a block's opener line (a \\code|\\section| heading); empty otherwise.
\\- \\code|g.length| \u2014 the number of positional groups. It is \\code|0| while a tag has no group yet, which happens on every keystroke in an editor, so guard for it.
\\end

A group belongs to a tag only when it touches it: \\code|\\link{url}{text}| has two groups, \\code|\\link {url}| has none.

\\codeblock{ts}|||
defineRule({ name: "b",  outputs: { html: { inline: (g) => \`<strong>\${g.body.html}</strong>\` } } });
defineRule({ name: "h1", outputs: { html: { line:  (g) => \`<h1>\${g.body.html}</h1>\` } } });
// cross-output: href from the text channel, body from the html channel, at once
defineRule({ name: "link", outputs: { html: { inline: (g) =>
  g.length === 0 ? "" : \`<a href="\${g[0].text}">\${g.body.html}</a>\` } } });
defineRule({ name: "begin", delegate: (g) => (g[0]?.text ?? g.body.text).trim(),
                            delimiting: { opens: { close: "end" } } });
defineRule({ name: "-",     delimiting: { self: { rank: 0 } } });
|||

A rule fills only the cells it needs; the rest fall through the default cascade (\\code|noop \u2190 default \u2190 rule|). Rules merge \\b{by name} across extensions, so a tag's \\code|html| slots, its \\code|elements| slots and its delimiting can be declared separately. That is how the base rules are split: \\code|block| declares how \\code|\\begin|, \\code|\\section| and lists delimit, and \\code|html| and \\code|elements| each add their own rendering for the same names.

\\subsection Metadata fields

The base \\code|metadata| output is built from plain rule objects, with no slots to write. A rule with only a name is a scalar field. \\code|dataType: "object"| makes a block whose child rules become its keys, and \\code|dataType: "array"| one whose lines or repeated child fields become its items.

\\codeblock{ts}|||
new Interpreter([...base, {rules: [
  {name: "title"},
  {name: "tags", dataType: "array"},
  {name: "author", dataType: "object", childRules: [{name: "name"}, {name: "email"}]},
]}]);
|||

\\subsection A new output

An output declares how its contributions fold, via \\code|defineOutput|:

\\codeblock{ts}|||
interface OutputKind { empty: any; combine(parent, contribution): any; trim(value): any; }
defineOutput("elements", { empty: [], combine: concat, trim });  // arrays, not strings
|||

String outputs (\\code|text|, \\code|html|) use the default \u2014 concatenation, \\code|""| empty, string trim. \\code|elements| registers array semantics (\\code|concat| with adjacent-string merging).
\\end
`;var Ot=e=>Array.from({length:e.length},(t,n)=>e[n]),hi=e=>_({name:e,outputs:{html:{inline:t=>`<tr>${Ot(t).map(n=>`<${e}>${n.html}</${e}>`).join("")}</tr>`,line:t=>t.body.html},elements:{inline:t=>[{type:"tr",children:Ot(t).map(n=>({type:e,children:n.elements}))}],line:t=>t.body.elements}}}),rs=_({name:"table",outputs:{html:{block:e=>`<table><tbody>${e.body.html}</tbody></table>`},elements:{block:e=>[{type:"table",children:[{type:"tbody",children:e.body.elements}]}]}}}),is=_({name:"csv",separator:",",outputs:{html:{line:e=>e.length===0?"":`<tr>${Ot(e).map(t=>`<td>${t.html}</td>`).join("")}</tr>`,block:e=>`<table class="csv"><tbody>${e.body.html}</tbody></table>`},elements:{line:e=>e.length===0?[]:[{type:"tr",children:Ot(e).map(t=>({type:"td",children:t.elements}))}],block:e=>[{type:"table",children:[{type:"tbody",children:e.body.elements}]}]}}}),pi=e=>_({name:e,outputs:{html:{block:t=>`<aside class="callout ${e}">${t.body.html}</aside>`},elements:{block:t=>[{type:"callout",props:{kind:e},children:t.body.elements}]}}}),os=_({name:"example",outputs:{html:{inline:e=>e.length===0?"":`<pre><code class="language-sup">${e.body.html}</code></pre>`,line:e=>e.body.html},elements:{inline:e=>e.length===0?[]:[{type:"example",props:{source:e.body.text}}],line:e=>e.body.elements}}}),ss=e=>e.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;"),me=(e,t,n,r)=>{let i=r?`<${n} class="${r}">`:`<${n}>`;return _({name:e,outputs:{html:{[t]:o=>`${i}${o.body.html}</${n}>`},elements:{[t]:o=>[{type:e,children:o.body.elements}]}}})},ls=_({name:"button",outputs:{html:{inline:e=>e.length<2?"":`<a class="button" href="${ss(e[0].text)}">${e[1].html}</a>`},elements:{inline:e=>e.length<2?[]:[{type:"button",props:{url:e[0].text},children:e[1].elements}]}}}),as=[me("hero","block","section","hero"),me("headline","line","h1"),me("accent","inline","span"),me("actions","line","div","hero-actions"),me("install","inline","code","install"),ls,me("tagline","line","div","tagline"),me("nav","block","nav"),me("footer","block","footer","site-footer")],cs=[...as,rs,hi("th"),hi("td"),is,pi("note"),pi("warning"),os,{name:"description"}],Pt=new ot([...Nt,{rules:[...ct.rules,...cs]}]);function Nn(e){return(e??[]).map(t=>typeof t=="string"?t:Nn(t.children)).join("")}function mi(e){return e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}function ds(e){return(Array.isArray(e)?e:[e]).flat(1/0).filter(t=>typeof t=="string").join("")}function Cn(e){try{return Pt.interpret(e+`
`).errors}catch{return}}function yi({source:e}){return An(e,Cn(e)).map((t,n)=>[n>0&&`
`,t.map(r=>r.kind?S("span",{class:r.kind,children:r.text}):r.text)])}function us({language:e,children:t}){let n=ds(t).replace(/^\n+|\n+$/g,"");return S("pre",{children:S("code",{class:e?`language-${e}`:void 0,children:e==="sup"?S(yi,{source:n}):n})})}function fs({kind:e,children:t}){return S("aside",{class:`callout ${e}`,children:t})}function*hs({children:e}){for({children:e}of this)try{yield e}catch(t){yield S("div",{class:"example-problem",children:(t==null?void 0:t.message)??String(t)})}}function In({source:e}){let t=[],n=null;try{t=Pt.interpret(e+`
`).elements}catch(r){n=(r==null?void 0:r.message)??String(r)}return S("div",{class:"example-result",children:n?S("div",{class:"example-problem",children:n}):S(hs,{children:S(Ct,{elements:t,components:$n})})})}function ps({source:e}){return at("figure",{class:"example",children:[S("pre",{class:"example-source",children:S(yi,{source:e})}),S(In,{source:e})]})}var gi=e=>function({children:n}){let r=mi(gs(n));return S(e,{id:r,children:S("a",{class:"anchor",href:`#${r}`,children:n})})};function gs(e){let t=[],n=r=>{typeof r=="string"?t.push(r):Array.isArray(r)?r.forEach(n):r&&r.props&&n(r.props.children)};return n(e),t.join("")}var $n={...ct.components,codeblock:us,callout:fs,example:ps,hero:({children:e})=>S("section",{class:"hero",children:e}),headline:"h1",accent:({children:e})=>[S("br",{}),S("span",{children:e})],actions:({children:e})=>S("div",{class:"hero-actions",children:e}),install:({children:e})=>S("code",{class:"install",children:e}),button:({url:e,children:t})=>S("a",{class:"button",href:e,children:t}),h1:gi("h2"),h2:gi("h3")};function bi(e){let t=[];for(let n of e){if(typeof n=="string"||n.type!=="section")continue;let[r,...i]=n.children??[],o=Nn(r==null?void 0:r.children);t.push({text:o,id:mi(o),children:bi(i)})}return t}function Ln(e,t,n){var i;let r=Pt.interpret(n);for(let o of r.errors){let s=(i=o.position)==null?void 0:i.start;console.warn(`${e}.sup${s?`:${s.line}:${s.column}`:""}: ${o.message}`)}return{slug:e,path:t,title:r.metadata.title??e,description:r.metadata.description,elements:r.elements,toc:bi(r.elements),errors:r.errors}}var ms={home:Ln("home","/",ci),guide:Ln("guide","/guide/",ui),"rule-system":Ln("rule-system","/rule-system/",fi)};function ys(e){let t=Pt.interpret(e);for(let o of t.errors)console.warn(`site.sup: ${o.message}`);let n=o=>{var s;return((s=t.elements.find(l=>l.type===o))==null?void 0:s.children)??[]},r=[],i=o=>{for(let s of o)typeof s!="string"&&(s.type==="link"?r.push({href:s.props.url,label:Nn(s.children)}):i(s.children??[]))};return i(n("nav")),{description:t.metadata.description,tagline:n("tagline"),nav:r,footer:n("footer")}}var ia=ys(di);function ki({slug:e,using:t}){return S(Ct,{elements:ms[e].elements,components:t?{...$n,...t}:$n})}var bs=Object.defineProperty,wi=(e,t)=>{for(var n in t)bs(e,n,{get:t[n],enumerable:!0})};var ks={};wi(ks,{align:()=>ke,clear:()=>Pn,complement:()=>Es,contains:()=>ws,difference:()=>ut,expand:()=>te,fill:()=>vs,interleave:()=>jn,intersection:()=>_n,mask:()=>Mn,measure:()=>j,pushSegment:()=>E,shrink:()=>W,union:()=>jt});function j(e){let t=0,n=0,r=0;for(let i=0;i<e.length;i++){let o=e[i];t+=o,i%2===0?r+=o:n+=o}return{length:t,includedLength:n,excludedLength:r}}function E(e,t,n){if(t<0)throw new RangeError("Negative length");if(t===0)return;if(!e.length)n?e.push(0,t):e.push(t);else{let r=e.length%2===0;n===r?e[e.length-1]+=t:e.push(t)}}function ws(e,t){if(t<0)return!1;for(let n=0;n<e.length;n++)if(t-=e[n],t<0)return n%2===1;return!1}function Pn(e){let{length:t}=j(e);return t?[t]:[]}function vs(e){let{length:t}=j(e);return t?[0,t]:[]}function Es(e){return e[0]===0?e.slice(1):[0,...e]}function ke(e,t){if(j(e).length!==j(t).length)throw new Error("Length mismatch");let n=[];for(let r=0,i=0,o=0,s=0,l=!0,a=!0;r<e.length||i<t.length;){if(o===0){if(r>=e.length)throw new Error("Length mismatch");o=e[r++],l=!l}if(s===0){if(i>=t.length)throw new Error("Size mismatch");s=t[i++],a=!a}o<s?(o&&n.push([o,l,a]),s=s-o,o=0):o>s?(s&&n.push([s,l,a]),o=o-s,s=0):(o&&n.push([o,l,a]),o=s=0)}return n}function jt(e,t){let n=[];for(let[r,i,o]of ke(e,t))E(n,r,i||o);return n}function _n(e,t){let n=[];for(let[r,i,o]of ke(e,t))E(n,r,i&&o);return n}function ut(e,t){let n=[];for(let[r,i,o]of ke(e,t))E(n,r,i&&!o);return n}function W(e,t){if(j(e).length!==j(t).length)throw new Error("Length mismatch");let n=[];for(let[r,i,o]of ke(e,t))o||E(n,r,i);return n}function te(e,t){if(j(e).length!==j(t).excludedLength)throw new Error("Length mismatch");let n=[];for(let r=0,i=0,o=0,s=!0,l=!0;i<t.length;i++){let a=t[i];if(l=!l,l)E(n,a,!1);else for(;a;){o===0&&(o=e[r++],s=!s);let c=Math.min(o,a);E(n,c,s),o-=c,a-=c}}return n}function jn(e,t){if(j(e).excludedLength!==j(t).excludedLength)throw new Error("Length mismatch");let n=[],r=[];for(let i=0,o=0,s=0,l=0,a=!0,c=!0;i<e.length||o<t.length;)if(s===0&&i<e.length&&(s=e[i++],a=!a),l===0&&o<t.length&&(l=t[o++],c=!c),a&&c)E(n,s,!0),E(n,l,!1),E(r,s,!1),E(r,l,!0),s=l=0;else if(a)E(n,s,!0),E(r,s,!1),s=0;else if(c)E(n,l,!1),E(r,l,!0),l=0;else{let d=Math.min(s,l);E(n,d,!1),E(r,d,!1),s-=d,l-=d}return[n,r]}function Mn(e,t){let n=j(t).length,r=[],i=0,o=0,s=0,l=!1,a=t.length>0?t[0]:0;for(let c=0;c<e.length;c++){let d=e[c];if(c%2===0)E(r,d,!1),i+=d;else{for(;s+a<=i&&o<t.length-1;)s+=a,o++,l=o%2===1,a=t[o];E(r,d,i>0&&i<n&&l&&s<i)}}return r}var De=class Dn{constructor(t){Ss(t),this.parts=t}get inserted(){let t="";for(let n=2;n<this.parts.length;n+=3){let r=this.parts[n];t+=r}return t}get deleted(){let t="";for(let n=1;n<this.parts.length;n+=3){let r=this.parts[n];t+=r}return t}operations(){let t=[],n=0;if(this.parts.length===1){let i=this.parts[0];return i>0&&t.push({type:"retain",start:0,end:i}),t}for(let i=0;i<this.parts.length-1;i+=3){let o=this.parts[i],s=this.parts[i+1],l=this.parts[i+2];o>n&&t.push({type:"retain",start:n,end:o}),s&&t.push({type:"delete",start:o,end:o+s.length,value:s}),l&&t.push({type:"insert",start:o,value:l}),n=o+s.length}let r=this.parts[this.parts.length-1];return r>n&&t.push({type:"retain",start:n,end:r}),t}apply(t){let n="",r=0,i=this.operations();for(let o=0;o<i.length;o++){let s=i[o];switch(s.type){case"retain":n+=t.slice(r,r+(s.end-s.start)),r+=s.end-s.start;break;case"delete":r+=s.end-s.start;break;case"insert":n+=s.value;break}}return n}compose(t){let[n,r,i,o]=dt(this),[s,l,a,c]=dt(t);i=te(i,n),a=te(a,i),[i,s]=jn(i,s),a=te(a,s),n=te(n,s);{let p=_n(n,a);j(p).includedLength&&(i=W(i,p),r=be(n,r,p),n=W(n,p),c=be(a,c,p),a=W(a,p),s=W(s,p))}let d=jt(n,s),u=vi(n,r,s,l),f=W(jt(i,a),d),h=vi(i,o,a,c);return ye(d,u,f,h).normalize()}invert(){let[t,n,r,i]=dt(this);return r=te(r,t),t=W(t,r),ye(r,i,t,n)}transform(t){let[n,r,i,o]=dt(this),[s,l,a,c]=dt(t),d=Mn(n,a),u=Mn(s,i),f=j(d).includedLength>0,h=j(u).includedLength>0,p=f?W(n,d):n,w=f?be(n,r,d):r,g=h?W(s,u):s,k=h?be(s,l,u):l,[T,b]=jn(p,g),x=jt(T,b),V=te(i,x),K=te(a,x),U=ut(V,K),Ie=ut(K,V),re=_n(i,a),gt=be(i,o,re),Ut=be(a,c,re),Vn=W(T,K),Ni=W(U,K),Ci=W(Ni,Vn),Xn=W(b,V),Ii=W(Ie,V),Oi=W(Ii,Xn),Ft=ye(Vn,w,Ci,gt).normalize(),Ht=ye(Xn,k,Oi,Ut).normalize();if(h){let zt=be(s,l,ut(s,u)),He=W(u,te(a,s));Ft=ye(Pn(He),"",He,zt).compose(Ft)}if(f){let zt=be(n,r,ut(n,d)),He=W(d,te(i,n));Ht=ye(Pn(He),"",He,zt).compose(Ht)}return[Ft,Ht]}normalize(){let t=[],n=[],r="",i="",o,s=this.operations();for(let c=0;c<s.length;c++){let d=s[c];switch(d.type){case"insert":{o=d.value;break}case"retain":{o!==void 0&&(E(t,o.length,!0),r+=o,o=void 0),E(t,d.end-d.start,!1),E(n,d.end-d.start,!1);break}case"delete":{let u=d.end-d.start,f=d.value,h=0,p=0;if(o!==void 0){if(o===f)h=f.length;else{h=On(o,f);let w=o.slice(h),g=f.slice(h);p=_t(w,g)}E(t,h,!1),E(t,o.length-h-p,!0),r+=o.slice(h,o.length-p)}i+=f.slice(h,f.length-p),E(n,h,!1),E(n,u-h-p,!0),E(n,p,!1),E(t,u-h-p,!1),E(t,p,!1),o=void 0;break}}}o!==void 0&&(E(t,o.length,!0),r+=o);let l=ye(t,r,n,i);if(l.parts.length<=1)return l;let a=[];for(let c=0;c<l.parts.length-1;c+=3){let d=l.parts[c],u=l.parts[c+1],f=l.parts[c+2];if(u&&f){let h=On(u,f),p=u.slice(h),w=f.slice(h),g=_t(p,w);if(h>0||g>0){let k=u.slice(h,u.length-g),T=f.slice(h,f.length-g),b=d+h;(k||T)&&a.push(b,k,T)}else a.push(d,u,f)}else a.push(d,u,f)}return a.push(l.parts[l.parts.length-1]),new Dn(a)}hasChangesBetween(t,n){let r=this.operations();for(let i of r)switch(i.type){case"delete":{if(t<=i.start&&i.start<=n||t<=i.end&&i.end<=n)return!0;break}case"insert":{if(t<=i.start&&i.start<=n)return!0;break}}return!1}static builder(t=""){let n=0,r="",i="",o=[],s=[];return{retain(l){return t!=null&&t!==""&&(l=Math.min(t.length-n,l)),l>0&&(n+=l,E(o,l,!1),E(s,l,!1)),this},delete(l){return t!=null&&t!==""&&(l=Math.min(t.length-n,l),i+=t.slice(n,n+l)),n+=l,E(o,l,!1),E(s,l,!0),this},insert(l){return E(o,l.length,!0),r+=l,this},concat(l){let a=l.operations();for(let c of a)switch(c.type){case"delete":this.delete(c.end-c.start);break;case"insert":this.insert(c.value);break;case"retain":this.retain(c.end-c.start);break}if(t!=null&&n>t.length)throw new RangeError("Edit is longer than original value");return this},build(){return t!=null&&n<t.length&&(E(o,t.length-n,!1),E(s,t.length-n,!1)),ye(o,r,s,i)}}}static diff(t,n,r){let i=On(t,n),o=_t(t,n);return i+o>Math.min(t.length,n.length)&&(r!=null&&r>=0&&(i=Math.min(i,r)),o=_t(t.slice(i),n.slice(i))),Dn.builder(t).retain(i).insert(n.slice(i,n.length-o)).delete(t.length-i-o).retain(o).build()}};function ye(e,t,n,r){if(j(e).includedLength!==t.length)throw new Error("insertSeq and inserted string do not match in length");if(j(n).includedLength!==r.length)throw new Error("deleteSeq and deleted string do not match in length");let i=[],o=0,s=0,l=0,a=-1,c="",d="";function u(){a>=0&&(c||d)&&(i.push(a,c,d),a=-1,c="",d="")}let f=te(n,e);for(let[p,w,g]of ke(f,e)){if(w||g){let k=w?r.slice(s,s+p):"",T=g?t.slice(o,o+p):"";a>=0&&l===a+c.length?(c+=k,d+=T):(u(),a=l,c=k,d=T),w&&(s+=p),g&&(o+=p)}(!g||w)&&(l+=p)}u();let h=j(n).length;return i.push(h),new De(i)}function On(e,t){let n=0,r=Math.min(e.length,t.length),i=r;for(;n<i;)e.slice(n,i)===t.slice(n,i)?n=i:r=i,i=Math.floor((r-n)/2+n);return i}function _t(e,t){let n=0,r=Math.min(e.length,t.length),i=r;for(;n<i;)e.slice(e.length-i,e.length-n)===t.slice(t.length-i,t.length-n)?n=i:r=i,i=Math.floor((r-n)/2+n);return i}function dt(e){let t=[],n=[],r="",i="",o=e.operations();for(let s=0;s<o.length;s++){let l=o[s];switch(l.type){case"retain":{let a=l.end-l.start;E(t,a,!1),E(n,a,!1);break}case"delete":{let a=l.end-l.start;E(t,a,!1),E(n,a,!0),i+=l.value;break}case"insert":E(t,l.value.length,!0),r+=l.value;break}}return[t,r,n,i]}function vi(e,t,n,r){let i=0,o=0,s="";for(let[l,a,c]of ke(e,n)){if(a&&c)throw new Error("Overlapping subseqs");a?(s+=t.slice(i,i+l),i+=l):c&&(s+=r.slice(o,o+l),o+=l)}return s}function be(e,t,n){let r=0,i="";for(let[o,s,l]of ke(e,n))if(s)l||(i+=t.slice(r,r+o)),r+=o;else if(l)throw new Error("Non-overlapping subseqs");return i}function Ss(e){if(e.length===0)throw new Error("Edit parts cannot be empty");if(e.length!==1&&(e.length-1)%3!==0)throw new Error(`Edit parts length ${e.length} is invalid - must be 1 or (operations * 3 + 1)`);if(e.length===1){if(typeof e[0]!="number")throw new Error("Single-element edit must be a number (final position)");if(e[0]<0)throw new Error("Final position cannot be negative");return}let t=e[e.length-1];if(typeof t!="number")throw new Error("Final position must be a number");if(t<0)throw new Error("Final position cannot be negative");let n=-1;for(let r=0;r<e.length-1;r+=3){let i=e[r],o=e[r+1],s=e[r+2];if(typeof i!="number")throw new Error(`Position at index ${r} must be a number, got ${typeof i}`);if(typeof o!="string")throw new Error(`Deleted at index ${r+1} must be a string, got ${typeof o}`);if(typeof s!="string")throw new Error(`Inserted at index ${r+2} must be a string, got ${typeof s}`);if(i<0)throw new Error(`Position ${i} at index ${r} cannot be negative`);if(i<=n)throw new Error(`Position ${i} at index ${r} must be > previous end position ${n}`);let l=i+o.length,a=r+3;if(a<e.length-1){let c=e[a];if(l>c)throw new Error(`Deletion at position ${i} extends to ${l}, exceeding next position ${c}`)}else if(l>t)throw new Error(`Deletion at position ${i} extends to ${l}, exceeding final position ${t}`);n=l}if(n>t)throw new Error(`Operations extend to position ${n}, exceeding final position ${t}`)}function xs(e){let t=e.operations();return t.length===1&&t[0].type==="retain"}function Ei(e){let t=0;for(let n of e.operations())if(n.type!=="retain"&&(t++,t>1))return!0;return!1}var Bn=class{current;undoStack;redoStack;constructor(){this.current=void 0,this.undoStack=[],this.redoStack=[]}checkpoint(){this.current&&(this.undoStack.push(this.current),this.current=void 0)}append(e){if(!xs(e)){if(this.redoStack.length&&(this.redoStack.length=0),this.current){let t=this.current;if(!Ei(t)&&!Ei(e)){this.current=t.compose(e);return}else this.checkpoint()}this.current=e}}canUndo(){return!!(this.current||this.undoStack.length)}undo(){this.checkpoint();let e=this.undoStack.pop();if(e)return this.redoStack.push(e),e.invert()}canRedo(){return!!this.redoStack.length}redo(){this.checkpoint();let e=this.redoStack.pop();if(e)return this.undoStack.push(e),e}};var Wn=class{nextKey;keys;constructor(){this.nextKey=0,this.keys=new Map}keyAt(e){return this.keys.has(e)||this.keys.set(e,this.nextKey++),this.keys.get(e)}transform(e){let t=e.operations();for(let n=t.length-1;n>=0;n--){let r=t[n];switch(r.type){case"delete":{for(let i=r.start+1;i<=r.end;i++)this.keys.delete(i);this.keys=Ts(this.keys,r.start,r.end-r.start);break}case"insert":{this.keys=Rs(this.keys,r.start,r.value.length);break}}}}};function Ts(e,t,n){let r=new Map;return e.forEach((i,o)=>{o>t?r.set(o-n,i):r.set(o,i)}),r}function Rs(e,t,n){let r=new Map;return e.forEach((i,o)=>{o>=t?r.set(o+n,i):r.set(o,i)}),r}function As(e){let t=e.operations(),n=0,r,i;for(let o of t)switch(o.type){case"retain":n+=o.end-o.start;break;case"delete":r===void 0&&(r=n),i=n;break;case"insert":r===void 0&&(r=n),n+=o.value.length,i=n;break}if(r!==void 0)return{start:r,end:i,direction:"none"}}var Un=class{#t;#e;#n;#r;#i;get value(){return this.#t}get history(){return this.#e}get keyer(){return this.#n}get selection(){return this.#r}get source(){return this.#i}constructor(e){this.#t=(e==null?void 0:e.value)??"",this.#e=new Bn,this.#n=new Wn,this.#r=void 0,this.#i=null}applyEdit(e,t){let n,r=!0;typeof t=="string"?n=t:t&&(n=t.source,r=t.history??!0),e=e.normalize(),this.#t=e.apply(this.#t),this.#n.transform(e),r&&n!=="history"&&this.#e.append(e),this.#r=As(e),this.#i=n??null}setValue(e,t){let n=De.diff(this.#t,e);this.applyEdit(n,t)}undo(){let e=this.#e.undo();return e?(this.applyEdit(e,"history"),!0):!1}redo(){let e=this.#e.redo();return e?(this.applyEdit(e,"history"),!0):!1}canUndo(){return this.#e.canUndo()}canRedo(){return this.#e.canRedo()}checkpoint(){this.#e.checkpoint()}reset(e=""){this.#t=e,this.#e=new Bn,this.#n=new Wn,this.#r=void 0,this.#i="reset"}};var Ce=Symbol.for("ContentArea._cache"),Be=Symbol.for("ContentArea._observer"),Mt=Symbol.for("ContentArea._onselectionchange"),ve=Symbol.for("ContentArea._value"),ne=Symbol.for("ContentArea._selectionRange"),We=Symbol.for("ContentArea._staleValue"),fe=Symbol.for("ContentArea._slateSelectionRange"),le=Symbol.for("ContentArea._compositionBuffer"),ft=Symbol.for("ContentArea._compositionStartValue"),ht=Symbol.for("ContentArea._compositionSelectionRange"),Si=class extends HTMLElement{constructor(){super(),this[Ce]=new Map,this[Be]=new MutationObserver(t=>{this[le]&&this[le].push(...t),z(this,t)}),this[Mt]=()=>{this[ne]=Ne(this)};let e=()=>{this.isConnected&&z(this)};this.addEventListener("keydown",e,!0),this.addEventListener("beforeinput",e,!0),this[ve]="",this[ne]={start:0,end:0,direction:"none"},this[We]=void 0,this[fe]=void 0,this[le]=void 0,this[ft]=void 0,this[ht]=void 0}connectedCallback(){this[Be].observe(this,{subtree:!0,childList:!0,characterData:!0,characterDataOldValue:!0,attributes:!0,attributeOldValue:!0,attributeFilter:["data-content","data-contentbefore","data-contentafter"]}),document.addEventListener("selectionchange",this[Mt],!0),z(this),this[Mt]();let e;this.addEventListener("compositionstart",()=>{clearTimeout(e),e==null&&(this[le]=[],this[ft]=this[ve],this[ht]={...this[ne]}),e=void 0});let t=()=>{if(this[le]&&this[le].length>0&&this[ft]!==void 0&&this[ht]!==void 0){let n=De.diff(this[ft],this[ve],this[ht].start),r=new Ti("contentchange",{detail:{edit:n,source:null,mutations:this[le]}});this.dispatchEvent(r),this[We]=void 0,this[fe]=void 0}this[le]=void 0,this[ft]=void 0,this[ht]=void 0,e=void 0};this.addEventListener("compositionend",()=>{clearTimeout(e),e=setTimeout(t)}),this.addEventListener("blur",()=>{clearTimeout(e),t()}),this.addEventListener("keydown",n=>{n.key==="Escape"&&this[le]&&(clearTimeout(e),t())})}disconnectedCallback(){this[Ce].clear(),this[ve]="",this[Be].disconnect(),document&&document.removeEventListener("selectionchange",this[Mt],!0)}get value(){return z(this),this[We]==null?this[ve]:this[We]}get selectionStart(){return z(this),(this[fe]||this[ne]).start}set selectionStart(e){z(this);let{end:t,direction:n}=Ne(this);Dt(this,{start:e,end:t,direction:n})}get selectionEnd(){return z(this),(this[fe]||this[ne]).end}set selectionEnd(e){z(this);let{start:t,direction:n}=Ne(this);Dt(this,{start:t,end:e,direction:n})}get selectionDirection(){return z(this),(this[fe]||this[ne]).direction}set selectionDirection(e){z(this);let{start:t,end:n}=Ne(this);Dt(this,{start:t,end:n,direction:e})}getSelectionRange(){return z(this),{...this[fe]||this[ne]}}setSelectionRange(e,t,n="none"){z(this),Dt(this,{start:e,end:t,direction:n})}indexAt(e,t){return z(this),qn(this,e,t)}nodeOffsetAt(e){return z(this),Kn(this,e)}source(e){return z(this,this[Be].takeRecords(),e)}},xi=Symbol.for("ContentArea.PreventDefaultSource"),Ti=class extends CustomEvent{constructor(e,t){super(e,{bubbles:!0,...t})}preventDefault(){if(this.defaultPrevented)return;super.preventDefault();let e=this.target;e[We]=e[ve],e[fe]=e[ne];let t=this.detail.mutations;for(let r=t.length-1;r>=0;r--){let i=t[r];switch(i.type){case"childList":{for(let o=0;o<i.addedNodes.length;o++){let s=i.addedNodes[o];s.parentNode&&s.parentNode.removeChild(s)}for(let o=0;o<i.removedNodes.length;o++){let s=i.removedNodes[o];i.target.insertBefore(s,i.nextSibling)}break}case"characterData":{i.oldValue!==null&&(i.target.data=i.oldValue);break}case"attributes":{i.oldValue===null?i.target.removeAttribute(i.attributeName):i.target.setAttribute(i.attributeName,i.oldValue);break}}}let n=e[Be].takeRecords();z(e,n,xi)}},we=1,pt=2,Fn=4,Ue=8,Bt=16,Ls=class{constructor(e){this.f=0,this.offset=e,this.length=0,this.beforeLength=0,this.afterLength=0}};function z(e,t=e[Be].takeRecords(),n=null){if(typeof e!="object"||e[Ce]==null)throw new TypeError("this is not a ContentAreaElement");if(!document.contains(e))throw new Error("ContentArea cannot be read before it is inserted into the DOM");if(!$s(e,t))return!1;let r=e[ve],i=Ns(e,r,e[ne].start);if(e[ve]=i.apply(r),e[ne]=Ne(e),n!==xi&&!e[le]){let o=new Ti("contentchange",{detail:{edit:i,source:n,mutations:t}});e.dispatchEvent(o),e[We]=void 0,e[fe]=void 0}return!0}function $s(e,t){let n=e[Ce];if(!n.get(e))return!0;let r=!1;for(let i=0;i<t.length;i++){let o=t[i];for(let l=0;l<o.addedNodes.length;l++){let a=o.addedNodes[l];Hn(a,n)}for(let l=0;l<o.removedNodes.length;l++)Hn(o.removedNodes[l],n);let s=o.target;if(s===e){r=!0;continue}else if(!e.contains(s)){Hn(s,n);continue}for(;s!==e&&n.has(s);s=s.parentNode){let l=n.get(s);l&&(l.f&=~pt),r=!0}}if(r){let i=n.get(e);i.f&=~pt}return r}function Hn(e,t){let n=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let r=e;r!==null;r=n.nextNode())t.delete(r)}var M=`
`;function Ns(e,t,n){var c;let r=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),i=e[Ce],o=[],s,l="";for(let d=e,u=!0,f=0,h=0,p=0,w=!1;;d=r.currentNode){if(u){if(s=i.get(d),s===void 0&&(i.set(d,s=new Ls(0)),Is(d)&&(s.f|=Fn)),f&&!w&&s.f&Fn?(w=!0,f+=M.length,l+=M,s.f&Ue&&(h+=M.length),s.f|=Ue):(s.f&Ue&&(h+=M.length),s.f&=~Ue),s.f&we){let g=h-p,k=s.offset-g;if(k<0)throw new Error("cache offset error");k>0&&(h+=k)}if(s.offset=f,u=!1,s.f&pt)s.length&&(l+=t.slice(h,h+s.length),h+=s.length,f+=s.length,w=t.slice(Math.max(0,h-M.length),h)===M);else if(d.nodeType===Node.TEXT_NODE){let g=d.data;g.length&&(l+=g,f+=g.length,w=g.endsWith(M)),s.f&we&&(h+=s.length)}else if(d.nodeName==="BR")l+=M,f+=M.length,w=!0,s.f&we&&(h+=s.length);else if(d!==e&&d.hasAttribute("data-content")){let g=d.getAttribute("data-content")||"";g.length&&(l+=g,f+=g.length,w=g.endsWith(M)),s.beforeLength=0,s.afterLength=0,s.f&we&&(h+=s.length)}else{let g=d!==e&&((c=d.getAttribute)==null?void 0:c.call(d,"data-contentbefore"))||"";u=!!r.firstChild(),u?(o.push({nodeInfo:s,oldIndexRelative:p}),p=h,s.f&we&&(h+=s.beforeLength),s.beforeLength=g.length,f=g.length,g.length&&(l+=g,w=g.endsWith(M))):(g.length&&(l+=g,f+=g.length,w=g.endsWith(M)),s.f&we&&(h+=s.beforeLength),s.beforeLength=g.length)}}else{if(!o.length)throw new Error("Stack is empty");({nodeInfo:s,oldIndexRelative:p}=o.pop()),f=s.offset+f}if(!u){if(!(s.f&pt)){if(d!==e&&d.nodeType===Node.ELEMENT_NODE&&d.nodeName!=="BR"&&!d.hasAttribute("data-content")){let g=d.getAttribute("data-contentafter")||"";g.length&&(l+=g,f+=g.length,w=g.endsWith(M)),s.f&we&&(h+=s.afterLength),s.afterLength=g.length}s.f&Bt&&d.nodeType===Node.ELEMENT_NODE&&!d.hasAttribute("data-content")&&(h+=M.length),!w&&s.f&Fn?(l+=M,f+=M.length,w=!0,s.f|=Bt):s.f&=~Bt,s.length=f-s.offset,s.f|=pt}if(s.f|=we,u=!!r.nextSibling(),!u){if(r.currentNode===e)break;r.parentNode()}}if(h>t.length)throw new Error("cache length error")}let a=Ne(e).start;return De.diff(t,l,Math.min(n,a))}var Cs=new Set(["block","flex","grid","flow-root","list-item","table","table-row-group","table-header-group","table-footer-group","table-row","table-caption"]);function Is(e){return e.nodeType===Node.ELEMENT_NODE&&Cs.has(getComputedStyle(e).display.split(" ")[0])}function qn(e,t,n){let r=e[Ce];if(t==null||!e.contains(t))return-1;if(!r.has(t))for(n=0;!r.has(t);)t=t.parentNode;let i;if(t.nodeType===Node.TEXT_NODE){let o=r.get(t);i=n+o.offset,t=t.parentNode}else if(n<=0)i=0;else if(n>=t.childNodes.length){let o=r.get(t);i=o.length-o.afterLength,o.f&Bt&&(i-=M.length)}else{let o=t.childNodes[n];for(;o!==null&&!r.has(o);)o=o.previousSibling;o===null?i=0:(t=o,i=r.get(t).f&Ue?-M.length:0)}for(;t!==e;t=t.parentNode){let o=r.get(t);i+=o.offset}return i}function Kn(e,t){if(t<0)return[null,0];let[n,r]=Os(e,t);return n&&n.nodeName==="BR"?Wt(n):[n,r]}function Os(e,t){let n=e[Ce],r=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let o=e;o!==null;){let s=n.get(o);if(s==null)return Wt(o,t>0);if(s.f&Ue&&(t-=1),t===s.length&&o.nodeType===Node.TEXT_NODE)return[o,o.data.length];if(t>=s.length){t-=s.length;let l=r.nextSibling();if(l===null)return o===e?[o,zn(o)]:Wt(r.currentNode,!0);o=l}else{if(o.nodeType===Node.ELEMENT_NODE){if(o.hasAttribute("data-content"))return Wt(o,t>0);let a=n.get(o);if(a.beforeLength>0){if(t<a.beforeLength)return[o,0];t-=a.beforeLength}}let l=r.firstChild();if(l===null){let a=o.nodeType===Node.TEXT_NODE?t:Math.min(t>0?1:0,zn(o));return[o,a]}else o=l}}let i=r.currentNode;return[i,zn(i)]}function zn(e){return e.nodeType===Node.TEXT_NODE?e.data.length:e.childNodes.length}function Wt(e,t=!1){let n=e.parentNode;if(n===null)return[null,0];let r=Array.from(n.childNodes).indexOf(e);return t&&r++,[n,r]}function Ne(e){let t=document.getSelection();if(!t)return{start:0,end:0,direction:"none"};let{focusNode:n,focusOffset:r,anchorNode:i,anchorOffset:o,isCollapsed:s}=t,l=Math.max(0,qn(e,n,r)),a=s?l:Math.max(0,qn(e,i,o));return{start:Math.min(l,a),end:Math.max(l,a),direction:l<a?"backward":l>a?"forward":"none"}}function Dt(e,{start:t,end:n,direction:r}){let i=document.getSelection();if(!i)return;t=Math.max(0,t||0),n=Math.max(0,n||0),n<t&&(t=n);let[o,s]=r==="backward"?[t,n]:[n,t];if(o===s){let[l,a]=Gn(e,o);i.collapse(l,a)}else{let[l,a]=Gn(e,s),[c,d]=Gn(e,o);l===null&&c===null?i.collapse(null):l===null?i.collapse(c,d):c===null?i.collapse(l,a):i.setBaseAndExtent(l,a,c,d)}e[ne]=Ne(e),e[fe]=void 0}function Gn(e,t){let[n,r]=Kn(e,t);for(;n===e&&t>0&&!e.isContentEditable;)t--,[n,r]=Kn(e,t);return[n,r]}function*Ps({state:e,children:t}){customElements.get("content-area")||customElements.define("content-area",Si);let n,r,i,o,s=!0,l=()=>{this.dispatchEvent(new Event("statechange",{bubbles:!0}))};this.addEventListener("contentchange",d=>{let{edit:u,source:f}=d.detail;if(f==="render")return;if(s){s=!1;return}r=d.target.getSelectionRange(),d.preventDefault(),e.applyEdit(u),n=r,l()});let a=()=>{o&&o.isConnected&&o.getSelectionRange()};this.addEventListener("keydown",a,{capture:!0}),this.addEventListener("beforeinput",a,{capture:!0}),this.addEventListener("beforeinput",d=>{let{inputType:u}=d;switch(u){case"historyUndo":{d.preventDefault(),e.undo()&&(i=n=e.selection,l());break}case"historyRedo":{d.preventDefault(),e.redo()&&(i=n=e.selection,l());break}}}),this.addEventListener("keydown",d=>{let u=d;if(!(u.metaKey||u.ctrlKey))return;let h=!1;u.key==="z"||u.key==="Z"?(u.preventDefault(),h=u.shiftKey?e.redo():e.undo()):u.key==="y"&&u.ctrlKey&&!u.metaKey&&(u.preventDefault(),h=e.redo()),h&&(i=n=e.selection,l())});let c=()=>{if(!o)return;let d=o.getSelectionRange();n&&(n.start!==d.start||n.end!==d.end)&&e.checkpoint(),n=d};document.addEventListener("selectionchange",c),this.cleanup(()=>{document.removeEventListener("selectionchange",c)});for({state:e,children:t}of this){let d=r??i??(o&&_s(o));r=void 0,i=void 0,this.after(u=>{if(o=u,u.source("render"),d){u.setSelectionRange(d.start,d.end,d.direction);let f=document.getSelection();if(f&&f.focusNode){let h=f.focusNode.nodeType===Node.ELEMENT_NODE?f.focusNode:f.focusNode.parentElement;h&&h.scrollIntoView({block:"nearest",inline:"nearest"})}}}),yield Y("content-area",null,t)}}function _s(e){let t=document.getSelection();if(!t||!t.anchorNode||!t.focusNode||!e.contains(t.anchorNode)||!e.contains(t.focusNode))return;let n=e.indexAt(t.anchorNode,t.anchorOffset),r=e.indexAt(t.focusNode,t.focusOffset);return n===r?{start:n,end:n,direction:"none"}:n<r?{start:n,end:r,direction:"forward"}:{start:r,end:n,direction:"backward"}}var Ri=Ps;function*Ai({source:e}){let t=new Un({value:e.endsWith(`
`)?e:e+`
`});this.addEventListener("statechange",n=>{n.stopPropagation(),this.refresh()});for({}of this)yield at("figure",{class:"example live",children:[S(Ri,{state:t,children:S("pre",{class:"example-source",contenteditable:"true",spellcheck:"false","aria-label":"Editable Sup example",children:S(ai,{source:t.value,diagnostics:Cn(t.value.replace(/\n$/,"")),keyOf:(n,r)=>t.keyer.keyAt(r)})})}),S(In,{source:t.value.replace(/\n$/,"")})]})}var Fe=document.getElementById("doc"),Li=Fe==null?void 0:Fe.getAttribute("data-page"),$i;Fe&&Li&&(Fe.innerHTML="",Er.render(S(ki,{slug:Li,using:{example:Ai}}),Fe),location.hash&&(($i=document.getElementById(location.hash.slice(1)))==null||$i.scrollIntoView()));
