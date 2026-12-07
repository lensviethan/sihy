/* SIHY Luxury Lens – menu, slider, xem nhanh sản phẩm, giỏ hàng, đặt hàng qua Zalo/Messenger */
(function(){
var P=window.SIHY_P||{},ZALO='0862626488',MESS='https://m.me/sihylens.vn',KEY='sihy_cart';
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function vnd(n){return n.toLocaleString('vi-VN')+'đ'}
/* kính áp tròng: giá cho 1 chiếc (phụ kiện thì không) */
function isLens(p){return !!p&&!!p.c&&p.c!=='Phụ kiện'}
function unit(p){return isLens(p)?'<small class="unit">/1 chiếc</small>':''}
function line(p,q,o,sum){return '- '+p.n+(o?' ('+o+')':'')+': '+(isLens(p)?q+' chiếc x '+vnd(p.p)+'/chiếc':'x'+q)+' = '+vnd(sum)}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
var cart=load();
function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}
var DO=['0.00'];for(var x=50;x<=600;x+=25)DO.push('-'+(x/100).toFixed(2));for(x=650;x<=1000;x+=50)DO.push('-'+(x/100).toFixed(2));

/* logo: dòng dưới dài đúng bằng chữ SIHY */
function fitLogo(){$$('.logo-svg').forEach(function(sv){var a=$('.l1',sv),b=$('.l2',sv);try{var w=Math.ceil(a.getComputedTextLength()-1);if(w>0){b.setAttribute('textLength',w);sv.setAttribute('viewBox','0 0 '+w+' 46');sv.setAttribute('width',w)}}catch(e){}})}
fitLogo();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitLogo);
/* video trang chủ: đọc danh sách từ data/videos.json (sửa ở trang quản lý video) */
var vb=$('#vids');
if(vb&&window.fetch){fetch(vb.dataset.src+'?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(list){if(!list||!list.length)return;
 vb.innerHTML=list.filter(function(v){return /^https?:\/\//.test(v.url||'')}).map(function(v){var m=/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/.exec(v.url||''),y=m&&m[1],t=esc(v.title||'Video SIHY');
  return '<a class="vid'+(y?'':' novid')+'" href="'+esc(v.url)+'" target="_blank" rel="noopener" aria-label="Xem video '+t+'">'+(y?'<img src="https://i.ytimg.com/vi/'+y+'/hqdefault.jpg" alt="'+t+'" loading="lazy">':'')+'<i></i><span>'+t+'</span></a>'}).join('')}).catch(function(){})}
/* menu điện thoại */
var dr=$('#drawer');
$$('[data-open-menu]').forEach(function(b){b.onclick=function(){dr.hidden=false}});
if(dr){dr.onclick=function(e){if(e.target===dr||e.target.closest('[data-close]'))dr.hidden=true}}

/* slider */
var sl=$('.slider');
if(sl){var a=$$('a',sl),dots=$('.dots',sl),i=0,t;
 a.forEach(function(_,k){var b=document.createElement('button');b.setAttribute('aria-label','Ảnh '+(k+1));b.onclick=function(){go(k);run()};dots.appendChild(b)});
 function go(k){a[i].classList.remove('on');dots.children[i].classList.remove('on');i=k;a[i].classList.add('on');dots.children[i].classList.add('on')}
 function run(){clearInterval(t);t=setInterval(function(){go((i+1)%a.length)},4500)}
 go(0);run()}

/* lọc theo danh mục + xem thêm từng 4 sản phẩm */
function paged(g,c){var step=+g.dataset.page||0,btn=$('#more-btn');
 if(c!==undefined)g._c=c;c=g._c||'all';
 var list=$$('.card',g).filter(function(cd){return c==='all'||cd.dataset.c===c});
 $$('.card',g).forEach(function(cd){cd.hidden=true});list.forEach(function(cd,k){cd.hidden=step?k>=g._n:false});
 if(btn){var left=list.length-g._n;btn.parentNode.hidden=left<=0;btn.textContent='Xem thêm '+Math.min(step,left)+' sản phẩm'}}
