/** Public information pages linked from the shop footer. */
export const INFO_PAGE_ROUTES = [
    "/stores",
    "/delivery",
    "/payment",
    "/about",
    "/product-use",
    "/shelf-life",
    "/public-offer",
    "/returns-exchange",
    "/calories",
    "/franchise",
    "/privacy",
] as const

export type InfoPageRoute = (typeof INFO_PAGE_ROUTES)[number]

export function isInfoPageRoute(pathname: string): boolean {
    return (INFO_PAGE_ROUTES as readonly string[]).includes(pathname)
}
