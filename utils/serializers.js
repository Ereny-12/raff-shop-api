// turns a mongoose document into the exact JSON shape the dashboard and the storefront read

const toAdminProduct = (document) => {
  if (!document) return null;

  const raw = typeof document.toObject === "function" ? document.toObject() : document;

  return {
    id: String(raw._id),
    name: raw.name,
    slug: raw.slug,
    price: raw.price,
    description: raw.description || "",
    category: raw.category || "general",
    stock: typeof raw.stock === "number" ? raw.stock : 0,
    imageUrl: raw.image && raw.image.url ? raw.image.url : "",
    isDeleted: Boolean(raw.isDeleted),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
};

const toAdminOrder = (document) => {
  if (!document) return null;

  const raw = typeof document.toObject === "function" ? document.toObject() : document;

  return {
    id: String(raw._id),
    items: (raw.items || []).map((line) => ({
      productId: line.product ? String(line.product) : "",
      name: line.name,
      price: line.price,
      quantity: line.quantity,
    })),
    customer: raw.customer || {},
    subtotal: raw.subtotal,
    status: raw.status,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
};

const toActivityEntry = (document) => {
  if (!document) return null;

  const raw = typeof document.toObject === "function" ? document.toObject() : document;

  return {
    id: String(raw._id),
    actor: {
      id: raw.actor && raw.actor.id ? String(raw.actor.id) : "",
      name: (raw.actor && raw.actor.name) || "unknown",
      email: (raw.actor && raw.actor.email) || "",
    },
    action: raw.action,
    entity: raw.entity,
    entityId: raw.entityId ? String(raw.entityId) : "",
    label: raw.label || "",
    changes: (raw.changes || []).map((change) => ({
      field: change.field,
      from: change.from,
      to: change.to,
    })),
    ip: raw.ip || "",
    createdAt: raw.createdAt,
  };
};

module.exports = { toAdminProduct, toAdminOrder, toActivityEntry };