$$('.tabs[data-filter]').forEach(function(tb){var g=$(tb.getAttribute('data-filter')),step=+g.dataset.page||0;g._n=step;
 $$('button',tb).forEach(function(b){b.onclick=function(){$$('button',tb).forEach(function(x){x.classList.toggle('on',x===b)});var c=b.dataset.c;
  if(step){g._n=step;paged(g,c)}else $$('.card',g).forEach(function(cd){cd.hidden=!(c==='all'||cd.dataset.c===c)})}});
 if(step){paged(g,'all');var mb=$('#more-btn');if(mb)mb.onclick=function(){g._n+=step;paged(g)}}});

/* giỏ hàng */
function count(){return cart.reduce(function(s,x){return s+x.q},0)}
function total(){return cart.reduce(function(s,x){return s+(P[x.id]?P[x.id].p:0)*x.q},0)}
function badge(){$$('.cart-n').forEach(function(e){var n=count();e.textContent=n;e.hidden=!n})}
function add(id,q,opt){var k=id+'|'+(opt||'');var f=cart.filter(function(x){return x.k===k})[0];
 if(f)f.q+=q;else cart.push({k:k,id:id,q:q,o:opt||''});save(cart);badge()}
var cd=$('#cart');
function render(){if(!cd)return;var it=$('.items',cd);
 if(!cart.length){it.innerHTML='<p class="empty">Giỏ hàng đang trống.<br>Chọn mẫu lens bạn thích để thêm vào giỏ.</p>';$('.sum',cd).hidden=true;return}
 $('.sum',cd).hidden=false;
 it.innerHTML=cart.map(function(x,n){var p=P[x.id]||{n:x.id,p:0,i:''};return '<div class="ci"><img src="'+p.i+'" alt=""><div><b>'+esc(p.n)+'</b>'+(x.o?'<small>'+esc(x.o)+'</small><br>':'')+'<small>'+vnd(p.p)+(isLens(p)?'/1 chiếc':'')+'</small><div class="q"><button data-n="'+n+'" data-cq="-1" aria-label="Giảm">−</button><span>'+x.q+'</span><button data-n="'+n+'" data-cq="1" aria-label="Tăng">+</button></div></div><button class="rm" data-rm="'+n+'">Xóa</button></div>'}).join('');
 var tt=total();$('#c-sub').textContent=vnd(tt);$('#c-ship').textContent=tt>=300000?'Miễn phí':'Báo khi xác nhận đơn';$('#c-total').textContent=vnd(tt)}
if(cd){cd.addEventListener('click',function(e){if(e.target===cd||e.target.closest('[data-close]')){cd.hidden=true;return}
 var b=e.target.closest('[data-cq]');if(b){var x=cart[+b.dataset.n];x.q+=+b.dataset.cq;if(x.q<1)cart.splice(+b.dataset.n,1);save(cart);badge();render()}
 var r=e.target.closest('[data-rm]');if(r){cart.splice(+r.dataset.rm,1);save(cart);badge();render()}})}
function openCart(){if(cd){qv&&(qv.hidden=true);render();cd.hidden=false;var d=$('#c-done');if(d)d.hidden=true}}
$$('[data-open-cart]').forEach(function(b){b.onclick=function(e){e.preventDefault();openCart()}});

/* lựa chọn của khối sản phẩm */
function pick(wrap){var q=+(($('.qin',wrap)||{}).value)||1,l=$('.dol',wrap),r=$('.dor',wrap);
 return {q:Math.max(1,q),o:(l&&r)?'Độ: trái '+l.value+' / phải '+r.value:''}}

