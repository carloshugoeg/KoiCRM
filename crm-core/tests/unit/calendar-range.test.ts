import { describe, expect, it } from "vitest"
import { boundsFromPipelineDays, pipelineDayRange } from "@/lib/intl/calendar-range"

describe("pipelineDayRange", () => {
  it("keeps a single start day and drops an end on the same day", () => {
    expect(pipelineDayRange("2026-12-07", "2026-12-07")).toEqual({ from: "2026-12-07" })
  })

  it("keeps an end day only when it is later than the start", () => {
    expect(pipelineDayRange("2026-12-01", "2026-12-07")).toEqual({
      from: "2026-12-01",
      to: "2026-12-07",
    })
  })

  it("drops an end day that is earlier than the start", () => {
    expect(pipelineDayRange("2026-12-07", "2026-12-01")).toEqual({ from: "2026-12-07" })
  })

  it("drops dates that are not real calendar days", () => {
    expect(pipelineDayRange("2026-02-31", "2026-03-01")).toEqual({})
    expect(pipelineDayRange("07/12/2026", undefined)).toEqual({})
  })
})

describe("boundsFromPipelineDays", () => {
  it("covers the whole tenant day when only the start is set", () => {
    const bounds = boundsFromPipelineDays("2026-12-07", undefined, "America/Guatemala")
    expect(bounds.from?.toISOString()).toBe("2026-12-07T06:00:00.000Z")
    expect(bounds.to?.toISOString()).toBe("2026-12-08T05:59:59.999Z")
  })

  it("covers the whole day when start and end are the same calendar day", () => {
    const bounds = boundsFromPipelineDays("2026-12-07", "2026-12-07", "America/Guatemala")
    expect(bounds.from?.toISOString()).toBe("2026-12-07T06:00:00.000Z")
    expect(bounds.to?.toISOString()).toBe("2026-12-08T05:59:59.999Z")
  })

  it("extends through the end of a later day", () => {
    const bounds = boundsFromPipelineDays("2026-12-01", "2026-12-03", "UTC")
    expect(bounds.from?.toISOString()).toBe("2026-12-01T00:00:00.000Z")
    expect(bounds.to?.toISOString()).toBe("2026-12-03T23:59:59.999Z")
  })

  it("ignores an end day that is not later than the start", () => {
    const bounds = boundsFromPipelineDays("2026-12-07", "2026-12-01", "UTC")
    expect(bounds.from?.toISOString()).toBe("2026-12-07T00:00:00.000Z")
    expect(bounds.to?.toISOString()).toBe("2026-12-07T23:59:59.999Z")
  })
})
