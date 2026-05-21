const Compliance = {
  log: (eventType, customerId, convId, description, metadata={}) =>
    DB.log(eventType, customerId, convId, description, metadata)
};