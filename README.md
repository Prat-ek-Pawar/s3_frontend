# S3 Manager Frontend

This is the management frontend for the S3 Manager system. It allows administrators to create "Sub-Buckets" (Clients), manage their storage limits, and rotate their credentials.

## Features

- **Client Management**: Create, list, disable, and delete clients.
- **S3 Provisioning**: Automatically generates unique S3 prefixes and IAM-like credentials for each client.
- **Storage Monitoring**: View storage usage per client.
- **File Browser**: Browse files within a client's sub-bucket.

## API Integration

For details on how to use the generated credentials in external applications (e.g., Node.js backends), please refer to the [API Integration Guide](./API_INTEGRATION.md).

## Getting Started

### Prerequisites

- Node.js (v16+)
- NPM or Yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```