/* gửi đơn: email về SIHY (FormSubmit) + tùy chọn mở Zalo/Messenger */
var MAIL='https://formsubmit.co/ajax/infor.sihy@gmail.com';
/* Google Sheet (Apps Script): ghi đơn/lịch vào sheet + gửi email về SIHY; lỗi thì dùng FormSubmit dự phòng */
var SHEET='https://script.google.com/macros/s/AKfycbzBj5hjIUUc8glg5PvEat9cVU0ByS7rfY7rthDq98O5lCSLQta8GBQsbg797XehxY9_3g/exec';
function sheet(d){if(!SHEET)return Promise.resolve(false);d.trang=location.href;
 return fetch(SHEET,{method:'POST',body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(j){return !!(j&&j.ok)}).catch(function(){return false})}
function status(box,html,cls){if(!box)return;var st=$('.st',box);if(!st){st=document.createElement('p');st.className='st';box.insertBefore(st,box.firstChild)}st.className='st '+(cls||'');st.innerHTML=html}
function mail(text,info,form,to){if(form&&form._sent===text)return Promise.resolve(true);
 var tt=(text.match(/Tạm tính: ([^\n]+)/)||[])[1]||'';
 return sheet({loai:'don',ten:info.ten,sdt:info.sdt,dc:info.dc,noidung:text,tamtinh:tt,kenh:to==='zalo'?'Zalo + web':to==='mess'?'Messenger + web':'Web'}).then(function(ok){if(ok){if(form)form._sent=text;return true}return mailFS(text,info,form)})}
function mailFS(text,info,form){
 var body={_subject:'Đơn hàng SIHY – '+info.ten+' – '+info.sdt,_template:'box',_captcha:'false','Khách hàng':info.ten,'Số điện thoại':info.sdt,'Địa chỉ':info.dc,'Nội dung đơn':text};
 return fetch(MAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)})
  .then(function(r){return r.json().catch(function(){return{}}).then(function(j){var ok=r.ok&&String(j.success)!=='false';if(ok&&form)form._sent=text;return ok})})
  .catch(function(){return false})}
function send(text,to,box,form,info,after){if(box){$('pre',box).textContent=text;box.hidden=false}
 var btns=form?$$('button',form):[];btns.forEach(function(b){b.disabled=true});
 if(to!=='mail'){try{if(navigator.clipboard)navigator.clipboard.writeText(text).then(function(){toast('Đã sao chép đơn hàng. Dán vào khung chat để gửi.')},function(){})}catch(e){}
  window.open(to==='zalo'?'https://zalo.me/'+ZALO:MESS,'_blank','noopener')}
 status(box,'Đang gửi đơn về SIHY…');
 mail(text,info,form,to).then(function(ok){btns.forEach(function(b){b.disabled=false});
  if(ok){status(box,'<b>SIHY đã nhận đơn hàng.</b> Nhân viên sẽ gọi số '+esc(info.sdt)+' để xác nhận trước khi giao.','ok');toast('Đã gửi đơn hàng');if(after)after()}
  else status(box,'Chưa gửi được đơn qua email. Bấm <b>Gửi qua Zalo</b> hoặc gọi <a href="tel:'+ZALO+'">0862 626 488</a> để đặt hàng.','bad')})}
function info(f){return{ten:f.ten.value.trim(),sdt:f.sdt.value.trim(),dc:f.dc.value.trim()}}
function cust(f){var l=['Khách: '+f.ten.value,'SĐT: '+f.sdt.value,'Địa chỉ: '+f.dc.value];if(f.dol&&!f.dol.closest('.oform')){var dl=f.dol.value.trim(),dr=f.dor.value.trim();l.push('Độ mắt trái: '+(dl||'chưa ghi'),'Độ mắt phải: '+(dr||'chưa ghi'))}if(f.gc&&f.gc.value)l.push('Ghi chú: '+f.gc.value);return l}
function quickOrder(f,to){if(!f.reportValidity())return;var id=f.dataset.id,p=P[id],o=pick(f.closest('[data-pd]')||document),tt=p.p*o.q;
 if(f.dol){var dl=f.dol.value.trim(),dr=f.dor.value.trim();if(dl||dr)o.o='Độ cận: mắt trái '+(dl||'chưa ghi')+' / mắt phải '+(dr||'chưa ghi')}
 var l=['ĐƠN HÀNG SIHY LENS',line(p,o.q,o.o,tt),'Tạm tính: '+vnd(tt)+(tt>=300000?' (miễn phí ship)':'')].concat(cust(f));
 send(l.join('\n'),to,$('.done',f),f,info(f))}
