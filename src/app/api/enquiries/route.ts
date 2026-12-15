/**
 * Placeholder until Phase 3 (server checks) and Phase 4 (CRM connection).
 * It always refuses, so the form can never claim an enquiry was received.
 */
export function POST() {
  return Response.json({ ok: false, error: "not_connected" }, { status: 503 });
}
