/// Quem autoriza os pedidos de material ao almoxarifado, além do administrador.
/// Só o administrador muda (rota /api/crads/almox/pessoas).
migrate((app) => {
  const users = app.findCollectionByNameOrId("users");
  if (!users.fields.getByName("almox_autoriza")) {
    users.fields.add(new BoolField({ name: "almox_autoriza" }));
    app.save(users);
  }
}, (app) => {
  const users = app.findCollectionByNameOrId("users");
  users.fields.removeByName("almox_autoriza");
  app.save(users);
});
