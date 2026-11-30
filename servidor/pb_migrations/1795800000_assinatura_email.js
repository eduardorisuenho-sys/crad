/// Assinatura dos e-mails de cada pessoa da equipe (cargo, setor, endereço, site).
/// Vai no fim do e-mail que sai depois da retirada das mudas. Só o servidor grava.
migrate((app) => {
  const users = app.findCollectionByNameOrId("users");
  users.fields.add(new JSONField({ name: "assinatura_email", maxSize: 20000 }));
  app.save(users);
}, (app) => {
  const users = app.findCollectionByNameOrId("users");
  users.fields.removeByName("assinatura_email");
  app.save(users);
});
