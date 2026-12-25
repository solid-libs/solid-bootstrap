/** A page's address, including the folder the site is served from. */
export const url = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, "");
