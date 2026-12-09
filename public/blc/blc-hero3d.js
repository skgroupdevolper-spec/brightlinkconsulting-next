/* hero 3D object: gentle tilt toward the pointer, chips move in depth. Pauses offscreen. */
(function(){var h=document.querySelector('.h3d');if(!h||matchMedia('(prefers-reduced-motion: reduce)').matches||!matchMedia('(pointer:fine)').matches)return;
var t=h.querySelector('.h3-tilt'),c=[].slice.call(h.querySelectorAll('.h3-chip')),sec=h.closest('section')||document.body,raf=0,mx=0,my=0;
sec.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();mx=((e.clientX-(r.left+r.width/2))/r.width);my=((e.clientY-(r.top+r.height/2))/r.height);if(!raf)raf=requestAnimationFrame(go)});
sec.addEventListener('pointerleave',function(){mx=my=0;if(!raf)raf=requestAnimationFrame(go)});
function go(){raf=0;var x=Math.max(-1,Math.min(1,mx)),y=Math.max(-1,Math.min(1,my));t.style.setProperty('--ry',(x*9).toFixed(2)+'deg');t.style.setProperty('--rx',(-y*7).toFixed(2)+'deg');
c.forEach(function(el,i){var k=i?-1:1;el.style.setProperty('--px',(x*14*k).toFixed(1)+'px');el.style.setProperty('--py',(y*10*k).toFixed(1)+'px')})}})();
