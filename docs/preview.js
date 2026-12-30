// Each tile holds a state of the actual plugin panel, menu, or text layer.
(() => {
  'use strict';
  function player(canvas,ai) {
  const ctx = canvas.getContext('2d');
  const atlas = new Image();
  const {frames, cursor, drag, drop, text} = workspace;
  const camera = [
    [0,1,0,0],[.93,1.44,262,0],[2.4,1.44,262,0],[3.57,1.54,777,90],
    [5.92,1.54,777,90],[7.13,1.42,604,340],[7.63,1.42,604,340],
    [8.86,1,0,0],[10.9,1,0,0],[12.6,1.17,69,65],[14,1.17,69,65]
  ];
  const arrow = new Path2D('M0 0L1 30L9 23L15 36L21 33L15 20L26 20Z');
  function interpolate(keys, t) {
    let n=1;
    while(n<keys.length-1 && keys[n][0]<t) n++;
    const a=keys[n-1], b=keys[n];
    const x=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));
    return b.slice(1).map((value,i)=>a[i+1]+(value-a[i+1])*x*x*(3-2*x));
  }
  function tile([sx,sy,x,y,w,h]) {
    ctx.drawImage(atlas,sx,sy,w,h,x,y,w,h);
  }
  function draw(t) {
    if(ai) return drawIllustrator(ctx,atlas,t,interpolate,arrow);
    const [zoom,ox,oy]=interpolate(camera,t);
    ctx.setTransform(zoom,0,0,zoom,-ox,-oy);
    tile(frames[0].slice(1));
    const active=frames.filter(row=>row[0]<=t).pop();
    if(active!==frames[0]) tile(active.slice(1));
    if(t>=7.87) {
      const [x,y]=interpolate([[9.3,...drag],[10.53,...drop]],t);
      ctx.save();
      ctx.translate(x-text[4]/2,y-text[5]/2);
      tile(text);
      ctx.restore();
      if(t>10.44 && t<10.88) {
        ctx.fillStyle='#f2f';
        ctx.fillRect(553,128,1,636);
      }
    }
    ctx.save();
    ctx.translate(...interpolate(cursor,t));
    let scale=.84;
    for(const click of [.88,2.37,3.7,7.53,9.3,10.86]) {
      const d=(t-click)*2.4;
      if(d>=0 && d<1) {
        ctx.strokeStyle='rgba(178,224,255,'+(1-d)+')';
        ctx.lineWidth=3;
        ctx.beginPath();
        ctx.arc(0,0,5+d*27,0,7);
        ctx.stroke();
        scale*=1-.2*Math.sin(d*Math.PI);
      }
    }
    ctx.scale(scale,scale);
    ctx.shadowBlur=4; ctx.shadowColor='#000a'; ctx.shadowOffsetY=2;
    ctx.fillStyle='white'; ctx.lineWidth=1.8; ctx.strokeStyle='#151515'; ctx.lineJoin='round';
    ctx.fill(arrow); ctx.stroke(arrow);
    ctx.restore();
    // Dip briefly into the workspace background at the loop seam.
    if(t>13.55 || t<.32) {
      ctx.resetTransform();
      ctx.fillStyle='#151419';
      ctx.globalAlpha=t>13.55 ? (t-13.55)/.45 : 1-t/.32;
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.globalAlpha=1;
    }
  }

  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.querySelector('dialog');
  const intro=document.querySelector('.intro');
  let visible=false, loaded=false, paused=reduce.matches, time=0, last=0, frame;
  function tick(now) {
    if(!last || now-last>=30) {
      if(last) time=(time+(now-last)/1000)%14;
      last=now;
      draw(time);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if(visible && !atlas.src) atlas.src=ai?'ai-panel.webp':'workspace.webp';
    if(visible && loaded && !paused && !document.hidden && !dialog.open && intro.hidden) {
      frame=requestAnimationFrame(tick);
    }
  }
  atlas.onload=()=>{ loaded=true; draw(paused?12:.35); sync(); };
  function toggle(){ paused=!paused; sync(); }
  canvas.onclick=toggle;
  canvas.onkeydown=e=>{
    if(e.key===' ' || e.key==='Enter') { e.preventDefault(); toggle(); }
  };
  const observer=new MutationObserver(sync);
  observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  observer.observe(intro,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',()=>{paused=reduce.matches; if(paused && loaded) draw(12); sync();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>=.25;
      sync();
    },{threshold:[0,.25]}).observe(canvas);
  } else { visible=true; sync(); }
  }
  player(document.querySelector('#workspace'),false);
  player(document.querySelector('#ai-workspace'),true);
})();
