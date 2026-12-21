/// Perfil no almoxarifado central, na conta da pessoa: "almoxarife" ou "pede_almox" (vazio = sem acesso).
/// Só o administrador muda (rota /api/crads/almox/pessoas).
migrate((app) => {
  const users = app.findCollectionByNameOrId("users");
  if (!users.fields.getByName("almox")) {
    users.fields.add(new TextField({ name: "almox", max: 20 }));
    app.save(users);
  }
}, (app) => {
  const users = app.findCollectionByNameOrId("users");
  users.fields.removeByName("almox");
  app.save(users);
});
