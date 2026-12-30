const T = {
 en:{sub:'Find your nearest branch',order:'Order online',other:'العربية',search:'Search branch or area…',allCities:'All emirates',allStatus:'All statuses',
  near:'◎ Find my nearest branch',fit:'Show all',list:'Branches',map:'Map',directions:'Directions',call:'Call',wa:'WhatsApp',close:'Close',
  unconfirmed:'Call to confirm hours',open:'Open',temporarily_closed:'Temporarily closed',coming_soon:'Coming soon',facility:'Production facility',
  approx:'Map pin is approximate and not yet verified.',nopin:'Map pin not added yet.',verified:'Verified location',
  dine_in:'Dine-in',pickup:'Pickup',delivery:'Delivery',count:n=>`${n} location${n===1?'':'s'}`,none:'No branch matches your search.',
  locating:'Finding your location…',denied:'Location is blocked. Allow it in your browser settings, or search by area.',
  nearest:(n,d)=>`Nearest: ${n}, about ${d} km in a straight line.`,skipped:n=>` ${n} branch(es) without a map pin are not included.`,
  offline:'Showing saved branch details.',mapfail:'The map could not load. The branch list and directions still work.',km:'km'},
 ar:{sub:'اعثر على أقرب فرع',order:'اطلب الآن',other:'English',search:'ابحث باسم الفرع أو المنطقة…',allCities:'كل الإمارات',allStatus:'كل الحالات',
  near:'◎ أقرب فرع لي',fit:'عرض الكل',list:'الفروع',map:'الخريطة',directions:'الاتجاهات',call:'اتصال',wa:'واتساب',close:'إغلاق',
  unconfirmed:'اتصل للتأكد من الدوام',open:'مفتوح',temporarily_closed:'مغلق مؤقتاً',coming_soon:'قريباً',facility:'منشأة إنتاج',
  approx:'موقع الفرع على الخريطة تقريبي ولم يتم التحقق منه.',nopin:'لم يُضف الموقع على الخريطة بعد.',verified:'موقع مؤكد',
  dine_in:'تناول في المطعم',pickup:'استلام',delivery:'توصيل',count:n=>`عدد المواقع: ${n}`,none:'لا يوجد فرع مطابق.',
  locating:'جارٍ تحديد موقعك…',denied:'تم حظر الموقع. اسمح به من إعدادات المتصفح أو ابحث بالمنطقة.',
  nearest:(n,d)=>`الأقرب: ${n}، حوالي ${d} كم بخط مستقيم.`,skipped:n=>` لم تُحتسب ${n} فروع بلا موقع على الخريطة.`,
  offline:'يتم عرض بيانات الفروع المحفوظة.',mapfail:'تعذر تحميل الخريطة. قائمة الفروع والاتجاهات تعمل.',km:'كم'}
};
const $ = id => document.getElementById(id);
const store = {get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = new URLSearchParams(location.search).get('lang') || store.get('cc-lang') || (navigator.language?.startsWith('ar') ? 'ar' : 'en');
let data = [], me = null, sel = null, map = null, ready = false, offline = false, message = '';
const t = k => T[lang][k];
const L = (b, f) => (lang === 'ar' && b[f + '_ar']) || b[f] || '';
const city = e => lang === 'ar' ? EMIRATES[e] || e : e;
const keyOf = b => b.slug || b.id;

function filtered() {
  const q = $('q').value.trim().toLowerCase(), c = $('city').value, s = $('status').value;
  const out = data.filter(b => (!c || b.emirate === c) && (!s || b.status === s) &&
    [b.name, b.name_ar, b.area, b.area_ar, b.address, b.emirate, EMIRATES[b.emirate]].join(' ').toLowerCase().includes(q));
  if (me) out.sort((a, b) => (hasPin(a) ? km(me, a) : 1e9) - (hasPin(b) ? km(me, b) : 1e9));
  return out;
}
const tag = b => b.kind === 'facility' ? `<span class="tag">${t('facility')}</span>` : `<span class="tag ${esc(b.status)}">${t(b.status) || ''}</span>`;

function labels() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('sub').textContent = t('sub'); $('order').textContent = t('order'); $('lang').textContent = t('other');
  $('q').placeholder = t('search'); $('q').setAttribute('aria-label', t('search'));
  $('near').textContent = t('near'); $('fit').textContent = t('fit'); $('tabList').textContent = t('list'); $('tabMap').textContent = t('map');
  const c = $('city').value, s = $('status').value;
  $('city').innerHTML = `<option value="">${t('allCities')}</option>` + [...new Set(data.map(b => b.emirate))].map(e => `<option value="${esc(e)}">${esc(city(e))}</option>`).join('');
  $('status').innerHTML = `<option value="">${t('allStatus')}</option>` + [...new Set(data.map(b => b.status))].map(x => `<option value="${esc(x)}">${t(x)}</option>`).join('');
  $('city').value = c; $('status').value = s;
  $('city').setAttribute('aria-label', t('allCities')); $('status').setAttribute('aria-label', t('allStatus'));
  const fail = $('mapfail'); if (fail) fail.textContent = t('mapfail');
}
function render() {
  const rows = filtered();
  $('list').innerHTML = rows.map(b => `<button class="card" data-key="${esc(keyOf(b))}" aria-current="${sel === keyOf(b)}">
    <img loading="lazy" alt="" src="${esc(safeUrl(b.photo_url) || './logo.webp')}"><span><h2>${esc(L(b, 'name'))}</h2>
    <p>${esc(L(b, 'area'))} · ${esc(city(b.emirate))}${me && hasPin(b) ? ` · ${km(me, b).toFixed(1)} ${t('km')}` : ''}</p>${tag(b)}</span></button>`).join('')
    || `<p class="note">${t('none')}</p>`;
  $('msg').textContent = [message || t('count')(rows.length), offline ? t('offline') : ''].filter(Boolean).join(' · ');
  if (ready) map.getSource('b').setData(geo(rows));
}
function geo(rows) {
  return {type:'FeatureCollection', features: rows.filter(hasPin).map(b => ({type:'Feature', geometry:{type:'Point', coordinates:[b.lng, b.lat]},
    properties:{key:String(keyOf(b)), icon: b.kind === 'facility' ? 'pin-f' : b.status === 'coming_soon' ? 'pin-s' : b.coords_verified ? 'pin' : 'pin-a'}}))};
}
function detail() {
  const b = data.find(x => keyOf(x) === sel), d = $('detail');
  d.hidden = !b; if (!b) return;
  const phone = String(b.phone || '').replace(/[^\d+]/g, ''), wa = String(b.whatsapp || '').replace(/\D/g, '');
  const photo = safeUrl(b.photo_url);
  d.innerHTML = `<button class="alt x" id="x" aria-label="${t('close')}">✕</button>${photo ? `<img class="photo" src="${esc(photo)}" alt="${esc(L(b,'name'))}">` : ''}
   <h2 id="dname">${esc(L(b, 'name'))}</h2>${tag(b)}
   <p><bdi>${esc(L(b, 'address') || L(b, 'area'))}</bdi><br>${esc(city(b.emirate))}</p>
   ${L(b, 'hours') ? `<p>🕒 ${esc(L(b, 'hours'))}</p>` : ''}
   ${(b.services || []).length ? `<p>${b.services.map(s => `<span class="tag">${esc(t(s) || s)}</span>`).join(' ')}</p>` : ''}
   <p class="note">${!hasPin(b) ? t('nopin') : b.coords_verified ? '✔ ' + t('verified') : t('approx')}</p>
   <div class="row">${b.status === 'coming_soon' ? '' : `<a class="btn" target="_blank" rel="noopener" href="${esc(directionsUrl(b))}">${t('directions')}</a>`}
   ${phone ? `<a class="btn alt" href="tel:${phone}">${t('call')}</a>` : ''}
   ${wa ? `<a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/${wa}">${t('wa')}</a>` : ''}</div>`;
  $('x').onclick = () => { sel = null; detail(); render(); };
}
function view(v) {
  document.body.dataset.view = v;
  $('tabList').className = v === 'list' ? '' : 'alt'; $('tabMap').className = v === 'map' ? '' : 'alt';
  map?.resize();
}
function select(key) {
  const b = data.find(x => String(keyOf(x)) === String(key)); if (!b) return;
  sel = keyOf(b); view('map'); render(); detail();
  if (map && hasPin(b)) map.easeTo({center:[b.lng, b.lat], zoom:15, duration: calm ? 0 : 900, padding:{bottom: innerWidth < 760 ? 220 : 0}});
}
function fit() {
  const rows = filtered().filter(hasPin); if (!map || !rows.length) return;
  const bounds = new maplibregl.LngLatBounds(); rows.forEach(b => bounds.extend([b.lng, b.lat]));
  map.fitBounds(bounds, {padding:60, maxZoom:14, duration: calm ? 0 : 700});
}
function pinImage(color, letter) {
  const c = document.createElement('canvas'); c.width = 72; c.height = 88; const g = c.getContext('2d');
  g.beginPath(); g.moveTo(36, 86); g.bezierCurveTo(10, 56, 4, 48, 4, 34); g.arc(36, 34, 32, Math.PI, 0); g.bezierCurveTo(68, 48, 62, 56, 36, 86);
  g.fillStyle = color; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
  g.fillStyle = color === '#ffc61a' ? '#1d1d20' : '#fff'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(letter, 36, 35);
  return g.getImageData(0, 0, 72, 88);
}
function initMap() {
  const fail = () => { $('map').innerHTML = `<div class="mapfail" id="mapfail">${t('mapfail')}</div>`; map = null; ready = false; };
  if (!window.maplibregl) return fail();
  try {
    maplibregl.setRTLTextPlugin('https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.3.0/dist/mapbox-gl-rtl-text.js', true)?.catch?.(() => {});
    map = new maplibregl.Map({container:'map', style:MAP_STYLE, center:[54.9, 24.8], zoom:7.3});
  } catch { return fail(); }
  map.addControl(new maplibregl.NavigationControl({visualizePitch:true}), 'top-right');
  const timer = setTimeout(() => { if (!ready) fail(); }, 15000);
  map.once('load', () => {
    clearTimeout(timer); if (!map) return;
    [['pin','#c4121f','C'],['pin-a','#c4121f','C'],['pin-s','#ffc61a','★'],['pin-f','#1d1d20','K']].forEach(([n,c,l]) => map.addImage(n, pinImage(c, l), {pixelRatio:2}));
    map.addSource('b', {type:'geojson', data:geo(filtered()), cluster:true, clusterRadius:44, clusterMaxZoom:12});
    map.addLayer({id:'clusters', type:'circle', source:'b', filter:['has','point_count'], paint:{'circle-color':'#c4121f','circle-radius':20,'circle-stroke-width':3,'circle-stroke-color':'#ffc61a'}});
    map.addLayer({id:'count', type:'symbol', source:'b', filter:['has','point_count'], layout:{'text-field':['get','point_count_abbreviated'],'text-font':['Noto Sans Bold'],'text-size':14,'text-allow-overlap':true}, paint:{'text-color':'#fff'}});
    map.addLayer({id:'pins', type:'symbol', source:'b', filter:['!',['has','point_count']], layout:{'icon-image':['get','icon'],'icon-anchor':'bottom','icon-allow-overlap':true}});
    map.on('click', 'pins', e => select(e.features[0].properties.key));
    map.on('click', 'clusters', async e => {
      const f = e.features[0], zoom = await map.getSource('b').getClusterExpansionZoom(f.properties.cluster_id);
      map.easeTo({center:f.geometry.coordinates, zoom});
    });
    ['pins','clusters'].forEach(id => { map.on('mouseenter', id, () => map.getCanvas().style.cursor = 'pointer'); map.on('mouseleave', id, () => map.getCanvas().style.cursor = ''); });
    ready = true; fit();
  });
}
async function load() {
  try {
    const sb = supabase.createClient(SB_URL, SB_KEY, {auth:{persistSession:false, storageKey:'cc-public'}});
    const {data:rows, error} = await sb.from('branches').select(COLS).eq('published', true).order('sort_order').abortSignal(AbortSignal.timeout(7000));
    if (error || !rows?.length) throw error || new Error('empty');
    store.set('cc-branches', JSON.stringify(rows)); return rows;
  } catch {
    offline = true;
    try { const c = JSON.parse(store.get('cc-branches')); if (c?.length) return c; } catch {}
    return FALLBACK;
  }
}
$('lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('cc-lang', lang); message = ''; labels(); render(); detail(); map?.resize(); };
['q','city','status'].forEach(id => $(id).addEventListener('input', () => { message = ''; render(); fit(); }));
$('list').onclick = e => { const c = e.target.closest('.card'); if (c) select(c.dataset.key); };
$('fit').onclick = fit;
$('tilt').onclick = () => { if (!map) return; const on = map.getPitch() < 10; $('tilt').setAttribute('aria-pressed', on); $('tilt').textContent = on ? '2D' : '3D';
  map.easeTo({pitch: on ? 55 : 0, bearing: on ? -20 : 0, zoom: on ? Math.max(map.getZoom(), 15) : map.getZoom(), duration: calm ? 0 : 800}); };
$('tabList').onclick = () => view('list'); $('tabMap').onclick = () => { view('map'); if (!sel) fit(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && sel) { sel = null; detail(); render(); } });
$('near').onclick = () => {
  if (!navigator.geolocation) { message = t('denied'); return render(); }
  message = t('locating'); render();
  navigator.geolocation.getCurrentPosition(p => {
    me = {lat:p.coords.latitude, lng:p.coords.longitude};
    ['q','city','status'].forEach(id => $(id).value = '');
    const open = data.filter(b => b.kind === 'branch' && (b.status === 'open' || b.status === 'unconfirmed'));
    const pinned = open.filter(hasPin).sort((a, b) => km(me, a) - km(me, b));
    if (!pinned.length) return render();
    select(keyOf(pinned[0]));
    message = t('nearest')(L(pinned[0], 'name'), km(me, pinned[0]).toFixed(1)) + (open.length > pinned.length ? t('skipped')(open.length - pinned.length) : '');
    render();
    if (map) { window.meMarker?.remove(); window.meMarker = new maplibregl.Marker({color:'#1467d5'}).setLngLat([me.lng, me.lat]).addTo(map); }
  }, () => { message = t('denied'); render(); }, {enableHighAccuracy:true, timeout:12000});
};
(async () => {
  labels(); data = await load(); labels(); render(); initMap();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
