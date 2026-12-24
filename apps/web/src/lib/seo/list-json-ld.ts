import { breadcrumbJsonLd, type Crumb, ldScript } from '#/lib/seo/json-ld'

export function itemListJsonLd(
  input: {
    name: string
    itemPaths: string[]
    itemNames?: string[]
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
      ...(input.itemNames?.[index] ? { name: input.itemNames[index] } : {}),
      url: `${baseUrl}${path}`,
    })),
  }
}

export function listPageScripts(
  input: {
    name: string
    path: string
    itemPaths: string[]
    itemNames?: string[]
    startPosition?: number
    parents?: Crumb[]
  },
  baseUrl: string,
) {
  const crumbs = ldScript(
    breadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        ...(input.parents ?? []),
        { name: input.name, path: input.path },
      ],
      baseUrl,
    ),
  )
  if (input.itemPaths.length === 0) return [crumbs]

  return [
    crumbs,
    ldScript(
      itemListJsonLd(
        {
          name: input.name,
          itemPaths: input.itemPaths,
          itemNames: input.itemNames,
          startPosition: input.startPosition,
        },
        baseUrl,
      ),
    ),
  ]
}