var fm=$('#c-form');
function cartOrder(to){if(!fm.reportValidity()||!cart.length)return;var l=['ĐƠN HÀNG SIHY LENS'];
 cart.forEach(function(x){var p=P[x.id]||{n:x.id,p:0};l.push(line(p,x.q,x.o,p.p*x.q))});
 var tt=total();l.push('Tạm tính: '+vnd(tt)+(tt>=300000?' (miễn phí ship)':''));
 send(l.concat(cust(fm.elements)).join('\n'),to,$('#c-done'),fm,info(fm.elements),function(){cart=[];save(cart);badge()})}
if(fm){fm.onsubmit=function(e){e.preventDefault();cartOrder('mail')};$('#c-zalo').onclick=function(){cartOrder('zalo')};$('#c-mess').onclick=function(){cartOrder('mess')}}

/* Sản phẩm có nhiều loại giá (Cận đơn / Cận loạn…): ô chọn loại ở trang chi tiết và xem nhanh */
function variantsHTML(p,cur){if(!p||!p.v)return'';return'<div class="variants" data-variants><span>Chọn loại</span>'+p.v.map(function(v){var q=P[v[1]];return'<button type="button"'+(v[1]===cur?' class="on"':'')+' data-v="'+v[1]+'" data-hint="'+esc(v[2]||'')+'"><b>'+esc(v[0])+'</b><em data-vp>'+(q?vnd(q.p):'')+'</em></button>'}).join('')+'</div>'}
function pickVariant(b){var box=b.closest('[data-variants]'),pd=b.closest('[data-pd]')||document,id=b.dataset.v,p=P[id];if(!p)return;
 box.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
 pd.querySelectorAll('[data-add]').forEach(function(x){x.setAttribute('data-add',id)});var f=pd.querySelector('form.oform');if(f)f.dataset.id=id;
 var pr=pd.querySelector('.pi .price b');if(pr)pr.innerHTML=vnd(p.p)+unit(p);
 var h=(b.dataset.hint||'').split('|'),l=pd.querySelector('[name=dol]'),r=pd.querySelector('[name=dor]');if(l&&h[0])l.placeholder=h[0];if(r&&h[1])r.placeholder=h[1]}
function initVariants(root){(root||document).querySelectorAll('[data-variants]').forEach(function(box){box.querySelectorAll('button').forEach(function(b){var q=P[b.dataset.v],e=b.querySelector('[data-vp]');if(q&&e)e.textContent=vnd(q.p)});var on=box.querySelector('button.on')||box.querySelector('button');if(on)pickVariant(on)})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-variants] button');if(b){e.preventDefault();pickVariant(b)}});
initVariants(document);

