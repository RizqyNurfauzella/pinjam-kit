export async function api(path = "", method = "GET", data) {
  const res = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw Object.assign(Error("API belum terhubung."), { status: res.status });
  const json = await res.json();
  if (!res.ok) {
    const error = Error(json.error || "Permintaan gagal.");
    error.status = res.status;
    throw error;
  }
  return json;
}
