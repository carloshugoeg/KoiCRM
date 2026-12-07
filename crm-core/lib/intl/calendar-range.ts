const DAY = /^(\d{4})-(\d{2})-(\d{2})$/

/** True for a real calendar day written as yyyy-MM-dd. */
export function isIsoDay(value: string | undefined): value is string {
  if (!value) return false
  const match = DAY.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utc = new Date(Date.UTC(year, month - 1, day))
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day
}

/**
 * Keeps a start day, and an end day only when it is strictly later.
 * An end on the same day is a single-day filter, not an empty instant range.
 */
export function pipelineDayRange(
  from: string | undefined,
  to: string | undefined,
): { from?: string; to?: string } {
  const start = isIsoDay(from) ? from : undefined
  const end = isIsoDay(to) && start && to > start ? to : undefined
  return { from: start, to: end }
}

function nextIsoDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, date + 1)).toISOString().slice(0, 10)
}

/** Milliseconds to add to a UTC timestamp to get the same wall-clock time in `timeZone`. */
function zoneOffsetMs(timeZone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date)
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "0"
  let hour = Number(value("hour"))
  let day = Number(value("day"))
  let month = Number(value("month"))
  let year = Number(value("year"))
  // Some engines report midnight as 24:00 on the previous calendar day.
  if (hour === 24) {
    hour = 0
    const rolled = new Date(Date.UTC(year, month - 1, day + 1))
    year = rolled.getUTCFullYear()
    month = rolled.getUTCMonth() + 1
    day = rolled.getUTCDate()
  }
  const asUtc = Date.UTC(year, month - 1, day, hour, Number(value("minute")), Number(value("second")))
  return asUtc - date.getTime()
}

/** UTC instant of 00:00:00.000 on `day` in `timeZone`. */
export function startOfZonedDay(day: string, timeZone: string): Date | undefined {
  if (!isIsoDay(day)) return undefined
  const [year, month, date] = day.split("-").map(Number)
  const utcMidnight = Date.UTC(year, month - 1, date, 0, 0, 0)
  let zone = timeZone
  try {
    Intl.DateTimeFormat(undefined, { timeZone })
  } catch {
    zone = "UTC"
  }
  let instant = utcMidnight - zoneOffsetMs(zone, new Date(utcMidnight))
  instant = utcMidnight - zoneOffsetMs(zone, new Date(instant))
  const result = new Date(instant)
  return Number.isNaN(result.getTime()) ? undefined : result
}

/** UTC instant of 23:59:59.999 on `day` in `timeZone`. */
export function endOfZonedDay(day: string, timeZone: string): Date | undefined {
  const nextStart = startOfZonedDay(nextIsoDay(day), timeZone)
  if (!nextStart) return undefined
  return new Date(nextStart.getTime() - 1)
}

/**
 * Inclusive createdAt bounds for the pipeline date filter.
 * One day covers that whole local day. A later end day extends through the end of that day.
 */
export function boundsFromPipelineDays(
  fromDay: string | undefined,
  toDay: string | undefined,
  timeZone: string,
): { from?: Date; to?: Date } {
  const range = pipelineDayRange(fromDay, toDay)
  if (!range.from) return {}
  const endDay = range.to ?? range.from
  const from = startOfZonedDay(range.from, timeZone)
  const to = endOfZonedDay(endDay, timeZone)
  if (!from || !to) return {}
  return { from, to }
}