/* xem nhanh sản phẩm */
var qv=$('#qv');
function openQV(id){var p=P[id];if(!p||!qv)return;var d=p.o&&p.o>p.p?Math.round((p.o-p.p)*100/p.o):0;
 var opts=DO.map(function(v){return '<option>'+v+'</option>'}).join('');
 var thumbs=p.g.length>1?p.g.map(function(u,k){return '<button type="button" data-src="'+u+'"'+(k?'':' class="on"')+' aria-label="Ảnh '+(k+1)+'"><img src="'+u+'" alt=""></button>'}).join(''):'';
 $('.qv-body',qv).innerHTML='<div class="pd" data-pd><div class="gal"><div class="main"><img src="'+p.g[0]+'" alt="'+esc(p.n)+'"></div><div class="thumbs">'+thumbs+'</div></div>'+
 '<div class="pi"><span class="eyebrow">'+esc(p.c)+'</span><h2 class="qv-h">'+esc(p.n)+'</h2><div class="price"><b>'+vnd(p.p)+unit(p)+'</b>'+(d?'<s>'+vnd(p.o)+'</s><em>-'+d+'%</em>':'')+'</div>'+variantsHTML(p,id)+
 '<table class="specs">'+p.s.map(function(r){return '<tr><th>'+r[0]+'</th><td>'+esc(r[1])+'</td></tr>'}).join('')+'</table>'+
 '<div class="buy"><div class="qty"><button type="button" data-d="-1" aria-label="Giảm">−</button><input class="qin" id="qv-qty" value="1" inputmode="numeric" aria-label="Số lượng"><button type="button" data-d="1" aria-label="Tăng">+</button></div><button class="btn o" type="button" data-add="'+id+'">Thêm vào giỏ</button></div>'+
 '<form class="oform" data-id="'+id+'"><h3>Đặt hàng nhanh</h3><div class="two"><input id="qv-ten" name="ten" placeholder="Họ tên" required autocomplete="name"><input id="qv-sdt" name="sdt" placeholder="Số điện thoại" required inputmode="tel" pattern="[0-9 +]{9,13}" autocomplete="tel"></div><input id="qv-dc" name="dc" placeholder="Địa chỉ nhận hàng" required autocomplete="street-address">'+(p.l?'<div class="two"><input id="qv-dol" name="dol" placeholder="Độ cận mắt trái" autocomplete="off"><input id="qv-dor" name="dor" placeholder="Độ cận mắt phải" autocomplete="off"></div>':'<input id="qv-gc" name="gc" placeholder="Ghi chú (không bắt buộc)">')+'<button class="btn" type="submit">Đặt hàng</button><div class="two"><button class="btn o" type="button" data-zalo>Gửi qua Zalo</button><button class="btn o" type="button" data-mess>Gửi qua Messenger</button></div><p class="note">Bấm Đặt hàng, đơn được gửi thẳng về SIHY. SIHY gọi xác nhận trước khi giao, thanh toán khi nhận hàng.</p><div class="done" hidden><b>Nội dung đơn hàng</b><pre></pre></div></form>'+
 '</div></div><section class="qv-desc"><h3>Mô tả chi tiết</h3><div class="prose">'+p.d+'</div><p><a class="btn o sm" href="'+id+'.html">Mở trang sản phẩm</a></p></section>';
 initVariants(qv);qv.hidden=false;qv.querySelector('.pn').scrollTop=0;document.body.style.overflow='hidden'}
function closeQV(){qv.hidden=true;document.body.style.overflow=''}
if(qv){qv.addEventListener('click',function(e){if(e.target===qv||e.target.closest('[data-close]'))closeQV()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!qv.hidden)closeQV()})}
$$('.card').forEach(function(c){var id=($('[data-add]',c)||{}).dataset;id=id&&id.add;if(!id)return;
 $$('.im, h3 a',c).forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||!qv)return;e.preventDefault();openQV(id)})})});

/* sự kiện chung: ảnh, số lượng, thêm giỏ, đặt nhanh */
document.addEventListener('click',function(e){
 var t=e.target.closest('.thumbs button');if(t){var g=t.closest('.gal');$('.main img',g).src=t.dataset.src;$$('.thumbs button',g).forEach(function(x){x.classList.toggle('on',x===t)});return}
 var q=e.target.closest('.qty [data-d]');if(q){var inp=$('input',q.parentNode);inp.value=Math.max(1,(+inp.value||1)+(+q.dataset.d));return}
 var a=e.target.closest('[data-add]');if(a){var id=a.dataset.add,w=a.closest('[data-pd]'),o=w?pick(w):{q:1,o:''};add(id,o.q,o.o);toast('Đã thêm '+(P[id]?P[id].n:'')+' vào giỏ');return}
 var m=e.target.closest('.oform [data-mess]');if(m){quickOrder(m.closest('form'),'mess');return}
 var z=e.target.closest('.oform [data-zalo]');if(z){quickOrder(z.closest('form'),'zalo')}});
document.addEventListener('submit',function(e){var f=e.target;if(f.classList.contains('oform')){e.preventDefault();quickOrder(f,'mail')}});

