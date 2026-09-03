export function itemListJsonLd(
  input: {
    name: string
    itemPaths: string[]
    startPosition?: number
    total?: number
  },
  baseUrl: string,
) {
  const start = input.startPosition ?? 1

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: input.name,
    numberOfItems: input.total ?? input.itemPaths.length,
    itemListElement: input.itemPaths.map((path, index) => ({
      '@type': 'ListItem',
      position: start + index,
      url: `${baseUrl}${path}`,
    })),
  }
}
