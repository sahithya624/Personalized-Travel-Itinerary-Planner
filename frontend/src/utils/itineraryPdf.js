const PAGE_WIDTH = 595
const PAGE_HEIGHT = 842
const MARGIN = 48
const CONTENT_BOTTOM = 790

const COLORS = {
  navy: [0.07, 0.11, 0.19],
  blue: [0.32, 0.59, 0.76],
  paleBlue: [0.91, 0.96, 0.99],
  ink: [0.13, 0.17, 0.23],
  muted: [0.36, 0.41, 0.48],
  line: [0.86, 0.89, 0.92],
  white: [1, 1, 1],
}

const cleanText = (value) => String(value ?? '')
  .replace(/₹/g, 'INR ')
  .replace(/[—–]/g, '-')
  .replace(/[·•]/g, '|')
  .replace(/[“”]/g, '"')
  .replace(/[‘’]/g, "'")
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^\x20-\x7E]/g, '')
  .replace(/\s+/g, ' ')
  .trim()

const escapePdfText = (value) => cleanText(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
const colorCommand = (color, stroke = false) => `${color.map((part) => part.toFixed(3)).join(' ')} ${stroke ? 'RG' : 'rg'}`

const wrapText = (value, maxChars) => {
  const words = cleanText(value).split(' ').filter(Boolean)
  const lines = []
  let line = ''
  words.forEach((word) => {
    if (!line && word.length > maxChars) {
      for (let index = 0; index < word.length; index += maxChars) lines.push(word.slice(index, index + maxChars))
      return
    }
    const candidate = line ? `${line} ${word}` : word
    if (candidate.length > maxChars && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  })
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

function buildPageStreams(trip, itinerary) {
  const pages = []
  let commands = []
  let cursor = 0

  const rect = (x, top, width, height, color) => {
    commands.push(colorCommand(color), `${x} ${PAGE_HEIGHT - top - height} ${width} ${height} re f`)
  }
  const line = (x1, top1, x2, top2, color = COLORS.line, width = 1) => {
    commands.push(colorCommand(color, true), `${width} w`, `${x1} ${PAGE_HEIGHT - top1} m ${x2} ${PAGE_HEIGHT - top2} l S`)
  }
  const text = (value, x, top, size = 10, color = COLORS.ink, bold = false) => {
    const safe = escapePdfText(value)
    if (!safe) return
    commands.push(colorCommand(color), `BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${PAGE_HEIGHT - top - size} Td (${safe}) Tj ET`)
  }
  const startPage = (first = false) => {
    if (pages.length) pages[pages.length - 1] = commands
    commands = []
    if (first) {
      rect(0, 0, PAGE_WIDTH, 132, COLORS.navy)
      rect(MARGIN, 34, 5, 64, COLORS.blue)
      text('PERSONAL TRAVEL ITINERARY', MARGIN + 22, 36, 9, [0.62, 0.80, 0.92], true)
      text(itinerary.destination || trip.destination || 'Your trip', MARGIN + 22, 54, 27, COLORS.white, true)
      text(`${trip.start_date || ''}  -  ${trip.end_date || ''}`, MARGIN + 22, 91, 10, [0.86, 0.91, 0.96])

      rect(MARGIN, 151, PAGE_WIDTH - MARGIN * 2, 92, [0.96, 0.98, 0.99])
      const colWidth = (PAGE_WIDTH - MARGIN * 2) / 4
      const summary = [
        ['TRAVELERS', `${trip.preferences?.group_size ?? '-'} people`],
        ['TRAVEL STYLE', trip.preferences?.travel_style || 'Not specified'],
        ['PACE', trip.preferences?.pace || 'Not specified'],
        ['DAILY BUDGET', `INR ${Number(trip.preferences?.budget_per_day_inr || 0).toLocaleString('en-IN')}`],
      ]
      summary.forEach(([label, value], index) => {
        const x = MARGIN + 14 + index * colWidth
        if (index) line(MARGIN + index * colWidth, 168, MARGIN + index * colWidth, 226)
        text(label, x, 171, 7.5, COLORS.muted, true)
        wrapText(value, 16).slice(0, 2).forEach((part, row) => text(part, x, 189 + row * 13, 9, COLORS.ink, true))
      })
      cursor = 269
    } else {
      text(itinerary.destination || trip.destination || 'Trip itinerary', MARGIN, 38, 18, COLORS.navy, true)
      text('TRAVEL ITINERARY | CONTINUED', MARGIN, 64, 8, COLORS.muted, true)
      line(MARGIN, 84, PAGE_WIDTH - MARGIN, 84)
      cursor = 105
    }
    pages.push(null)
  }
  const ensureSpace = (height) => {
    if (cursor + height > CONTENT_BOTTOM) startPage(false)
  }
  const addSectionTitle = (title) => {
    ensureSpace(40)
    text(title, MARGIN, cursor, 15, COLORS.navy, true)
    line(MARGIN, cursor + 26, PAGE_WIDTH - MARGIN, cursor + 26, COLORS.blue, 1.4)
    cursor += 38
  }
  const addParagraph = (label, value) => {
    const content = cleanText(value)
    if (!content) return
    const lines = wrapText(content, 88)
    ensureSpace(31)
    text(label.toUpperCase(), MARGIN + 12, cursor, 7.5, COLORS.blue, true)
    cursor += 12
    lines.forEach((paragraphLine) => {
      if (cursor + 14 > CONTENT_BOTTOM) startPage(false)
      text(paragraphLine, MARGIN + 12, cursor, 9.5, COLORS.ink)
      cursor += 13
    })
    cursor += 7
  }

  startPage(true)
  addSectionTitle('Day-by-day plan')

  const days = Array.isArray(itinerary.itinerary_days) ? itinerary.itinerary_days : []
  days.forEach((day) => {
    ensureSpace(53)
    rect(MARGIN, cursor, PAGE_WIDTH - MARGIN * 2, 34, COLORS.paleBlue)
    rect(MARGIN, cursor, 4, 34, COLORS.blue)
    text(`DAY ${day.day}`, MARGIN + 13, cursor + 6, 8, COLORS.blue, true)
    text(day.date || '', MARGIN + 13, cursor + 18, 8.5, COLORS.ink, true)
    const dailyCost = `Daily estimate: INR ${Number(day.estimated_cost_inr || 0).toLocaleString('en-IN')}`
    const costWidth = cleanText(dailyCost).length * 4.5
    text(dailyCost, PAGE_WIDTH - MARGIN - costWidth - 11, cursor + 12, 8, COLORS.navy, true)
    cursor += 44

    addParagraph('Morning', day.morning)
    addParagraph('Afternoon', day.afternoon)
    addParagraph('Evening', day.evening)
    addParagraph('Food and dining', day.food_recommendations)
    addParagraph('Accommodation', day.accommodation_info)
    addParagraph('Getting around', day.transport_tips)
    cursor += 4
  })

  if (itinerary.notes) {
    addSectionTitle('Trip notes')
    addParagraph('Notes', itinerary.notes)
  }

  ensureSpace(74)
  line(MARGIN, cursor, PAGE_WIDTH - MARGIN, cursor, COLORS.line, 1)
  cursor += 14
  text('TOTAL ESTIMATED ITINERARY COST', MARGIN, cursor, 8, COLORS.muted, true)
  text(`INR ${Number(itinerary.total_estimated_cost || 0).toLocaleString('en-IN')}`, MARGIN, cursor + 15, 18, COLORS.navy, true)

  pages[pages.length - 1] = commands
  return pages.map((pageCommands, pageIndex) => {
    const footer = [
      colorCommand(COLORS.line, true), '0.7 w', `${MARGIN} 34 m ${PAGE_WIDTH - MARGIN} 34 l S`,
      colorCommand(COLORS.muted), `BT /F1 8 Tf ${MARGIN} 20 Td (TravelPlanner | ${escapePdfText(itinerary.destination || trip.destination || 'Trip')}) Tj ET`,
      `BT /F1 8 Tf ${PAGE_WIDTH - MARGIN - 48} 20 Td (Page ${pageIndex + 1} of ${pages.length}) Tj ET`,
    ]
    return [...pageCommands, ...footer].join('\n')
  })
}

function createPdfBytes(streams) {
  const objects = []
  const pageIds = streams.map((_, index) => 5 + index * 2)
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${streams.length} >>`
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'

  streams.forEach((stream, index) => {
    const pageId = pageIds[index]
    const contentId = pageId + 1
    const length = new TextEncoder().encode(stream).length
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    objects[contentId] = `<< /Length ${length} >>\nstream\n${stream}\nendstream`
  })

  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = new TextEncoder().encode(pdf).length
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`
  }
  const xrefOffset = new TextEncoder().encode(pdf).length
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
  for (let id = 1; id < objects.length; id += 1) pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  return new TextEncoder().encode(pdf)
}

export function downloadItineraryPDF(trip, itinerary) {
  if (!trip || !itinerary) return
  const streams = buildPageStreams(trip, itinerary)
  const blob = new Blob([createPdfBytes(streams)], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const filename = cleanText(itinerary.destination || trip.destination || 'trip').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'trip'
  anchor.href = url
  anchor.download = `${filename}-itinerary.pdf`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
