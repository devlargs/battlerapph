export function splitMatchup(name: string): [string, string] | null {
  const sides = name.split(/\s+vs\.?\s+/i).map((side) => side.trim())
  if (sides.length !== 2 || !sides[0] || !sides[1]) return null
  return [sides[0], sides[1]]
}
