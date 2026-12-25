declare module "virtual:api" {
  const api: Record<string, import("../build/api.ts").ComponentDoc>;
  export default api;
}