/* đặt lịch đo mắt: popup form, gửi email về SIHY như đơn hàng, khoá nút sau khi gửi */
var bk=null;
function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function bkSlots(){var f=$('#bk-form'),dv=f.ngay.value,sel=f.gio,now=new Date(),today=dv===ymd(now),cur=sel.value,h='<option value="">Chọn giờ</option>';
 for(var m=8*60;m<=21*60;m+=30){var t=pad(Math.floor(m/60))+':'+pad(m%60);if(today&&m<=now.getHours()*60+now.getMinutes()+30)continue;h+='<option'+(t===cur?' selected':'')+'>'+t+'</option>'}
 sel.innerHTML=h;if(sel.options.length<2)sel.innerHTML='<option value="">Hết giờ hôm nay, chọn ngày khác</option>'}
function bkBuild(){bk=document.createElement('div');bk.className='qv bk';bk.id='bk';bk.hidden=true;
 bk.innerHTML='<div class="pn" role="dialog" aria-modal="true" aria-labelledby="bk-h"><button class="icon-btn qv-x" type="button" data-close aria-label="Đóng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'+
 '<span class="eyebrow">Miễn phí · Máy đo Huviz Hàn Quốc</span><h2 class="qv-h" id="bk-h">Đặt lịch đo mắt</h2><p class="note">SIHY Luxury Lens – 111 Trần Khắc Chân, Phường Tân Định, Quận 1. Mở cửa 08:00 – 21:30 mỗi ngày.</p>'+
 '<form class="oform" id="bk-form" novalidate><input name="ten" placeholder="Họ tên" required autocomplete="name" aria-label="Họ tên"><input name="sdt" type="tel" placeholder="Số điện thoại" required inputmode="tel" pattern="0[0-9]{9}" autocomplete="tel" aria-label="Số điện thoại">'+
 '<div class="two"><label class="bk-l">Ngày đo<input name="ngay" type="date" required></label><label class="bk-l">Giờ đo<select name="gio" required></select></label></div>'+
 '<button class="btn" type="submit">Đặt lịch</button><p class="note">SIHY sẽ gọi lại để xác nhận lịch hẹn.</p><div class="done" hidden></div></form></div>';
 document.body.appendChild(bk);var f=$('#bk-form'),d=new Date(),mx=new Date();mx.setDate(mx.getDate()+60);
 f.ngay.min=ymd(d);f.ngay.max=ymd(mx);f.ngay.value=ymd(d);bkSlots();f.ngay.addEventListener('change',bkSlots);
 bk.addEventListener('click',function(e){if(e.target===bk||e.target.closest('[data-close]'))bkClose()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&bk&&!bk.hidden)bkClose()});
 f.addEventListener('submit',function(e){e.preventDefault();if(f._locked)return;
  var sdt=f.sdt.value.replace(/[\s.+-]/g,'');if(/^84/.test(sdt))sdt='0'+sdt.slice(2);f.sdt.value=sdt;
  if(!f.reportValidity())return;
  var btn=$('button[type=submit]',f),box=$('.done',f),ten=f.ten.value.trim(),p=f.ngay.value.split('-'),ngay=p[2]+'/'+p[1]+'/'+p[0],gio=f.gio.value;
  f._locked=true;btn.disabled=true;btn.textContent='Đang gửi…';$$('input,select',f).forEach(function(x){x.readOnly=true;if(x.tagName==='SELECT')x.disabled=true});
  var body={_subject:'Đặt lịch đo mắt SIHY – '+ten+' – '+sdt+' – '+gio+' '+ngay,_template:'box',_captcha:'false','Loại':'ĐẶT LỊCH ĐO MẮT','Khách hàng':ten,'Số điện thoại':sdt,'Ngày đo':ngay,'Giờ đo':gio,'Trang đặt':location.href};
  sheet({loai:'lich',ten:ten,sdt:sdt,ngay:ngay,gio:gio}).then(function(ok){if(ok)return{ok:true};
  return fetch(MAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)})
  .then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok&&String(j.success)!=='false',m:j.message||('HTTP '+r.status)}})}).catch(function(e){return{ok:false,m:'Lỗi kết nối: '+(e&&e.message||'')}})})
  .then(function(res){var ok=res.ok;box.hidden=false;
   if(ok){btn.textContent='Đã đặt lịch';box.innerHTML='<p class="st ok"><b>Đặt lịch thành công!</b> Hẹn '+esc(ten)+' lúc <b>'+gio+' ngày '+ngay+'</b> tại SIHY, 111 Trần Khắc Chân, Quận 1. SIHY sẽ gọi số '+esc(sdt)+' để xác nhận.</p>';toast('Đặt lịch thành công')}
   else{f._locked=false;btn.disabled=false;btn.textContent='Gửi lại';$$('input,select',f).forEach(function(x){x.readOnly=false;x.disabled=false});
    box.innerHTML='<p class="st bad">Chưa gửi được lịch hẹn. Vui lòng thử lại hoặc gọi <a href="tel:'+ZALO+'">0862 626 488</a>.<br><small>Mã lỗi: '+esc(res.m)+'</small></p>'}})})}
