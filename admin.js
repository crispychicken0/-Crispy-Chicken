const $ = id => document.getElementById(id);
const sb = supabase.createClient(SB_URL, SB_KEY);
const F = $('form'), el = n => F.elements[n];
const TEXT = ['name','name_ar','emirate','kind','area','area_ar','address','address_ar','status','phone','whatsapp','hours','hours_ar','maps_url'];
let rows = [], current = null, map = null, marker = null;
$('emirate').innerHTML = Object.keys(EMIRATES).map(e => `<option>${e}</option>`).join('');

async function session() {
  const {data:{session}} = await sb.auth.getSession();
  const admin = session?.user?.app_metadata?.role === 'admin';
  $('login').hidden = admin; $('app').hidden = !admin; $('out').hidden = !session;
  $('who').textContent = admin ? session.user.email : 'Sign in to continue';
  if (session && !admin) $('loginMsg').textContent = 'This account is not an admin.';
  if (admin) load();
}
$('login').onsubmit = async e => {
  e.preventDefault(); $('loginMsg').textContent = 'Signing in…';
  const {error} = await sb.auth.signInWithPassword({email:$('email').value, password:$('pass').value});
  $('loginMsg').textContent = error ? error.message : ''; $('pass').value = ''; if (!error) session();
};
$('out').onclick = async () => { await sb.auth.signOut(); location.reload(); };

