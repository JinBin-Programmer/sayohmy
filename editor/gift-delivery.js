/* Print-friendly portrait QR card. QR modules are square, black on white,
   and isolated from decoration by a quiet zone of at least four modules. */
(function(root) {
  'use strict';
  const W=1200,H=1800, FONT='system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  const glyphs=s=>typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s)].map(x=>x.segment):Array.from(s);
  function lines(ctx,value,width,maxLines) {
    const chars=glyphs(String(value||'').replace(/\s+/g,' ').trim()), output=[];
    let current='';
    for(const char of chars) {
      if(current && ctx.measureText(current+char).width>width) { output.push(current.trim()); current=char; }
      else current+=char;
    }
    if(current.trim()) output.push(current.trim());
    if(output.length>maxLines) {
      output.length=maxLines;
      let last=output[maxLines-1];
      while(last && ctx.measureText(last+'…').width>width) last=glyphs(last).slice(0,-1).join('');
      output[maxLines-1]=last+'…';
    }
    return output;
  }
  function fit(ctx,value,width,maxLines,preferred,minimum,weight) {
    let size=preferred, result;
    for(;size>=minimum;size-=2) {
      ctx.font=weight+' '+size+'px '+FONT;
      result=lines(ctx,value,width,maxLines+1);
      if(result.length<=maxLines && result.every(line=>ctx.measureText(line).width<=width)) break;
    }
    size=Math.max(size,minimum);ctx.font=weight+' '+size+'px '+FONT;
    result=lines(ctx,value,width,maxLines);
    return {lines:result,size,lineHeight:size*1.25};
  }
  function block(ctx,value,{y,width=960,maxLines=2,preferred=64,minimum=22,weight=600,color}) {
    if(!value) return;
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    const fitted=fit(ctx,value,width,maxLines,preferred,minimum,weight);
    fitted.lines.forEach((line,i)=>ctx.fillText(line,W/2,y+(i-(fitted.lines.length-1)/2)*fitted.lineHeight,width));
  }
  function qrGeometry(count,box=760) {
    if(!Number.isInteger(count)||count<21||count>177) throw Error('Invalid QR module count');
    const cell=Math.floor(box/(count+8));
    return {cell,count,side:(count+8)*cell,offset:4*cell};
  }
  function draw(canvas,opts,qrcode) {
    const cfg=root.SOMGift.delivery(opts.delivery), palette=root.SOMGift.palettes[cfg.style];
    canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
    ctx.fillStyle=palette.bg;ctx.fillRect(0,0,W,H);
    const grad=ctx.createLinearGradient(0,0,W,H);
    grad.addColorStop(0,cfg.style==='midnight'?'#34384b':'#ffffff60');grad.addColorStop(1,cfg.style==='midnight'?'#1a1e2c':'#d1a58b16');
    ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=palette.light;ctx.lineWidth=3;ctx.strokeRect(45,45,W-90,H-90);ctx.lineWidth=1;ctx.strokeRect(61,61,W-122,H-122);
    // Subtle decorative marks kept well away from the QR.
    function heart(cx,cy,size) {
      ctx.strokeStyle=palette.light;ctx.lineWidth=3;ctx.beginPath();
      ctx.moveTo(cx,cy+size*.42);
      ctx.bezierCurveTo(cx-size*.78,cy-size*.05,cx-size*.47,cy-size*.63,cx,cy-size*.2);
      ctx.bezierCurveTo(cx+size*.47,cy-size*.63,cx+size*.78,cy-size*.05,cx,cy+size*.42);
      ctx.closePath();ctx.stroke();
    }
    heart(W/2,155,57);heart(W/2,H-135,34);
    block(ctx,cfg.title||opts.title,{y:340,width:940,maxLines:3,preferred:72,minimum:25,weight:700,color:palette.ink});
    block(ctx,cfg.subtitle||opts.subtitle,{y:515,width:930,maxLines:2,preferred:42,minimum:22,weight:500,color:palette.accent});
    const box=760,x=(W-box)/2,y=610;
    ctx.fillStyle='#fff';ctx.fillRect(x,y,box,box);
    if(opts.url) {
      const url=root.SOMGift.recipientUrl(opts.url);
      if(!url)throw Error('Invalid recipient URL');
      if(typeof qrcode!=='function')throw Error('QR unavailable');
      const qr=qrcode(0,'M');qr.addData(url);qr.make();
      const g=qrGeometry(qr.getModuleCount(),box), qx=x+Math.floor((box-g.side)/2)+g.offset, qy=y+Math.floor((box-g.side)/2)+g.offset;
      ctx.fillStyle='#111';
      for(let r=0;r<g.count;r++)for(let c=0;c<g.count;c++)if(qr.isDark(r,c))ctx.fillRect(qx+c*g.cell,qy+r*g.cell,g.cell,g.cell);
    } else {
      ctx.strokeStyle='#d9d2cd';ctx.lineWidth=4;ctx.setLineDash([14,12]);ctx.strokeRect(x+65,y+65,box-130,box-130);ctx.setLineDash([]);
      block(ctx,opts.sampleLabel,{y:y+box/2,width:box-160,maxLines:4,preferred:44,minimum:20,weight:600,color:'#766b65'});
    }
    block(ctx,opts.scan,{y:1465,width:940,maxLines:2,preferred:46,minimum:22,weight:600,color:palette.ink});
    block(ctx,'Say Oh My!',{y:1570,width:940,maxLines:1,preferred:34,minimum:22,weight:600,color:palette.accent});
    return canvas;
  }
  root.SOMGiftDelivery={W,H,lines,fit,qrGeometry,draw};
})(globalThis);
