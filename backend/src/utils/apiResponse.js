// Réponses standardisées
exports.success = (res, data = {}, message = "Succès", statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

exports.created = (res, data = {}, message = "Créé avec succès") =>
  res.status(201).json({ success: true, message, data });

exports.paginated = (res, data, pagination) =>
  res.status(200).json({ success: true, data, pagination });

exports.noContent = (res) => res.status(204).send();

exports.error = (res, message = "Erreur", statusCode = 500) =>
  res.status(statusCode).json({ success: false, message });
