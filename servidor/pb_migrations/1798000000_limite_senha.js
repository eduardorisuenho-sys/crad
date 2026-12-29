/// Freio contra quem tenta adivinhar senhas: por endereço de internet, 60 tentativas de entrar
/// a cada 5 minutos e 20 pedidos de senha nova por hora. A sincronização continua sem limite.
migrate((app) => {
  const s = app.settings();
  const novas = [
    { label: "*:auth", maxRequests: 60, duration: 300, audience: "" },
    { label: "POST /api/crads/esqueci-senha", maxRequests: 20, duration: 3600, audience: "" },
    { label: "*:requestPasswordReset", maxRequests: 20, duration: 3600, audience: "" },
  ];
  const rotulos = novas.map((r) => r.label);
  s.rateLimits.rules = [...JSON.parse(JSON.stringify(s.rateLimits.rules || [])).filter((r) => !rotulos.includes(r.label)), ...novas];
  s.rateLimits.enabled = true;
  app.save(s);
}, (app) => {
  const s = app.settings();
  s.rateLimits.rules = JSON.parse(JSON.stringify(s.rateLimits.rules || [])).filter((r) => !["*:auth", "POST /api/crads/esqueci-senha", "*:requestPasswordReset"].includes(r.label));
  app.save(s);
});
