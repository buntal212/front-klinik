// Satu mekanisme hitung umur di frontend: selisih kalender (tahun, bulan, hari).
// Sama dengan App\Support\AgeCalculator di backend.

function toDate(value) {
  if (!value) return null
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

export function ageParts(birthDate, at) {
  const birth = toDate(birthDate)
  const target = toDate(at)
  if (!birth || !target || birth > target) return null

  let years = target.getFullYear() - birth.getFullYear()
  let months = target.getMonth() - birth.getMonth()
  let days = target.getDate() - birth.getDate()

  if (days < 0) {
    months -= 1
    days += new Date(target.getFullYear(), target.getMonth(), 0).getDate()
  }
  if (months < 0) {
    years -= 1
    months += 12
  }

  return { years, months, days }
}

export function ageLabel(birthDate, at) {
  const parts = ageParts(birthDate, at)
  if (!parts) return '—'
  return `${parts.years} tahun, ${parts.months} bulan, ${parts.days} hari`
}