async function load() {
  const {data, error} = await sb.from('branches').select(COLS).order('sort_order').order('name');
  if (error) { $('msg').textContent = /column|does not exist/i.test(error.message) ? 'Database not set up yet: run the branch locator SQL file in Supabase first.' : error.message; return; }
  rows = data; render();
}
function render() {
  const branches = rows.filter(r => r.kind === 'branch' && r.published && r.status !== 'coming_soon');
  $('stats').innerHTML = [[branches.length,'Branches on website'],[branches.filter(r => !hasPin(r)).length,'Missing a map pin'],
    [branches.filter(r => hasPin(r) && !r.coords_verified).length,'Pins not verified'],[branches.filter(r => r.status === 'unconfirmed').length,'Status not confirmed']]
    .map(([n, l]) => `<div><b>${n}</b>${l}</div>`).join('');
  const q = $('q').value.toLowerCase();
  $('rows').innerHTML = rows.filter(r => [r.name, r.name_ar, r.emirate, r.area].join(' ').toLowerCase().includes(q)).map(r =>
    `<tr><td><b>${esc(r.name)}</b><br><span class="note">${esc(r.emirate)}${r.kind === 'facility' ? ' · facility' : ''}</span></td>
     <td><span class="tag ${esc(r.status)}">${esc(r.status.replace('_',' '))}</span></td>
     <td>${!hasPin(r) ? '⚠ Missing' : r.coords_verified ? '✔ Verified' : 'Not verified'}</td><td>${r.published ? 'Yes' : 'Hidden'}</td>
     <td><button class="alt" data-id="${esc(r.id)}">Edit</button></td></tr>`).join('');
}
function setPin(lat, lng, move = true) {
  el('lat').value = lat.toFixed(7); el('lng').value = lng.toFixed(7); el('coords_verified').checked = false;
  drawPin(move);
}
function drawPin(move) {
  const lat = parseFloat(el('lat').value), lng = parseFloat(el('lng').value);
  marker?.remove(); marker = null;
  if (!map || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
  marker = new maplibregl.Marker({color:'#c4121f', draggable:true}).setLngLat([lng, lat]).addTo(map);
  marker.on('dragend', () => { const p = marker.getLngLat(); setPin(p.lat, p.lng, false); });
  if (move) map.jumpTo({center:[lng, lat], zoom:16});
}
function open(row) {
  current = row; F.reset(); $('pinMsg').textContent = $('photoMsg').textContent = $('formMsg').textContent = '';
  const r = row || {emirate:'Abu Dhabi', kind:'branch', status:'unconfirmed', services:[], sort_order: Math.max(0, ...rows.map(x => x.sort_order)) + 10, phone:'600527488'};
  $('title').textContent = row ? 'Edit ' + r.name : 'New branch';
  TEXT.forEach(n => el(n).value = r[n] ?? '');
  ['lat','lng','sort_order'].forEach(n => el(n).value = r[n] ?? '');
  el('coords_verified').checked = !!r.coords_verified; el('published').checked = !!r.published;
  F.querySelectorAll('[name=services]').forEach(c => c.checked = (r.services || []).includes(c.value));
  $('photoMsg').textContent = r.photo_url ? 'A photo is saved. Choose a file to replace it.' : 'No photo yet. The logo is shown instead.';
  $('del').hidden = !row; $('dlg').showModal();
  if (window.maplibregl && !map) {
    map = new maplibregl.Map({container:'picker', style:MAP_STYLE, center:[54.9, 24.8], zoom:7});
    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.on('click', e => setPin(e.lngLat.lat, e.lngLat.lng, false));
  } else if (map) { map.resize(); map.jumpTo({center:[54.9, 24.8], zoom:7}); }
  if (!window.maplibregl) $('picker').textContent = 'Map unavailable. Paste coordinates above.';
  drawPin(true);
}
$('paste').oninput = e => {
  const v = e.target.value; if (!v.trim()) return $('pinMsg').textContent = '';
  let c = null; try { c = parseCoords(v); } catch {}
  if (c) { setPin(c.lat, c.lng); $('pinMsg').textContent = 'Pin set. Check it on the map.'; }
  else $('pinMsg').textContent = /goo\.gl/.test(v) ? 'Short links cannot be read here. Open it, then copy the long address or the coordinates. You can keep the short link in the Directions field.' : 'No UAE coordinates found.';
};
['lat','lng'].forEach(n => el(n).onchange = () => { el('coords_verified').checked = false; drawPin(true); });

async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), {width: Math.round(img.width * k), height: Math.round(img.height * k)});
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Could not read this image')), 'image/jpeg', .85));
}
const photoPath = url => String(url || '').split('/branch-photos/')[1];
F.onsubmit = async e => {
  e.preventDefault(); $('save').disabled = true; $('formMsg').textContent = 'Saving…';
  let uploaded = null;
  try {
    const v = {};
    TEXT.forEach(n => v[n] = el(n).value.trim() || null);
    v.lat = el('lat').value === '' ? null : +el('lat').value;
    v.lng = el('lng').value === '' ? null : +el('lng').value;
    if ((v.lat === null) !== (v.lng === null)) throw new Error('Enter both latitude and longitude, or neither.');
    if (v.maps_url && !safeUrl(v.maps_url)) throw new Error('The Google Maps link must start with https://');
    v.sort_order = parseInt(el('sort_order').value, 10);
    v.coords_verified = el('coords_verified').checked && v.lat !== null;
    v.published = el('published').checked;
    v.services = [...F.querySelectorAll('[name=services]:checked')].map(c => c.value);
    v.updated_at = new Date().toISOString();
    if ($('rmPhoto').checked) v.photo_url = null;
    const file = $('photo').files[0];
    if (file) {
      uploaded = `${crypto.randomUUID()}.jpg`;
      const up = await sb.storage.from('branch-photos').upload(uploaded, await shrink(file), {contentType:'image/jpeg'});
      if (up.error) throw up.error;
      v.photo_url = sb.storage.from('branch-photos').getPublicUrl(uploaded).data.publicUrl;
    }
    if (!current) v.slug = (v.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'branch') + '-' + crypto.randomUUID().slice(0, 4);
    const q = current ? sb.from('branches').update(v).eq('id', current.id) : sb.from('branches').insert(v);
    const {data, error} = await q.select('id');
    if (error) throw error;
    if (!data?.length) throw new Error('Nothing was saved. Sign in again as admin.');
    const old = photoPath(current?.photo_url);
    if (old && 'photo_url' in v) await sb.storage.from('branch-photos').remove([old]);
    $('dlg').close(); $('msg').textContent = 'Saved. The website shows it on next refresh.'; load();
  } catch (err) {
    if (uploaded) await sb.storage.from('branch-photos').remove([uploaded]);
    $('formMsg').textContent = err.message;
  } finally { $('save').disabled = false; }
};
$('del').onclick = async () => {
  if (!confirm(`Delete "${current.name}" permanently? To only hide it, untick "Show on the website".`)) return;
  const {data, error} = await sb.from('branches').delete().eq('id', current.id).select('id');
  if (error || !data?.length) return $('formMsg').textContent = error?.message || 'Nothing was deleted.';
  const old = photoPath(current.photo_url); if (old) await sb.storage.from('branch-photos').remove([old]);
  $('dlg').close(); load();
};
$('export').onclick = () => {
  const a = Object.assign(document.createElement('a'), {href: URL.createObjectURL(new Blob([JSON.stringify(rows, null, 2)], {type:'application/json'})), download:'crispy-branches-backup.json'});
  a.click(); URL.revokeObjectURL(a.href);
};
$('q').oninput = render; $('add').onclick = () => open(null); $('cancel').onclick = () => $('dlg').close();
$('rows').onclick = e => { const b = e.target.closest('[data-id]'); if (b) open(rows.find(r => String(r.id) === b.dataset.id)); };
session();
