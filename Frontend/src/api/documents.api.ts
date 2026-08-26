import { apiClient } from './client';
import { ApiResponse, ApplicationDocument } from '../types';

export const normalizeDocument = (doc: any): ApplicationDocument => {
  if (!doc) return doc;
  return {
    id: doc.id,
    publicId: doc.public_id || doc.publicId || String(doc.id),
    documentTypeName: doc.document_type_name || doc.documentTypeName || 'Tax File',
    documentTypeCode: doc.document_type_code || doc.documentTypeCode || 'GEN',
    originalFileName: doc.original_file_name || doc.originalFileName || 'document.pdf',
    fileSize: Number(doc.file_size || doc.fileSize || 0),
    mimeType: doc.mime_type || doc.mimeType || 'application/pdf',
    status: doc.status || 'UPLOADED',
    uploadedAt: doc.uploaded_at || doc.uploadedAt || doc.created_at || doc.createdAt || new Date().toISOString(),
    createdAt: doc.created_at || doc.createdAt || doc.uploaded_at || doc.uploadedAt || new Date().toISOString(),
  };
};

export const documentsApi = {
  /**
   * List all documents belonging to the logged-in client.
   */
  listMyDocuments: async () => {
    const res = await apiClient.get<ApiResponse<any[]>>('/documents/my-documents');
    if (res.data && Array.isArray(res.data.data)) {
      return {
        ...res.data,
        data: res.data.data.map(normalizeDocument),
      };
    }
    return res.data as ApiResponse<ApplicationDocument[]>;
  },

  /**
   * List documents for a specific filing case / application.
   */
  listByApplication: async (appPublicId: string) => {
    const res = await apiClient.get<ApiResponse<any[]>>(`/documents/by-application/${appPublicId}`);
    if (res.data && Array.isArray(res.data.data)) {
      return {
        ...res.data,
        data: res.data.data.map(normalizeDocument),
      };
    }
    return res.data as ApiResponse<ApplicationDocument[]>;
  },

  listDocumentTypes: async () => {
    const res = await apiClient.get<ApiResponse<any[]>>('/documents/types');
    return res.data;
  },

  /**
   * Generates a pre-signed AWS S3 download/viewing URL.
   */
  getDownloadUrl: async (docPublicId: string, disposition: 'attachment' | 'inline' = 'attachment') => {
    const res = await apiClient.get<ApiResponse<{ downloadUrl: string; expiresAt: string; fileName: string; mimeType: string }>>(
      `/documents/${docPublicId}/download-url`,
      { params: { disposition } }
    );
    return res.data;
  },

  /**
   * Triggers a direct file download to the user's computer without opening a new tab.
   */
  downloadDocument: async (docPublicId: string, customFileName?: string): Promise<boolean> => {
    const res = await documentsApi.getDownloadUrl(docPublicId, 'attachment');
    if (res.success && res.data?.downloadUrl) {
      const fileName = customFileName || res.data.fileName || 'document.pdf';
      const link = document.createElement('a');
      link.href = res.data.downloadUrl;
      link.setAttribute('download', fileName);
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
      }, 150);
      return true;
    }
    throw new Error('Failed to generate secure download URL');
  },

  /**
   * Direct file upload (Multipart Form Data -> Backend streams to AWS S3) with live progress tracking.
   */
  uploadFile: async (
    file: File,
    metadata: {
      applicationId?: number;
      documentTypeId: number;
    },
    onProgress?: (percent: number) => void
  ) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentTypeId', String(metadata.documentTypeId));
    if (metadata.applicationId) {
      formData.append('applicationId', String(metadata.applicationId));
    }

    const res = await apiClient.post<ApiResponse<any>>('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });

    if (res.data && res.data.data) {
      return {
        ...res.data,
        data: normalizeDocument(res.data.data),
      };
    }

    return res.data as ApiResponse<ApplicationDocument>;
  },

  /**
   * Requests a pre-signed S3 upload URL.
   */
  getUploadUrl: async (data: {
    applicationId?: number;
    documentTypeId: number;
    originalFileName: string;
    mimeType: string;
    fileSize: number;
  }) => {
    const res = await apiClient.post<
      ApiResponse<{
        uploadUrl: string;
        storageObjectKey: string;
        storageProvider: string;
        publicId: string;
        expiresIn: number;
      }>
    >('/documents/upload-url', data);
    return res.data;
  },

  /**
   * Registers document metadata after pre-signed S3 upload.
   */
  registerUploadedDocument: async (data: {
    publicId?: string;
    applicationId?: number;
    documentTypeId: number;
    originalFileName: string;
    mimeType: string;
    fileSize: number;
    storageProvider?: string;
    storageObjectKey: string;
    checksum?: string;
  }) => {
    const res = await apiClient.post<ApiResponse<any>>('/documents', {
      storageProvider: 'S3',
      ...data,
    });
    if (res.data && res.data.data) {
      return {
        ...res.data,
        data: normalizeDocument(res.data.data),
      };
    }
    return res.data as ApiResponse<ApplicationDocument>;
  },
};
