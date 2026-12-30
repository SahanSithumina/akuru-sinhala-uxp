// Simulated Illustrator workspace with real Akuru Ai captures. Camera units are 1440 x 810.
function drawIllustrator(g,atlas,t,tween,arrow){
  const [z,x,y]=tween([[0,1,0,0],[1.4,1.72,1010,143],[4.7,1.72,1010,143],[6.1,1.64,913,502],[6.9,1.64,913,502],[8.1,1,0,0],[10,1,0,0],[11.6,1.23,0,145],[14,1.23,0,145]],t);
  g.setTransform(z,0,0,z,-x,-y);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const label=(s,x,y,size=15,c='#ddd',weight=400)=>{
    g.fillStyle=c;g.font=weight+' '+size+'px "Segoe UI",sans-serif';g.fillText(s,x,y);
  };
  const shape=(c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))};
  const disk=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()};
  rect(0,0,1440,810,'#515151');
  rect(0,0,1440,82,'#292929');
  rect(0,0,1440,35,'#353535');
  rect(6,5,26,25,'#351800');label('Ai',10,24,17,'#ff9a00',700);
  label('File     Edit     Object     Type     Select     Effect     View     Window     Help',53,23);
  label('Essentials Classic      |       −      □      ×',1190,23);
  label(t<7?'No Selection':'Type',14,64);
  rect(135,45,23,23,'#193842');rect(172,45,23,23,'#fff');
  label('Stroke   ▾      |       Opacity    100%    ▾        |       Character     FMMalithix    ▾       72 pt    ▾        |       Paragraph      ≡',211,63);
  rect(0,82,1440,33,'#222');rect(69,82,326,33,'#414141');
  label('Welcome.ai* @ 75% (RGB/Preview)     ×',84,104,14);
  rect(0,82,68,728,'#303030');rect(0,115,1440,2,'#161616');
  rect(5,126,29,31,'#171717');
  for(const [i,s] of ['◥','◩','✎','⌁','T','╱','□','○','↶','◇','✂','▦','▧','◐','✥','⌕'].entries())
    label(s,11+i%2*29,149+Math.floor(i/2)*36,19);
  rect(10,439,33,33,'#fff');rect(12,441,29,29,'#183842');rect(27,455,31,31,'#ddd');rect(32,460,21,21,'#303030');
  rect(0,782,1440,28,'#303030');label('75%    ▾          01   ▾                                   Selection',16,801,13);
  rect(982,84,458,698,'#303030');label('Akuru Ai',1009,108,15,'#fff',600);label('»',1404,108,20);

  // Vector postcard, with layered hills and the Nine Arch Bridge.
  g.save();g.translate(173,148);
  g.beginPath();g.rect(0,0,700,600);g.clip();
  const sky=g.createLinearGradient(0,0,0,410);sky.addColorStop(0,'#fff4d6');sky.addColorStop(1,'#ffba74');
  rect(0,0,700,600,sky);
  g.textAlign='center';label('S R I    L A N K A',350,53,18,'#884128',700);
  disk(407,309,104,'#ff7745');
  shape('#e38b57','M0 230L80 254L194 211L328 315L486 284L561 230L705 270V610H0Z');
  shape('#75a59a','M0 325Q103 225 233 302T447 347Q561 223 710 200V605H0Z');
  shape('#337978','M0 280Q140 285 250 393Q403 466 700 271V605H0Z');
  shape('#175359','M0 327L145 367Q365 579 700 309V608H0Z');
  g.save();g.translate(48,367);g.rotate(-.055);
  rect(0,-6,630,8,'#623e37');rect(0,2,630,15,'#ffd28c');
  for(let i=0;i<9;i++){
    g.save();g.translate(i*70,16);
    shape('#c56b42','M0 0H70V174H57V42C57 5 13 5 13 42V174H0Z');
    shape('#ffb769','M0 0H70V174H64V42C64 0 6 0 6 42V174H0Z');
    g.restore();
  }
  for(let i=0;i<3;i++){
    const x=210+i*68;rect(x,-34,65,28,'#a13724');rect(x,-37,65,4,'#263c42');
    for(let j=0;j<5;j++)rect(x+5+j*12,-30,8,11,'#ffe6a9');
  }
  g.restore();
  shape('#102f39','M0 327Q135 372 250 502T700 305V610H0Z');
  shape('#0e4248','M0 445Q124 523 335 528T700 440V610H0Z');
  for(let i=0;i<3;i++){
    g.save();g.translate(142+i*41,233-i%2*23);g.scale(.75+i*.13,.75+i*.13);
    shape('#183842','M-16 -5Q-5 -5 0 0Q7 -7 16 -5Q4 -1 0 6Q-6 -2 -16 -5');g.restore();
  }
  for(let i=0;i<36;i++){
    g.save();g.translate(i%2?698:2,377+i*7);g.scale(i%2?-1:1,1);g.rotate(-.8+Math.sin(i*8)*.65);
    shape(i%3?'#102f39':'#236061','M0 0Q30 -34 105 -3Q64 12 0 0');g.restore();
  }
  label('E L L A     /     N I N E   A R C H   B R I D G E',350,569,13,'#ffda98',600);
  g.restore();

  const count=Math.max(0,Math.min(10,Math.floor((t-1.55)*4)+1));
  const px=1000,py=120;
  g.drawImage(atlas,t>=7?800:count?400:0,0,400,660,px,py,400,660);
  if(count>1 && t<7){
    const k=count-2;
    for(let i=0;i<2;i++)g.drawImage(atlas,k%6*200,700+Math.floor(k/6)*110+i*55,200,55,px+20,py+174+i*206,200,55);
  }
  const [cy]=tween([[8.6,448],[10,275]],t);
  if(t>=7){
    g.drawImage(atlas,0,920,1200,180,103,cy-76,840,126);
    if(t<10.7){
      g.strokeStyle='#3675ff';g.lineWidth=1.6;g.strokeRect(264,cy-58,518,113);
      for(const a of [264,523,782])for(const b of [cy-58,cy+55])rect(a-4,b-4,8,8,'#3675ff');
      if(t>9.7)rect(523,149,1,599,'#ef38bf');
    }
  }
  const pos=tween([[0,777,527],[1.35,1062,310],[1.75,1062,310],[2.6,1232,349],[4.3,1232,349],[5.4,1110,681],[5.8,1110,681],[6.65,1291,739],[7.14,1291,739],[8.6,550,448],[10,550,275],[10.7,918,529],[14,918,529]],t);
  g.save();g.translate(...pos);
  for(const c of [1.35,6.9,8.55,10.7]){
    const f=(t-c)*2.5;
    if(f>=0&&f<1){g.strokeStyle='rgba(255,165,65,'+(1-f)+')';g.lineWidth=4;g.beginPath();g.arc(0,0,7+24*f,0,7);g.stroke()}
  }
  g.fillStyle='#fff';g.strokeStyle='#222';g.lineWidth=2;g.fill(arrow);g.stroke(arrow);g.restore();
  if(t<.35||t>13.5)rect(0,0,1440,810,'rgba(24,23,28,'+(t<.35?1-t/.35:(t-13.5)*2)+')');
}

