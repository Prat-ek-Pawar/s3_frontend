import api from "./client";

export const authApi = {
  login: (credentials) =>
    api.post("/auth/login", credentials).then((res) => ({
      user: res.data.data.admin,
    })),
  logout: () => {
    // Optionally call backend to clear cookie: api.post("/auth/logout")
    localStorage.removeItem("admin");
    return Promise.resolve();
  },
};

export const clientsApi = {
  list: () =>
    api.get("/clients").then((res) => {
      return res.data.data.clients.map((c) => ({
        id: c.id,
        name: c.name,
        status:
          (c.status || "active").charAt(0).toUpperCase() +
          (c.status || "active").slice(1),
        storageUsed: Number(c.storage_used_bytes || 0) / 1024 ** 3, // Bytes to GB
        storageLimit: Number(c.storage_limit_bytes || 0) / 1024 ** 3, // Bytes to GB
        s3Config: {
          bucketName: "s3-manager-bucket", // Placeholder or implied?
          region: "us-east-1", // Placeholder
          prefix: c.s3_prefix,
          accessKeyId: c.access_key_id || "********", // Sometimes present in list?
        },
        createdAt: new Date().toISOString(), // API missing created_at
      }));
    }),
  create: (data) => {
    const payload = {
      name: data.name,
      storage_limit_bytes: data.storageLimit
        ? data.storageLimit * 1024 ** 3
        : null,
    };
    return api.post("/clients", payload).then((res) => {
      const c = res.data.data.client;
      // User snippet says res.data.data.config returns region, bucket.
      // Also res.data.data.client has secret_access_key.
      return {
        ...c,
        s3Config: {
          bucketName: res.data.data.config?.bucket || "s3-manager-bucket",
          region: res.data.data.config?.region || "us-east-1",
          prefix: c.s3_prefix,
          accessKeyId: c.access_key_id,
          secretAccessKey: c.secret_access_key,
        },
      };
    });
  },
  details: (id) =>
    api.get(`/clients/${id}`).then((res) => {
      const c = res.data.data?.client || res.data.data;
      return {
        id: c.id,
        name: c.name,
        status:
          (c.status || "active").charAt(0).toUpperCase() +
          (c.status || "active").slice(1),
        storageUsed: Number(c.storage_used_bytes || 0) / 1024 ** 3,
        storageLimit: Number(c.storage_limit_bytes || 0) / 1024 ** 3,
        s3Config: {
          bucketName: c.config?.bucket || "s3-manager-bucket",
          region: c.config?.region || "us-east-1",
          prefix: c.s3_prefix,
          accessKeyId: c.access_key_id,
        },
        createdAt: new Date().toISOString(),
      };
    }),
  rotateKey: (id) =>
    api.post(`/clients/${id}/rotate-key`).then((res) => ({
      accessKeyId: res.data.data.client.access_key_id,
      secretAccessKey: res.data.data.client.secret_access_key,
    })),
  update: (id, data) => {
    const payload = {};
    if (data.notes) payload.notes = data.notes;
    return api.patch(`/clients/${id}`, payload).then((res) => res.data);
  },
  updateLimit: (id, bytes) =>
    api
      .patch(`/clients/${id}/limit`, { storage_limit_bytes: bytes })
      .then((res) => res.data),
  disable: (id) => api.patch(`/clients/${id}/disable`).then((res) => res.data),
  delete: (id) => api.delete(`/clients/${id}`).then((res) => res.data),
};

export const storageApi = {
  usage: (id) =>
    api.get(`/clients/${id}/storage/usage`).then((res) => ({
      totalSizeBytes: Number(
        res.data.data.totalSize || res.data.data.usage_bytes || 0
      ),
      fileCount: res.data.data.totalFiles || 0,
      fileTypeDistribution: res.data.data.fileTypeDistribution || [],
      extensionDistribution: res.data.data.extensionDistribution || [],
    })),
  list: (id, path = "/") =>
    api.get(`/clients/${id}/storage`, { params: { path } }).then((res) => {
      return res.data.data.items.map((item) => ({
        key: item.key || item.path, // handle folder vs file
        name: item.name,
        type: item.type,
        size: Number(item.size || 0),
        lastModified: item.last_modified, // verify snake_case
        previewUrl: item.previewUrl || null, // Map new field
      }));
    }),
  getPreviewUrl: (id, key) =>
    api
      .get(`/clients/${id}/storage/preview`, { params: { key } })
      .then((res) => res.data.data.url),
  deleteObject: (id, key) =>
    api
      .delete(`/clients/${id}/storage/object`, { data: { key } })
      .then((res) => res.data),
  deleteFolder: (id, prefix) =>
    api
      .delete(`/clients/${id}/storage/folder`, { data: { prefix } })
      .then((res) => res.data),
  upload: (id, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api
      .post(`/clients/${id}/storage/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => res.data);
  },
};
