// React Router: rzucenie odpowiedzi HTTP to udokumentowany idiom.
export function requireId(id: string | undefined): string {
  if (id === undefined) throw new Response("Not Found", { status: 404 });
  return id;
}
