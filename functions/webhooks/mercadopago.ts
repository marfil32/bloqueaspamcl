export interface Env {
  MP_ACCESS_TOKEN: string;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const body = await request.json().catch(() => ({} as any));
    const topic = String(url.searchParams.get("type") || body?.type || body?.action || "");

    console.log("[MP Webhook] topic:", topic, "body:", JSON.stringify(body));

    if (topic.includes("payment")) {
      const paymentId = url.searchParams.get("data.id") || body?.data?.id;
      if (paymentId) {
        const pay = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
          headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}` }
        }).then(r => r.json());
        console.log("[MP payment]", pay?.status, pay?.id);
      }
    }

    if (topic.includes("preapproval")) {
      const preapprovalId = url.searchParams.get("data.id") || body?.data?.id;
      if (preapprovalId) {
        const sub = await fetch(`https://api.mercadopago.com/preapproval/${preapprovalId}`, {
          headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}` }
        }).then(r => r.json());
        console.log("[MP preapproval]", sub?.status, sub?.id);
      }
    }

    if (topic.includes("authorized_payment")) {
      const authId = url.searchParams.get("data.id") || body?.data?.id;
      if (authId) {
        const auth = await fetch(`https://api.mercadopago.com/authorized_payments/${authId}`, {
          headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}` }
        }).then(r => r.json());
        console.log("[MP authorized_payment]", auth?.status, auth?.id);
      }
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
  } catch (e: any) {
    console.error("[MP webhook error]", e);
    return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
  }
};
