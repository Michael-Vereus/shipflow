import { createContext, useContext, useState, useEffect } from 'react'
import { HashRouter, Routes, Route, NavLink, Navigate, Link } from 'react-router-dom'
import { LayoutDashboard, Ship, ListChecks, CalendarRange, Users, Package, ClipboardCheck, Database, Menu, Plus, Pencil, Trash2, X, Eye, AlertTriangle, UserCheck } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts'
import { KEY, U, BENGKEL, UPAH, day, addDays, diff, cpm, pinfo, seed } from './data.js'

const Ctx = createContext(), useDB = () => useContext(Ctx)
const rp = n => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID')
const BC = { Normal: 'bg-green-100 text-green-700', Berisiko: 'bg-amber-100 text-amber-700', Terlambat: 'bg-red-100 text-red-700', Selesai: 'bg-blue-100 text-blue-700', Aktif: 'bg-green-100 text-green-700', Perencanaan: 'bg-slate-200 text-slate-700', Tertunda: 'bg-red-100 text-red-700', Tersedia: 'bg-green-100 text-green-700', Dipakai: 'bg-blue-100 text-blue-700', Perawatan: 'bg-amber-100 text-amber-700', Cuti: 'bg-slate-200 text-slate-700', Requested: 'bg-slate-200 text-slate-700', Ordered: 'bg-blue-100 text-blue-700', 'In Transit': 'bg-amber-100 text-amber-700', Received: 'bg-green-100 text-green-700', Menunggu: 'bg-amber-100 text-amber-700', Disetujui: 'bg-green-100 text-green-700', Ditolak: 'bg-red-100 text-red-700', Kritis: 'bg-orange-100 text-orange-700', 'Terlambat!': 'bg-red-100 text-red-700' }
const Badge = ({ s }) => <span className={'whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ' + (BC[s] || 'bg-slate-100 text-slate-600')}>{s}</span>
const PBar = ({ v, c = 'bg-accent' }) => <div className="flex min-w-24 items-center gap-2"><div className="h-2 flex-1 rounded bg-slate-200"><div className={'h-2 rounded ' + c} style={{ width: Math.min(100, v) + '%' }} /></div><span className="text-xs">{v}%</span></div>
const Title = ({ children, right }) => <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h1 className="text-xl font-bold text-navy">{children}</h1>{right}</div>
const Stat = ({ l, v, c = 'text-navy' }) => <div className="card"><div className="text-xs text-slate-500">{l}</div><div className={'text-2xl font-bold ' + c}>{v}</div></div>
const Sim = () => <p className="mt-2 text-xs text-slate-500">Critical Path dan simulasi dihitung dari data lokal dengan asumsi sederhana; bukan hasil optimasi operasional aktual.</p>
function Modal({ title, onClose, children, wide }) { return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"><div className={'max-h-[90vh] w-full overflow-auto rounded-xl bg-white p-5 ' + (wide ? 'max-w-3xl' : 'max-w-lg')}><div className="mb-3 flex justify-between"><b className="text-navy">{title}</b><button onClick={onClose}><X size={18} /></button></div>{children}</div></div> }

function Crud({ title, rows, fields, onSave, onDel, act, init = {}, extra, noAdd }) {
  const [f, setF] = useState(null), [q, setQ] = useState('')
  const lab = (r, x) => x.t === 'select' ? (x.o.find(o => o[0] === r[x.k]) || [])[1] ?? r[x.k] : x.money ? rp(r[x.k]) : r[x.k]
  const list = rows.filter(r => JSON.stringify(Object.values(r)).toLowerCase().includes(q.toLowerCase()))
  const cols = fields.filter(x => !x.h)
  const submit = e => { e.preventDefault(); const o = { ...f }; fields.forEach(x => { if (x.t === 'number') o[x.k] = +o[x.k] }); onSave(o) !== false && setF(null) }
  return <div className="card">
    <div className="mb-3 flex flex-wrap gap-2"><b className="mr-auto text-navy">{title}</b><input className="inp !w-40" placeholder="Cari..." value={q} onChange={e => setQ(e.target.value)} />{extra}{!noAdd && <button className="btn" onClick={() => setF({ ...init })}><Plus size={14} />Tambah</button>}</div>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b text-xs text-slate-500">{cols.map(x => <th key={x.k} className="p-2">{x.l}</th>)}<th /></tr></thead>
      <tbody>{list.map(r => <tr key={r.id} className="border-b hover:bg-slate-50">{cols.map(x => <td key={x.k} className="p-2">{x.bar ? <PBar v={r[x.k]} /> : x.badge ? (r[x.k] && r[x.k] !== '-' ? <Badge s={r[x.k]} /> : '-') : lab(r, x)}</td>)}
        <td className="whitespace-nowrap p-2 text-right">{act?.(r)}<button className="p-1" onClick={() => setF({ ...r })}><Pencil size={15} /></button><button className="p-1 text-red-600" onClick={() => confirm('Hapus data ini?') && onDel(r.id)}><Trash2 size={15} /></button></td></tr>)}
        {!list.length && <tr><td className="p-4 text-center text-slate-400" colSpan={11}>Tidak ada data</td></tr>}</tbody></table></div>
    {f && <Modal title={f.id ? 'Ubah data' : 'Tambah data'} onClose={() => setF(null)}><form onSubmit={submit} className="space-y-3">
      {fields.filter(x => !x.ro).map(x => <label key={x.k} className="block text-sm"><span className="text-slate-600">{x.l}</span>
        {x.t === 'select' ? <select required className="inp" value={f[x.k] ?? ''} onChange={e => setF({ ...f, [x.k]: e.target.value })}><option value="">Pilih...</option>{x.o.map(o => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
          : <input required className="inp" type={x.t || 'text'} step="any" min={x.min} max={x.max} value={f[x.k] ?? ''} onChange={e => setF({ ...f, [x.k]: e.target.value })} />}</label>)}
      <div className="flex justify-end gap-2"><button type="button" className="btn2" onClick={() => setF(null)}>Batal</button><button className="btn">Simpan</button></div></form></Modal>}
  </div>
}
const popt = db => db.projects.map(p => [p.id, p.nama]), pname = (db, id) => db.projects.find(p => p.id === id)?.nama || '-'
const S = a => a.map(s => [s, s])

function Dashboard() {
  const { db } = useDB(), pi = db.projects.map(p => ({ p, ...pinfo(db, p) })), act = pi.filter(x => ['Aktif', 'Tertunda'].includes(x.p.status))
  const wa = db.workers.filter(w => w.projectId === 'none' && w.status === 'Aktif').length, ea = db.equipment.filter(e => e.status === 'Tersedia').length
  const late = db.materials.filter(m => m.status !== 'Received' && m.eta < day()).length
  const bk = BENGKEL.map(b => { const j = db.jobs.filter(x => x.bengkel === b); return { b, Progres: j.length ? Math.round(j.reduce((a, x) => a + x.progres, 0) / j.length) : 0 } })
  return <div><Title>Dashboard Overview</Title>
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat l="Proyek aktif" v={act.length} /><Stat l="Proyek selesai" v={db.projects.filter(p => p.status === 'Selesai').length} /><Stat l="Terlambat" v={pi.filter(x => x.risk === 'Terlambat').length} c="text-red-600" /><Stat l="Berisiko terlambat" v={pi.filter(x => x.risk === 'Berisiko').length} c="text-amber-600" /></div>
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat l="Tenaga kerja tersedia" v={`${wa} / ${db.workers.length}`} /><Stat l="Alat tersedia" v={`${ea} / ${db.equipment.length}`} /><Stat l="Material terlambat" v={late} c={late ? 'text-red-600' : 'text-navy'} /><Stat l="Inspeksi menunggu persetujuan" v={db.inspections.filter(i => i.status === 'Menunggu').length} /></div>
    <div className="grid gap-4 lg:grid-cols-2"><div className="card"><b className="text-sm text-navy">Progres per proyek (%)</b><div className="h-60"><ResponsiveContainer><BarChart data={pi.map(x => ({ n: x.p.nama, Progres: x.prog }))}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="n" fontSize={9} /><YAxis domain={[0, 100]} fontSize={11} /><Tooltip /><Bar dataKey="Progres" fill="#f97316" /></BarChart></ResponsiveContainer></div></div>
      <div className="card"><b className="text-sm text-navy">Rata-rata progres per bengkel (%)</b><div className="h-60"><ResponsiveContainer><BarChart data={bk}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="b" fontSize={10} /><YAxis domain={[0, 100]} fontSize={11} /><Tooltip /><Bar dataKey="Progres" fill="#0b2545" /></BarChart></ResponsiveContainer></div></div></div>
    <div className="card mt-4 overflow-x-auto"><b className="text-sm text-navy">Ringkasan proyek</b><table className="mt-2 w-full text-left text-sm"><thead><tr className="border-b text-xs text-slate-500"><th className="p-2">Kapal</th><th>Target</th><th>Estimasi selesai</th><th>Progres</th><th>Risiko</th></tr></thead><tbody>{pi.map(x => <tr key={x.p.id} className="border-b"><td className="p-2">{x.p.nama}</td><td>{x.p.target}</td><td>{x.fin}</td><td><PBar v={x.prog} /></td><td><Badge s={x.risk} /></td></tr>)}</tbody></table><Sim /></div></div>
}

function Projects() {
  const { db, set, upsert } = useDB(), [det, setDet] = useState(null)
  const rows = db.projects.map(p => { const i = pinfo(db, p); return { ...p, progres: i.prog, risiko: i.risk, fin: i.fin } })
  const p = det && rows.find(x => x.id === det), i = p && pinfo(db, p)
  return <div><Title>Manajemen Proyek</Title>
    <Crud title="Proyek reparasi kapal" rows={rows} init={{ status: 'Perencanaan', tglMulai: day(), target: day(30) }} onSave={({ progres, risiko, fin, ...f }) => upsert('projects', f)} onDel={id => confirm('Pekerjaan, material, dan inspeksi proyek ini ikut terhapus.') && set(x => ({ ...x, projects: x.projects.filter(p => p.id !== id), jobs: x.jobs.filter(j => j.projectId !== id), materials: x.materials.filter(j => j.projectId !== id), inspections: x.inspections.filter(j => j.projectId !== id) }))}
      act={r => <button className="p-1 text-accent" onClick={() => setDet(r.id)}><Eye size={15} /></button>}
      fields={[{ k: 'nama', l: 'Nama kapal' }, { k: 'pemilik', l: 'Pemilik' }, { k: 'tglMulai', l: 'Mulai', t: 'date' }, { k: 'target', l: 'Target selesai', t: 'date' }, { k: 'status', l: 'Status', t: 'select', o: S(['Perencanaan', 'Aktif', 'Tertunda', 'Selesai']), badge: 1 }, { k: 'progres', l: 'Progres', bar: 1, ro: 1 }, { k: 'risiko', l: 'Risiko', badge: 1, ro: 1 }]} />
    {p && <Modal wide title={p.nama} onClose={() => setDet(null)}><div className="space-y-2 text-sm"><div>Pemilik: <b>{p.pemilik}</b> · {p.tglMulai} → target {p.target} · estimasi selesai <b>{p.fin}</b> <Badge s={p.risiko} /></div><PBar v={p.progres} />
      {BENGKEL.map(b => { const j = i.jobs.filter(x => x.bengkel === b); return j.length ? <div key={b}><b>{b}</b>{j.map(x => <div key={x.id} className="flex items-center justify-between gap-2 py-0.5"><span>{x.nama} {x.crit && <Badge s="Kritis" />}</span><PBar v={x.progres} /></div>)}</div> : null })}
      <div>Material: {db.materials.filter(m => m.projectId === p.id).length} item · Inspeksi: {db.inspections.filter(m => m.projectId === p.id).length} catatan</div></div></Modal>}</div>
}

function Jobs() {
  const { db, upsert, remove } = useDB(), [fp, setFp] = useState(''), [fb, setFb] = useState('')
  const info = Object.fromEntries(db.projects.map(p => [p.id, pinfo(db, p)])), all = db.jobs.map(j => ({ ...(info[j.projectId]?.jobs.find(x => x.id === j.id) || j), proyek: pname(db, j.projectId) }))
  const rows = all.filter(j => (!fp || j.projectId === fp) && (!fb || j.bengkel === fb)).map(j => { const st = db.projects.find(p => p.id === j.projectId)?.tglMulai; return { ...j, kritis: j.crit ? 'Kritis' : '-', mulai: st ? addDays(st, j.es) : '-', selesai: st ? addDays(st, j.ef) : '-' } })
  const save = ({ proyek, kritis, mulai, selesai, es, ef, ls, lf, slack, crit, ...f }) => { if (f.pred === f.id) { alert('Pekerjaan tidak boleh bergantung pada dirinya sendiri'); return false } f.progres = Math.max(0, Math.min(100, f.progres)); upsert('jobs', f) }
  return <div><Title>Pekerjaan per Bengkel</Title>
    <Crud title="Daftar pekerjaan" rows={rows} onSave={save} onDel={id => remove('jobs', id)} init={{ bengkel: 'Mesin', pred: 'none', progres: 0, durasi: 5, pekerja: 4 }}
      extra={<><select className="inp !w-40" value={fp} onChange={e => setFp(e.target.value)}><option value="">Semua proyek</option>{popt(db).map(o => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select><select className="inp !w-36" value={fb} onChange={e => setFb(e.target.value)}><option value="">Semua bengkel</option>{BENGKEL.map(b => <option key={b}>{b}</option>)}</select></>}
      fields={[{ k: 'nama', l: 'Pekerjaan' }, { k: 'projectId', l: 'Proyek', t: 'select', o: popt(db), h: 1 }, { k: 'proyek', l: 'Proyek', ro: 1 }, { k: 'bengkel', l: 'Bengkel', t: 'select', o: S(BENGKEL) }, { k: 'durasi', l: 'Durasi (hari)', t: 'number', min: 1 }, { k: 'pred', l: 'Bergantung pada', t: 'select', o: [['none', '(tidak ada)'], ...db.jobs.map(j => [j.id, `${pname(db, j.projectId)}: ${j.nama}`])], h: 1 }, { k: 'pekerja', l: 'Pekerja dibutuhkan', t: 'number', min: 1 }, { k: 'progres', l: 'Progres (0-100)', t: 'number', min: 0, max: 100, bar: 1 }, { k: 'mulai', l: 'Mulai', ro: 1 }, { k: 'selesai', l: 'Selesai', ro: 1 }, { k: 'kritis', l: 'Jalur', badge: 1, ro: 1 }]} /></div>
}

function Schedule() {
  const { db, upsert } = useDB(), [pid, setPid] = useState(db.projects[0]?.id), [sel, setSel] = useState(null), [mode, setMode] = useState('pekerja'), [amt, setAmt] = useState(2)
  const p = db.projects.find(x => x.id === pid) || db.projects[0]; if (!p) return <p>Belum ada proyek.</p>
  const i = pinfo(db, p), total = Math.max(i.T, 1), tod = diff(day(), p.tglMulai), sj = sel && i.jobs.find(j => j.id === sel)
  const crit = i.jobs.filter(j => j.crit), cost = j => j.pekerja * UPAH * j.durasi
  let sim = null
  if (sj) { const w = sj.pekerja, a = +amt || 0, f = mode === 'pekerja' ? (w + 0.8 * a) / w : (8 + 0.75 * a) / 8, nd = Math.max(1, Math.ceil(sj.durasi / f)), np = mode === 'pekerja' ? w + a : w
    const nc = mode === 'pekerja' ? np * UPAH * nd : w * UPAH * (nd - 0) + w * (UPAH / 8) * 1.5 * a * nd, T2 = pinfo({ ...db, jobs: db.jobs.map(j => j.id === sj.id ? { ...j, durasi: nd } : j) }, p).T
    sim = { nd, np, dT: T2 - i.T, dC: nc - cost(sj), T2 } }
  const apply = () => { const o = db.jobs.find(j => j.id === sj.id); upsert('jobs', { ...o, durasi: sim.nd, pekerja: sim.np }); alert('Diterapkan ke pekerjaan.') }
  return <div><Title right={<select className="inp !w-52" value={p.id} onChange={e => { setPid(e.target.value); setSel(null) }}>{popt(db).map(o => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>}>Smart Scheduling</Title>
    <div className="card"><div className="mb-2 flex flex-wrap gap-3 text-xs"><span><i className="mr-1 inline-block h-3 w-3 rounded bg-accent" />Jalur kritis</span><span><i className="mr-1 inline-block h-3 w-3 rounded bg-navy" />Non-kritis</span><span className="text-slate-500">Klik batang pekerjaan untuk simulasi percepatan. Total durasi {i.T} hari, estimasi selesai {i.fin}.</span></div>
      <div className="overflow-x-auto"><div className="relative min-w-[720px]">
        <div className="flex border-b text-[10px] text-slate-400"><div className="w-48 shrink-0" /><div className="relative h-5 flex-1">{Array.from({ length: Math.floor(total / 10) + 1 }, (_, k) => <span key={k} className="absolute" style={{ left: k * 10 / total * 100 + '%' }}>H+{k * 10}</span>)}</div></div>
        {i.jobs.map(j => <div key={j.id} className="flex items-center border-b py-1 text-xs"><div className="w-48 shrink-0 truncate pr-2" title={j.nama}>{j.nama}<div className="text-[10px] text-slate-400">{j.bengkel}{j.pred !== 'none' && ' ← ' + (db.jobs.find(x => x.id === j.pred)?.nama || '').slice(0, 14)}</div></div>
          <div className="relative h-6 flex-1"><button onClick={() => setSel(j.id)} title={`${j.durasi} hari · slack ${j.slack}`} className={'absolute top-0 h-6 overflow-hidden rounded text-left ' + (j.crit ? 'bg-accent/40' : 'bg-navy/30') + (sel === j.id ? ' ring-2 ring-black' : '')} style={{ left: j.es / total * 100 + '%', width: j.durasi / total * 100 + '%' }}><div className={'h-full ' + (j.crit ? 'bg-accent' : 'bg-navy')} style={{ width: j.progres + '%' }} /><span className="absolute inset-0 px-1 leading-6 text-white mix-blend-difference">{j.progres}%</span></button></div></div>)}
        {tod >= 0 && tod <= total && <div className="pointer-events-none absolute top-5 bottom-0 border-l-2 border-red-500" style={{ left: `calc(12rem + (100% - 12rem) * ${tod / total})` }}><span className="text-[10px] text-red-600">hari ini</span></div>}
      </div></div></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <div className="card overflow-x-auto"><b className="text-sm text-navy">Analisis Critical Path</b><p className="text-xs text-slate-500">Jalur kritis: {crit.map(j => j.nama).join(' → ') || '-'}</p><table className="mt-2 w-full text-left text-xs"><thead><tr className="border-b text-slate-500"><th className="p-1">Pekerjaan</th><th>ES</th><th>EF</th><th>Slack</th></tr></thead><tbody>{i.jobs.map(j => <tr key={j.id} className="border-b"><td className="p-1">{j.nama}</td><td>{j.es}</td><td>{j.ef}</td><td>{j.crit ? <Badge s="Kritis" /> : j.slack}</td></tr>)}</tbody></table></div>
      <div className="card"><b className="text-sm text-navy">Simulasi percepatan</b>{sj ? <div className="mt-2 space-y-2 text-sm"><div>Pekerjaan: <b>{sj.nama}</b> ({sj.durasi} hari, {sj.pekerja} pekerja)</div>
        <div className="flex gap-2"><select className="inp" value={mode} onChange={e => setMode(e.target.value)}><option value="pekerja">Tambah pekerja</option><option value="lembur">Lembur (jam/hari)</option></select><input type="number" min="1" max="8" className="inp !w-24" value={amt} onChange={e => setAmt(e.target.value)} /></div>
        <div className="rounded-lg bg-slate-50 p-3">Durasi baru: <b>{sim.nd} hari</b> ({sj.durasi - sim.nd >= 0 ? '-' : '+'}{Math.abs(sj.durasi - sim.nd)})<br />Durasi proyek: <b>{sim.T2} hari</b> ({sim.dT <= 0 ? '' : '+'}{sim.dT} hari){!sj.crit && sim.dT === 0 && ' — pekerjaan non-kritis, tidak mempercepat proyek'}<br />Perubahan biaya tenaga kerja: <b className={sim.dC > 0 ? 'text-red-600' : 'text-green-600'}>{sim.dC > 0 ? '+' : ''}{rp(sim.dC)}</b></div>
        <button className="btn" onClick={apply}>Terapkan ke pekerjaan</button></div> : <p className="mt-2 text-sm text-slate-500">Pilih pekerjaan pada Gantt chart.</p>}<Sim /><p className="text-xs text-slate-500">Asumsi: upah {rp(UPAH)}/hari, pekerja tambahan 80% efektif, lembur 75% produktif dengan tarif 1,5×.</p></div></div></div>
}

function Resources() {
  const { db, upsert, remove } = useDB(), [tab, setTab] = useState('Tenaga Kerja')
  const po = [['none', 'Tersedia (tanpa penempatan)'], ...popt(db)]
  const need = db.projects.filter(p => ['Aktif', 'Tertunda'].includes(p.status)).map(p => ({ p, n: db.jobs.filter(j => j.projectId === p.id && j.progres < 100).reduce((a, j) => Math.max(a, j.pekerja), 0) * 2, a: db.workers.filter(w => w.projectId === p.id && w.status === 'Aktif').length }))
  const soon = e => e.perawatan <= day(14) ? 'Terlambat!' : ''
  return <div><Title>Resource Allocation</Title>
    <div className="mb-3 flex gap-2">{['Tenaga Kerja', 'Alat'].map(t => <button key={t} onClick={() => setTab(t)} className={'rounded-lg px-3 py-1.5 text-sm ' + (tab === t ? 'bg-navy text-white' : 'border bg-white')}>{t}</button>)}</div>
    {tab === 'Tenaga Kerja' ? <><div className="mb-4 grid gap-3 sm:grid-cols-3">{need.map(x => <div key={x.p.id} className="card"><div className="text-sm font-medium text-navy">{x.p.nama}</div><div className="text-xs text-slate-500">Pekerja ditempatkan {x.a} · kebutuhan puncak ±{x.n}</div><PBar v={Math.min(100, Math.round(x.a / Math.max(1, x.n) * 100))} c={x.a < x.n ? 'bg-amber-500' : 'bg-green-500'} /></div>)}</div>
      <Crud title="Data tenaga kerja & penempatan" rows={db.workers} onSave={f => upsert('workers', f)} onDel={id => remove('workers', id)} init={{ projectId: 'none', status: 'Aktif', keahlian: 'Mesin' }} fields={[{ k: 'nama', l: 'Nama' }, { k: 'keahlian', l: 'Keahlian', t: 'select', o: S(BENGKEL) }, { k: 'projectId', l: 'Penempatan', t: 'select', o: po }, { k: 'status', l: 'Status', t: 'select', o: S(['Aktif', 'Cuti']), badge: 1 }]} /></>
      : <Crud title="Peralatan galangan" rows={db.equipment.map(e => ({ ...e, alert: soon(e) }))} onSave={({ alert, ...f }) => upsert('equipment', f)} onDel={id => remove('equipment', id)} init={{ status: 'Tersedia', projectId: 'none', perawatan: day(30) }} fields={[{ k: 'nama', l: 'Nama alat' }, { k: 'jenis', l: 'Jenis' }, { k: 'status', l: 'Status', t: 'select', o: S(['Tersedia', 'Dipakai', 'Perawatan']), badge: 1 }, { k: 'projectId', l: 'Dipakai di', t: 'select', o: po }, { k: 'perawatan', l: 'Perawatan berikut', t: 'date' }, { k: 'alert', l: 'Peringatan', badge: 1, ro: 1 }]} />}</div>
}

function Materials() {
  const { db, upsert, remove } = useDB(), rows = db.materials.map(m => ({ ...m, alert: m.status !== 'Received' && m.eta < day() ? 'Terlambat!' : '' })), n = rows.filter(r => r.alert).length
  return <div><Title>Material Tracking</Title>{n > 0 && <div className="mb-4 flex gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800"><AlertTriangle size={18} />{n} material melewati estimasi kedatangan: {rows.filter(r => r.alert).map(r => r.nama).join(', ')}</div>}
    <Crud title="Material & spare part" rows={rows} onSave={({ alert, ...f }) => upsert('materials', { ...f, qty: +f.qty })} onDel={id => remove('materials', id)} init={{ status: 'Requested', eta: day(7), satuan: 'unit' }}
      fields={[{ k: 'nama', l: 'Material' }, { k: 'projectId', l: 'Proyek', t: 'select', o: popt(db) }, { k: 'qty', l: 'Qty', t: 'number' }, { k: 'satuan', l: 'Satuan' }, { k: 'pemasok', l: 'Pemasok' }, { k: 'status', l: 'Status', t: 'select', o: S(['Requested', 'Ordered', 'In Transit', 'Received']), badge: 1 }, { k: 'eta', l: 'Estimasi tiba', t: 'date' }, { k: 'alert', l: 'Peringatan', badge: 1, ro: 1 }]} /></div>
}

const shrink = file => new Promise((res, rej) => {
  if (!file.type.startsWith('image/')) return rej('File bukan gambar'); if (file.size > 4e6) return rej('Ukuran file maksimal 4 MB')
  const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', .6); u.length > 250000 ? rej('Foto masih terlalu besar setelah kompresi') : res(u) }; im.onerror = () => rej('Gambar tidak dapat dibaca'); im.src = r.result }; r.readAsDataURL(file)
})
function Inspections() {
  const { db, upsert, remove } = useDB(), [f, setF] = useState(null)
  const pick = e => { const x = e.target.files[0]; x && shrink(x).then(u => setF({ ...f, foto: u })).catch(m => alert(m)) }
  const save = e => { e.preventDefault(); upsert('inspections', { ...f, biaya: +f.biaya }); setF(null) }
  return <div><Title right={<button className="btn" onClick={() => setF({ projectId: '', tgl: day(), status: 'Menunggu', foto: '' })}><Plus size={14} />Catat kerusakan</button>}>Damage Inspection</Title>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{db.inspections.map(i => <div key={i.id} className="card"><div className="mb-2 flex justify-between"><b className="text-navy">{pname(db, i.projectId)}</b><Badge s={i.status} /></div>
      {i.foto ? <img src={i.foto} alt="Foto kerusakan" className="mb-2 h-40 w-full rounded-lg object-cover" /> : <div className="mb-2 flex h-40 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">Tidak ada foto</div>}
      <div className="space-y-1 text-sm"><div><b>{i.area}</b> · {i.tgl}</div><div>{i.deskripsi}</div><div className="text-slate-600">Rekomendasi: {i.rekomendasi}</div><div>Estimasi biaya tambahan: <b>{rp(i.biaya)}</b></div></div>
      <div className="mt-2 flex justify-end gap-1"><button className="p-1" onClick={() => setF({ ...i })}><Pencil size={15} /></button><button className="p-1 text-red-600" onClick={() => confirm('Hapus catatan?') && remove('inspections', i.id)}><Trash2 size={15} /></button></div></div>)}</div>
    {f && <Modal title={f.id ? 'Ubah inspeksi' : 'Catat kerusakan'} onClose={() => setF(null)}><form onSubmit={save} className="space-y-3 text-sm">
      <select required className="inp" value={f.projectId} onChange={e => setF({ ...f, projectId: e.target.value })}><option value="">Pilih proyek...</option>{popt(db).map(o => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
      <input required className="inp" placeholder="Area kerusakan" value={f.area || ''} onChange={e => setF({ ...f, area: e.target.value })} /><input required className="inp" type="date" value={f.tgl} onChange={e => setF({ ...f, tgl: e.target.value })} />
      <textarea required className="inp" placeholder="Deskripsi kerusakan" value={f.deskripsi || ''} onChange={e => setF({ ...f, deskripsi: e.target.value })} /><textarea required className="inp" placeholder="Rekomendasi pekerjaan tambahan" value={f.rekomendasi || ''} onChange={e => setF({ ...f, rekomendasi: e.target.value })} />
      <input required className="inp" type="number" placeholder="Estimasi biaya (Rp)" value={f.biaya ?? ''} onChange={e => setF({ ...f, biaya: e.target.value })} />
      <select className="inp" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>{['Menunggu', 'Disetujui', 'Ditolak'].map(s => <option key={s}>{s}</option>)}</select>
      <div><input type="file" accept="image/*" onChange={pick} /><p className="text-xs text-slate-500">Foto dikompresi otomatis (maks ±250 KB) agar LocalStorage tidak penuh.</p>{f.foto && <img src={f.foto} alt="Preview" className="mt-2 h-32 rounded-lg" />}</div>
      <div className="flex justify-end gap-2"><button type="button" className="btn2" onClick={() => setF(null)}>Batal</button><button className="btn">Simpan</button></div></form></Modal>}</div>
}

function Owner() {
  const { db, upsert } = useDB(), owners = [...new Set(db.projects.map(p => p.pemilik))], [ow, setOw] = useState(owners[0] || ''), ps = db.projects.filter(p => p.pemilik === ow), [pid, setPid] = useState(''), p = ps.find(x => x.id === pid) || ps[0]
  const i = p && pinfo(db, p), ins = p ? db.inspections.filter(x => x.projectId === p.id) : []
  return <div className="min-h-screen p-4"><div className="mx-auto max-w-3xl"><div className="mb-4 flex justify-between"><b className="text-navy">ShipFlow · Portal Pemilik Kapal</b><Link className="text-sm text-blue-700 underline" to="/">Panel galangan</Link></div>
    <div className="card mb-4 flex flex-wrap gap-2"><select className="inp !w-56" value={ow} onChange={e => { setOw(e.target.value); setPid('') }}>{owners.map(o => <option key={o}>{o}</option>)}</select><select className="inp !w-48" value={p?.id || ''} onChange={e => setPid(e.target.value)}>{ps.map(x => <option key={x.id} value={x.id}>{x.nama}</option>)}</select></div>
    {p && <><div className="card"><div className="flex flex-wrap items-center justify-between gap-2"><b className="text-lg text-navy">{p.nama}</b><Badge s={i.risk} /></div><div className="my-2 text-sm text-slate-600">Mulai {p.tglMulai} · Target {p.target} · Estimasi selesai {i.fin}</div><PBar v={i.prog} />
      <div className="mt-3 space-y-1 text-sm">{BENGKEL.map(b => { const j = i.jobs.filter(x => x.bengkel === b); return j.length ? <div key={b} className="flex items-center justify-between"><span>{b}</span><PBar v={Math.round(j.reduce((a, x) => a + x.progres, 0) / j.length)} /></div> : null })}</div></div>
      <h2 className="mb-2 mt-4 font-semibold text-navy">Dokumentasi kerusakan & pekerjaan tambahan</h2>
      <div className="space-y-3">{ins.map(x => <div key={x.id} className="card">{x.foto && <img src={x.foto} alt="Kerusakan" className="mb-2 h-44 w-full rounded-lg object-cover" />}<div className="flex justify-between"><b>{x.area}</b><Badge s={x.status} /></div><p className="text-sm">{x.deskripsi}</p><p className="text-sm text-slate-600">Usulan: {x.rekomendasi} — <b>{rp(x.biaya)}</b></p>
        {x.status === 'Menunggu' && <div className="mt-2 flex gap-2"><button className="btn" onClick={() => upsert('inspections', { ...x, status: 'Disetujui' })}>Setujui</button><button className="btn2 !text-red-600" onClick={() => upsert('inspections', { ...x, status: 'Ditolak' })}>Tolak</button></div>}</div>)}{!ins.length && <p className="text-sm text-slate-400">Belum ada catatan kerusakan.</p>}</div></>}</div></div>
}

function Data() {
  const { db, setDb } = useDB()
  const exp = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })); a.download = 'shipflow-data.json'; a.click() }
  const imp = e => { const f = e.target.files[0]; f && f.text().then(t => { try { const j = JSON.parse(t); if (!j.projects || !j.jobs || !j.workers) throw 0; setDb(j); alert('Import berhasil') } catch { alert('File JSON tidak valid') } }) }
  return <div><Title>Data & Pengaturan</Title><div className="card max-w-xl space-y-3 text-sm"><p>Data tersimpan di LocalStorage browser ini (termasuk foto inspeksi terkompresi).</p><div className="flex flex-wrap gap-2"><button className="btn" onClick={exp}>Export JSON</button><label className="btn2 cursor-pointer">Import JSON<input type="file" accept=".json" hidden onChange={imp} /></label><button className="btn2 !text-red-600" onClick={() => confirm('Reset semua data ke demo?') && setDb(seed())}>Reset demo data</button></div></div></div>
}

const NAV = [['/', 'Dashboard', LayoutDashboard], ['/proyek', 'Proyek', Ship], ['/pekerjaan', 'Pekerjaan', ListChecks], ['/jadwal', 'Jadwal & Gantt', CalendarRange], ['/sumberdaya', 'Sumber Daya', Users], ['/material', 'Material', Package], ['/inspeksi', 'Inspeksi', ClipboardCheck], ['/data', 'Data', Database]]
function Layout({ children }) {
  const [o, setO] = useState(false)
  return <div className="min-h-screen lg:flex"><aside className={'fixed inset-y-0 left-0 z-40 w-56 bg-navy p-4 text-white transition-transform lg:static lg:translate-x-0 ' + (o ? '' : '-translate-x-full')}>
    <div className="mb-6 text-xl font-bold">Ship<span className="text-accent">Flow</span></div>
    <nav className="space-y-1">{NAV.map(([to, l, I]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setO(false)} className={({ isActive }) => 'flex items-center gap-2 rounded-lg px-3 py-2 text-sm ' + (isActive ? 'bg-accent font-semibold' : 'hover:bg-white/10')}><I size={16} />{l}</NavLink>)}</nav>
    <Link to="/pemilik" className="mt-6 flex items-center gap-2 text-xs text-slate-300 underline"><UserCheck size={14} />Portal pemilik kapal</Link></aside>
    <div className="min-w-0 flex-1"><header className="flex items-center gap-2 border-b bg-white p-3 lg:hidden"><button onClick={() => setO(true)}><Menu /></button><b className="text-navy">ShipFlow</b></header><main className="p-4">{children}</main></div></div>
}

export default function App() {
  const [db, setDb] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY)) || seed() } catch { return seed() } })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { alert('Penyimpanan browser penuh. Hapus beberapa foto inspeksi atau export data lalu reset.') } }, [db])
  const upsert = (k, it) => setDb(x => ({ ...x, [k]: it.id ? x[k].map(r => r.id === it.id ? it : r) : [...x[k], { ...it, id: U() }] }))
  const remove = (k, id) => setDb(x => ({ ...x, [k]: x[k].filter(r => r.id !== id) }))
  const pages = { '/': Dashboard, '/proyek': Projects, '/pekerjaan': Jobs, '/jadwal': Schedule, '/sumberdaya': Resources, '/material': Materials, '/inspeksi': Inspections, '/data': Data }
  return <Ctx.Provider value={{ db, setDb, set: setDb, upsert, remove }}><HashRouter><Routes>
    <Route path="/pemilik" element={<Owner />} />
    {Object.entries(pages).map(([p, C]) => <Route key={p} path={p} element={<Layout><C /></Layout>} />)}<Route path="*" element={<Navigate to="/" />} /></Routes></HashRouter></Ctx.Provider>
}
