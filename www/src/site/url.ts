/** A page's address, including the folder the site is served from. */
export const url = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, "");

/** The other way round: `components/modal` for the address of that page. */
export const pagePath = (address: string) => address.slice(import.meta.env.BASE_URL.length);
