export const KEY = 'shipflow_v1'
export const U = () => Math.random().toString(36).slice(2, 8)
export const BENGKEL = ['Mesin', 'Listrik', 'Pipa', 'Fabrikasi', 'Sandblasting', 'Pengecatan']
export const UPAH = 250000
export const day = (n = 0) => { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10) }
export const addDays = (s, n) => { const t = new Date(s + 'T12:00:00'); t.setDate(t.getDate() + Math.round(n)); return t.toISOString().slice(0, 10) }
export const diff = (a, b) => Math.round((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / 864e5)

// Critical Path Method sederhana (satu predecessor per pekerjaan)
export function cpm(jobs) {
  const m = Object.fromEntries(jobs.map(j => [j.id, j])), sm = {}, lm = {}
  const es = id => { if (sm[id] !== undefined) return sm[id]; sm[id] = 0; const p = m[m[id].pred]; return sm[id] = p ? es(p.id) + p.durasi : 0 }
  const T = Math.max(0, ...jobs.map(j => es(j.id) + j.durasi))
  const lf = id => { if (lm[id] !== undefined) return lm[id]; lm[id] = T; const s = jobs.filter(x => x.pred === id); return lm[id] = s.length ? Math.min(...s.map(x => lf(x.id) - x.durasi)) : T }
  return { T, jobs: jobs.map(j => { const e = es(j.id), l = lf(j.id) - j.durasi; return { ...j, es: e, ef: e + j.durasi, ls: l, slack: l - e, crit: l - e === 0 } }) }
}
export function pinfo(db, p) {
  const jobs = db.jobs.filter(j => j.projectId === p.id), c = cpm(jobs), tot = jobs.reduce((a, j) => a + j.durasi, 0)
  const prog = tot ? Math.round(jobs.reduce((a, j) => a + j.progres * j.durasi, 0) / tot) : 0, fin = addDays(p.tglMulai, c.T)
  const risk = p.status === 'Selesai' ? 'Selesai' : day() > p.target && prog < 100 ? 'Terlambat' : fin > p.target ? 'Berisiko' : 'Normal'
  return { jobs: c.jobs, T: c.T, prog, fin, risk }
}

export function seed() {
  const P = [['KM Samudra Raya', 'PT Pelayaran Nusa', -30, 20, 'Aktif'], ['MT Cakrawala', 'PT Energi Bahari', -20, 10, 'Aktif'], ['TB Gagah Perkasa', 'CV Tunda Mandiri', -45, -3, 'Tertunda'], ['MV Bintang Timur', 'PT Samudra Niaga', 5, 50, 'Perencanaan'], ['KM Mutiara Laut', 'PT Pelayaran Nusa', -120, -60, 'Selesai']]
    .map((x, i) => ({ id: 'P' + (i + 1), nama: x[0], pemilik: x[1], tglMulai: day(x[2]), target: day(x[3]), status: x[4] }))
  const T = [['Sandblasting lambung', 'Sandblasting', 10, -1, 6], ['Fabrikasi plat lambung', 'Fabrikasi', 14, -1, 8], ['Penggantian plat lambung', 'Fabrikasi', 12, 1, 8], ['Overhaul mesin utama', 'Mesin', 20, -1, 6], ['Instalasi kabel & panel', 'Listrik', 14, 3, 5], ['Perbaikan pipa ballast', 'Pipa', 12, 0, 5], ['Pengecatan lambung', 'Pengecatan', 10, 2, 8], ['Uji coba mesin & kelistrikan', 'Mesin', 6, 4, 6]]
  const cnt = [8, 6, 5, 4, 4], pr = [[100, 100, 70, 60, 20, 40, 0, 0], [100, 80, 40, 50, 0, 0], [60, 40, 10, 30, 0], [0, 0, 0, 0], [100, 100, 100, 100]], jobs = []
  P.forEach((p, i) => T.slice(0, cnt[i]).forEach((t, k) => jobs.push({ id: `J${i}${k}`, projectId: p.id, nama: t[0], bengkel: t[1], durasi: t[2], pred: t[3] >= 0 ? `J${i}${t[3]}` : 'none', pekerja: t[4], progres: pr[i][k] })))
  const W = [['Budi Santoso', 'Mesin', 'P1'], ['Agus Prasetyo', 'Mesin', 'P2'], ['Rudi Hartono', 'Listrik', 'P1'], ['Dedi Kurniawan', 'Listrik', 'none'], ['Slamet Riyadi', 'Pipa', 'P2'], ['Eko Wahyudi', 'Pipa', 'none'], ['Joko Susilo', 'Fabrikasi', 'P1'], ['Hendra Gunawan', 'Fabrikasi', 'P3'], ['Wawan Setiawan', 'Sandblasting', 'P2'], ['Yusuf Maulana', 'Sandblasting', 'none'], ['Andi Firmansyah', 'Pengecatan', 'P3'], ['Tono Wijaya', 'Pengecatan', 'none']]
    .map((x, i) => ({ id: 'W' + i, nama: x[0], keahlian: x[1], projectId: x[2], status: i === 3 ? 'Cuti' : 'Aktif' }))
  const E = [['Crane Portal 20T', 'Angkat', 'Dipakai', 'P1', 40], ['Mesin Las MIG #1', 'Las', 'Dipakai', 'P2', 25], ['Kompresor Sandblast', 'Sandblasting', 'Tersedia', 'none', 9], ['Pompa Hidrolik', 'Mesin', 'Perawatan', 'none', 3], ['Genset 100kVA', 'Listrik', 'Dipakai', 'P3', 60], ['Spray Gun Airless', 'Pengecatan', 'Tersedia', 'none', 12], ['Forklift 5T', 'Angkut', 'Tersedia', 'none', 20], ['Alat Uji NDT', 'Inspeksi', 'Dipakai', 'P1', 8]]
    .map((x, i) => ({ id: 'E' + i, nama: x[0], jenis: x[1], status: x[2], projectId: x[3], perawatan: day(x[4]) }))
  const M = [['Plat baja 12mm', 'P1', 40, 'lembar', 'Received', -5, 'PT Baja Perkasa'], ['Cat epoxy anti-korosi', 'P1', 120, 'liter', 'In Transit', 3, 'CV Warna Marin'], ['Bearing mesin utama', 'P1', 4, 'set', 'Ordered', -3, 'Marine Parts Co'], ['Pipa baja 6"', 'P2', 60, 'batang', 'Received', -8, 'PT Pipa Nusantara'], ['Kabel NYY 4x16', 'P2', 500, 'meter', 'Requested', 7, 'Elektrik Jaya'], ['Seal kit pompa', 'P2', 6, 'set', 'In Transit', -1, 'Marine Parts Co'], ['Elektroda las E7018', 'P3', 30, 'kg', 'Received', -20, 'Las Mandiri'], ['Pasir silika', 'P3', 15, 'ton', 'Ordered', 4, 'CV Pasir Prima'], ['Valve gate 4"', 'P3', 8, 'unit', 'Requested', 10, 'Valve Indo'], ['Panel MCB', 'P1', 5, 'unit', 'Ordered', 6, 'Elektrik Jaya'], ['Gasket flange', 'P2', 40, 'pcs', 'Received', -12, 'Marine Parts Co'], ['Thinner marine', 'P4', 50, 'liter', 'Requested', 20, 'CV Warna Marin']]
    .map((x, i) => ({ id: 'M' + i, nama: x[0], projectId: x[1], qty: x[2], satuan: x[3], status: x[4], eta: day(x[5]), pemasok: x[6] }))
  const I = [['P1', -25, 'Lambung kiri', 'Korosi dalam dan plat menipis ±8 mm.', 'Ganti plat lambung 6 m².', 18500000, 'Disetujui'], ['P1', -10, 'Ruang mesin', 'Kebocoran seal pompa pendingin.', 'Ganti seal dan uji tekanan.', 4200000, 'Menunggu'], ['P2', -15, 'Tangki ballast', 'Pipa ballast berkarat dan bocor di sambungan.', 'Ganti 12 m pipa ballast.', 9800000, 'Menunggu'], ['P3', -35, 'Dek utama', 'Retak pada pondasi winch.', 'Perkuat pondasi dan las ulang.', 6500000, 'Ditolak'], ['P3', -30, 'Kemudi', 'Bushing kemudi aus.', 'Ganti bushing dan alignment.', 7300000, 'Disetujui']]
    .map((x, i) => ({ id: 'I' + i, projectId: x[0], tgl: day(x[1]), area: x[2], deskripsi: x[3], rekomendasi: x[4], biaya: x[5], status: x[6], foto: '' }))
  return { projects: P, jobs, workers: W, equipment: E, materials: M, inspections: I }
}
