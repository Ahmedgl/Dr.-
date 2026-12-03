/* DREAM HOUSE — clear corporate PDF renderer */
(function(){
  'use strict';
  const A4W=1654,A4H=2339,M=72;
  const C={primary:'#B5B86E',secondary:'#C8A6D0',accent:'#9E1236',navy:'#B5B86E',slate:'#F7F6EF',plum:'#F3EAF4',border:'#E5E1D4',graphite:'#302D29',muted:'#817B75',blue:'#C8A6D0',violet:'#C8A6D0',coral:'#9E1236',amber:'#B5B86E',soft:'#F7F6EF',softV:'#F3EAF4',softB:'#F3EAF4',softN:'#F7F6EF',white:'#FFFFFF',ink:'#302D29'};
  const money=n=>new Intl.NumberFormat('ar-EG').format(Number(n||0))+' ج.م';
  const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
  const has=v=>{const s=clean(v);return s!==''&&s!=='—'&&s!=='undefined'&&s!=='null'};
  const hasNonZero=v=>has(v)&&!/^0(?:\.0+)?$/.test(clean(v));
  function roundRect(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function wrap(ctx,text,maxWidth,font){text=clean(text);if(!text)return [''];ctx.font=font;const words=text.split(' '),lines=[];let line='';for(const word of words){const t=line?line+' '+word:word;if(ctx.measureText(t).width<=maxWidth)line=t;else{if(line)lines.push(line);line=word}}if(line)lines.push(line);return lines.length?lines:[''];}
  function rtl(ctx,text,x,y,w,size,color,weight='500',maxLines=2){ctx.font=`${weight} ${size}px Cairo, Arial, sans-serif`;ctx.fillStyle=color;ctx.direction='rtl';ctx.textAlign='right';ctx.textBaseline='top';const lines=wrap(ctx,text,w,ctx.font).slice(0,maxLines);const lh=Math.round(size*1.45);lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lh));return lines.length*lh;}
  function ltr(ctx,text,x,y,size,color,weight='500'){ctx.font=`${weight} ${size}px Inter, Arial, sans-serif`;ctx.fillStyle=color;ctx.direction='ltr';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(clean(text),x,y);}
  function groupOf(x){if(x?.category==='أراضي'||String(x?.type||'').includes('أرض')||x?.type==='أسهم')return 'أراضي';if(['شقة','فيلا'].includes(x?.type))return 'شقق';if(['عمارة','برج','بيت','بيت مشاركة'].includes(x?.type))return 'عمارات';return 'أخرى';}
  function derived(x){
    const d=clean(x?.desc),o={...x};
    const first=re=>{const m=d.match(re);return m?clean(m[1]):''};
    if(!has(o.elevator))o.elevator=/أسانسير\s*(?:شغال|موجود|يوجد)/i.test(d)?'يوجد':/بدون أسانسير|لا يوجد أسانسير/i.test(d)?'لا يوجد':'';
    if(!has(o.buildingElevator))o.buildingElevator=/أسانسير\s*(?:شغال|موجود|يوجد)/i.test(d)?'يوجد':'';
    if(!hasNonZero(o.rooms)){const m=d.match(/(\d+)\s*(?:غرف|غرفة|غرف نوم)/);if(m)o.rooms=m[1]}
    if(!hasNonZero(o.baths)){const m=d.match(/(\d+)\s*(?:حمام|حمامات)/);if(m)o.baths=m[1]}
    if(!has(o.reception)){const m=d.match(/ريسبشن\s*([^،|.]+)/);if(m)o.reception=clean(m[1])}
    if(!has(o.kitchen)&&/مطبخ/i.test(d))o.kitchen=first(/(مطبخ[^،|.]*)/i)||'مذكور في التفاصيل';
    if(!has(o.floor)&&/الدور/i.test(d))o.floor=first(/الدور\s*([^،|.]+)/i);
    if(!has(o.building)&&/برج|عمارة/i.test(d))o.building=first(/((?:برج|عمارة)\s*[^،|.]*)/i);
    if(!has(o.floors)){const m=d.match(/(\d+(?:\s*\+\s*\d+)?\s*(?:أدوار|ادوار|دور))/i);if(m)o.floors=clean(m[1])}
    if(!has(o.shops)){const m=d.match(/(\d+)\s*محلات?/i);if(m)o.shops=m[1]}
    if(!has(o.meters)&&/عدادات?/i.test(d))o.meters=first(/(كامل\s+العدادات|بكامل\s+العدادات|عدادات?[^،|.]*)/i)||'مذكورة في التفاصيل';
    if(!has(o.buildingLicense))o.buildingLicense=first(/(مرخص(?:ة|ه)?[^|]*)/i);
    if(!has(o.license))o.license=first(/(مرخص(?:ة|ه)?[^|]*)/i);
    if(!has(o.buildingFacade))o.buildingFacade=first(/(واجه[هة][^|]*)/i);
    if(!has(o.facade))o.facade=first(/(واجه[هة][^|]*)/i);
    if(!has(o.buildingCorner)&&/ناصي[هة]/i.test(d))o.buildingCorner='نعم';
    if(!has(o.corner)&&/ناصي[هة]/i.test(d))o.corner='نعم';
    if(!has(o.roof)&&/روف/i.test(d))o.roof='يوجد روف / ملحق';
    if(!has(o.finish)&&/سوبر لوكس|ألترا|تشطيب/i.test(d))o.finish=first(/((?:ألترا\s+)?(?:سوبر لوكس|تشطيب)[^،|.]*)/i)||'مذكور في التفاصيل';
    return o;
  }
  const labelMap={area:'المنطقة',purpose:'الغرض',status:'الحالة',owner:'المالك',phone:'الهاتف',floor:'الدور',building:'البرج / العمارة',elevator:'الأسانسير',rooms:'الغرف',baths:'الحمامات',kitchen:'المطبخ',reception:'تقسيمة الريسبشن',finish:'التشطيب',apartmentLegal:'الرخصة / القانونية',floors:'عدد الأدوار',buildingElevator:'الأسانسير',shops:'عدد المحلات',meters:'العدادات',buildingLicense:'الرخصة / الترخيص',buildingLegal:'الصلاحية / القانونية',buildingFacade:'الواجهة',buildingCorner:'ناصية',roof:'الروف / الملحق',license:'الرخصة / الترخيص',legal:'الصلاحية / القانونية',facade:'الواجهة',corner:'ناصية',landUse:'نوع الأرض',landLocation:'موقع الأرض'};
  const ignored=new Set(['id','category','source','created_at','updated_at','createdBy','price','size','priceText','sizeText','title','type','desc','image_url','images']);
  function fields(x){
    x=derived(x);const g=groupOf(x),out=[];
    const push=(k,v,label=labelMap[k])=>{if(has(v))out.push([label||k,String(v)]);};
    push('area',x.area);push('purpose',x.purpose);push('status',x.status);push('owner',x.owner);push('phone',x.phone);
    if(g==='أراضي'){push('license',x.license);push('legal',x.legal);push('facade',x.facade);push('corner',x.corner);push('landUse',x.landUse);push('landLocation',x.landLocation);}
    else if(g==='شقق'){push('floor',x.floor);push('building',x.building);push('elevator',x.elevator);if(hasNonZero(x.rooms))push('rooms',`${x.rooms} غرف`);if(hasNonZero(x.baths))push('baths',`${x.baths} حمام`);push('kitchen',x.kitchen);push('reception',x.reception);push('finish',x.finish);push('apartmentLegal',x.apartmentLegal);}
    else if(g==='عمارات'){push('floors',x.floors||x.floor);push('buildingElevator',x.buildingElevator);push('shops',x.shops);push('meters',x.meters);push('buildingLicense',x.buildingLicense);push('buildingLegal',x.buildingLegal);push('buildingFacade',x.buildingFacade);push('buildingCorner',x.buildingCorner);push('roof',x.roof);}
    for(const [k,v] of Object.entries(x)){if(ignored.has(k)||k in labelMap||!has(v)||typeof v==='object')continue;push(k,v,k)}
    return out;
  }
  const palette={أراضي:{accent:C.amber,soft:C.soft,badge:'أرض'},شقق:{accent:C.blue,soft:C.softB,badge:'شقة'},عمارات:{accent:C.navy,soft:C.softN,badge:'عمارة'},أخرى:{accent:C.violet,soft:C.softV,badge:'عقار'}};
  function drawField(ctx,f,x,y,w,h){ctx.fillStyle='#F3EAF4';roundRect(ctx,x,y,w,h,13);ctx.fill();rtl(ctx,f[0],x+w-14,y+9,w-28,12,'#817B75','700',1);rtl(ctx,f[1],x+w-14,y+30,w-28,15,'#302D29','700',2);}
  function drawCard(ctx,raw,x,y,w,h,idx){
    const v=derived(raw),g=groupOf(v),pal=palette[g]||palette.أخرى;
    const teal='#B5B86E',gold='#9E1236',line='#E5E1D4',muted='#817B75',ink='#302D29';
    ctx.save();
    ctx.fillStyle='#ffffff';roundRect(ctx,x,y,w,h,22);ctx.fill();
    ctx.strokeStyle='#E5E1D4';ctx.lineWidth=2;roundRect(ctx,x,y,w,h,22);ctx.stroke();
    // Primary sage identity bar
    ctx.fillStyle=teal;roundRect(ctx,x,y,w,76,20);ctx.fill();ctx.fillRect(x,y+48,w,28);
    rtl(ctx,v.title||v.type||'عقار',x+w-24,y+17,w-210,23,'#302D29','800',1);
    rtl(ctx,`#${v.id||idx+1}`,x+w-24,y+48,100,11,'#5F6040','600',1);
    const area=clean(v.area||'');
    const pillW=Math.min(190,Math.max(90,area.length*12+34));
    ctx.fillStyle='#C8A6D0';roundRect(ctx,x+18,y+18,pillW,38,18);ctx.fill();
    ctx.font='700 13px Cairo, Arial';ctx.fillStyle='#302D29';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';ctx.fillText(area||'الفيوم',x+18+pillW/2,y+37, pillW-16);
    // Warm neutral price band with burgundy price accent
    ctx.fillStyle='#F7F6EF';ctx.fillRect(x+1,y+76,w-2,106);
    rtl(ctx,v.priceText||money(v.price),x+w-22,y+91,w-44,26,gold,'800',1);
    const unit=has(v.size)&&Number(v.size)>0?`${new Intl.NumberFormat('ar-EG').format(Number(v.price||0)/Number(v.size))} جنيه/م²`:'';
    if(unit)rtl(ctx,unit,x+w-24,y+129,w-44,11,muted,'600',1);
    rtl(ctx,has(v.status)?v.status:'كاش',x+22,y+125,w/2,13,muted,'500',1);
    // Address row
    let yy=y+194;
    const address=has(v.address)?v.address:(has(v.location)?v.location:(has(v.desc)?'':area));
    if(has(address)){rtl(ctx,`العنوان: ${address}`,x+w-22,yy,w-44,14,ink,'600',2);yy+=48;}
    ctx.strokeStyle=line;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+14,yy-8);ctx.lineTo(x+w-14,yy-8);ctx.stroke();
    // Compact two-column facts, matching the reference hierarchy
    const fs=fields(v).filter(f=>!['المنطقة','الحالة','المالك','الهاتف'].includes(f[0]));
    const baseFacts=[];
    if(has(v.floor))baseFacts.push(['الدور',v.floor]);
    if(has(v.size))baseFacts.push(['المساحة',`${v.size} م²`]);
    if(hasNonZero(v.rooms))baseFacts.push(['الغرف',v.rooms]);
    if(hasNonZero(v.baths))baseFacts.push(['الحمامات',v.baths]);
    fs.forEach(f=>{if(baseFacts.length<8&&!baseFacts.some(z=>z[0]===f[0]))baseFacts.push(f)});
    const colW=(w-48)/2, rowH=43;
    baseFacts.slice(0,8).forEach((f,j)=>{
      const col=j%2,row=Math.floor(j/2),xx=x+24+col*(colW+0);
      const right=xx+colW;
      rtl(ctx,`${f[0]}:`,right,yy+row*rowH,colW*.42,12,muted,'500',1);
      rtl(ctx,String(f[1]),right-colW*.43,yy+row*rowH,colW*.40,13,ink,'800',1);
    });
    yy+=Math.ceil(Math.min(baseFacts.length,8)/2)*rowH+8;
    // Finish / legal chips
    const chips=[];
    if(has(v.finish))chips.push(v.finish);
    if(has(v.license||v.apartmentLegal||v.buildingLicense))chips.push(v.license||v.apartmentLegal||v.buildingLicense);
    if(has(v.elevator||v.buildingElevator))chips.push('أسانسير');
    if(has(v.meters))chips.push(v.meters);
    if(has(v.legal||v.buildingLegal))chips.push(v.legal||v.buildingLegal);
    if(chips.length){
      let cx=x+w-20,cy=Math.min(y+h-42,yy+2);
      ctx.font='700 11px Cairo, Arial';ctx.textAlign='right';ctx.textBaseline='middle';ctx.direction='rtl';
      chips.slice(0,4).forEach(ch=>{const cw=Math.min(150,ctx.measureText(ch).width+28);cx-=cw;ctx.fillStyle='#F3EAF4';roundRect(ctx,cx,cy,cw,30,15);ctx.fill();ctx.fillStyle='#51404F';ctx.fillText(ch,cx+cw/2,cy+15,cw-12);cx-=8;});
    }
    // Keep original description visible in a restrained footer when space allows
    if(has(v.desc)&&h>570){
      const descY=Math.min(y+h-76,yy+38);
      ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(x+18,descY-10);ctx.lineTo(x+w-18,descY-10);ctx.stroke();
      rtl(ctx,v.desc,x+w-22,descY,w-44,11,muted,'500',2);
    }
    ctx.restore();
  }
  function drawPage(kind,items,pageNo,totalPages){
    const c=document.createElement('canvas');c.width=A4W;c.height=A4H;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;
    // Clean white catalog page; no promotional cover or oversized title block.
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,A4W,A4H);
    ctx.fillStyle='#B5B86E';ctx.fillRect(M,62,A4W-2*M,7);
    // Compact identity row, matching the reference's simple header.
    ltr(ctx,'01035032020',M,91,21,'#9E1236','700');
    rtl(ctx,'DREAM HOUSE  |  كشف عروض عقارية',A4W-M,84,610,25,'#302D29','800',1);
    ctx.strokeStyle='#E5E1D4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(M,137);ctx.lineTo(A4W-M,137);ctx.stroke();
    if(kind==='clients'){
      const y=166,w=A4W-2*M,h=A4H-250;ctx.fillStyle='#fff';roundRect(ctx,M,y,w,h,22);ctx.fill();ctx.strokeStyle='#E5E1D4';ctx.lineWidth=2;ctx.stroke();
      items.forEach((x,i)=>{const yy=y+25+i*300;if(yy+270>y+h)return;rtl(ctx,x.name||'عميل',A4W-M-30,yy,600,23,'#302D29','800',1);const fs=[['الهاتف',x.phone],['الطلب',x.type],['الميزانية',money(x.budget)],['المنطقة',x.area||'كل الفيوم'],['الحالة',x.status],['ملاحظات',x.notes||'لا توجد ملاحظات']].filter(f=>has(f[1]));fs.forEach((f,j)=>drawField(ctx,f,M+30+(j%3)*((w-78)/3+9),yy+48+Math.floor(j/3)*82,(w-78)/3,68));ctx.strokeStyle='#E5E1D4';ctx.beginPath();ctx.moveTo(M+30,yy+270);ctx.lineTo(A4W-M-30,yy+270);ctx.stroke()});
    }else{
      const gap=20,top=160,bottom=90,cols=2,rows=3,cardW=Math.floor((A4W-2*M-gap)/2),cardH=Math.floor((A4H-top-bottom-gap*(rows-1))/rows);
      items.forEach((x,i)=>{const col=1-(i%2),row=Math.floor(i/2);drawCard(ctx,x,M+col*(cardW+gap),top+row*(cardH+gap),cardW,cardH,(pageNo-1)*6+i)});
    }
    const fy=A4H-54;ctx.strokeStyle='#E5E1D4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(M,fy);ctx.lineTo(A4W-M,fy);ctx.stroke();
    rtl(ctx,`عدد العروض: ${items.length}`,A4W-M,fy+14,260,11,'#817B75','600',1);
    ltr(ctx,`${new Date().toLocaleDateString('ar-EG')}   ·   ${pageNo} / ${totalPages}`,M,fy+14,11,'#817B75','600');
    return c;
  }
  function ascii(s){return new TextEncoder().encode(s)}
  function addPdf(jpegs){
    const objects=[],add=p=>{objects.push(p);return objects.length},catalog=add([]),pages=add([]),pageRefs=[];
    jpegs.forEach((data,i)=>{const b64=data.split(',')[1],bin=atob(b64),bytes=new Uint8Array(bin.length);for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);const img=add([ascii(`<< /Type /XObject /Subtype /Image /Width ${A4W} /Height ${A4H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`),bytes,ascii('\nendstream')]);const content=`q\n595.28 0 0 841.89 0 0 cm\n/Im${i+1} Do\nQ`;const cr=add([ascii(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)]);const pr=add([ascii(`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${i+1} ${img} 0 R >> >> /Contents ${cr} 0 R >>`)]);pageRefs.push(pr)});
    objects[catalog-1]=[ascii(`<< /Type /Catalog /Pages ${pages} 0 R >>`)];objects[pages-1]=[ascii(`<< /Type /Pages /Kids [${pageRefs.map(r=>r+' 0 R').join(' ')}] /Count ${pageRefs.length} >>`)];
    const header=ascii('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');let chunks=[header],offsets=[0],pos=header.length;objects.forEach((parts,i)=>{const h=ascii(`${i+1} 0 obj\n`),t=ascii('\nendobj\n');offsets.push(pos);chunks.push(h);pos+=h.length;for(const part of parts){chunks.push(part);pos+=part.length}chunks.push(t);pos+=t.length});const xrefPos=pos;let xref=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;for(let i=1;i<offsets.length;i++)xref+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';xref+=`trailer\n<< /Size ${objects.length+1} /Root ${catalog} 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;chunks.push(ascii(xref));return new Blob(chunks,{type:'application/pdf'});
  }
  window.DreamHousePDF={async export(kind,items,filename){if(!Array.isArray(items)||!items.length)throw new Error('لا توجد بيانات للتصدير');const perPage=kind==='clients'?3:6,groups=[];for(let i=0;i<items.length;i+=perPage)groups.push(items.slice(i,i+perPage));const jpegs=[];for(let i=0;i<groups.length;i++){const c=drawPage(kind,groups[i],i+1,groups.length);jpegs.push(c.toDataURL('image/jpeg',0.97));await new Promise(r=>setTimeout(r,0))}const blob=addPdf(jpegs),file=new File([blob],filename,{type:'application/pdf'});if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:filename});return 'shared'}catch(e){if(e?.name==='AbortError')return 'cancelled'}}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},30000);return 'downloaded'}};
})();
