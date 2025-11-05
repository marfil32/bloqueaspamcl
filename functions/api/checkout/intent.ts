export interface Env {
  MP_ACCESS_TOKEN: string;   // token PROD de tu cuenta empresa MP
  APP_URL: string;           // ej: https://bloqueaspam.cl
}

type Plan = "basic_monthly" | "basic_yearly";

function promoActive(now = new Date()) {
  return now.getTime() <= new Date("2025-11-30T23:59:59").getTime();
}
function priceFor(plan: Plan) {
  const promo = promoActive();
  if (plan === "basic_monthly") return promo ? 990 : 2990;
  return promo ? 6990 : 9990;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const { plan, provider, email } = await request.json<any>();
    if (provider !== "mercadopago") {
      return new Response(JSON.stringify({ error: "Proveedor no soportado" }), { status: 400 });
    }
    if (!email || (plan !== "basic_monthly" && plan !== "basic_yearly")) {
      return new Response(JSON.stringify({ error: "Datos incompletos" }), { status: 400 });
    }

    const unit_amount = priceFor(plan);
    const isMonthly = plan === "basic_monthly";

    const resp = await fetch("https://api.mercadopago.com/preapproval", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.MP_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        reason: isMonthly ? "BloqueaSpamCL Mensual" : "BloqueaSpamCL Anual",
        external_reference: `sub_${plan}_${Date.now()}`,
        auto_recurring: {
          frequency: isMonthly ? 1 : 12,
          frequency_type: "months",
          transaction_amount: unit_amount,
          currency_id: "CLP"
        },
        payer_email: email,
        back_url: `${env.APP_URL}/?status=ok`,
        status: "pending"
      })
    });

    const data = await resp.json();
    if (!resp.ok) {
      return new Response(JSON.stringify({ error: data?.message || "Mercado Pago preapproval error", details: data }), { status: 400 });
    }
    return new Response(JSON.stringify({ url: data.init_point }), { headers: { "Content-Type": "application/json" } });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || "Error interno" }), { status: 500 });
  }
};
