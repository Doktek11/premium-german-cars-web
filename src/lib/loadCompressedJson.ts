export async function loadCompressedJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`No se pudo cargar ${url}`);

  const bytes = new Uint8Array(await response.arrayBuffer());
  // Algunos servidores ya descomprimen el archivo mediante Content-Encoding.
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) {
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  }

  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(stream).json() as T;
}