function bkOpen(){if(!bk)bkBuild();else if(!$('#bk-form')._locked)bkSlots();bk.hidden=false;document.body.style.overflow='hidden';var f=$('#bk-form');if(!f._locked)setTimeout(function(){f.ten.focus()},50)}
function bkClose(){bk.hidden=true;document.body.style.overflow=''}
$$('[data-booking]').forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();bkOpen()})});
badge();
})();

(function(){var t=Date.now();document.querySelectorAll("[data-show]").forEach(function(e){if(t>=new Date(e.getAttribute("data-show")+"T00:00:00+07:00").getTime())e.hidden=false});document.querySelectorAll(".posts[data-max]").forEach(function(box){var n=+box.getAttribute("data-max"),c=0;[].forEach.call(box.children,function(e){if(e.hasAttribute("data-show")&&e.hidden)return;c++;e.hidden=c>n})})
})();
/* Nút chuyển ngôn ngữ VI / EN / KO (dịch tự động bằng Google Dịch) */
;(function(){var act=document.querySelector('.hd-act');if(!act)return;
 var LS=[['vi','VI','Tiếng Việt'],['en','EN','English'],['ko','KO','한국어']];
 function cur(){var m=document.cookie.match(/(?:^|;\s*)googtrans=\/vi\/([a-z-]+)/i);return m?m[1].toLowerCase():'vi'}
 function setCookie(v){var h=location.hostname,d=h.split('.').slice(-2).join('.'),exp=v?'':';expires=Thu, 01 Jan 1970 00:00:00 GMT',val=v?'/vi/'+v:'';
  ['', ';domain='+h, ';domain=.'+h, ';domain=.'+d].forEach(function(x){document.cookie='googtrans='+val+';path=/'+x+exp})}
 var c=cur(),box=document.createElement('div');box.className='lang notranslate';box.setAttribute('translate','no');box.setAttribute('role','group');box.setAttribute('aria-label','Ngôn ngữ / Language');
 box.innerHTML=LS.map(function(l){return'<button type="button" data-lang="'+l[0]+'" title="'+l[2]+'"'+(l[0]===c?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+l[1]+'</button>'}).join('');
 act.insertBefore(box,act.firstChild);
 box.addEventListener('click',function(e){var b=e.target.closest('[data-lang]');if(!b)return;var l=b.dataset.lang;if(l===cur())return;setCookie(l==='vi'?null:l);location.reload()});
 document.querySelectorAll('.logo,.price,.pv,[data-variants] em').forEach(function(x){x.classList.add('notranslate')});
 if(c!=='vi'){document.documentElement.lang=c;var g=document.createElement('div');g.id='google_translate_element';g.style.display='none';document.body.appendChild(g);
  window.sihyGT=function(){new google.translate.TranslateElement({pageLanguage:'vi',includedLanguages:'vi,en,ko',autoDisplay:false},'google_translate_element')};
  var sc=document.createElement('script');sc.src='https://translate.google.com/translate_a/element.js?cb=sihyGT';sc.async=true;document.head.appendChild(sc)}
})();

