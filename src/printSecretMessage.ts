import axios from 'axios'

type Point = {
  x: number
  y: number
  char: string
}

function cleanHtml(value: string): string {
  return value.replace(/<[^>]*>/g, ' ')
}

function cleanText(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

function getCellValue(cellHtml: string): string {
  return cleanText(cleanHtml(cellHtml)).replace(/\s+/g, ' ').trim()
}

export async function printSecretMessage(url: string): Promise<void> {
  try {
    const { data: html } = await axios.get<string>(url)
    const rowMatches = Array.from(html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)).slice(1)

    const points: Point[] = []
    let maxX = 0
    let maxY = 0

    rowMatches.forEach((rowMatch) => {
      const rowHtml = rowMatch[1]
      if (!rowHtml) return

      const cells = Array.from(rowHtml.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi))
      if (cells.length !== 3) return

      const xCell = cells[0]?.[1]
      const charCell = cells[1]?.[1]
      const yCell = cells[2]?.[1]
      if (!xCell || !charCell || !yCell) return

      const x = parseInt(getCellValue(xCell) || '0', 10)
      const char = getCellValue(charCell)
      const y = parseInt(getCellValue(yCell) || '0', 10)

      points.push({ x, y, char })
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    })

    const grid: string[][] = Array.from({ length: maxY + 1 }, () => Array(maxX + 1).fill(' '))

    points.forEach(({ x, y, char }) => {
      const row = grid[y]
      if (row) row[x] = char
    })

    for (let i = maxY; i >= 0; i -= 1) {
      const row = grid[i]
      if (row) console.log(row.join(''))
    }
  } catch (error) {
    console.error('Error:', error)
  }
}
