/* FEE V1: screen-space procedural fire transition. Visual only, never affects analysis. */
(function(){'use strict';
 const overlay=document.getElementById('loadingOverlay'),canvas=document.getElementById('feeFireCanvas'),button=document.getElementById('runButton');
 if(!overlay||!canvas||!button)return;
 const ctx=canvas.getContext('2d',{alpha:true});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let origin=null,frame=0,closeTimer=0,started=0,running=false;
 const original=setLoading;
 button.addEventListener('click',e=>{const r=button.getBoundingClientRect();origin=e.detail?{x:e.clientX,y:e.clientY}:{x:r.left+r.width/2,y:r.top+r.height/2};},true);
 function hash(x,y,seed){let a=Math.imul(x,374761393)+Math.imul(y,668265263)+seed;a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967295;}
 const smooth=t=>t*t*(3-2*t);
 function noise(x,y,seed){const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return (hash(i,j,seed)*(1-u)+hash(i+1,j,seed)*u)*(1-v)+(hash(i,j+1,seed)*(1-u)+hash(i+1,j+1,seed)*u)*v;}
 function fbm(x,y,seed){let v=0,a=.53;for(let i=0;i<5;i++){v+=a*noise(x,y,seed+i*97);x*=2.12;y*=2.12;a*=.49;}return v;}
 function begin(){cancelAnimationFrame(frame);clearTimeout(closeTimer);started=performance.now();running=true;overlay.classList.add('fee-fire-active');overlay.classList.remove('fee-fire-settled');if(reduced.matches||!ctx){overlay.classList.add('fee-fire-settled');return;}
   const sw=innerWidth,sh=innerHeight,r=button.getBoundingClientRect(),o=origin||{x:r.left+r.width/2,y:r.top+r.height/2};origin=null;
   const scale=Math.min(1,420/Math.max(sw,sh)),w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));canvas.width=w;canvas.height=h;
   const ox=o.x*scale,oy=o.y*scale,seed=(Math.random()*2147483647)|0,max=Math.max(Math.hypot(ox,oy),Math.hypot(w-ox,oy),Math.hypot(ox,h-oy),Math.hypot(w-ox,h-oy));
   const arrival=new Float32Array(w*h),texture=new Float32Array(w*h);let last=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,dx=x-ox,dy=y-oy,dist=Math.hypot(dx,dy),n=fbm(x/24,y/24,seed),fine=fbm(x/7,y/7,seed+91);arrival[i]=Math.max(0,dist*(.69+n*.62)+(n-.5)*max*.16*Math.min(1,dist/25));texture[i]=fine;last=Math.max(last,arrival[i]);}
   const img=ctx.createImageData(w,h),pix=img.data;
   function paint(now){if(!running)return;const elapsed=now-started,t=Math.min(1,elapsed/10550),front=(1-Math.pow(1-t,1.25))*(last+26),pulse=elapsed/100;
    for(let i=0;i<arrival.length;i++){const a=front-arrival[i],j=i*4,g=texture[i];if(a< -8){pix[j+3]=0;continue;}if(a<0){pix[j]=255;pix[j+1]=125;pix[j+2]=35;pix[j+3]=Math.round(110*(a+8)/8);continue;}
      const heat=Math.max(0,1-a/(12+g*18));if(heat>0){const flicker=.82+.18*Math.sin(pulse+i*.12);pix[j]=Math.round(85+170*heat);pix[j+1]=Math.round(22+193*heat*heat*flicker);pix[j+2]=Math.round(14+75*heat*heat);pix[j+3]=Math.round(225+30*heat);}
      else{const ember=Math.max(0,g-.68)*Math.max(0,1-a/90);pix[j]=13+Math.round(g*11+ember*150);pix[j+1]=19+Math.round(g*9+ember*45);pix[j+2]=27+Math.round(g*8);pix[j+3]=255;}}
    ctx.putImageData(img,0,0);if(t<1){frame=requestAnimationFrame(paint);}else{overlay.classList.add('fee-fire-settled');}
   }frame=requestAnimationFrame(now=>{started=now;paint(now);});
 }
setLoading=function(visible,title,detail){
    clearTimeout(closeTimer);

    if(visible){
        const was=running;
        original(true,title,detail);
        if(!was)begin();
    }else{
        if(!running){
            original(false,title,detail);
            return;
        }

        const end=()=>{
            running=false;
            cancelAnimationFrame(frame);
            overlay.classList.remove(
                'fee-fire-active',
                'fee-fire-settled'
            );
            if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height);
            original(false,title,detail);
        };

        const waitForFire=()=>{
            if(overlay.classList.contains('fee-fire-settled')){
                closeTimer=setTimeout(end,250);
            }else{
                closeTimer=setTimeout(waitForFire,50);
            }
        };

        waitForFire();
    }
};})();
