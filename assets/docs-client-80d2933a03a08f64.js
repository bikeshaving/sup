function ei(e){return e!=null&&typeof e.addEventListener=="function"&&typeof e.removeEventListener=="function"&&typeof e.dispatchEvent=="function"}function Q(e,t,n){Object.defineProperty(e,t,{value:n,writable:!1,configurable:!0})}function Zn(e){return typeof e=="function"||e!==null&&typeof e=="object"&&typeof e.handleEvent=="function"}function Qn(e){return typeof e=="boolean"?{capture:e}:e??{}}var Ke=Symbol.for("CustomEventTarget.parent"),ce=Symbol.for("CustomEventTarget.listeners"),pe=Symbol.for("CustomEventTarget.delegates"),Kt=Symbol.for("CustomEventTarget.dispatchSelf"),Pe=class{constructor(t=null){this[Ke]=t,this[ce]=[],this[pe]=new Set}addEventListener(t,n,i){if(!Zn(n))return;let r=this[ce];i=Qn(i);let o;typeof n=="function"?o=n:o=l=>n.handleEvent(l);let s={type:t,listener:n,callback:o,options:i};if(i.once&&(s.callback=function(){let l=r.indexOf(s);return l!==-1&&r.splice(l,1),o.apply(this,arguments)}),!r.some(l=>s.type===l.type&&s.listener===l.listener&&!s.options.capture==!l.options.capture)){r.push(s);for(let l of this[pe])l.addEventListener(t,s.callback,s.options)}}removeEventListener(t,n,i){let r=this[ce];if(r==null||!Zn(n))return;let o=Qn(i),s=r.findIndex(a=>a.type===t&&a.listener===n&&!a.options.capture==!o.capture);if(s===-1)return;let l=r[s];r.splice(s,1);for(let a of this[pe])a.removeEventListener(l.type,l.callback,l.options)}dispatchEvent(t){let n=[];for(let l=this[Ke];l;l=l[Ke])n.push(l);let i=!1,r=!1,o=t.stopPropagation;Q(t,"stopPropagation",()=>(i=!0,o.call(t)));let s=t.stopImmediatePropagation;Q(t,"stopImmediatePropagation",()=>(r=!0,s.call(t))),Q(t,"target",this);try{Q(t,"eventPhase",1);for(let l=n.length-1;l>=0;l--){let a=n[l],c=a[ce];Q(t,"currentTarget",a);for(let d=0;d<c.length;d++){let u=c[d];if(u.type===t.type&&u.options.capture){try{u.callback.call(a,t)}catch(h){console.error(h)}if(r)return!0}}if(i)return!0}{if(Q(t,"eventPhase",2),Q(t,"currentTarget",this),this[Kt](t),r)return!0;let l=this[ce];for(let a=0;a<l.length;a++){let c=l[a];if(c.type===t.type){try{c.callback.call(this,t)}catch(d){console.error(d)}if(r)return!0}}if(i)return!0}if(t.bubbles){Q(t,"eventPhase",3);for(let l=0;l<n.length;l++){let a=n[l];Q(t,"currentTarget",a);let c=a[ce];for(let d=0;d<c.length;d++){let u=c[d];if(u.type===t.type&&!u.options.capture){try{u.callback.call(a,t)}catch(h){console.error(h)}if(r)return!0}}if(i)return!0}}}finally{return Q(t,"eventPhase",0),Q(t,"currentTarget",null),!t.defaultPrevented}}[Kt](t){}};Pe.dispatchEventOnSelf=Kt;function Vt(e,t,n=i=>e===i){for(let i=e;i&&n(i);i=i[Ke])for(let r=0;r<t.length;r++){let o=t[r];if(!(!ei(o)||i[pe].has(o))){i[pe].add(o);for(let s of i[ce])o.addEventListener(s.type,s.callback,s.options)}}}function ti(e,t,n=i=>e===i){for(let i=e;i&&n(i);i=i[Ke])for(let r=0;r<t.length;r++){let o=t[r];if(!(!ei(o)||!i[pe].has(o))){i[pe].delete(o);for(let s of i[ce])o.removeEventListener(s.type,s.callback,s.options)}}}function Xt(e){let t=e[ce],n=e[pe];for(let i=0;i<t.length;i++){let r=t[i];for(let o of n)o.removeEventListener(r.type,r.callback,r.options)}t.length=0,n.clear()}var Gs=typeof performance<"u"&&typeof performance.mark=="function",ni=!1;function oe(e){ni&&performance.mark("\u2699 "+e)}function G(e){if(ni){let t="\u2699 "+e;try{performance.measure(t,t)}catch{}performance.clearMarks(t)}}function Yt(e){return e===void 0?[]:Array.isArray(e)?e:[e]}function ge(e){return e.length===0?void 0:e.length===1?e[0]:e}function ii(e){return e==null?[]:Array.isArray(e)?e:typeof e=="string"||typeof e[Symbol.iterator]!="function"?[e]:[...e]}function ri(e){return e!=null&&typeof e.next=="function"}function L(e){return e!=null&&typeof e.then=="function"}function Dr(e){let t=new Set,n={deferreds:t,settled:!1};return Promise.resolve(e).then(i=>{for(let{resolve:r}of t)r(i);t.clear(),n.settled=!0},i=>{for(let{reject:r}of t)r(i);t.clear(),n.settled=!0}),n}var Jt=new WeakMap;function Ve(e){let t;return new Promise((i,r)=>{t={resolve:i,reject:r};for(let o of e){if(!L(o)){Promise.resolve(o).then(i,r);continue}let s=Jt.get(o);s===void 0?(s=Dr(o),s.deferreds.add(t),Jt.set(o,s)):s.settled?Promise.resolve(o).then(i,r):s.deferreds.add(t)}}).finally(()=>{for(let i of e)if(L(i)){let r=Jt.get(i);r&&r.deferreds.delete(t)}})}function D(e,...t){let n=Error.stackTraceLimit;Error.stackTraceLimit=50;let i=new Error(e);typeof Error.captureStackTrace=="function"&&Error.captureStackTrace(i,D),Error.stackTraceLimit=n,console.error(i,...t)}var se=()=>{};function $(e){return typeof e=="function"?e.name||"Anonymous":typeof e=="string"?e:e.description||"Anonymous"}var he="",I=Symbol.for("crank.Portal"),on=Symbol.for("crank.Copy"),me=Symbol.for("crank.Text"),wt=Symbol.for("crank.Raw"),fi=Symbol.for("crank.Element"),Ze=class{constructor(t,n){this.tag=t,this.props=n}};Ze.prototype.$$typeof=fi;function pi(e){return e!=null&&e.$$typeof===fi}var oi=["crank-","c-","$"],si=["key","ref","static","copy"];function Y(e,t,...n){t==null&&(t={}),"static"in t&&(D("The `static` prop is deprecated. Use `copy` instead."),t.copy=t.static,delete t.static);for(let i=0;i<oi.length;i++){let r=oi[i];for(let o=0;o<si.length;o++){let s=si[o],l=r+s;if(l in t){let a=s==="static"?"copy":s;D(`The \`${l}\` prop is deprecated. Use \`${a}\` instead.`),t[a]=t[l],delete t[l]}}}return n.length>1?t={...t,children:n}:n.length===1&&(t={...t,children:n[0]}),new Ze(e,t)}function Br(e){if(!pi(e))throw new TypeError(`Cannot clone non-element: ${String(e)}`);return new Ze(e.tag,{...e.props})}function sn(e){if(!(typeof e=="boolean"||e==null)){{if(typeof e=="string"||pi(e))return e;if(typeof e[Symbol.iterator]=="function")return Y(he,null,e)}return e.toString()}}var te=1,q=2,_e=4,Qe=8,A=16,Je=32,ee=64,li=128,F=256,P=512,ln=1024,Re=2048,Ae=4096,et=8192,de=16384,X=32768,je=65536,Xe=1<<17,bt=1<<18;function y(e,t){return!!(e.f&t)}function m(e,t,n=!0){n?e.f|=t:e.f&=~t}var le=class{constructor(t){this.f=0,this.el=t,this.ctx=void 0,this.children=void 0,this.fallback=void 0,this.value=void 0,this.oldProps=void 0,this.pendingDiff=void 0,this.onNextDiff=void 0,this.graveyard=void 0,this.lingerers=void 0}};function gi(e){let t=new le(e.el);return t.f=e.f,t.ctx=e.ctx,t.children=e.children,t.fallback=e.fallback,t.value=e.value,t.scope=e.scope,t.oldProps=e.oldProps,t.pendingDiff=e.pendingDiff,t.onNextDiff=e.onNextDiff,t.graveyard=e.graveyard,t.lingerers=e.lingerers,t}function R(e,t=!1,n){return y(e,ee)&&t?e.fallback?R(e.fallback,t,n):void 0:e.fallback&&!y(e,te)?e.fallback?R(e.fallback,t,n):e.fallback:e.el.tag===I?void 0:e.el.tag===he||typeof e.el.tag=="function"?(n!=null&&e.ctx&&(e.ctx.index=n),ge(ue(e,n))):e.value}function ue(e,t){let n=[],i=e.lingerers,r=e.children,o=Array.isArray(r),s=r===void 0?0:o?r.length:1,l=t;for(let a=0;a<s;a++){if(i!=null&&i[a]!=null){let d=i[a];for(let u of d){let h=R(u,!0,l);if(Array.isArray(h)){for(let f=0;f<h.length;f++)n.push(h[f]);l!=null&&(l+=h.length)}else h&&(n.push(h),l!=null&&l++)}}let c=o?r[a]:r;if(c){let d=R(c,!0,l);if(Array.isArray(d)){for(let u=0;u<d.length;u++)n.push(d[u]);l!=null&&(l+=d.length)}else d&&(n.push(d),l!=null&&l++)}}if(i!=null&&i.length>s)for(let a=s;a<i.length;a++){let c=i[a];if(c!=null)for(let d of c){let u=R(d,!0,l);if(Array.isArray(u)){for(let h=0;h<u.length;h++)n.push(u[h]);l!=null&&(l+=u.length)}else u&&(n.push(u),l!=null&&l++)}}return n}function Tt(e){let t,n;return{key:t,ref:t,copy:t,hydrate:t,children:t,...n}=e,n}var Wr={create(){throw new Error("adapter must implement create")},adopt(){throw new Error("adapter must implement adopt() for hydration")},scope:({scope:e})=>e,read:e=>e,text:({value:e})=>e,raw:({value:e})=>e,patch:se,arrange:se,remove:se,finalize:se},vt=class{constructor(t){this.cache=new WeakMap,this.adapter={...Wr,...t}}render(t,n,i){let r=ai(this,i,{children:t,root:n});return ci(this.adapter,n,r,t)}hydrate(t,n,i){let r=ai(this,i,{children:t,root:n,hydrate:!0});return ci(this.adapter,n,r,t)}};function ai(e,t,{children:n,root:i,hydrate:r}){let o,s=t&&t[O];typeof i=="object"&&i!==null&&(o=e.cache.get(i));let l=e.adapter;if(o===void 0)o=new le(Y(I,{children:n,root:i,hydrate:r})),o.value=i,o.ctx=s,o.scope=l.scope({tag:I,tagName:$(I),props:Tt(o.el.props),scope:void 0,root:i}),typeof i=="object"&&i!==null&&n!=null&&e.cache.set(i,o);else{if(o.ctx!==s)throw new Error("A previous call to render() was passed a different context");o.el=Y(I,{children:n,root:i,hydrate:r}),typeof i=="object"&&i!==null&&n==null&&e.cache.delete(i)}return o}function ci(e,t,n,i){let r="commit ("+$(n.el.tag)+")";oe("diff");let o=it(e,t,n,n.ctx,n.scope,n,i),s=[];return L(o)?o.then(()=>(G("diff"),oe(r),en(e,n,n,n.ctx,n.scope,t,0,s,void 0),G(r),s.length>0?Promise.all(s).then(()=>((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(ge(ue(n))))):((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(ge(ue(n)))))):(G("diff"),oe(r),en(e,n,n,n.ctx,n.scope,t,0,s,void 0),G(r),s.length>0?Promise.all(s).then(()=>((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(ge(ue(n))))):((typeof t!="object"||t===null)&&J(e,n,n.ctx,t,n,!1),e.read(ge(ue(n)))))}function Ur(e,t,n,i,r,o,s){let l=sn(s),a=o.children,c,d;if(typeof l=="object"){let u=!1,h=typeof a=="object"?a.el.props.key:void 0,f=l.props.key;if(h!==f&&(typeof a=="object"&&(c=c||[]).push(a),a=void 0),l.tag===on)u=!0;else if(typeof a=="object"&&a.el===l&&y(a,q))u=!0;else{if(a&&a.el.tag===l.tag)a.el=l,l.props.copy&&typeof l.props.copy!="string"&&(u=!0);else if(a){let p=!1;for(let w=a,g=a.fallback;g;w=g,g=g.fallback)if(g.el.tag===l.tag){let k=gi(g);m(k,ln),w.fallback=k;let T=a;a=g,a.el=l,a.fallback=T,m(a,te,!1),p=!0;break}if(!p){let w=a;a=new le(l),a.fallback=w}}else a=new le(l);u&&y(a,q)||l.tag===wt||l.tag===me||(l.tag===he?d=it(e,t,n,i,r,a,a.el.props.children):typeof l.tag=="function"?d=dn(e,t,n,i,r,a):d=mi(e,t,i,r,a))}typeof a=="object"&&(u?(m(a,_e),d=an(a)):m(a,_e,!1))}else typeof l=="string"?typeof a=="object"&&a.el.tag===me?a.el.props.value=l:(typeof a=="object"&&(c=c||[]).push(a),a=new le(Y(me,{value:l}))):(typeof a=="object"&&(c=c||[]).push(a),a=void 0);if(o.children=a,L(d)){let u=d.finally(()=>{if(m(o,te),c)if(o.graveyard)for(let p=0;p<c.length;p++)o.graveyard.push(c[p]);else o.graveyard=c}),h,f=o.pendingDiff=Ve([u,new Promise(p=>h=p)]);return o.onNextDiff&&o.onNextDiff(f),o.onNextDiff=h,f}else{if(m(o,te),c)if(o.graveyard)for(let u=0;u<c.length;u++)o.graveyard.push(c[u]);else o.graveyard=c;o.onNextDiff&&(o.onNextDiff(d),o.onNextDiff=void 0),o.pendingDiff=void 0}}function it(e,t,n,i,r,o,s){if(!Array.isArray(s)&&(typeof s!="object"||s===null||typeof s[Symbol.iterator]!="function")&&!Array.isArray(o.children))return Ur(e,t,n,i,r,o,s);let l=Yt(o.children),a=[],c=ii(s),d=[],u,h,f=!1,p=0,w=l.length,g;for(let k=0,T=c.length;k<T;k++){let b=p>=w?void 0:l[p],x=sn(c[k]);{let K=typeof b=="object"?b.el.props.key:void 0,U=typeof x=="object"?x.props.key:void 0;if(U!==void 0&&h&&h.has(U)&&(D(`Duplicate key found in <${$(o.el.tag)}>`,U),x=Br(x),U=x.props.key=void 0),K===U)u!==void 0&&U!==void 0&&u.delete(U),p++;else if(u=u||Fr(l,p),U===void 0){for(;b!==void 0&&K!==void 0;)p++,b=l[p],K=typeof b=="object"?b.el.props.key:void 0;p++}else b=u.get(U),b!==void 0&&u.delete(U),(h=h||new Set).add(U)}let V;if(typeof x=="object"){let K=!1;if(x.tag===on)K=!0;else if(typeof b=="object"&&b.el===x&&y(b,q))K=!0;else{if(b&&b.el.tag===x.tag)b.el=x,x.props.copy&&typeof x.props.copy!="string"&&(K=!0);else if(b){let U=!1;for(let Oe=b,re=b.fallback;re;Oe=re,re=re.fallback)if(re.el.tag===x.tag){let yt=gi(re);m(yt,ln),Oe.fallback=yt;let Ht=b;b=re,b.el=x,b.fallback=Ht,m(b,te,!1),U=!0;break}if(!U){let Oe=b;b=new le(x),b.fallback=Oe}}else b=new le(x);K&&y(b,q)||x.tag===wt||x.tag===me||(x.tag===he?V=it(e,t,n,i,r,b,b.el.props.children):typeof x.tag=="function"?V=dn(e,t,n,i,r,b):V=mi(e,t,i,r,b))}typeof b=="object"&&(K?(m(b,_e),V=an(b)):m(b,_e,!1)),L(V)&&(f=!0)}else typeof x=="string"?typeof b=="object"&&b.el.tag===me?b.el.props.value=x:(typeof b=="object"&&(g=g||[]).push(b),b=new le(Y(me,{value:x}))):(typeof b=="object"&&(g=g||[]).push(b),b=void 0);d[k]=V,a[k]=b}for(;p<w;p++){let k=l[p];typeof k=="object"&&(typeof k.el.props.key>"u"||!h||!h.has(k.el.props.key))&&(g=g||[]).push(k)}if(u!==void 0&&u.size>0){g=g||[];for(let k of u.values())g.push(k)}if(o.children=ge(a),f){let k=Promise.all(d).then(()=>{}).finally(()=>{if(m(o,te),g)if(o.graveyard)for(let x=0;x<g.length;x++)o.graveyard.push(g[x]);else o.graveyard=g}),T,b=o.pendingDiff=Ve([k,new Promise(x=>T=x)]);return o.onNextDiff&&o.onNextDiff(b),o.onNextDiff=T,b}else{if(m(o,te),g)if(o.graveyard)for(let k=0;k<g.length;k++)o.graveyard.push(g[k]);else o.graveyard=g;o.onNextDiff&&(o.onNextDiff(d),o.onNextDiff=void 0),o.pendingDiff=void 0}}function an(e){if(e.ctx&&e.ctx.inflight)return e.ctx.inflight[1];if(e.pendingDiff)return e.pendingDiff}function Fr(e,t){let n=new Map;for(let i=t;i<e.length;i++){let r=e[i];typeof r=="object"&&typeof r.el.props.key<"u"&&n.set(r.el.props.key,r)}return n}function mi(e,t,n,i,r){let o=r.el,s=o.tag;return o.tag===I&&(t=r.value=o.props.root),y(r,q)?i=r.scope:i=r.scope=e.scope({tag:s,tagName:$(s),props:o.props,scope:i,root:t}),it(e,t,r,n,i,r,r.el.props.children)}function en(e,t,n,i,r,o,s,l,a){if(y(n,_e)&&y(n,q))return R(n);let c=n.el,d=c.tag;(typeof d=="function"||d===he||d===I||d===wt||d===me)&&(typeof c.props.copy=="string"&&D(`String copy prop ignored for <${$(d)}>. Use booleans instead.`),typeof c.props.hydrate=="string"&&D(`String hydrate prop ignored for <${$(d)}>. Use booleans instead.`));let u,h;return a&&c.props.hydrate!=null&&!c.props.hydrate&&typeof c.props.hydrate!="string"&&(h=a,a=void 0),typeof d=="function"?(n.ctx.index=s,u=Le(n.ctx,l,a)):(d===he?u=cn(e,t,i,r,o,n,s,l,a):d===me?u=Hr(e,n,c,r,a,o):d===wt?u=zr(e,t,n,r,a,o):u=Gr(e,n,i,o,l,a),n.fallback&&(J(e,t,i,o,n.fallback,!1),n.fallback=void 0)),h&&h.splice(0,u==null?0:Array.isArray(u)?u.length:1),y(n,q)||(m(n,q),typeof d!="function"&&d!==he&&d!==I&&typeof c.props.ref=="function"&&c.props.ref(e.read(u))),u}function cn(e,t,n,i,r,o,s,l,a){let c=[],d=o.children,u=Array.isArray(d),h=d===void 0?0:u?d.length:1;for(let f=0;f<h;f++){let p=u?d[f]:d,w,g=!1;for(;p&&(!y(p,te)&&p.fallback||y(p,ee));){if(y(p,ee)&&p.ctx.schedule&&((w=w||[]).push(p.ctx.schedule.promise),g=!0),!y(p,te)&&y(p,q))for(let k of ue(p))e.remove({node:k,parentNode:t.value,isNested:!1,root:r});if(p=p.fallback,w&&g&&p){if(y(p,te))w=void 0;else{let k=an(p);w.push(k)}y(p,li)?g=!0:(m(p,li,!0),g=!1)}}if(w&&w.length>1&&l.push(Ve(w)),p){let k=en(e,t,p,n,i,r,s,l,a);if(Array.isArray(k)){for(let T=0;T<k.length;T++)c.push(k[T]);s+=k.length}else k&&(c.push(k),s++)}}if(o.graveyard){for(let f=0;f<o.graveyard.length;f++){let p=o.graveyard[f];J(e,t,n,r,p,!1)}o.graveyard=void 0}return o.lingerers&&(c=ue(o)),c}function Hr(e,t,n,i,r,o){let s=e.text({value:n.props.value,scope:i,oldNode:t.value,hydrationNodes:r,root:o});return t.value=s,s}function zr(e,t,n,i,r,o){if(!n.oldProps||n.oldProps.value!==n.el.props.value){let s=Yt(n.value);for(let l=0;l<s.length;l++){let a=s[l];e.remove({node:a,parentNode:t.value,isNested:!1,root:o})}n.value=e.raw({value:n.el.props.value,scope:i,hydrationNodes:r,root:o})}return n.oldProps=Tt(n.el.props),n.value}function Gr(e,t,n,i,r,o){if(y(t,_e)&&y(t,q))return R(t);let s=t.el.tag,l=Tt(t.el.props),a=t.oldProps,c=t.value,d,u=!1;if(a){for(let g in l)l[g]===on&&(l[g]=a[g],(d=d||new Set).add(g));if(typeof t.el.props.copy=="string"){let g=new Et("copy",t.el.props.copy);if(g.include)for(let k of g.props)k in a&&(l[k]=a[k],(d=d||new Set).add(k));else for(let k in a)g.props.has(k)||(l[k]=a[k],(d=d||new Set).add(k));u=g.includes("children")}}let h=t.scope,f,p,w;if(!y(t,q))if(s===I){if(t.el.props.hydrate&&typeof t.el.props.hydrate!="string"&&(f=e.adopt({tag:s,tagName:$(s),node:c,props:l,scope:h,root:i}),f))for(let g=0;g<f.length;g++)e.remove({node:f[g],parentNode:c,isNested:!1,root:i})}else{if(!c&&o){let g=o.shift();if(typeof t.el.props.hydrate=="string")if(w=new Et("hydration",t.el.props.hydrate),w.include){p=new Set(Object.keys(l));for(let k of w.props)p.delete(k)}else p=w.props;if(f=e.adopt({tag:s,tagName:$(s),node:g,props:l,scope:h,root:i}),f){c=g;for(let k=0;k<f.length;k++)e.remove({node:f[k],parentNode:c,isNested:!1,root:i})}}c||(c=e.create({tag:s,tagName:$(s),props:l,scope:h,root:i})),t.value=c}if(s!==I&&e.patch({tag:s,tagName:$(s),node:c,props:l,oldProps:a,scope:h,root:i,copyProps:d,isHydrating:!!f,quietProps:p}),!u){let g=cn(e,t,n,h,s===I?c:i,t,0,r,w&&!w.includes("children")?void 0:f);e.arrange({tag:s,tagName:$(s),node:c,props:l,children:g,oldProps:a,scope:h,root:i})}if(t.oldProps=l,s===I){bi(e,t.value);return}return c}var Et=class{constructor(t,n){this.include=!0,this.props=new Set;let i=!0,r=!0,o=n.split(/[,\s]+/);for(let s=0;s<o.length;s++){let l=o[s].trim();if(l)l.startsWith("!")?(i=!1,this.props.add(l.slice(1))):(r=!1,this.props.add(l));else continue}!r&&!i?(D(`Invalid ${t} prop "${n}".
Use prop or !prop but not both.`),this.include=!0,this.props.clear()):this.include=i}includes(t){return this.include?this.props.has(t):!this.props.has(t)}};function qr(e,t){for(let n=t;n!==void 0;n=n.parent)if(n===e)return!0;return!1}var yi={};function bi(e,t,n){t!=null&&e.finalize(t),(typeof t!="object"||t===null)&&(t=yi);let i=Ye.get(t);if(i){let r=new Map;for(let[o,s]of i)(y(o.ret,ee)||n&&!qr(n,o))&&(i.delete(o),r.set(o,s));r.size?Ye.set(t,r):Ye.delete(t);for(let[o,s]of i){let l=e.read(R(o.ret));for(let a of s)a(l)}}}function J(e,t,n,i,r,o){if(r.fallback&&(J(e,t,n,i,r.fallback,o),r.fallback=void 0),!y(r,ln)){if(r.lingerers){for(let s=0;s<r.lingerers.length;s++){let l=r.lingerers[s];if(l)for(let a of l)J(e,t,n,i,a,o)}r.lingerers=void 0}typeof r.el.tag=="function"?Vr(r.ctx,o):r.el.tag===he?kt(e,t,n,i,r,o):r.el.tag===I?(kt(e,r,n,r.value,r,!1),r.value!=null&&e.finalize(r.value)):(kt(e,r,n,i,r,!0),y(r,q)&&(n&&ti(n.ctx,[r.value],s=>s[O].host===t),e.remove({node:r.value,parentNode:t.value,isNested:o,root:i})))}}function kt(e,t,n,i,r,o){if(r.graveyard){for(let l=0;l<r.graveyard.length;l++){let a=r.graveyard[l];J(e,t,n,i,a,o)}r.graveyard=void 0}let s=r.children;if(Array.isArray(s))for(let l=0;l<s.length;l++){let a=s[l];typeof a=="object"&&J(e,t,n,i,a,o)}else s!==void 0&&J(e,t,n,i,s,o)}var Zt=new WeakMap,St=new WeakMap,xt=new WeakMap,Ye=new WeakMap,tn=class{constructor(t,n,i,r,o,s){this.adapter=t,this.root=n,this.host=i,this.parent=r,this.ctx=new nn(this),this.scope=o,this.ret=s,this.iterator=void 0,this.inflight=void 0,this.enqueued=void 0,this.onPropsProvided=void 0,this.onPropsRequested=void 0,this.pull=void 0,this.index=0,this.schedule=void 0}},O=Symbol.for("crank.ContextState"),nn=class extends Pe{constructor(t){super(t.parent?t.parent.ctx:null),this[O]=t}get props(){return this[O].ret.el.props}get value(){return console.warn("Context.value is deprecated."),this[O].adapter.read(R(this[O].ret))}get isExecuting(){return y(this[O].ret,A)}get isUnmounted(){return y(this[O].ret,F)}*[Symbol.iterator](){let t=this[O];m(t.ret,et);try{for(;!y(t.ret,F)&&!y(t.ret,P);){if(y(t.ret,X))throw new Error(`<${$(t.ret.el.tag)}> context iterated twice without a yield`);m(t.ret,X),yield t.ret.el.props}}finally{m(t.ret,et,!1)}}async*[Symbol.asyncIterator](){let t=this[O];m(t.ret,de);try{for(;!y(t.ret,F)&&!y(t.ret,P);){if(y(t.ret,X))throw new Error(`<${$(t.ret.el.tag)}> context iterated twice without a yield`);if(m(t.ret,X),y(t.ret,je))m(t.ret,je,!1),yield t.ret.el.props;else{let n=await new Promise(i=>t.onPropsProvided=i);if(y(t.ret,F)||y(t.ret,P))break;yield n}t.onPropsRequested&&(t.onPropsRequested(),t.onPropsRequested=void 0)}}finally{m(t.ret,de,!1),t.onPropsRequested&&(t.onPropsRequested(),t.onPropsRequested=void 0)}}refresh(t){let n=this[O];if(y(n.ret,F))return D(`Component <${$(n.ret.el.tag)}> is unmounted. Check the isUnmounted property if necessary.`),n.adapter.read(R(n.ret));if(y(n.ret,A))return D(`Component <${$(n.ret.el.tag)}> is already executing Check the isExecuting property if necessary.`),n.adapter.read(R(n.ret));if(t){let s=t();if(L(s))return Promise.resolve(s).then(()=>y(n.ret,F)?n.adapter.read(R(n.ret)):this.refresh())}y(n.ret,ee)&&m(n.ret,Xe);let i="commit ("+$(n.ret.el.tag)+")",r,o=[];try{if(m(n.ret,Je),n.inflight&&m(n.ret,bt),r=ki(n),L(r))return r.then(()=>{oe(i);let l=Le(n,o);return G(i),n.adapter.read(l)}).then(l=>o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):l).catch(l=>{let a=nt(n,l,o);return a?a.then(()=>o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):n.adapter.read(R(n.ret))):o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):n.adapter.read(R(n.ret))}).finally(()=>m(n.ret,Je,!1));oe(i);let s=n.adapter.read(Le(n,o));return G(i),o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):s}catch(s){let l=nt(n,s,o);return l?l.then(()=>{if(o.length)return Promise.all(o).then(()=>n.adapter.read(R(n.ret)))}).then(()=>n.adapter.read(R(n.ret))):o.length?Promise.all(o).then(()=>n.adapter.read(R(n.ret))):n.adapter.read(R(n.ret))}finally{L(r)||m(n.ret,Je,!1)}}schedule(t){if(!t)return new Promise(r=>this.schedule(r));let n=this[O],i=St.get(n);i||(i=new Set,St.set(n,i)),i.add(t)}after(t){if(!t)return new Promise(s=>this.after(s));let n=this[O],i=n.root||yi,r=Ye.get(i);r||(r=new Map,Ye.set(i,r));let o=r.get(n);o||(o=new Set,r.set(n,o)),o.add(t)}flush(t){D("Context.flush() method has been renamed to after()"),this.after(t)}cleanup(t){if(!t)return new Promise(r=>this.cleanup(r));let n=this[O];if(y(n.ret,F)){let r=n.adapter.read(R(n.ret));t(r);return}let i=xt.get(n);i||(i=new Set,xt.set(n,i)),i.add(t)}consume(t){for(let n=this[O].parent;n!==void 0;n=n.parent){let i=Zt.get(n);if(i&&i.has(t))return i.get(t)}}provide(t,n){let i=this[O],r=Zt.get(i);r||(r=new Map,Zt.set(i,r)),r.set(t,n)}[Pe.dispatchEventOnSelf](t){let n=this[O],i=n.ret.el.props["on"+t.type];if(typeof i=="function")i(t);else for(let r in n.ret.el.props)r.toLowerCase()==="on"+t.type.toLowerCase()&&(i=n.ret.el.props[r],typeof i=="function"&&i(t))}};function dn(e,t,n,i,r,o){let s;if(o.ctx){if(s=o.ctx,y(s.ret,A)){D(`Component <${$(s.ret.el.tag)}> is already executing`);return}else if(s.schedule)return s.schedule.promise.then(()=>dn(e,t,n,i,r,o))}else s=o.ctx=new tn(e,t,n,i,r,o);return m(s.ret,Qe),ki(s)}function Te(e,t,n){if(y(e.ret,F)||y(e.ret,P))return;t===void 0&&D(`Component <${$(e.ret.el.tag)}> has ${n?"yielded":"returned"} undefined. If this was intentional, ${n?"yield":"return"} null instead.`);let i;try{m(e.ret,A),i=it(e.adapter,e.root,e.host,e,e.scope,e.ret,sn(t)),i&&(i=i.catch(r=>rn(e,r)))}catch(r){i=rn(e,r)}finally{m(e.ret,A,!1)}return i}function ki(e){if(e.inflight){if(!e.enqueued){let t;e.enqueued=[new Promise(n=>t=n).finally(()=>di(e)),e.inflight[0].finally(()=>{let[n,i]=ui(e);return t(n),i})]}}else{let[t,n]=ui(e);return t&&(e.inflight=[t.finally(()=>di(e)),n]),n}return e.enqueued[1]}function di(e){e.inflight=e.enqueued,e.enqueued=void 0}function ui(e){if(y(e.ret,F))return[void 0,void 0];let t=e.ret,n=!e.iterator,i=$(t.el.tag);if(m(e.ret,bt,!1),n){m(e.ret,A),Xt(e.ctx);let o;try{oe(i),o=t.el.tag.call(e.ctx,t.el.props,e.ctx)}catch(s){throw m(e.ret,P),s}finally{m(e.ret,A,!1)}if(ri(o))e.iterator=o;else if(L(o)){let s=o instanceof Promise?o:Promise.resolve(o);return s.then(()=>G(i),()=>G(i)),[s.catch(se),s.then(l=>Te(e,l,!1),l=>{throw m(e.ret,P),l})]}else return G(i),[void 0,Te(e,o,!1)]}let r;if(n){try{m(e.ret,A),oe(i),r=e.iterator.next()}catch(o){throw m(e.ret,P),o}finally{m(e.ret,A,!1)}L(r)?m(e.ret,Ae):m(e.ret,Re)}if(y(e.ret,Re)){if(n)G(i);else try{m(e.ret,A);let l=e.adapter.read(R(e.ret));oe(i),r=e.iterator.next(l),G(i)}catch(l){throw m(e.ret,P),l}finally{m(e.ret,A,!1)}if(L(r))throw new Error("Mixed generator component");y(e.ret,et)&&!y(e.ret,X)&&!y(e.ret,F)&&!y(e.ret,Xe)&&D(`Component <${$(e.ret.el.tag)}> yielded/returned more than once in for...of loop`),m(e.ret,X,!1),m(e.ret,Xe,!1),r.done&&(m(e.ret,Re,!1),e.iterator=void 0);let o=Te(e,r.value,!r.done);return[L(o)?o.catch(se):void 0,o]}else{if(y(e.ret,de))return G(i),hi(e,r),[tt(e),e.pull&&e.pull.diff];{if(tt(e),!n)try{m(e.ret,A);let a=e.adapter.read(R(e.ret));oe(i),r=e.iterator.next(a)}catch(a){throw m(e.ret,P),a}finally{m(e.ret,A,!1)}if(!L(r))throw new Error("Mixed generator component");r.then(()=>G(i),()=>G(i));let o,s=r.then(a=>(y(e.ret,de)?hi(e,a):y(e.ret,et)&&!y(e.ret,X)&&!y(e.ret,F)&&!y(e.ret,Xe)&&D(`Component <${$(e.ret.el.tag)}> yielded/returned more than once in for...of loop`),m(e.ret,X,!1),m(e.ret,Xe,!1),a.done&&(m(e.ret,Ae,!1),e.iterator=void 0),y(e.ret,bt)&&!a.done?(m(e.ret,bt,!1),e.enqueued?e.enqueued[1]:void 0):o=Te(e,a.value,!a.done)),a=>{throw m(e.ret,P),a});return[r.then(()=>o,()=>{}).catch(se),s]}}}function tt(e){if(e.onPropsProvided)e.onPropsProvided(e.ret.el.props),e.onPropsProvided=void 0,m(e.ret,je,!1);else if(m(e.ret,je),y(e.ret,de))return new Promise(t=>e.onPropsRequested=t);return e.pull&&e.pull.iterationP&&e.pull.iterationP.then(se,se)}async function hi(e,t){if(!t||e.pull)return;e.pull={iterationP:void 0,diff:void 0,onChildError:void 0};let n=!1;try{let i;for(;!n;){L(t)&&(e.pull.iterationP=t);let r;e.pull.diff=new Promise(a=>r=a).then(()=>{y(e.ret,Qe)||y(e.ret,Je)||Le(e,[])},a=>{if(!(y(e.ret,Qe)||y(e.ret,Je))||!y(e.ret,X))return nt(e,a,[]);throw a});let o;try{o=await t}catch(a){n=!0,m(e.ret,P),m(e.ret,X,!1),r(Promise.reject(a));break}let s;{let a=!0,c=new Promise((d,u)=>{e.ctx.schedule(d),e.pull.onChildError=h=>{if(u(h),a)return i=h,tt(e),e.pull.diff}});c.catch(se),s=Object.create(c),s.then=function(d,u){return a=!1,c.then(d,u)},s.catch=function(d){return a=!1,c.catch(d)}}if(i!=null)try{if(m(e.ret,A),typeof e.iterator.throw!="function")throw i;o=await e.iterator.throw(i)}catch(a){n=!0,m(e.ret,P),m(e.ret,X,!1),r(Promise.reject(a));break}finally{i=void 0,m(e.ret,A,!1)}y(e.ret,de)||m(e.ret,je,!1),n=!!o.done;let l;try{L(t)?!y(e.ret,X)&&y(e.ret,je)&&y(e.ret,de)?l=void 0:l=Te(e,o.value,!o.done):l=void 0}catch(a){r(Promise.reject(a))}finally{r(l),m(e.ret,X,!1)}if(y(e.ret,F)){for(;(!o||!o.done)&&e.iterator&&y(e.ret,de);)try{m(e.ret,A),o=await e.iterator.next(s)}catch(a){throw m(e.ret,P),a}finally{m(e.ret,A,!1)}if((!o||!o.done)&&e.iterator&&typeof e.iterator.return=="function")try{m(e.ret,A),await e.iterator.return()}catch(a){throw m(e.ret,P),a}finally{m(e.ret,A,!1)}break}else if(y(e.ret,de)){if(!o.done)try{m(e.ret,A),t=e.iterator.next(s)}finally{m(e.ret,A,!1)}}else break}}finally{n&&(m(e.ret,Ae,!1),e.iterator=void 0),e.pull=void 0}}function Le(e,t,n){if(e.schedule)return e.schedule.promise.then(()=>{Le(e,[]),Qt(e)}),R(e.ret);let i=cn(e.adapter,e.host,e,e.scope,e.root,e.ret,e.index,t,n);if(y(e.ret,F))return;Vt(e.ctx,i);let r=y(e.ret,ee),o,s=St.get(e);if(s){St.delete(e),m(e.ret,ee);let l=e.adapter.read(ge(i));for(let a of s){let c=a(l);L(c)&&(o=o||[]).push(c)}if(o&&!y(e.ret,q)){let a=Promise.all(o).then(()=>{m(e.ret,ee,r),Qt(e),e.ret.fallback&&J(e.adapter,e.host,e.parent,e.root,e.ret.fallback,!1),e.ret.fallback=void 0}),c,d=Ve([a,new Promise(u=>c=u)]).finally(()=>{e.schedule=void 0});e.schedule={promise:d,onAbort:c},t.push(d)}else m(e.ret,ee,r)}else m(e.ret,ee,r);return y(e.ret,ee)||(y(e.ret,Qe)||Qt(e),e.ret.fallback&&J(e.adapter,e.host,e.parent,e.root,e.ret.fallback,!1),e.ret.fallback=void 0,m(e.ret,Qe,!1)),m(e.ret,q),R(e.ret,!0)}function Kr(e,t){let n=[t];for(;n.length>0;){let i=n.pop();if(i===e)return!0;let r=i!==t&&(typeof i.el.tag=="string"&&i.el.tag!==he||i.el.tag===I);if(i.children&&!r)if(Array.isArray(i.children))for(let o of i.children)o&&n.push(o);else n.push(i.children);i.fallback&&!y(i,te)&&n.push(i.fallback)}return!1}function Qt(e){let t=ue(e.ret,e.index);Vt(e.ctx,t,s=>s[O].host===e.host);let n=e.host,i=e.ret;if(!Kr(i,n)||!y(n,q))return;let r=Tt(n.el.props),o=ue(n,0);e.adapter.arrange({tag:n.el.tag,tagName:$(n.el.tag),node:n.value,props:r,oldProps:r,children:o,scope:n.scope,root:e.root}),bi(e.adapter,e.root,e)}async function Vr(e,t){if(y(e.ret,F))return;let n,i=xt.get(e);if(i){let o=e.adapter.read(R(e.ret));xt.delete(e);for(let s of i){let l=s(o);L(l)&&(n=n||[]).push(l)}}let r=!1;if(!t&&n){r=!0;let o=e.index,s=e.host.lingerers||(e.host.lingerers=[]),l=s[o];l==null&&(l=new Set,s[o]=l),l.add(e.ret),await Promise.all(n),l.delete(e.ret),l.size===0&&(s[o]=void 0),s.some(Boolean)||(e.host.lingerers=void 0)}if(!y(e.ret,F)&&(m(e.ret,F),e.schedule&&(e.schedule.onAbort(),e.schedule=void 0),Xt(e.ctx),kt(e.adapter,e.host,e,e.root,e.ret,t),r&&e.root!=null&&e.adapter.finalize(e.root),e.iterator)){if(e.pull){tt(e);return}e.inflight&&await e.inflight[1];let o;if(y(e.ret,et))try{m(e.ret,A);let s=e.adapter.read(R(e.ret)),l=e.iterator.next(s);if(L(l)){if(!y(e.ret,Ae))throw new Error("Mixed generator component");o=await l}else{if(!y(e.ret,Re))throw new Error("Mixed generator component");o=l}}catch(s){throw m(e.ret,P),s}finally{m(e.ret,A,!1)}if((!o||!o.done)&&e.iterator&&typeof e.iterator.return=="function")try{m(e.ret,A);let s=e.iterator.return();if(L(s)){if(!y(e.ret,Ae))throw new Error("Mixed generator component");o=await s}else{if(!y(e.ret,Re))throw new Error("Mixed generator component");o=s}}catch(s){throw m(e.ret,P),s}finally{m(e.ret,A,!1)}}}function rn(e,t){if(!e.iterator)throw t;if(e.pull)return e.pull.onChildError(t),e.pull.diff;if(!e.iterator.throw)throw t;tt(e);let n;try{m(e.ret,A),n=e.iterator.throw(t)}catch(i){throw m(e.ret,P),i}finally{m(e.ret,A,!1)}return L(n)?n.then(i=>(i.done&&(m(e.ret,Re,!1),m(e.ret,Ae,!1),e.iterator=void 0),Te(e,i.value,!i.done)),i=>{throw m(e.ret,P),i}):(n.done&&(m(e.ret,Re,!1),m(e.ret,Ae,!1),e.iterator=void 0),Te(e,n.value,!n.done))}function nt(e,t,n){let i=e.parent;if(!i)throw t;let r;try{r=rn(i,t)}catch(o){return nt(i,o,n)}if(L(r))return r.then(()=>{Le(i,n)},o=>nt(i,o,n));Le(i,n)}function un(e){return e.startsWith("--")?e:/^[A-Z]/.test(e)?`-${e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`).slice(1)}`:e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`)}var Xr=new Set(["animation-iteration-count","aspect-ratio","border-image-outset","border-image-slice","border-image-width","box-flex","box-flex-group","box-ordinal-group","column-count","columns","flex","flex-grow","flex-positive","flex-shrink","flex-negative","flex-order","fill-opacity","flood-opacity","font-weight","grid-area","grid-column","grid-column-end","grid-column-span","grid-column-start","grid-row","grid-row-end","grid-row-span","grid-row-start","line-clamp","line-height","opacity","order","orphans","scale","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-miterlimit","stroke-opacity","stroke-width","tab-size","widows","z-index","zoom"]),Jr=/^-(?:webkit|moz|ms|o)-/;function wi(e,t){return typeof t=="number"?e.startsWith("--")||Xr.has(e.replace(Jr,""))?String(t):`${t}px`:String(t)}var hn={accentHeight:"accent-height",alignmentBaseline:"alignment-baseline",arabicForm:"arabic-form",baselineShift:"baseline-shift",capHeight:"cap-height",clipPath:"clip-path",clipRule:"clip-rule",colorInterpolation:"color-interpolation",colorInterpolationFilters:"color-interpolation-filters",colorProfile:"color-profile",colorRendering:"color-rendering",dominantBaseline:"dominant-baseline",enableBackground:"enable-background",fillOpacity:"fill-opacity",fillRule:"fill-rule",floodColor:"flood-color",floodOpacity:"flood-opacity",fontFamily:"font-family",fontSize:"font-size",fontSizeAdjust:"font-size-adjust",fontStretch:"font-stretch",fontStyle:"font-style",fontVariant:"font-variant",fontWeight:"font-weight",glyphName:"glyph-name",glyphOrientationHorizontal:"glyph-orientation-horizontal",glyphOrientationVertical:"glyph-orientation-vertical",horizAdvX:"horiz-adv-x",horizOriginX:"horiz-origin-x",imageRendering:"image-rendering",letterSpacing:"letter-spacing",lightingColor:"lighting-color",markerEnd:"marker-end",markerMid:"marker-mid",markerStart:"marker-start",overlinePosition:"overline-position",overlineThickness:"overline-thickness",paintOrder:"paint-order",pointerEvents:"pointer-events",renderingIntent:"rendering-intent",shapeRendering:"shape-rendering",stopColor:"stop-color",stopOpacity:"stop-opacity",strikethroughPosition:"strikethrough-position",strikethroughThickness:"strikethrough-thickness",strokeDasharray:"stroke-dasharray",strokeDashoffset:"stroke-dashoffset",strokeLinecap:"stroke-linecap",strokeLinejoin:"stroke-linejoin",strokeMiterlimit:"stroke-miterlimit",strokeOpacity:"stroke-opacity",strokeWidth:"stroke-width",textAnchor:"text-anchor",textDecoration:"text-decoration",textRendering:"text-rendering",transformOrigin:"transform-origin",underlinePosition:"underline-position",underlineThickness:"underline-thickness",unicodeBidi:"unicode-bidi",unicodeRange:"unicode-range",unitsPerEm:"units-per-em",vAlphabetic:"v-alphabetic",vHanging:"v-hanging",vIdeographic:"v-ideographic",vMathematical:"v-mathematical",vectorEffect:"vector-effect",vertAdvY:"vert-adv-y",vertOriginX:"vert-origin-x",vertOriginY:"vert-origin-y",wordSpacing:"word-spacing",writingMode:"writing-mode",xHeight:"x-height",xlinkActuate:"xlink:actuate",xlinkArcrole:"xlink:arcrole",xlinkHref:"xlink:href",xlinkRole:"xlink:role",xlinkShow:"xlink:show",xlinkTitle:"xlink:title",xlinkType:"xlink:type",xmlBase:"xml:base",xmlLang:"xml:lang",xmlSpace:"xml:space",xmlnsXlink:"xmlns:xlink"};var $e="http://www.w3.org/2000/svg",rt="http://www.w3.org/1998/Math/MathML",At=1,Yr=3,Zr=9;function Rt(e){return e&&e.ownerDocument?e.ownerDocument:e&&e.nodeType===Zr?e:document}var vi=new WeakMap;function Qr(e,t){if(Object.prototype.hasOwnProperty.call(e,t)){let s=Object.getOwnPropertyDescriptor(e,t);return s!=null&&(s.writable===!0||s.set!==void 0)}let n=e.constructor,i=vi.get(n);if(i!==void 0){let s=i.get(t);if(s!==void 0)return s}let r=Object.getPrototypeOf(e);for(;r!==null&&!Object.prototype.hasOwnProperty.call(r,t);)r=Object.getPrototypeOf(r);let o=!1;if(r!==null){let s=Object.getOwnPropertyDescriptor(r,t);o=s!=null&&(s.writable===!0||s.set!==void 0)}return i===void 0&&(i=new Map,vi.set(n,i)),i.set(t,o),o}function H(e,t,n,i,r,o){let s=e,l=o||e;if(!t||!t.has(s))if(n===null||n===!1)console.warn(`Expected "${l}" to be missing but found ${JSON.stringify(i)} while hydrating:`,r);else if(n===!0||n==="")console.warn(`Expected "${l}" to be ${n===!0?"present":'""'} but found ${JSON.stringify(i)} while hydrating:`,r);else{let a=r.ownerDocument.defaultView;if(a&&a.location){let c=a.location.origin;if(new URL(n,c).href===new URL(i,c).href)return}console.warn(`Expected "${l}" to be ${JSON.stringify(n)} but found ${JSON.stringify(i)} while hydrating:`,r)}}function Ei(e,t,n,i,r,o,s,l,a,c){if(l!=null&&l.has(t))return;let d=t.indexOf(":");if(d!==-1){let[u,h]=[t.slice(0,d),t.slice(d+1)];switch(u){case"prop":e[h]=n;return;case"attr":if(n==null||n===!1){c&&e.hasAttribute(h)&&H(t,a,n,e.getAttribute(h),e),e.removeAttribute(h);return}else if(n===!0){c&&!e.hasAttribute(h)&&H(t,a,n,null,e),e.setAttribute(h,"");return}typeof n!="string"&&(n=String(n)),c&&e.getAttribute(h)!==n&&H(t,a,n,e.getAttribute(h),e),e.setAttribute(h,n);return}}switch(t){case"style":{let u=e.style;if(n==null||n===!1)c&&u.cssText!==""&&H(t,a,n,u.cssText,e),e.removeAttribute("style");else if(n===!0)c&&u.cssText!==""&&H(t,a,"",u.cssText,e),e.setAttribute("style","");else if(typeof n=="string")u.cssText!==n&&(u.cssText=n);else{if(typeof i=="string"&&(u.cssText=""),i)for(let h in i){if(n&&h in n)continue;let f=un(h);c&&u.getPropertyValue(f)!==""&&H(t,a,null,u.getPropertyValue(f),e,`style.${h}`),u.removeProperty(f)}if(n)for(let h in n){let f=un(h),p=n[h];if(p==null)c&&u.getPropertyValue(f)!==""&&H(t,a,null,u.getPropertyValue(f),e,`style.${h}`),u.removeProperty(f);else{let w=wi(f,p);u.getPropertyValue(f)!==w&&u.setProperty(f,w)}}}break}case"class":case"className":if(t==="className"&&"class"in r)break;if(n===!0)c&&e.getAttribute("class")!==""&&H(t,a,"",e.getAttribute("class"),e),e.setAttribute("class","");else if(n==null)c&&e.hasAttribute("class")&&H(t,a,n,e.getAttribute("class"),e),e.removeAttribute("class");else if(typeof n=="object"){typeof i=="string"&&e.setAttribute("class","");let u=!1,h=c?new Set(Array.from(e.classList)):void 0,f=c?e.getAttribute("class"):void 0;if(i)for(let p in i){if(n&&n[p])continue;let w=p.split(/\s+/).filter(Boolean);e.classList.remove(...w)}if(n)for(let p in n){if(!n[p])continue;let w=p.split(/\s+/).filter(Boolean);e.classList.add(...w);for(let g of w)h&&h.has(g)?h.delete(g):c&&(u=!0)}(u||h&&h.size>0)&&H(t,a,Object.keys(n).filter(p=>n[p]).join(" "),f||"",e)}else!o&&!s?e.className!==n&&(c&&H(t,a,n,e.className,e),e.className=n):e.getAttribute("class")!==n&&(c&&H(t,a,n,e.getAttribute("class"),e),e.setAttribute("class",n));break;case"innerHTML":n!==i&&(c&&H(t,a,n,e.innerHTML,e),e.innerHTML=n);break;case"dangerouslySetInnerHTML":{let u=n&&typeof n=="object"&&"__html"in n?n.__html??"":"",h=i&&typeof i=="object"&&"__html"in i?i.__html??"":"";u!==h&&(e.innerHTML=u);break}case"htmlFor":if("for"in r)break;n==null||n===!1?e.removeAttribute("for"):e.setAttribute("for",String(n===!0?"":n));break;default:{if(t[0]==="o"&&t[1]==="n"&&t[2]===t[2].toUpperCase()&&typeof n=="function"&&(t=t.toLowerCase()),o&&t in hn&&(t=hn[t]),t in e&&!(typeof n=="string"&&typeof e[t]=="boolean")&&Qr(e,t)){let u=e[t],h=n;if((t==="src"||t==="href")&&typeof n=="string"&&typeof u=="string")try{h=new URL(n,e.baseURI).href}catch{}(h!==u||i===void 0)&&(c&&typeof e[t]=="string"&&e[t]!==n&&H(t,a,n,e[t],e),e[t]=n);return}if(n===!0)n="";else if(n==null||n===!1){c&&e.hasAttribute(t)&&H(t,a,n,e.getAttribute(t),e),e.removeAttribute(t);return}else typeof n!="string"&&(n=String(n));e.getAttribute(t)!==n&&(c&&H(t,a,n,e.getAttribute(t),e),e.setAttribute(t,n))}}}var eo={scope({scope:e,tag:t,props:n,root:i}){switch(t){case I:{let r=i&&i.nodeType===At?i.namespaceURI:null;e=r===$e?$e:r===rt?rt:void 0;break}case"svg":e=$e;break;case"math":e=rt;break;case"foreignObject":e=void 0;break}return n.xmlns||e},create({tag:e,tagName:t,scope:n,root:i}){if(typeof e!="string")throw new Error(`Unknown tag: ${t}`);e.toLowerCase()==="svg"?n=$e:e.toLowerCase()==="math"?n=rt:e==="foreignObject"&&(n=$e);let r=Rt(i);return n?r.createElementNS(n,e):r.createElement(e)},adopt({tag:e,tagName:t,node:n,root:i}){if(typeof e!="string"&&e!==I)throw new Error(`Unknown tag: ${t}`);let r=Rt(i);if((n===r.body||n===r.head||n===r.documentElement||n===r)&&console.warn(`Hydrating ${n.nodeName.toLowerCase()} is discouraged as it is destructive and may remove unknown nodes.`),n==null||typeof e=="string"&&(n.nodeType!==At||e.toLowerCase()!==n.tagName.toLowerCase())){console.warn(`Expected <${t}> while hydrating but found: `,n);return}return Array.from(n.childNodes)},patch({tag:e,tagName:t,node:n,props:i,oldProps:r,scope:o,copyProps:s,quietProps:l,isHydrating:a}){if(n.nodeType!==At)throw new TypeError(`Cannot patch node: ${String(n)}`);i.class&&i.className&&D(`Both "class" and "className" set in props for <${t}>. Use one or the other.`);let c=n,d=o===$e||e==="foreignObject",u=o===rt;if(r)for(let h in r)h in i||Ei(c,h,void 0,r[h],i,d,u,s,l,a);for(let h in i)Ei(c,h,i[h],r?r[h]:void 0,i,d,u,s,l,a)},arrange({tag:e,node:t,props:n,children:i}){if(e===I&&(t==null||typeof t.nodeType!="number"))throw new TypeError(`<Portal> root is not a node. Received: ${String(t)}`);if(!("innerHTML"in n)&&!("dangerouslySetInnerHTML"in n)){let r=t.firstChild;for(let o=0;o<i.length;o++){let s=i[o];r===s?r=r.nextSibling:(t.insertBefore(s,r),e!==I&&r&&o+1<i.length&&r!==i[o+1]&&(r=r.nextSibling))}}},remove({node:e,parentNode:t,isNested:n}){!n&&e.parentNode===t&&t.removeChild(e)},text({value:e,oldNode:t,hydrationNodes:n,root:i}){let r=Rt(i);if(n!=null){let o=n.shift();if(!o||o.nodeType!==Yr)console.warn(`Expected "${e}" while hydrating but found:`,o);else{let s=o.data;if(s.length>e.length){if(s.startsWith(e))return o.data=e,n.unshift(r.createTextNode(s.slice(e.length))),o}else if(s===e)return o;console.warn(`Expected "${e}" while hydrating but found:`,JSON.stringify(s)),t=o}}return t!=null?(t.data!==e&&(t.data=e),t):r.createTextNode(e)},raw({value:e,scope:t,hydrationNodes:n,root:i}){let r;if(typeof e=="string"){let o=Rt(i),s=t==null?o.createElement("div"):t===$e?o.createElementNS(t,"svg"):o.createElementNS(t,"math");s.innerHTML=e,r=Array.from(s.childNodes)}else r=e==null?[]:Array.isArray(e)?[...e]:[e];if(n!=null)for(let o=0;o<r.length;o++){let s=r[o],l=n.shift();l&&typeof l=="object"&&typeof l.nodeType=="number"&&s.isEqualNode(l)?r[o]=l:console.warn(`Expected <Raw value="${String(e)}"> while hydrating but found:`,l)}return r.length===0?void 0:r.length===1?r[0]:r}},fn=class extends vt{constructor(){super(eo)}render(t,n,i){return Si(n),super.render(t,n,i)}hydrate(t,n,i){return Si(n),super.hydrate(t,n,i)}};function Si(e){if(e==null||typeof e=="object"&&typeof e.nodeType!="number")throw new TypeError(`Render root is not a node. Received: ${String(e)}`);if(e.nodeType!==At)throw new TypeError(`Render root must be an element node. Received: ${String(e)}`)}var xi=new fn;var to={offset:0,line:1,column:1},no=class{input;index;offset;line;column;markIndex;markOffset;markLine;markColumn;constructor(e,t=to){this.input=e,this.index=0,this.offset=t.offset,this.line=t.line,this.column=t.column,this.markIndex=0,this.markOffset=t.offset,this.markLine=t.line,this.markColumn=t.column}point(){return{offset:this.offset,line:this.line,column:this.column}}pending(){return this.input.slice(this.markIndex,this.index)}peek(){return this.input[this.index]}next(){if(this.index>=this.input.length)return;let e=this.input[this.index];this.index+=1,this.offset+=1,this.column+=1,(e==="\r"&&this.input[this.index]!==`
`||e===`
`)&&(this.column=1,this.line+=1)}consumeWhile(e){if(typeof e=="string"){let n="",i=this.peek();for(;i&&!(i!==e[0]||e.length>1&&e!==this.input.slice(this.index,this.index+e.length));)n+=i,this.next(),i=this.peek();return n}if(this.peek()==null)return"";e.lastIndex=this.index;let t=e.exec(this.input);if(t!=null&&t.index===this.index){let n=this.input.slice(this.index,e.lastIndex);return this.index+=n.length,this.offset+=n.length,this.column+=n.length,n}return""}consumeUntil(e){let t="",n=this.peek();for(;n&&!(n===e[0]&&(e.length<=1||e===this.input.slice(this.index,this.index+e.length)));)t+=n,this.next(),n=this.peek();return t}reset(){this.markIndex!==this.index&&(this.markIndex=this.index,this.markOffset=this.offset,this.markLine=this.line,this.markColumn=this.column)}token(e){if(this.markIndex===this.index)return;let t=this.input.slice(this.markIndex,this.index),n={start:{offset:this.markOffset,line:this.markLine,column:this.markColumn},end:{offset:this.offset,line:this.line,column:this.column}};return this.reset(),{type:e,value:t,position:n}}},Ti=new RegExp("[\\p{L}\\p{Nd}][\\p{L}\\p{M}\\p{Nd}]*|[^\\s\\\\{}|]\\p{M}*","gu"),io=/^[\p{L}\p{Nd}]/u,ro=/[\p{L}\p{M}\p{Nd}]+/gu,oo=new RegExp("\\p{M}+","gu"),Ri=new Set(["\\","{","}","|"]),Ai=Symbol("options"),v=Symbol("scanner"),Ne=Symbol("flushText"),Li=Symbol("completeTag"),$i=Symbol("completeEscape"),Ni=Symbol("readTag"),pn=Symbol("unflushed"),gn=Symbol("strayDelimiter"),Ci=Symbol("readGroupOpen"),Ii=Symbol("readGroupClose"),Oi=Symbol("readEscapeOpen"),Pi=Symbol("readEscape"),_i=Symbol("readNewline"),Nt=class{input;state;constructor(e,t,{endOfInput:n=!0}={}){this.input=e,this[Ai]={endOfInput:n},this[v]=new no(e,t&&t.point),this.state=t?{point:t.point,escape:t.escape,stack:t.stack.slice(),partial:t.partial?{...t.partial,position:{start:{...t.partial.position.start},end:{...t.partial.position.end}}}:void 0}:{point:this[v].point(),escape:"",stack:[]}}point(){return this[v].point()}*[Symbol.iterator](){let e=this.state.partial;if(e)switch(e.type){case"text":{e=void 0;break}case"tag":{let n=this[v].peek();if(e.value==="\\"&&n!=null&&Ri.has(n)){this.state.stack.pop(),this[v].next();let i=this[v].point();this[v].reset(),yield{type:"text",value:n,position:{start:e.position.start,end:i}},e=void 0}else e=this[Li](e);this.state.partial=void 0;break}case"boundary":{if(!/\|/.test(e.value))throw new Error("Invalid partial boundary node value");e=this[$i](e),this.state.escape=this.state.escape?e.value:"",this.state.partial=void 0;break}default:throw new Error("Invalid partial node type")}let t=this[v].peek();for(;t;){if(e&&e.type!=="text"&&(yield e,e=void 0),this.state.escape)e=yield*this[Pi]();else switch(t){case"\\":{e=yield*this[Ni]();break}case"{":{yield*this[Ci]();break}case"}":{yield*this[Ii]();break}case"|":{e=yield*this[Oi]();break}case"\r":case`
`:{yield*this[_i](t);break}default:this[v].next()}t=this[v].peek()}return e||(e=this[Ne]()),e&&(this[Ai].endOfInput?yield e:this.state.partial=e),this.state.point=this[v].point(),this.state}[Ne](){let e=this.state.partial;if(e&&e.type!=="text")throw new Error("Flushing text when partial type is not text");this.state.partial=void 0;let t=this[v].token("text");if(t)return e?(e.value+=t.value,e.position.end=t.position.end,e):t;if(e)return e}[Li](e){let t=Ti;e.name!==""&&(t=io.test(e.name)?ro:oo);let n=this[v].consumeWhile(t);return e.value+=n,e.name+=n,e.position.end=this[v].point(),this[v].reset(),e}[$i](e){let t=this[v].consumeWhile("|");return e.value+=t,e.position.end=this[v].point(),this[v].reset(),e}*[Ni](){let e=this[Ne]();e&&(yield e),this[v].next();let t=this[v].peek();if(t!=null&&Ri.has(t)){this[v].next();let i=this[v].token("text");i.value=t,yield i;return}this[v].consumeWhile(Ti),this.state.stack.push("tag");let n=this[v].token("tag");return n.name=n.value.slice(1),n}[pn](){let e=this.state.partial;return(e&&e.type==="text"?e.value:"")+this[v].pending()}*[gn](e){let t=this[Ne]();t&&(yield t),e(),yield this[v].token("error")}*[Ci](){let e=this.state.stack[this.state.stack.length-1];if(e==="tag"&&this[pn]()===""){this.state.stack.push("group"),this[v].next(),yield this[v].token("boundary");return}e==="tag"&&this.state.stack.pop(),this.state.stack.push("brace"),yield*this[gn](()=>this[v].next())}*[Ii](){let e=this[Ne]();e&&(yield e),this[v].next();let t=this.state.stack.pop();for(;t==="tag";)t=this.state.stack.pop();t==="group"?yield this[v].token("boundary"):(t&&t!=="brace"&&this.state.stack.push(t),yield this[v].token("error"))}*[Oi](){let e=this.state.stack[this.state.stack.length-1];if(e==="tag"&&this[pn]()==="")return this.state.escape=this[v].consumeWhile("|"),this[v].token("boundary");e==="tag"&&this.state.stack.pop(),yield*this[gn](()=>this[v].consumeWhile("|"))}*[Pi](){let e="";if(this.state.partial){if(this.state.partial.type!=="text")throw new Error("Reading escape when partial type is not text");let r=/\|+$/.exec(this.state.partial.value);if(r){e=r[0];let o=e.length;this.state.partial.value=this.state.partial.value.slice(0,-o),this.state.partial.position.end.offset-=o,this.state.partial.position.end.column-=o}}this[v].consumeUntil(this.state.escape.slice(e.length));let t=this.state.partial&&e?this.state.partial.position.end:this[v].point(),n=this[Ne]();if(!n)throw new Error("Reading escape when scanner is exhausted");if(this[v].peek()!=null)yield n;else return n;this[v].consumeWhile("|");let i=this[v].token("boundary");if(i)return i.position.start=t,i.value=e+i.value,this.state.escape="",i}*[_i](e){let t=this[Ne]();t&&(yield t),this[v].next(),this.state.stack=[],e==="\r"&&this[v].peek()===`
`&&this[v].next(),yield this[v].token("newline")}};function bn(e){if(e===null||typeof e!="object")return!1;let t=Object.getPrototypeOf(e);return t===Object.prototype||t===null}function ye(e){return Array.isArray(e)?e.slice():{...e}}function be(e,t){let n={};for(let i of Object.keys(e))n[i]=t(e[i],i);return n}function so(e,t){let n={...e};for(let i of t)delete n[i];return n}function ot(e,...t){for(let n of t)if(n!=null)for(let i of Object.keys(n)){let r=n[i];if(r===void 0)continue;let o=e[i];bn(r)&&bn(o)||Array.isArray(r)&&Array.isArray(o)?ot(o,r):e[i]=r}return e}function kn(e,t){let n=t(e);if(n!==void 0)return n;if(Array.isArray(e))return e.map(i=>kn(i,t));if(bn(e)){let i={};for(let r of Object.keys(e))i[r]=kn(e[r],t);return i}return e}function lo(e){return e==="opening"||e==="collecting"||e==="closing"}function ao(e){return e==="opening"||e==="closing"}var Wi=new WeakSet;function co(e){return e!=null&&Object.values(e.outputs).some(t=>Wi.has(t.line))}function uo(e){return kn(e,t=>{if(t instanceof lt)return t})}var ho={literal:()=>{},inline:()=>{},line:()=>{},block:()=>{}},fo={literal(e,t){return e.type!=="text"&&e.type!=="error"?t.contents.text:t.contents.text+e.value},inline(e,t){return e.groups.length===0?t.contents.text:t.contents.text+e.groups[e.groups.length-1].contents.text.trim()},line(e,t){return t.contents.text+e.contents.text.trim()+`
`},block(e){let t=e.contents.text.trim();return t&&t+`
`}},po={aliases:[],childRules:[],outputs:{text:fo},collect:()=>{},getBlockName:()=>{},reviseLine:!1,endOutput:!1},Lt=Symbol("rules"),mn=Symbol("ruleCache"),$t=Symbol("completeRule"),yn=Symbol("createRuleCache"),ji=Symbol("updateRuleCache"),Mi=Symbol("finalize"),Di=Symbol("terminatesBelow"),lt=class{initial;defaultRule;constructor(e=[]){this.initial={text:""},this.defaultRule=po,this[Lt]=[],this[mn]={},e.forEach(t=>this.extend(t))}extend({initial:e={},defaultRule:t={},rules:n=[]}){ot(this.initial,e),Object.keys(e).forEach(Hi),this.defaultRule=this[$t](t),this[ji](n)}getRule(e,t){if(e==null)return;let n=this[mn];for(let i of t){let r=n[i]&&n[i].childCache;n={...n,...r}}return n[e]&&n[e].rule}interpret(e){let t=this.interpretPartial(e,void 0,{endOfInput:!0}),n=t.scopes[0];if(n.type!=="root")throw new Error("Invalid scope");if(t.scopes.length>1)throw new Error("Length of scopes is greater than 1 at end of input");return n.contents}interpretPartial(e,t,{endOfInput:n=!1}={}){let i,r;if(t){let{scopes:o,...s}=t;i=new Nt(e,s,{endOfInput:n}),r=ye(o)}else{i=new Nt(e,void 0,{endOfInput:n});let o=i.point();r=[{type:"root",contents:ye(this.initial),position:{start:o,end:o},path:[],ended:!1}]}for(let o of i){let s=r.pop();switch((s.type==="block"||s.type==="root")&&(r.push(s),s={type:"line",contents:ye(this.initial),position:{start:o.position.start,end:o.position.end},path:s.path,taggable:!0,revised:!1}),o.type){case"text":case"error":{if(s.type==="inline"){let l=r.pop();s=this.interpretInline(s,l)}else s.type==="line"&&s.taggable&&(s={...s,taggable:!o.value.trim()},s.taggable||(s=this.updateBlockScopes(s,r)));s.type==="line"&&s.taggable?s={...s,buffer:o}:s=this.interpretLiteral(o,s);break}case"tag":{if(s.type==="inline"){let l=r.pop();s=this.interpretInline(s,l)}else s.type==="line"&&s.taggable&&(s=this.updateBlockScopes(s,r,o));r.push(s),s={type:"inline",groups:[],position:{start:o.position.start,end:o.position.end},path:s.name?s.path.concat(s.name):s.path,name:o.name,tag:o};break}case"boundary":{if(s.type==="group"){s=this.closeGroup(s,o);let l=r.pop();s=this.interpretGroup(s,l)}else{if(s.type!=="inline")throw new Error("Invalid scope");if(o.value==="}"){let l=r.pop();if(s=this.interpretInline(s,l),s.type!=="group")throw new Error("Invalid scope");s=this.closeGroup(s,o);let a=r.pop();s=this.interpretGroup(s,a)}else r.push(s),s={type:"group",contents:ye(this.initial),position:{start:o.position.start,end:o.position.end},path:s.path,name:s.name,open:o}}break}case"newline":{for(;r.length>1&&s.type!=="line";)switch(s.type){case"group":{let a=r.pop();s=this.closeGroup(s,o),s=this.interpretGroup(s,a);break}case"inline":{let a=r.pop();s=this.interpretInline(s,a);break}default:throw new Error("Invalid scope")}if(s.type!=="line")throw new Error("Invalid scope");let l;if(s.name){l=this.createBlock(s);let a=this.getRule(s.name,s.path);if(a&&a.reviseLine){let c=r.pop();if(c.type!=="block"&&c.type!=="root")throw new Error("Invalid scope");if(c.buffer){let d={...c.buffer,revised:!0};l={...l,buffer:d},c={...c,buffer:void 0}}r.push(c)}}else l=r.pop();s=this.closeLine(s,o),s=this.interpretLine(s,l);break}}r.push(s)}return n&&this[Mi](r,i.point()),{...i.state,scopes:r}}createBlock(e){let t=this.getRule(e.name,e.path),n=t&&t.getBlockName(e)||e.name;if(!n)throw new Error("Can't create block with anonymous line");return{type:"block",contents:ye(this.initial),position:{start:e.position.start,end:e.position.end},path:e.path,name:n,tag:e.tag,inline:e.inline,line:e,revised:!1,collection:t&&t.collect(e.name,void 0)}}interpretLiteral(e,t){if(t.type!=="group"&&t.type!=="line")throw new Error("Invalid scope");let n=this.getRule(t.name,t.path)||this.defaultRule,i=(d,u)=>{let h={...t,contents:d};return be(d,(f,p)=>n.outputs[p].literal.call(n,u,h))},r={start:t.position.start,end:e.position.end};if(t.type!=="line"||!t.separator||e.type==="newline"){let d={...t,contents:i(t.contents,e),position:r};return d.type==="line"&&d.rest&&(d.rest=i(d.rest,e)),d}let o=t.separator,s;if(e.type==="error"?e.value===o.repeat(e.value.length)&&(s=Array.from({length:e.value.length+1},()=>"")):o!=="|"&&(s=e.value.split(o)),!s||s.length===1)return{...t,contents:i(t.contents,e),cell:i(t.cell,e),position:r};let l=t.cells.slice(),a=t.cell;s.forEach((d,u)=>{u>0&&(l.push(a),a=ye(this.initial)),d&&(a=i(a,{...e,type:"text",value:d}))});let c={...e,type:"text",value:e.value};return{...t,contents:i(t.contents,c),cells:l,cell:a,position:r}}closeGroup(e,t){return{...e,close:t.type==="boundary"?t:void 0,position:{start:e.position.start,end:t.type==="boundary"?t.position.end:t.position.start}}}interpretGroup(e,t){if(t.type!=="inline")throw new Error("Invalid scope");return{...t,groups:t.groups.concat(e),position:{start:t.position.start,end:e.position.end}}}interpretInline(e,t){if(t.type!=="group"&&t.type!=="line")throw new Error("Invalid scope");let n=this.getRule(e.name,e.path)||this.defaultRule,i=be(this.initial,(r,o)=>n.outputs[o].inline.call(n,e,t));if(t.type==="line"&&t.cell){let r={...t,contents:t.cell};t={...t,cell:be(this.initial,(o,s)=>n.outputs[s].inline.call(n,e,r))}}if(t.type==="line"&&t.rest){let r={...t,contents:t.rest};t={...t,rest:be(this.initial,(o,s)=>n.outputs[s].inline.call(n,e,r))}}return t.type==="line"&&t.taggable&&(t={...t,taggable:!1,inline:e},!t.separator&&co(this.getRule(t.name,t.path))&&(t.rest=ye(this.initial))),{...t,contents:i,position:{start:t.position.start,end:e.position.end}}}updateBlockScopes(e,t,n){var l;let i=t.pop();for(;t.length;){if(i.type!=="block")throw new Error("Invalid scope");let a=i.line&&i.line.name||i.name,c=this.getRule(a,i.path);if(i={...i,collection:c&&c.collect(n&&n.name,i.collection)},lo(i.collection)&&(i.collection==="closing"||!this[Di](t,n)))break;i=this.interpretBlock(i);let d=t.pop();i=this.interpretLine(i,d)}t.push(i);let r=i.type==="block"&&i.name?i.path.concat(i.name):i.path;e={...e,path:r,name:n&&n.name,tag:n};let o=i.type==="block"&&i.collection==="collecting"?(l=this.getRule(i.name,i.path))==null?void 0:l.separator:void 0;o&&(e={...e,name:void 0,tag:void 0,separator:o,cells:[],cell:ye(this.initial)});let s=e.buffer;return s&&(e={...e,buffer:void 0},e=this.interpretLiteral(s,e)),e}closeLine(e,t){let n=e.buffer;return n&&(e={...e,buffer:void 0},e=this.interpretLiteral(n,e)),this.interpretLiteral(t,e)}interpretLine(e,t){if(t.type!=="block"&&t.type!=="root")throw new Error("Invalid scope");let n={...t,position:{start:t.position.start,end:e.position.end}};if(n.type==="block"&&ao(n.collection))return n;if(n.type==="root"&&n.ended)return n;let i=n.buffer;if(n={...n,buffer:e},!i)return n;if(n.type==="root"&&!n.ended){let o=this.getRule(e.name,e.path)||this.defaultRule;n={...n,ended:o.endOutput}}let r=i.type==="line"&&this.getRule(i.name,i.path)||n.type==="block"&&this.getRule(n.name,n.path)||this.defaultRule;return{...n,contents:be(this.initial,(o,s)=>r.outputs[s].line.call(r,i,n))}}interpretBlock(e){let t=e.type==="block"&&this.getRule(e.name,e.path)||this.defaultRule;if(e.buffer){let n=e.buffer;e={...e,buffer:void 0};let i=n.type==="line"&&this.getRule(n.name,n.path)||t;e={...e,contents:be(this.initial,(r,o)=>i.outputs[o].line.call(i,n,e))}}return{...e,contents:be(this.initial,(n,i)=>t.outputs[i].block.call(t,e))}}[$t](e,t=[]){let n=e.name!=null?this.getRule(e.name,t)||this.defaultRule:this.defaultRule;n=uo(n),n.outputs=be(this.initial,(r,o)=>ot({},ho,this.defaultRule.outputs[o],n.outputs[o],e.outputs&&e.outputs[o]));let i=new Set(e.childRules?e.childRules.map(r=>r.name):[]);return n.childRules=n.childRules.filter(r=>!i.has(r.name)).concat(e.childRules||[]).map(r=>this[$t](r,e.name!=null?[...t,e.name]:t)),ot(n,so(e,["outputs","childRules"]))}[yn](e){let t={};for(let n of e)if(n.name!=null){let i=this[yn](n.childRules),r={rule:n,childCache:i};t[n.name]=r;for(let o of n.aliases)t[o]=r}return t}[ji](e){let t=new Set(e.map(n=>n.name));this[Lt]=this[Lt].filter(n=>!t.has(n.name)).concat(e).map(n=>this[$t](n)),ot(this[mn],this[yn](this[Lt]))}[Mi](e,t){let n=e.pop();for(;e.length&&n.type!=="root";)switch(n={...n,position:{start:n.position.start,end:t}},n.type){case"group":{let i=e.pop();n=this.interpretGroup(n,i);break}case"inline":{let i=e.pop();n=this.interpretInline(n,i);break}case"line":{let i=n.buffer;i&&(n={...n,buffer:void 0},n=this.interpretLiteral(i,n));let r=n.name?this.createBlock(n):e.pop();n=this.interpretLine(n,r);break}case"block":{let i=e.pop();n=this.interpretBlock(n),n=this.interpretLine(n,i);break}}if(n.type!=="root")throw new Error("Invalid scope");n={...n,position:{start:n.position.start,end:t}},n=this.interpretBlock(n),e.push(n)}[Di](e,t){if(!t)return!1;for(let n=e.length-1;n>=0;n--){let i=e[n];if(i.type!=="block")continue;let r=i.line&&i.line.name||i.name,o=this.getRule(r,i.path);if((o&&o.collect(t.name,i.collection))==="closing")return!0}return!1}},go={empty:"",combine:(e,t)=>(e??"")+(t??""),trim:e=>typeof e=="string"?e.trim():e},Ui={};function Fi(e,t){Ui[e]=t}var Bi={};function Me(e){return Ui[e]||go}var De={raw:!1};function Hi(e){e in De||Object.defineProperty(De,e,{enumerable:!0,get:()=>Me(e).empty})}Hi("text");function Be(e,t=!1){let n={};for(let i of Object.keys(e))n[i]=Me(i).trim(e[i]);return n.raw=t,n}function wn(e){return Be(e.contents,e.open.value!=="{")}function st(e){let t={length:0,body:De,head:De};if(e.type==="inline"){let n=e.groups.map(wn);t.length=n.length,n.forEach((i,r)=>t[r]=i),t.body=n.length?n[n.length-1]:De}else{if(t.body=Be(e.contents),e.type==="line"&&e.cells){let i=[...e.cells,e.cell].map(r=>Be(r));t.length=i.length,i.forEach((r,o)=>t[o]=r)}let n=e.line;n&&(t.head=Be(n.contents))}return t}function mo(e){let t=e.inline.groups.map(wn),n={length:t.length,body:Be(e.rest),head:De};return t.forEach((i,r)=>n[r]=i),n}function yo(e){let t={length:0,body:Be(e.contents)};if(e.inline){let n=e.inline.groups.map(wn);t.length=n.length,n.forEach((i,r)=>t[r]=i)}return t}function _(e){let t={};for(let i of Object.keys(e.outputs||{})){let r=e.outputs[i],o={};if(r.literal){let s=r.literal;o.literal=(l,a)=>{let c=Me(i);return c.combine(a.contents[i],s(l,a)??c.empty)}}if(r.inline){let s=r.inline;o.inline=(l,a)=>{let c=Me(i);return c.combine(a.contents[i],s(st(l),l)??c.empty)}}if(r.line){let s=r.line;o.line=function(l,a){let c=Me(i),u=e.name!=null&&l.type==="line"&&l.rest!=null&&(l.name===this.name||this.aliases.includes(l.name))?mo(l):st(l);return c.combine(a.contents[i],s(u,l)??c.empty)},Wi.add(o.line)}if(r.block){let s=r.block;o.block=l=>s(st(l),l)??Me(i).empty}t[i]=o}let n={outputs:t};if(e.name!=null&&(n.name=e.name),e.aliases&&(n.aliases=e.aliases),e.childRules&&(n.childRules=e.childRules),e.separator!=null){if(Array.from(e.separator).length!==1||/\s|[\\{}]/.test(e.separator))throw new Error(`A separator is one character other than whitespace, "\\", "{" or "}"; got ${JSON.stringify(e.separator)}`);n.separator=e.separator}if(e.delegate!=null){let i=e.delegate;n.getBlockName=r=>typeof i=="function"?i(yo(r)):i}if(e.delimiting&&"opens"in e.delimiting){let i=e.delimiting.opens.close;n.collect=(r,o)=>o==null?"opening":o==="closing"?"closed":r===i?"closing":"collecting"}else if(e.delimiting&&"self"in e.delimiting){let i=e.delimiting.self,r=i.family??e.name,o=i.rank,s=i.heading??!1;e.name!=null&&(Bi[e.name]={family:r,rank:o}),n.collect=(l,a)=>{if(s&&a==null)return"opening";let c=l!=null?Bi[l]:void 0;return c&&c.family===r&&c.rank<=o?"closed":"collecting"}}return n}function Z(e){return(t,n)=>e(st(n).body,n)}function Zi(e){let t=[e.head.text,e.body.text].filter(Boolean).join(`
`);return t?t+`
`:""}var bo=_({name:"begin",delegate:e=>{var t;return(((t=e[0])==null?void 0:t.text)??e.body.text).trim()},delimiting:{opens:{close:"end"}}}),ko={name:"end"},wo={name:"document",endOutput:!0},vo={name:"caption",reviseLine:!0},Qi=_({name:"-",delimiting:{self:{rank:0}}}),Eo={name:"ol",childRules:[Qi]},So={name:"ul",childRules:[Qi]},xo=_({name:"section",delimiting:{self:{rank:1,heading:!0}},outputs:{text:{block:Zi}}}),To=_({name:"subsection",delimiting:{self:{rank:2,family:"section",heading:!0}},outputs:{text:{block:Zi}}}),Ro=[bo,ko,wo,vo,Eo,So,xo,To],Ao={errors:[]};function er(e){let t=[];for(let n of e.groups)n.close||t.push({message:`Unclosed "${n.open.value}"`,position:n.open.position}),t=t.concat(n.contents.errors);return t}var Lo={outputs:{errors:{literal(e,t){return e.type==="error"?t.contents.errors.concat({message:`Unexpected "${e.value}"`,position:e.position}):t.contents.errors},inline(e,t){let n=[];return this.name||n.push({message:`Unknown tag "${e.name}"`,position:e.tag.position}),t.contents.errors.concat(n,er(e))},line(e,t){return t.contents.errors.concat(e.contents.errors)},block(e){return e.contents.errors}}}};function $o(e,t){return t.type!=="line"||!t.taggable?[{message:`"${e.name}" cannot appear here`,position:e.tag.position}]:[]}var No=e=>({name:`h${e}`,outputs:{errors:{inline(t,n){return $o(t,n).concat(er(t))}}}}),Co=[1,2,3,4,5,6].map(No),Io={html:""},Oo={outputs:{html:{literal(e,t){if(e.type!=="text"&&e.type!=="error")return t.contents.html;let n=e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");return t.contents.html+n},inline(e,t){let n=e.groups;if(n.length===0)return t.contents.html;let i=n[n.length-1].contents.html.trim();return t.contents.html+i},line(e,t){let n=e.contents.html.trim();if(e.name==="document")return n;if(n){if(e.type==="block")return t.contents.html+n}else return t.contents.html;return t.contents.html+`<p>${n}</p>`},block(e){return e.contents.html}}}},Po=(e,t)=>({name:e,outputs:{html:{line:Z(n=>n.html?`<${t}>${n.html}</${t}>`:"")}}}),vn=(e,t)=>({name:e,outputs:{html:{inline:n=>n.length===0?"":`<${t}>${n.body.html}</${t}>`}}}),zi=Z(e=>{let t=e.html;return t?`<li>${t.startsWith("<p>")&&t.indexOf("</p>")===t.length-4?t.slice(3,-4):t}</li>`:""}),_o=[...[1,2,3,4,5,6].map(e=>Po(`h${e}`,`h${e}`)),{name:"hr",outputs:{html:{inline:()=>"<hr>"}}},vn("b","strong"),vn("i","em"),vn("strike","strike"),{name:"link",outputs:{html:{inline:e=>e.length===0?"":`<a${e[0].html?` href="${e[0].html}"`:""}>${e.body.html}</a>`}}},{name:"image",outputs:{html:{inline:e=>e.length===0?"":`<img${e[0].html?` src="${e[0].html}"`:""}${e[1]?` alt="${e[1].html}"`:""}>`}}},{name:"caption",outputs:{html:{line:Z((e,t)=>{let n=e.html;if(n){if(t.type==="block")return n;if(t.revised)return`<p>${n}</p>`}else return"";return`<figcaption>${n}</figcaption>`}),block:e=>e.body.html?`<figure>${e.body.html}</figure>`:""}}},{name:"ol",outputs:{html:{line:zi,block:e=>e.body.html?`<ol>${e.body.html}</ol>`:""}}},{name:"ul",outputs:{html:{line:zi,block:e=>e.body.html?`<ul>${e.body.html}</ul>`:""}}},{name:"blockquote",outputs:{html:{block:e=>e.body.html?`<blockquote>${e.body.html}</blockquote>`:""}}},{name:"code",outputs:{html:{literal:e=>e.type!=="text"?"":e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),inline:e=>e.length===0?"":`<code>${e.body.html}</code>`}}},{name:"codeblock",outputs:{html:{literal:e=>e.type!=="text"?"":e.value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),inline:e=>{if(e.length===0)return"";let t=e.length>1?e[0].html:"";return`<pre><code class="${t?`language-${t}`:""}">${e.body.html}</code></pre>`},line:Z(e=>e.html)}}},{name:"section",outputs:{html:{block:e=>`<section><h1>${e.head.html}</h1>${e.body.html}</section>`}}},{name:"subsection",outputs:{html:{block:e=>`<section><h2>${e.head.html}</h2>${e.body.html}</section>`}}}],jo=_o.map(_);function Sn(e){if(!e.length)return e;let t=e[0];typeof t=="string"&&(t=t.trimStart()),e=[t,...e.slice(1)];let n=e[e.length-1];return typeof n=="string"&&(n=n.trimEnd()),e=[...e.slice(0,-1),n],e.filter(i=>i)}function at(e,t){if(typeof e[e.length-1]=="string"){if(typeof t=="string")return[...e.slice(0,-1),e[e.length-1]+t];if(Array.isArray(t)&&typeof t[0]=="string")return[...e.slice(0,-1),e[e.length-1]+t[0],...t.slice(1)]}return e.concat(t)}var Mo={elements:[]};Fi("elements",{empty:[],combine:at,trim:Sn});var Do={outputs:{elements:{literal(e,t){return e.type!=="text"&&e.type!=="error"?t.contents.elements:at(t.contents.elements,e.value)},inline(e,t){let n=e.groups;if(!n.length)return t.contents.elements;let i=Sn(n[n.length-1].contents.elements);return at(t.contents.elements,i)},line(e,t){let n=Sn(e.contents.elements);if(e.name==="document")return n;if(n.length){if(e.type==="block")return at(t.contents.elements,n)}else return t.contents.elements;return at(t.contents.elements,{type:"__line__",children:n})},block(e){return e.contents.elements}}}},Bo=e=>({name:`h${e}`,outputs:{elements:{line:Z(t=>t.elements.length?{type:`h${e}`,children:t.elements}:[])}}}),Ct=(e,t)=>({name:e,outputs:{elements:{inline:n=>n.length===0?[]:{type:t,children:n.body.elements}}}}),Gi=Z(e=>{let t=e.elements;if(!t.length)return[];let[n]=t;return{type:"__item__",children:t.length===1&&typeof n!="string"&&n.type==="__line__"?n.children:t}}),Wo=[...[1,2,3,4,5,6].map(Bo),{name:"hr",outputs:{elements:{inline:()=>({type:"hr"})}}},Ct("b","strong"),Ct("i","em"),Ct("strike","strike"),{name:"link",outputs:{elements:{inline:e=>e.length===0?[]:{type:"link",props:{url:e[0].text},children:e.body.elements}}}},{name:"image",outputs:{elements:{inline:e=>e.length===0?[]:{type:"image",props:{url:e[0].text,description:e.body.text}}}}},{name:"caption",outputs:{elements:{line:Z((e,t)=>{let n=e.elements;if(n.length){if(t.type==="block")return n;if(t.revised)return{type:"__line__",children:n}}else return[];return{type:"__caption__",children:n}}),block:e=>[{type:"caption",children:e.body.elements}]}}},{name:"ol",outputs:{elements:{line:Gi,block:e=>[{type:"ol",children:e.body.elements}]}}},{name:"ul",outputs:{elements:{line:Gi,block:e=>[{type:"ul",children:e.body.elements}]}}},{name:"blockquote",outputs:{elements:{block:e=>[{type:"blockquote",children:e.body.elements}]}}},Ct("code","code"),{name:"codeblock",outputs:{elements:{inline:e=>e.length===0?[]:{type:"codeblock",props:{language:e.length>1?e[0].text:void 0},children:e.body.elements},line:Z(e=>e.elements)}}},{name:"section",outputs:{elements:{block:e=>[{type:"section",children:[{type:"h1",children:e.head.elements}].concat(e.body.elements)}]}}},{name:"subsection",outputs:{elements:{block:e=>[{type:"section",children:[{type:"h2",children:e.head.elements}].concat(e.body.elements)}]}}}],Uo=Wo.map(_),Fo={metadata:{}};function ct(e){if(e==null)return e;if(typeof e=="string")return e.trim();if(e.__type__==="array"){let t=[];if(e[0]&&e[0][1]){let n={};for(let[i,r]of e)r!=null&&(r in n?(t.push(n),n={[r]:i}):n={...n,[r]:i});t.push(n)}else t=e.map(n=>n[0]);return ct(t)}else if(e.__type__){let{__type__:t,...n}=e;return ct(n)}else{if(Array.isArray(e))return e.map(ct);if(typeof e=="object"){let t={};for(let n of Object.keys(e))t[n]=ct(e[n]);return t}}return e}function Ho(e){return e==null||typeof e=="object"&&!Array.isArray(e)&&!e.__type__&&Object.keys(e).length===0}function qi(e){return Array.isArray(e)?e:[]}var zo={outputs:{metadata:{line(e,t){let n=Ho(e.contents.metadata)?e.contents.text.trim():e.contents.metadata;return qi(t.contents.metadata).concat([[n,e.name]])},block(e){let t=qi(e.contents.metadata);if(e.type==="root"){let i={};for(let[r,o]of t)o==null||o==="document"||(i[o]=r);return ct(i)}let n=this.dataType;if(n==="array")return Object.assign(t.slice(),{__type__:"array"});if(n==="object"){let i={__type__:"object"};for(let[r,o]of t)o!=null&&(i[o]=r);return i}return e.contents.text.trim()}}}},Go=[];var qo=e=>e.replace(/^(\d+)([.)])(?=\s|$)/,"$1\\$2").replace(/^([#>+-]|={3,}$)/,"\\$1");function Ki(e,t){let n=Math.max(0,...(e.match(/`+/g)||[]).map(i=>i.length));return"`".repeat(Math.max(t,n+1))}var Ko=(e,t)=>e.replace(/\n(?=[^\n])/g,`
`+t),Vi=e=>/[\s()<>]/.test(e)?`<${e.replace(/[<>]/g,"")}>`:e;var En=(e,t)=>({name:e,outputs:{md:{inline:n=>n.length===0||!n.body.md?"":t+n.body.md+t}}}),Vo=(e,t)=>({name:e,outputs:{md:{line:Z(n=>n.md?`${"#".repeat(t)} ${n.md}

`:"")}}}),Xi=e=>e.type==="text"?e.value:"",Ji=(e,t)=>({name:e,outputs:{md:{line:Z(n=>n.md?t+Ko(n.md," ".repeat(t.length))+`
`:""),block:n=>n.body.md?n.body.md+`

`:""}}}),Yi=(e,t)=>({name:e,outputs:{md:{block:n=>`${"#".repeat(t)} ${n.head.md}

`+(n.body.md?n.body.md+`

`:"")}}}),Xo=[...[1,2,3,4,5,6].map(e=>Vo(`h${e}`,e)),{name:"hr",outputs:{md:{inline:()=>"---"}}},En("b","**"),En("i","*"),En("strike","~~"),{name:"link",outputs:{md:{inline:e=>e.length===0?"":`[${e.body.md}](${Vi(e[0].text)})`}}},{name:"image",outputs:{md:{inline:e=>e.length===0?"":`![${e[1]?e[1].md:""}](${Vi(e[0].text)})`}}},{name:"caption",outputs:{md:{line:Z((e,t)=>{let n=e.md;if(n){if(t.type==="block")return n+`

`;if(t.revised)return qo(n)+`

`}else return"";return`*${n}*

`})}}},Ji("ol","1. "),Ji("ul","- "),{name:"blockquote",outputs:{md:{block:e=>e.body.md?e.body.md.split(`
`).map(t=>t?"> "+t:">").join(`
`)+`

`:""}}},{name:"code",outputs:{md:{literal:Xi,inline:e=>{if(e.length===0)return"";let t=e.body.md,n=Ki(t,1),i=/^`|`$/.test(t)?" ":"";return n+i+t+i+n}}}},{name:"codeblock",outputs:{md:{literal:Xi,inline:e=>{if(e.length===0)return"";let t=e.length>1?e[0].text:"",n=e.body.md,i=Ki(n,3);return`${i}${t}
${n}
${i}`},line:Z(e=>e.md?e.md+`

`:"")}}},Yi("section",1),Yi("subsection",2)],El=Xo.map(_),Jo={rules:Ro},Yo={initial:Ao,defaultRule:Lo,rules:Co},Zo={initial:Io,defaultRule:Oo,rules:jo},Qo={initial:Mo,defaultRule:Do,rules:Uo},es={initial:Fo,defaultRule:zo,rules:Go};var It=[Jo,Yo,Zo,Qo,es];function tr(e,t,n){return n!=null&&(t.key=n),Y(e,t)}var S=tr,dt=tr;var xn={__line__:"p",__item__:"li",__caption__:"figcaption",caption:"figure",strike:"s",link:({url:e,children:t})=>S("a",{href:e,children:t}),image:({url:e,description:t})=>S("img",{src:e,alt:t??""}),codeblock:({language:e,children:t})=>S("pre",{children:S("code",{class:e?`language-${e}`:void 0,children:t})})};function nr(e,t=xn){return e?e.map(n=>{if(typeof n=="string")return n;let i=t[n.type]??n.type,r=nr(n.children,t);return Y(i,n.props??null,r)}):[]}function Ot({elements:e,components:t}){return nr(e,t?{...xn,...t}:xn)}var ir=new Map;function lr(e,...t){let n=JSON.stringify(e.raw),i=ir.get(n);if(i==null){i=ts(e.raw);let s=!1;for(let l=0;l<i.targets.length;l++){let a=i.targets[l];if(a&&a.type==="error"){s=!0;break}}s||ir.set(n,i)}let{element:r,targets:o}=i;for(let s=0;s<t.length;s++){let l=t[s],a=o[s];if(a){if(a.type==="error"){let c=a.message.replace("${}",Ln(l));throw new SyntaxError(a.spanIndex!=null&&a.charIndex!=null?B(c,e.raw,a.spanIndex,a.charIndex):c)}a.value=l}}return dr(r,i.spans)}var ar=new WeakSet,rr=new WeakMap,We=/((?:\r|\n|\r\n)\s*)|(<!--[\S\s]*?(?:-->|$))|(<\s*(\/{0,2})\s*([-_$\w:]*))/g,Tn=/\s*(?:(\/?\s*>)|(\.\.\.\s*)|(?:([-_$\w:]+)\s*(=)?\s*(?:("(\\"|[\S\s])*?(?:"|$)|'(?:\\'|[\S\s])*?(?:'|$)))?))/g,or=/>/g,Pt=/[^\\]?'/g,Rn=/[^\\]?"/g,An=/-->/g;function sr(e,t,n,i,r){if(e.indexOf(":")!==-1&&(e.startsWith(":")||e.endsWith(":")||e.indexOf(":")!==e.lastIndexOf(":")))throw new SyntaxError(B(`Invalid ${t} name \`${e}\``,n,i,r))}function ts(e){let t=We,n=[],i={type:"element",open:{type:"tag",slash:"",value:""},close:null,props:[],children:[]},r=[],o=!0;for(let l=0;l<e.length;l++){let a=e[l],c=l<e.length-1,d=null;for(let u=0,h=u;u<a.length;u=h){t.lastIndex=u;let f=t.exec(a);switch(h=f?f.index+f[0].length:a.length,t){case We:{if(f){let[,p,w,g,k,T]=f;if(u<f.index){let b=a.slice(u,f.index);o&&(b=b.replace(/^\s*/,"")),p&&(a[Math.max(0,f.index-1)]==="\\"?b=b.slice(0,-1):b&&h<a.length&&a[h]!=="<"?b+=p:b=b.replace(/\s*$/,"")),b&&i.children.push({type:"value",value:b})}if(o=!!p,w)h===a.length&&(t=An);else if(g)if(T&&sr(T,"tag",e,l,f.index),k)if(i.close={type:"tag",slash:k,value:T,spanIndex:l,charIndex:f.index},n.length)h===a.length&&(d=i.close),i=n.pop(),t=or;else{if(h!==a.length)throw new SyntaxError(B(`Unmatched closing tag "${T}"`,e,l,f.index));d={type:"error",message:"Unmatched closing tag ${}",value:null,spanIndex:l,charIndex:f.index}}else{let b={type:"element",open:{type:"tag",slash:"",value:T,spanIndex:l,charIndex:f.index},close:null,props:[],children:[]};i.children.push(b),n.push(i),i=b,t=Tn,h===a.length&&(d=i.open)}}else if(u<a.length){let p=a.slice(u);c||(p=p.replace(/\s*$/,"")),p&&i.children.push({type:"value",value:p})}break}case Tn:{if(f){let[,p,w,g,k,T]=f;if(u<f.index)throw new SyntaxError(B(`Unexpected text \`${a.slice(u,f.index).trim()}\``,e,l,u));if(p)p[0]==="/"&&(i=n.pop()),t=We;else if(w){let b={type:"value",value:null};if(i.props.push(b),d=b,!(c&&h===a.length))throw new SyntaxError(B('Expression expected after "..."',e,l,f.index))}else if(g){sr(g,"prop",e,l,f.index);let b;if(T==null)if(!k)b={type:"value",value:!0};else{if(h<a.length)throw new SyntaxError(B(`Unexpected text \`${a.slice(h,h+20)}\``,e,l,h));if(b={type:"value",value:null},d=b,!(c&&h===a.length))throw new SyntaxError(B(`Expression expected for prop "${g}"`,e,l,f.index))}else{let V=T[0];b={type:"propString",parts:[]},b.parts.push(T),h===a.length&&(t=V==="'"?Pt:Rn)}let x={type:"prop",name:g,value:b};i.props.push(x)}}else if(!c)throw u===a.length?new SyntaxError(B("Expected props but reached end of document",e,l,u)):new SyntaxError(B(`Unexpected text \`${a.slice(u,u+20).trim()}\``,e,l,u));break}case or:{if(f){if(u<f.index)throw new SyntaxError(B(`Unexpected text \`${a.slice(u,f.index).trim()}\``,e,l,u));t=We}else if(!c)throw new SyntaxError(B(`Unexpected text \`${a.slice(u,u+20).trim()}\``,e,l,u));break}case Pt:case Rn:{let p=a.slice(u,h);if(i.props[i.props.length-1].value.parts.push(p),f)t=Tn;else if(!c)throw new SyntaxError(B(`Missing \`${t===Pt?"'":'"'}\``,e,l,u));break}case An:{if(f)t=We;else if(!c)throw new SyntaxError(B("Expected `-->` but reached end of template",e,l,u));break}}}if(c){if(d){if(r.push(d),d.type==="error")break;continue}switch(t){case We:{let u={type:"value",value:null};i.children.push(u),r.push(u);break}case Pt:case Rn:{let u=i.props[i.props.length-1],h={type:"value",value:null};u.value.parts.push(h),r.push(h);break}case An:r.push(null);break;default:throw new SyntaxError(B("Unexpected expression",e,l,e[l].length))}}else if(d)throw new SyntaxError(B("Expression expected",e,l,e[l].length));o=!1}if(n.length){let l=r.indexOf(i.open);if(l===-1)throw new SyntaxError(B(`Unmatched opening tag "${i.open.value}"`,e,i.open.spanIndex??0,i.open.charIndex??0));r[l]={type:"error",message:"Unmatched opening tag ${}",value:null,spanIndex:i.open.spanIndex,charIndex:i.open.charIndex}}i.children.length===1&&i.children[0].type==="element"&&(i=i.children[0]);let s=new Set;for(let l=0;l<r.length;l++){let a=r[l];a&&s.add(a)}return cr(i,s),{element:i,targets:r,spans:e}}function cr(e,t){let n=!t.has(e.open)&&(e.close===null||!t.has(e.close));for(let i=0;i<e.props.length;i++){let r=e.props[i];if(r.type==="value")n=!1;else if(t.has(r)||t.has(r.value))n=!1;else if(r.value.type==="propString")for(let o=0;o<r.value.parts.length;o++){let s=r.value.parts[o];typeof s=="object"&&t.has(s)&&(n=!1)}}for(let i=0;i<e.children.length;i++){let r=e.children[i];r.type==="element"?cr(r,t)||(n=!1):t.has(r)&&(n=!1)}return n&&ar.add(e),n}function dr(e,t){let n=rr.get(e);if(n)return n;if(e.close!==null&&e.close.slash!=="//"&&e.open.value!==e.close.value){let s=`Unmatched closing tag ${Ln(e.close.value)}, expected ${Ln(e.open.value)}`;throw new SyntaxError(t&&e.close.spanIndex!=null&&e.close.charIndex!=null?B(s,t,e.close.spanIndex,e.close.charIndex):s)}let i=[];for(let s=0;s<e.children.length;s++){let l=e.children[s];i.push(l.type==="element"?dr(l,t):l.value)}let r=e.props.length?{}:null;for(let s=0;s<e.props.length;s++){let l=e.props[s];if(l.type==="prop"){let a;if(l.value.type==="value")a=l.value.value;else{let c="";for(let d=0;d<l.value.parts.length;d++){let u=l.value.parts[d];typeof u=="string"?c+=u:typeof u.value!="boolean"&&u.value!=null&&(c+=typeof u.value=="string"?u.value:String(u.value))}a=c.slice(1,-1).replace(/\\x[0-9a-f]{2}|\\u[0-9a-f]{4}|\\u\{[0-9a-f]+\}|\\./gi,d=>{switch(d[1]){case"b":return"\b";case"f":return"\f";case"n":return`
`;case"r":return"\r";case"t":return"	";case"v":return"\v";case"x":return String.fromCharCode(parseInt(d.slice(2),16));case"u":return d[2]==="{"?String.fromCodePoint(parseInt(d.slice(3,-1),16)):String.fromCharCode(parseInt(d.slice(2),16));case"0":return"\0";default:return d.slice(1)}})}r[l.name]=a}else r={...r,...l.value}}let o=Y(e.open.value,r,...i);return ar.has(e)&&rr.set(e,o),o}function Ln(e){return typeof e=="function"?e.name+"()":typeof e=="string"?`"${e}"`:JSON.stringify(e)}function B(e,t,n,i){let r=t[0];for(let f=1;f<t.length;f++)r+="${}"+t[f];let o=0;for(let f=0;f<n;f++)o+=t[f].length+3;o+=i;let s=r.split(/\n/),l=0,a=o;for(let f=0;f<s.length;f++){if(a<=s[f].length){l=f;break}a-=s[f].length+1}let c=`${e}

`,d=Math.max(0,l-1),u=Math.min(s.length-1,l+1),h=String(u+1).length;for(let f=d;f<=u;f++){let p=String(f+1).padStart(h);f===l?(c+=`> ${p} | ${s[f]}
`,c+=`  ${" ".repeat(h)} | ${" ".repeat(a)}^
`):c+=`  ${p} | ${s[f]}
`}return c.trimEnd()}var ur=`// These are the rules this playground adds to Sup's base rules.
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
`;function $n(e,t){let n=t&&new Set(t.map(s=>{var l,a;return(a=(l=s.position)==null?void 0:l.start)==null?void 0:a.offset})),i=e.split(`
`),r=i.map(()=>[]),o=0;try{for(let s of new Nt(e)){let l=e.slice(s.position.start.offset,s.position.end.offset),a=s.type==="tag"?"t-tag":s.type==="boundary"?"t-punct":s.type==="error"?!n||n.has(s.position.start.offset)?"t-error":"t-punct":null,c=l.split(`
`);for(let d=0;d<c.length;d++)d>0&&o++,c[d]&&r[o]&&r[o].push({text:c[d],kind:a})}}catch{return i.map(s=>s?[{text:s,kind:null}]:[])}return r}var is=ur;function rs(e){let n=new Function("defineRule","jsx",e)(_,lr),i=Array.isArray(n)?n:n==null?void 0:n.rules;if(!Array.isArray(i))throw new Error("The rules tab must return {rules: [...]}");let r=!Array.isArray(n)&&n.components||{};return{rules:i,interpreter:new lt([...It,{rules:i}]),components:r}}var ut=rs(is),ql=ut.interpreter,Kl=ut.components;function hr({source:e,keyOf:t,diagnostics:n}){let i=e.split(`
`);e.endsWith(`
`)&&i.pop();let r=$n(e,n),o=0;return i.map((s,l)=>{let a=t?t(l,o):void 0;o+=s.length+1;let c=r[l]??[];return S("div",{children:c.length?c.map(d=>d.kind?S("span",{class:d.kind,children:d.text}):d.text):S("br",{})},a)})}var fr=`\\title Sup \u2014 a simple markup language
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
`;var pr=`\\description Sup is an ergonomic and extensible markup language. One document, parsed once, projects into HTML, a structured element tree, metadata, and diagnostics at the same time.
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
`;var gr=`\\title Sup: a guide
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

An item that is a single line renders tight, as \\code|<li>one source</li>|. An item that holds more, such as a second line or a nested list, keeps a \\code|<p>| around each paragraph.

\\code|\\section| and \\code|\\subsection| give a document its outline without \\code|\\end|. A \\code|\\section| heading is an \\code|<h1>| and a \\code|\\subsection| heading an \\code|<h2>|, so \\code|\\section| is the top level: don't put an \\code|\\h1| above it, or the page has two levels of \\code|<h1>|. For a page with one title, use \\code|\\h1| for the title and \\code|\\h2| below it, or render \\code|\\section| through a rule of your own.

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
\\td{\\code|line|}{the tag leads a line: it gets the tag's groups and the rest of the line, and replaces the line's default \\code|<p>|}{\\code|\\h1 Title|}
\\td{\\code|block|}{wraps the lines collected by a block}{\\code|\\begin ul \u2026 \\end|}
\\td{\\code|literal|}{a raw token (used for escaping)}{text inside \\code|\\code|}
\\end

\\code|g| gives you the tag's groups: \\code|g[0]|, \\code|g[1]|, \u2026 are positional, and \\code|g.body| is the primary one: the last group of an inline tag, or the rest of the line after a tag that leads it. Each group exposes \\b{every} output, so a rule can read one output to build another \u2014 \\code|\\link| takes its URL from \\code|g[0].text| and its body from \\code|g[1].html|.

A tag that leads a line can take both groups and a line. Its \\code|line| slot gets the groups as \\code|g[0]|, \\code|g[1]|, \u2026, and what follows them as \\code|g.body|:

\\codeblock{javascript}|||
const term = defineRule({
  name: "term",
  outputs: {
    html: {
      line: (g) =>
        g.length === 0
          ? ""
          : \`<dt>\${g[0].html}</dt><dd>\${g.body.html}</dd>\`,
    },
  },
});
// \\term{sup} A simple markup language.
// \u2192 <dt>sup</dt><dd>A simple markup language.</dd>
|||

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
`;var mr=`\\title Rule system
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
\\- \\b{Leaf} (\\code|h1|): owns its own single line \u2192 \\code|<h1>\u2026</h1>|. The slot gets the tag's groups as \\code|g[0]|, \\code|g[1]|, \u2026 and the rest of the line as \\code|g.body|. When a rule fills both \\code|line| and \\code|inline| for an output, a tag that leads its line renders through \\code|line| alone.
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
\\- \\code|g[0]|, \\code|g[1]|, \u2026 \u2014 the positional groups: a tag's brace or verbatim groups, whether it is inline or leads its line, or the cells of a separated line. Each has \\code|.text|, \\code|.html|, \\code|.elements|, and any other output, and \\code|.raw|: true when the group was written between pipes, so its text is exactly what was typed, and false when it was written between braces. A rule can read it to treat the two differently.
\\- \\code|g.body| \u2014 the primary group: the last inline group, the rest of the line after the tag that leads it, or a block's collected content. For a line with no tag of its own, such as a container's child line, it is the whole line. \\code|groupsOf(scope).body| is always the whole line, including what the tag's \\code|inline| slot made of its groups; that is how \\code|\\h1{Title}| and \\code|\\h1 Title| come out the same.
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
`;var _t=e=>Array.from({length:e.length},(t,n)=>e[n]),yr=e=>_({name:e,outputs:{html:{line:t=>`<tr>${_t(t).map(n=>`<${e}>${n.html}</${e}>`).join("")}</tr>`},elements:{line:t=>[{type:"tr",children:_t(t).map(n=>({type:e,children:n.elements}))}]}}}),cs=_({name:"table",outputs:{html:{block:e=>`<table><tbody>${e.body.html}</tbody></table>`},elements:{block:e=>[{type:"table",children:[{type:"tbody",children:e.body.elements}]}]}}}),ds=_({name:"csv",separator:",",outputs:{html:{line:e=>e.length===0?"":`<tr>${_t(e).map(t=>`<td>${t.html}</td>`).join("")}</tr>`,block:e=>`<table class="csv"><tbody>${e.body.html}</tbody></table>`},elements:{line:e=>e.length===0?[]:[{type:"tr",children:_t(e).map(t=>({type:"td",children:t.elements}))}],block:e=>[{type:"table",children:[{type:"tbody",children:e.body.elements}]}]}}}),br=e=>_({name:e,outputs:{html:{block:t=>`<aside class="callout ${e}">${t.body.html}</aside>`},elements:{block:t=>[{type:"callout",props:{kind:e},children:t.body.elements}]}}}),us=_({name:"example",outputs:{html:{line:e=>e.length===0?"":`<pre><code class="language-sup">${e[0].html}</code></pre>`},elements:{line:e=>e.length===0?[]:[{type:"example",props:{source:e[0].text}}]}}}),hs=e=>e.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;"),ke=(e,t,n,i)=>{let r=i?`<${n} class="${i}">`:`<${n}>`;return _({name:e,outputs:{html:{[t]:o=>`${r}${o.body.html}</${n}>`},elements:{[t]:o=>[{type:e,children:o.body.elements}]}}})},fs=_({name:"button",outputs:{html:{inline:e=>e.length<2?"":`<a class="button" href="${hs(e[0].text)}">${e[1].html}</a>`},elements:{inline:e=>e.length<2?[]:[{type:"button",props:{url:e[0].text},children:e[1].elements}]}}}),ps=[ke("hero","block","section","hero"),ke("headline","line","h1"),ke("accent","inline","span"),ke("actions","line","div","hero-actions"),ke("install","inline","code","install"),fs,ke("tagline","line","div","tagline"),ke("nav","block","nav"),ke("footer","block","footer","site-footer")],gs=[...ps,cs,yr("th"),yr("td"),ds,br("note"),br("warning"),us,{name:"description"}],jt=new lt([...It,{rules:[...ut.rules,...gs]}]);function In(e){return(e??[]).map(t=>typeof t=="string"?t:In(t.children)).join("")}function wr(e){return e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}function ms(e){return(Array.isArray(e)?e:[e]).flat(1/0).filter(t=>typeof t=="string").join("")}function On(e){try{return jt.interpret(e+`
`).errors}catch{return}}function vr({source:e}){return $n(e,On(e)).map((t,n)=>[n>0&&`
`,t.map(i=>i.kind?S("span",{class:i.kind,children:i.text}):i.text)])}function ys({language:e,children:t}){let n=ms(t).replace(/^\n+|\n+$/g,"");return S("pre",{children:S("code",{class:e?`language-${e}`:void 0,children:e==="sup"?S(vr,{source:n}):n})})}function bs({kind:e,children:t}){return S("aside",{class:`callout ${e}`,children:t})}function*ks({children:e}){for({children:e}of this)try{yield e}catch(t){yield S("div",{class:"example-problem",children:(t==null?void 0:t.message)??String(t)})}}function Pn({source:e}){let t=[],n=null;try{t=jt.interpret(e+`
`).elements}catch(i){n=(i==null?void 0:i.message)??String(i)}return S("div",{class:"example-result",children:n?S("div",{class:"example-problem",children:n}):S(ks,{children:S(Ot,{elements:t,components:Cn})})})}function ws({source:e}){return dt("figure",{class:"example",children:[S("pre",{class:"example-source",children:S(vr,{source:e})}),S(Pn,{source:e})]})}var kr=e=>function({children:n}){let i=wr(vs(n));return S(e,{id:i,children:S("a",{class:"anchor",href:`#${i}`,children:n})})};function vs(e){let t=[],n=i=>{typeof i=="string"?t.push(i):Array.isArray(i)?i.forEach(n):i&&i.props&&n(i.props.children)};return n(e),t.join("")}var Cn={...ut.components,codeblock:ys,callout:bs,example:ws,hero:({children:e})=>S("section",{class:"hero",children:e}),headline:"h1",accent:({children:e})=>[S("br",{}),S("span",{children:e})],actions:({children:e})=>S("div",{class:"hero-actions",children:e}),install:({children:e})=>S("code",{class:"install",children:e}),button:({url:e,children:t})=>S("a",{class:"button",href:e,children:t}),h1:kr("h2"),h2:kr("h3")};function Er(e){let t=[];for(let n of e){if(typeof n=="string"||n.type!=="section")continue;let[i,...r]=n.children??[],o=In(i==null?void 0:i.children);t.push({text:o,id:wr(o),children:Er(r)})}return t}function Nn(e,t,n){var r;let i=jt.interpret(n);for(let o of i.errors){let s=(r=o.position)==null?void 0:r.start;console.warn(`${e}.sup${s?`:${s.line}:${s.column}`:""}: ${o.message}`)}return{slug:e,path:t,title:i.metadata.title??e,description:i.metadata.description,elements:i.elements,toc:Er(i.elements),errors:i.errors}}var Es={home:Nn("home","/",fr),guide:Nn("guide","/guide/",gr),"rule-system":Nn("rule-system","/rule-system/",mr)};function Ss(e){let t=jt.interpret(e);for(let o of t.errors)console.warn(`site.sup: ${o.message}`);let n=o=>{var s;return((s=t.elements.find(l=>l.type===o))==null?void 0:s.children)??[]},i=[],r=o=>{for(let s of o)typeof s!="string"&&(s.type==="link"?i.push({href:s.props.url,label:In(s.children)}):r(s.children??[]))};return r(n("nav")),{description:t.metadata.description,tagline:n("tagline"),nav:i,footer:n("footer")}}var da=Ss(pr);function Sr({slug:e,using:t}){return S(Ot,{elements:Es[e].elements,components:t?{...Cn,...t}:Cn})}var xs=Object.defineProperty,xr=(e,t)=>{for(var n in t)xs(e,n,{get:t[n],enumerable:!0})};var Ts={};xr(Ts,{align:()=>Ee,clear:()=>jn,complement:()=>Ls,contains:()=>Rs,difference:()=>ft,expand:()=>ne,fill:()=>As,interleave:()=>Dn,intersection:()=>Mn,mask:()=>Bn,measure:()=>j,pushSegment:()=>E,shrink:()=>W,union:()=>Dt});function j(e){let t=0,n=0,i=0;for(let r=0;r<e.length;r++){let o=e[r];t+=o,r%2===0?i+=o:n+=o}return{length:t,includedLength:n,excludedLength:i}}function E(e,t,n){if(t<0)throw new RangeError("Negative length");if(t===0)return;if(!e.length)n?e.push(0,t):e.push(t);else{let i=e.length%2===0;n===i?e[e.length-1]+=t:e.push(t)}}function Rs(e,t){if(t<0)return!1;for(let n=0;n<e.length;n++)if(t-=e[n],t<0)return n%2===1;return!1}function jn(e){let{length:t}=j(e);return t?[t]:[]}function As(e){let{length:t}=j(e);return t?[0,t]:[]}function Ls(e){return e[0]===0?e.slice(1):[0,...e]}function Ee(e,t){if(j(e).length!==j(t).length)throw new Error("Length mismatch");let n=[];for(let i=0,r=0,o=0,s=0,l=!0,a=!0;i<e.length||r<t.length;){if(o===0){if(i>=e.length)throw new Error("Length mismatch");o=e[i++],l=!l}if(s===0){if(r>=t.length)throw new Error("Size mismatch");s=t[r++],a=!a}o<s?(o&&n.push([o,l,a]),s=s-o,o=0):o>s?(s&&n.push([s,l,a]),o=o-s,s=0):(o&&n.push([o,l,a]),o=s=0)}return n}function Dt(e,t){let n=[];for(let[i,r,o]of Ee(e,t))E(n,i,r||o);return n}function Mn(e,t){let n=[];for(let[i,r,o]of Ee(e,t))E(n,i,r&&o);return n}function ft(e,t){let n=[];for(let[i,r,o]of Ee(e,t))E(n,i,r&&!o);return n}function W(e,t){if(j(e).length!==j(t).length)throw new Error("Length mismatch");let n=[];for(let[i,r,o]of Ee(e,t))o||E(n,i,r);return n}function ne(e,t){if(j(e).length!==j(t).excludedLength)throw new Error("Length mismatch");let n=[];for(let i=0,r=0,o=0,s=!0,l=!0;r<t.length;r++){let a=t[r];if(l=!l,l)E(n,a,!1);else for(;a;){o===0&&(o=e[i++],s=!s);let c=Math.min(o,a);E(n,c,s),o-=c,a-=c}}return n}function Dn(e,t){if(j(e).excludedLength!==j(t).excludedLength)throw new Error("Length mismatch");let n=[],i=[];for(let r=0,o=0,s=0,l=0,a=!0,c=!0;r<e.length||o<t.length;)if(s===0&&r<e.length&&(s=e[r++],a=!a),l===0&&o<t.length&&(l=t[o++],c=!c),a&&c)E(n,s,!0),E(n,l,!1),E(i,s,!1),E(i,l,!0),s=l=0;else if(a)E(n,s,!0),E(i,s,!1),s=0;else if(c)E(n,l,!1),E(i,l,!0),l=0;else{let d=Math.min(s,l);E(n,d,!1),E(i,d,!1),s-=d,l-=d}return[n,i]}function Bn(e,t){let n=j(t).length,i=[],r=0,o=0,s=0,l=!1,a=t.length>0?t[0]:0;for(let c=0;c<e.length;c++){let d=e[c];if(c%2===0)E(i,d,!1),r+=d;else{for(;s+a<=r&&o<t.length-1;)s+=a,o++,l=o%2===1,a=t[o];E(i,d,r>0&&r<n&&l&&s<r)}}return i}var Ue=class Wn{constructor(t){$s(t),this.parts=t}get inserted(){let t="";for(let n=2;n<this.parts.length;n+=3){let i=this.parts[n];t+=i}return t}get deleted(){let t="";for(let n=1;n<this.parts.length;n+=3){let i=this.parts[n];t+=i}return t}operations(){let t=[],n=0;if(this.parts.length===1){let r=this.parts[0];return r>0&&t.push({type:"retain",start:0,end:r}),t}for(let r=0;r<this.parts.length-1;r+=3){let o=this.parts[r],s=this.parts[r+1],l=this.parts[r+2];o>n&&t.push({type:"retain",start:n,end:o}),s&&t.push({type:"delete",start:o,end:o+s.length,value:s}),l&&t.push({type:"insert",start:o,value:l}),n=o+s.length}let i=this.parts[this.parts.length-1];return i>n&&t.push({type:"retain",start:n,end:i}),t}apply(t){let n="",i=0,r=this.operations();for(let o=0;o<r.length;o++){let s=r[o];switch(s.type){case"retain":n+=t.slice(i,i+(s.end-s.start)),i+=s.end-s.start;break;case"delete":i+=s.end-s.start;break;case"insert":n+=s.value;break}}return n}compose(t){let[n,i,r,o]=ht(this),[s,l,a,c]=ht(t);r=ne(r,n),a=ne(a,r),[r,s]=Dn(r,s),a=ne(a,s),n=ne(n,s);{let p=Mn(n,a);j(p).includedLength&&(r=W(r,p),i=ve(n,i,p),n=W(n,p),c=ve(a,c,p),a=W(a,p),s=W(s,p))}let d=Dt(n,s),u=Tr(n,i,s,l),h=W(Dt(r,a),d),f=Tr(r,o,a,c);return we(d,u,h,f).normalize()}invert(){let[t,n,i,r]=ht(this);return i=ne(i,t),t=W(t,i),we(i,r,t,n)}transform(t){let[n,i,r,o]=ht(this),[s,l,a,c]=ht(t),d=Bn(n,a),u=Bn(s,r),h=j(d).includedLength>0,f=j(u).includedLength>0,p=h?W(n,d):n,w=h?ve(n,i,d):i,g=f?W(s,u):s,k=f?ve(s,l,u):l,[T,b]=Dn(p,g),x=Dt(T,b),V=ne(r,x),K=ne(a,x),U=ft(V,K),Oe=ft(K,V),re=Mn(r,a),yt=ve(r,o,re),Ht=ve(a,c,re),Jn=W(T,K),Pr=W(U,K),_r=W(Pr,Jn),Yn=W(b,V),jr=W(Oe,V),Mr=W(jr,Yn),zt=we(Jn,w,_r,yt).normalize(),Gt=we(Yn,k,Mr,Ht).normalize();if(f){let qt=ve(s,l,ft(s,u)),qe=W(u,ne(a,s));zt=we(jn(qe),"",qe,qt).compose(zt)}if(h){let qt=ve(n,i,ft(n,d)),qe=W(d,ne(r,n));Gt=we(jn(qe),"",qe,qt).compose(Gt)}return[zt,Gt]}normalize(){let t=[],n=[],i="",r="",o,s=this.operations();for(let c=0;c<s.length;c++){let d=s[c];switch(d.type){case"insert":{o=d.value;break}case"retain":{o!==void 0&&(E(t,o.length,!0),i+=o,o=void 0),E(t,d.end-d.start,!1),E(n,d.end-d.start,!1);break}case"delete":{let u=d.end-d.start,h=d.value,f=0,p=0;if(o!==void 0){if(o===h)f=h.length;else{f=_n(o,h);let w=o.slice(f),g=h.slice(f);p=Mt(w,g)}E(t,f,!1),E(t,o.length-f-p,!0),i+=o.slice(f,o.length-p)}r+=h.slice(f,h.length-p),E(n,f,!1),E(n,u-f-p,!0),E(n,p,!1),E(t,u-f-p,!1),E(t,p,!1),o=void 0;break}}}o!==void 0&&(E(t,o.length,!0),i+=o);let l=we(t,i,n,r);if(l.parts.length<=1)return l;let a=[];for(let c=0;c<l.parts.length-1;c+=3){let d=l.parts[c],u=l.parts[c+1],h=l.parts[c+2];if(u&&h){let f=_n(u,h),p=u.slice(f),w=h.slice(f),g=Mt(p,w);if(f>0||g>0){let k=u.slice(f,u.length-g),T=h.slice(f,h.length-g),b=d+f;(k||T)&&a.push(b,k,T)}else a.push(d,u,h)}else a.push(d,u,h)}return a.push(l.parts[l.parts.length-1]),new Wn(a)}hasChangesBetween(t,n){let i=this.operations();for(let r of i)switch(r.type){case"delete":{if(t<=r.start&&r.start<=n||t<=r.end&&r.end<=n)return!0;break}case"insert":{if(t<=r.start&&r.start<=n)return!0;break}}return!1}static builder(t=""){let n=0,i="",r="",o=[],s=[];return{retain(l){return t!=null&&t!==""&&(l=Math.min(t.length-n,l)),l>0&&(n+=l,E(o,l,!1),E(s,l,!1)),this},delete(l){return t!=null&&t!==""&&(l=Math.min(t.length-n,l),r+=t.slice(n,n+l)),n+=l,E(o,l,!1),E(s,l,!0),this},insert(l){return E(o,l.length,!0),i+=l,this},concat(l){let a=l.operations();for(let c of a)switch(c.type){case"delete":this.delete(c.end-c.start);break;case"insert":this.insert(c.value);break;case"retain":this.retain(c.end-c.start);break}if(t!=null&&n>t.length)throw new RangeError("Edit is longer than original value");return this},build(){return t!=null&&n<t.length&&(E(o,t.length-n,!1),E(s,t.length-n,!1)),we(o,i,s,r)}}}static diff(t,n,i){let r=_n(t,n),o=Mt(t,n);return r+o>Math.min(t.length,n.length)&&(i!=null&&i>=0&&(r=Math.min(r,i)),o=Mt(t.slice(r),n.slice(r))),Wn.builder(t).retain(r).insert(n.slice(r,n.length-o)).delete(t.length-r-o).retain(o).build()}};function we(e,t,n,i){if(j(e).includedLength!==t.length)throw new Error("insertSeq and inserted string do not match in length");if(j(n).includedLength!==i.length)throw new Error("deleteSeq and deleted string do not match in length");let r=[],o=0,s=0,l=0,a=-1,c="",d="";function u(){a>=0&&(c||d)&&(r.push(a,c,d),a=-1,c="",d="")}let h=ne(n,e);for(let[p,w,g]of Ee(h,e)){if(w||g){let k=w?i.slice(s,s+p):"",T=g?t.slice(o,o+p):"";a>=0&&l===a+c.length?(c+=k,d+=T):(u(),a=l,c=k,d=T),w&&(s+=p),g&&(o+=p)}(!g||w)&&(l+=p)}u();let f=j(n).length;return r.push(f),new Ue(r)}function _n(e,t){let n=0,i=Math.min(e.length,t.length),r=i;for(;n<r;)e.slice(n,r)===t.slice(n,r)?n=r:i=r,r=Math.floor((i-n)/2+n);return r}function Mt(e,t){let n=0,i=Math.min(e.length,t.length),r=i;for(;n<r;)e.slice(e.length-r,e.length-n)===t.slice(t.length-r,t.length-n)?n=r:i=r,r=Math.floor((i-n)/2+n);return r}function ht(e){let t=[],n=[],i="",r="",o=e.operations();for(let s=0;s<o.length;s++){let l=o[s];switch(l.type){case"retain":{let a=l.end-l.start;E(t,a,!1),E(n,a,!1);break}case"delete":{let a=l.end-l.start;E(t,a,!1),E(n,a,!0),r+=l.value;break}case"insert":E(t,l.value.length,!0),i+=l.value;break}}return[t,i,n,r]}function Tr(e,t,n,i){let r=0,o=0,s="";for(let[l,a,c]of Ee(e,n)){if(a&&c)throw new Error("Overlapping subseqs");a?(s+=t.slice(r,r+l),r+=l):c&&(s+=i.slice(o,o+l),o+=l)}return s}function ve(e,t,n){let i=0,r="";for(let[o,s,l]of Ee(e,n))if(s)l||(r+=t.slice(i,i+o)),i+=o;else if(l)throw new Error("Non-overlapping subseqs");return r}function $s(e){if(e.length===0)throw new Error("Edit parts cannot be empty");if(e.length!==1&&(e.length-1)%3!==0)throw new Error(`Edit parts length ${e.length} is invalid - must be 1 or (operations * 3 + 1)`);if(e.length===1){if(typeof e[0]!="number")throw new Error("Single-element edit must be a number (final position)");if(e[0]<0)throw new Error("Final position cannot be negative");return}let t=e[e.length-1];if(typeof t!="number")throw new Error("Final position must be a number");if(t<0)throw new Error("Final position cannot be negative");let n=-1;for(let i=0;i<e.length-1;i+=3){let r=e[i],o=e[i+1],s=e[i+2];if(typeof r!="number")throw new Error(`Position at index ${i} must be a number, got ${typeof r}`);if(typeof o!="string")throw new Error(`Deleted at index ${i+1} must be a string, got ${typeof o}`);if(typeof s!="string")throw new Error(`Inserted at index ${i+2} must be a string, got ${typeof s}`);if(r<0)throw new Error(`Position ${r} at index ${i} cannot be negative`);if(r<=n)throw new Error(`Position ${r} at index ${i} must be > previous end position ${n}`);let l=r+o.length,a=i+3;if(a<e.length-1){let c=e[a];if(l>c)throw new Error(`Deletion at position ${r} extends to ${l}, exceeding next position ${c}`)}else if(l>t)throw new Error(`Deletion at position ${r} extends to ${l}, exceeding final position ${t}`);n=l}if(n>t)throw new Error(`Operations extend to position ${n}, exceeding final position ${t}`)}function Ns(e){let t=e.operations();return t.length===1&&t[0].type==="retain"}function Rr(e){let t=0;for(let n of e.operations())if(n.type!=="retain"&&(t++,t>1))return!0;return!1}var Un=class{current;undoStack;redoStack;constructor(){this.current=void 0,this.undoStack=[],this.redoStack=[]}checkpoint(){this.current&&(this.undoStack.push(this.current),this.current=void 0)}append(e){if(!Ns(e)){if(this.redoStack.length&&(this.redoStack.length=0),this.current){let t=this.current;if(!Rr(t)&&!Rr(e)){this.current=t.compose(e);return}else this.checkpoint()}this.current=e}}canUndo(){return!!(this.current||this.undoStack.length)}undo(){this.checkpoint();let e=this.undoStack.pop();if(e)return this.redoStack.push(e),e.invert()}canRedo(){return!!this.redoStack.length}redo(){this.checkpoint();let e=this.redoStack.pop();if(e)return this.undoStack.push(e),e}};var Fn=class{nextKey;keys;constructor(){this.nextKey=0,this.keys=new Map}keyAt(e){return this.keys.has(e)||this.keys.set(e,this.nextKey++),this.keys.get(e)}transform(e){let t=e.operations();for(let n=t.length-1;n>=0;n--){let i=t[n];switch(i.type){case"delete":{for(let r=i.start+1;r<=i.end;r++)this.keys.delete(r);this.keys=Cs(this.keys,i.start,i.end-i.start);break}case"insert":{this.keys=Is(this.keys,i.start,i.value.length);break}}}}};function Cs(e,t,n){let i=new Map;return e.forEach((r,o)=>{o>t?i.set(o-n,r):i.set(o,r)}),i}function Is(e,t,n){let i=new Map;return e.forEach((r,o)=>{o>=t?i.set(o+n,r):i.set(o,r)}),i}function Os(e){let t=e.operations(),n=0,i,r;for(let o of t)switch(o.type){case"retain":n+=o.end-o.start;break;case"delete":i===void 0&&(i=n),r=n;break;case"insert":i===void 0&&(i=n),n+=o.value.length,r=n;break}if(i!==void 0)return{start:i,end:r,direction:"none"}}var Hn=class{#t;#e;#n;#i;#r;get value(){return this.#t}get history(){return this.#e}get keyer(){return this.#n}get selection(){return this.#i}get source(){return this.#r}constructor(e){this.#t=(e==null?void 0:e.value)??"",this.#e=new Un,this.#n=new Fn,this.#i=void 0,this.#r=null}applyEdit(e,t){let n,i=!0;typeof t=="string"?n=t:t&&(n=t.source,i=t.history??!0),e=e.normalize(),this.#t=e.apply(this.#t),this.#n.transform(e),i&&n!=="history"&&this.#e.append(e),this.#i=Os(e),this.#r=n??null}setValue(e,t){let n=Ue.diff(this.#t,e);this.applyEdit(n,t)}undo(){let e=this.#e.undo();return e?(this.applyEdit(e,"history"),!0):!1}redo(){let e=this.#e.redo();return e?(this.applyEdit(e,"history"),!0):!1}canUndo(){return this.#e.canUndo()}canRedo(){return this.#e.canRedo()}checkpoint(){this.#e.checkpoint()}reset(e=""){this.#t=e,this.#e=new Un,this.#n=new Fn,this.#i=void 0,this.#r="reset"}};var Ie=Symbol.for("ContentArea._cache"),Fe=Symbol.for("ContentArea._observer"),Bt=Symbol.for("ContentArea._onselectionchange"),xe=Symbol.for("ContentArea._value"),ie=Symbol.for("ContentArea._selectionRange"),He=Symbol.for("ContentArea._staleValue"),fe=Symbol.for("ContentArea._slateSelectionRange"),ae=Symbol.for("ContentArea._compositionBuffer"),pt=Symbol.for("ContentArea._compositionStartValue"),gt=Symbol.for("ContentArea._compositionSelectionRange"),Ar=class extends HTMLElement{constructor(){super(),this[Ie]=new Map,this[Fe]=new MutationObserver(t=>{this[ae]&&this[ae].push(...t),z(this,t)}),this[Bt]=()=>{this[ie]=Ce(this)};let e=()=>{this.isConnected&&z(this)};this.addEventListener("keydown",e,!0),this.addEventListener("beforeinput",e,!0),this[xe]="",this[ie]={start:0,end:0,direction:"none"},this[He]=void 0,this[fe]=void 0,this[ae]=void 0,this[pt]=void 0,this[gt]=void 0}connectedCallback(){this[Fe].observe(this,{subtree:!0,childList:!0,characterData:!0,characterDataOldValue:!0,attributes:!0,attributeOldValue:!0,attributeFilter:["data-content","data-contentbefore","data-contentafter"]}),document.addEventListener("selectionchange",this[Bt],!0),z(this),this[Bt]();let e;this.addEventListener("compositionstart",()=>{clearTimeout(e),e==null&&(this[ae]=[],this[pt]=this[xe],this[gt]={...this[ie]}),e=void 0});let t=()=>{if(this[ae]&&this[ae].length>0&&this[pt]!==void 0&&this[gt]!==void 0){let n=Ue.diff(this[pt],this[xe],this[gt].start),i=new $r("contentchange",{detail:{edit:n,source:null,mutations:this[ae]}});this.dispatchEvent(i),this[He]=void 0,this[fe]=void 0}this[ae]=void 0,this[pt]=void 0,this[gt]=void 0,e=void 0};this.addEventListener("compositionend",()=>{clearTimeout(e),e=setTimeout(t)}),this.addEventListener("blur",()=>{clearTimeout(e),t()}),this.addEventListener("keydown",n=>{n.key==="Escape"&&this[ae]&&(clearTimeout(e),t())})}disconnectedCallback(){this[Ie].clear(),this[xe]="",this[Fe].disconnect(),document&&document.removeEventListener("selectionchange",this[Bt],!0)}get value(){return z(this),this[He]==null?this[xe]:this[He]}get selectionStart(){return z(this),(this[fe]||this[ie]).start}set selectionStart(e){z(this);let{end:t,direction:n}=Ce(this);Wt(this,{start:e,end:t,direction:n})}get selectionEnd(){return z(this),(this[fe]||this[ie]).end}set selectionEnd(e){z(this);let{start:t,direction:n}=Ce(this);Wt(this,{start:t,end:e,direction:n})}get selectionDirection(){return z(this),(this[fe]||this[ie]).direction}set selectionDirection(e){z(this);let{start:t,end:n}=Ce(this);Wt(this,{start:t,end:n,direction:e})}getSelectionRange(){return z(this),{...this[fe]||this[ie]}}setSelectionRange(e,t,n="none"){z(this),Wt(this,{start:e,end:t,direction:n})}indexAt(e,t){return z(this),Vn(this,e,t)}nodeOffsetAt(e){return z(this),Xn(this,e)}source(e){return z(this,this[Fe].takeRecords(),e)}},Lr=Symbol.for("ContentArea.PreventDefaultSource"),$r=class extends CustomEvent{constructor(e,t){super(e,{bubbles:!0,...t})}preventDefault(){if(this.defaultPrevented)return;super.preventDefault();let e=this.target;e[He]=e[xe],e[fe]=e[ie];let t=this.detail.mutations;for(let i=t.length-1;i>=0;i--){let r=t[i];switch(r.type){case"childList":{for(let o=0;o<r.addedNodes.length;o++){let s=r.addedNodes[o];s.parentNode&&s.parentNode.removeChild(s)}for(let o=0;o<r.removedNodes.length;o++){let s=r.removedNodes[o];r.target.insertBefore(s,r.nextSibling)}break}case"characterData":{r.oldValue!==null&&(r.target.data=r.oldValue);break}case"attributes":{r.oldValue===null?r.target.removeAttribute(r.attributeName):r.target.setAttribute(r.attributeName,r.oldValue);break}}}let n=e[Fe].takeRecords();z(e,n,Lr)}},Se=1,mt=2,zn=4,ze=8,Ut=16,Ps=class{constructor(e){this.f=0,this.offset=e,this.length=0,this.beforeLength=0,this.afterLength=0}};function z(e,t=e[Fe].takeRecords(),n=null){if(typeof e!="object"||e[Ie]==null)throw new TypeError("this is not a ContentAreaElement");if(!document.contains(e))throw new Error("ContentArea cannot be read before it is inserted into the DOM");if(!_s(e,t))return!1;let i=e[xe],r=js(e,i,e[ie].start);if(e[xe]=r.apply(i),e[ie]=Ce(e),n!==Lr&&!e[ae]){let o=new $r("contentchange",{detail:{edit:r,source:n,mutations:t}});e.dispatchEvent(o),e[He]=void 0,e[fe]=void 0}return!0}function _s(e,t){let n=e[Ie];if(!n.get(e))return!0;let i=!1;for(let r=0;r<t.length;r++){let o=t[r];for(let l=0;l<o.addedNodes.length;l++){let a=o.addedNodes[l];Gn(a,n)}for(let l=0;l<o.removedNodes.length;l++)Gn(o.removedNodes[l],n);let s=o.target;if(s===e){i=!0;continue}else if(!e.contains(s)){Gn(s,n);continue}for(;s!==e&&n.has(s);s=s.parentNode){let l=n.get(s);l&&(l.f&=~mt),i=!0}}if(i){let r=n.get(e);r.f&=~mt}return i}function Gn(e,t){let n=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let i=e;i!==null;i=n.nextNode())t.delete(i)}var M=`
`;function js(e,t,n){var c;let i=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),r=e[Ie],o=[],s,l="";for(let d=e,u=!0,h=0,f=0,p=0,w=!1;;d=i.currentNode){if(u){if(s=r.get(d),s===void 0&&(r.set(d,s=new Ps(0)),Ds(d)&&(s.f|=zn)),h&&!w&&s.f&zn?(w=!0,h+=M.length,l+=M,s.f&ze&&(f+=M.length),s.f|=ze):(s.f&ze&&(f+=M.length),s.f&=~ze),s.f&Se){let g=f-p,k=s.offset-g;if(k<0)throw new Error("cache offset error");k>0&&(f+=k)}if(s.offset=h,u=!1,s.f&mt)s.length&&(l+=t.slice(f,f+s.length),f+=s.length,h+=s.length,w=t.slice(Math.max(0,f-M.length),f)===M);else if(d.nodeType===Node.TEXT_NODE){let g=d.data;g.length&&(l+=g,h+=g.length,w=g.endsWith(M)),s.f&Se&&(f+=s.length)}else if(d.nodeName==="BR")l+=M,h+=M.length,w=!0,s.f&Se&&(f+=s.length);else if(d!==e&&d.hasAttribute("data-content")){let g=d.getAttribute("data-content")||"";g.length&&(l+=g,h+=g.length,w=g.endsWith(M)),s.beforeLength=0,s.afterLength=0,s.f&Se&&(f+=s.length)}else{let g=d!==e&&((c=d.getAttribute)==null?void 0:c.call(d,"data-contentbefore"))||"";u=!!i.firstChild(),u?(o.push({nodeInfo:s,oldIndexRelative:p}),p=f,s.f&Se&&(f+=s.beforeLength),s.beforeLength=g.length,h=g.length,g.length&&(l+=g,w=g.endsWith(M))):(g.length&&(l+=g,h+=g.length,w=g.endsWith(M)),s.f&Se&&(f+=s.beforeLength),s.beforeLength=g.length)}}else{if(!o.length)throw new Error("Stack is empty");({nodeInfo:s,oldIndexRelative:p}=o.pop()),h=s.offset+h}if(!u){if(!(s.f&mt)){if(d!==e&&d.nodeType===Node.ELEMENT_NODE&&d.nodeName!=="BR"&&!d.hasAttribute("data-content")){let g=d.getAttribute("data-contentafter")||"";g.length&&(l+=g,h+=g.length,w=g.endsWith(M)),s.f&Se&&(f+=s.afterLength),s.afterLength=g.length}s.f&Ut&&d.nodeType===Node.ELEMENT_NODE&&!d.hasAttribute("data-content")&&(f+=M.length),!w&&s.f&zn?(l+=M,h+=M.length,w=!0,s.f|=Ut):s.f&=~Ut,s.length=h-s.offset,s.f|=mt}if(s.f|=Se,u=!!i.nextSibling(),!u){if(i.currentNode===e)break;i.parentNode()}}if(f>t.length)throw new Error("cache length error")}let a=Ce(e).start;return Ue.diff(t,l,Math.min(n,a))}var Ms=new Set(["block","flex","grid","flow-root","list-item","table","table-row-group","table-header-group","table-footer-group","table-row","table-caption"]);function Ds(e){return e.nodeType===Node.ELEMENT_NODE&&Ms.has(getComputedStyle(e).display.split(" ")[0])}function Vn(e,t,n){let i=e[Ie];if(t==null||!e.contains(t))return-1;if(!i.has(t))for(n=0;!i.has(t);)t=t.parentNode;let r;if(t.nodeType===Node.TEXT_NODE){let o=i.get(t);r=n+o.offset,t=t.parentNode}else if(n<=0)r=0;else if(n>=t.childNodes.length){let o=i.get(t);r=o.length-o.afterLength,o.f&Ut&&(r-=M.length)}else{let o=t.childNodes[n];for(;o!==null&&!i.has(o);)o=o.previousSibling;o===null?r=0:(t=o,r=i.get(t).f&ze?-M.length:0)}for(;t!==e;t=t.parentNode){let o=i.get(t);r+=o.offset}return r}function Xn(e,t){if(t<0)return[null,0];let[n,i]=Bs(e,t);return n&&n.nodeName==="BR"?Ft(n):[n,i]}function Bs(e,t){let n=e[Ie],i=document.createTreeWalker(e,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let o=e;o!==null;){let s=n.get(o);if(s==null)return Ft(o,t>0);if(s.f&ze&&(t-=1),t===s.length&&o.nodeType===Node.TEXT_NODE)return[o,o.data.length];if(t>=s.length){t-=s.length;let l=i.nextSibling();if(l===null)return o===e?[o,qn(o)]:Ft(i.currentNode,!0);o=l}else{if(o.nodeType===Node.ELEMENT_NODE){if(o.hasAttribute("data-content"))return Ft(o,t>0);let a=n.get(o);if(a.beforeLength>0){if(t<a.beforeLength)return[o,0];t-=a.beforeLength}}let l=i.firstChild();if(l===null){let a=o.nodeType===Node.TEXT_NODE?t:Math.min(t>0?1:0,qn(o));return[o,a]}else o=l}}let r=i.currentNode;return[r,qn(r)]}function qn(e){return e.nodeType===Node.TEXT_NODE?e.data.length:e.childNodes.length}function Ft(e,t=!1){let n=e.parentNode;if(n===null)return[null,0];let i=Array.from(n.childNodes).indexOf(e);return t&&i++,[n,i]}function Ce(e){let t=document.getSelection();if(!t)return{start:0,end:0,direction:"none"};let{focusNode:n,focusOffset:i,anchorNode:r,anchorOffset:o,isCollapsed:s}=t,l=Math.max(0,Vn(e,n,i)),a=s?l:Math.max(0,Vn(e,r,o));return{start:Math.min(l,a),end:Math.max(l,a),direction:l<a?"backward":l>a?"forward":"none"}}function Wt(e,{start:t,end:n,direction:i}){let r=document.getSelection();if(!r)return;t=Math.max(0,t||0),n=Math.max(0,n||0),n<t&&(t=n);let[o,s]=i==="backward"?[t,n]:[n,t];if(o===s){let[l,a]=Kn(e,o);r.collapse(l,a)}else{let[l,a]=Kn(e,s),[c,d]=Kn(e,o);l===null&&c===null?r.collapse(null):l===null?r.collapse(c,d):c===null?r.collapse(l,a):r.setBaseAndExtent(l,a,c,d)}e[ie]=Ce(e),e[fe]=void 0}function Kn(e,t){let[n,i]=Xn(e,t);for(;n===e&&t>0&&!e.isContentEditable;)t--,[n,i]=Xn(e,t);return[n,i]}function*Ws({state:e,children:t}){customElements.get("content-area")||customElements.define("content-area",Ar);let n,i,r,o,s=!0,l=()=>{this.dispatchEvent(new Event("statechange",{bubbles:!0}))};this.addEventListener("contentchange",d=>{let{edit:u,source:h}=d.detail;if(h==="render")return;if(s){s=!1;return}i=d.target.getSelectionRange(),d.preventDefault(),e.applyEdit(u),n=i,l()});let a=()=>{o&&o.isConnected&&o.getSelectionRange()};this.addEventListener("keydown",a,{capture:!0}),this.addEventListener("beforeinput",a,{capture:!0}),this.addEventListener("beforeinput",d=>{let{inputType:u}=d;switch(u){case"historyUndo":{d.preventDefault(),e.undo()&&(r=n=e.selection,l());break}case"historyRedo":{d.preventDefault(),e.redo()&&(r=n=e.selection,l());break}}}),this.addEventListener("keydown",d=>{let u=d;if(!(u.metaKey||u.ctrlKey))return;let f=!1;u.key==="z"||u.key==="Z"?(u.preventDefault(),f=u.shiftKey?e.redo():e.undo()):u.key==="y"&&u.ctrlKey&&!u.metaKey&&(u.preventDefault(),f=e.redo()),f&&(r=n=e.selection,l())});let c=()=>{if(!o)return;let d=o.getSelectionRange();n&&(n.start!==d.start||n.end!==d.end)&&e.checkpoint(),n=d};document.addEventListener("selectionchange",c),this.cleanup(()=>{document.removeEventListener("selectionchange",c)});for({state:e,children:t}of this){let d=i??r??(o&&Us(o));i=void 0,r=void 0,this.after(u=>{if(o=u,u.source("render"),d){u.setSelectionRange(d.start,d.end,d.direction);let h=document.getSelection();if(h&&h.focusNode){let f=h.focusNode.nodeType===Node.ELEMENT_NODE?h.focusNode:h.focusNode.parentElement;f&&f.scrollIntoView({block:"nearest",inline:"nearest"})}}}),yield Y("content-area",null,t)}}function Us(e){let t=document.getSelection();if(!t||!t.anchorNode||!t.focusNode||!e.contains(t.anchorNode)||!e.contains(t.focusNode))return;let n=e.indexAt(t.anchorNode,t.anchorOffset),i=e.indexAt(t.focusNode,t.focusOffset);return n===i?{start:n,end:n,direction:"none"}:n<i?{start:n,end:i,direction:"forward"}:{start:i,end:n,direction:"backward"}}var Nr=Ws;function*Cr({source:e}){let t=new Hn({value:e.endsWith(`
`)?e:e+`
`});this.addEventListener("statechange",n=>{n.stopPropagation(),this.refresh()});for({}of this)yield dt("figure",{class:"example live",children:[S(Nr,{state:t,children:S("pre",{class:"example-source",contenteditable:"true",spellcheck:"false","aria-label":"Editable Sup example",children:S(hr,{source:t.value,diagnostics:On(t.value.replace(/\n$/,"")),keyOf:(n,i)=>t.keyer.keyAt(i)})})}),S(Pn,{source:t.value.replace(/\n$/,"")})]})}var Ge=document.getElementById("doc"),Ir=Ge==null?void 0:Ge.getAttribute("data-page"),Or;Ge&&Ir&&(Ge.innerHTML="",xi.render(S(Sr,{slug:Ir,using:{example:Cr}}),Ge),location.hash&&((Or=document.getElementById(location.hash.slice(1)))==null||Or.scrollIntoView()));
