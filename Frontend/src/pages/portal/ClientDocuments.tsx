import React, { useEffect, useState, useRef } from 'react';
import {
  Download,
  Upload,
  FileText,
  CheckCircle2,
  RefreshCw,
  Cloud,
  FileCheck2,
  AlertCircle,
  Clock,
  Eye,
} from 'lucide-react';
import { applicationsApi } from '../../api/applications.api';
import { documentsApi } from '../../api/documents.api';
import { useToast } from '../../context/ToastContext';
import { ApplicationDocument, ClientApplication } from '../../types';
import { DocumentPreviewModal } from '../../components/portal/DocumentPreviewModal';
import { analytics } from '../../utils/analytics';

const DEFAULT_DOC_TYPES = [
  { id: 1, name: 'PAN Card (Individual / Business)', code: 'PAN' },
  { id: 2, name: 'Identity Proof (Aadhaar / Passport / Emirates ID)', code: 'IDENTITY_PROOF' },
  { id: 3, name: 'Bank Statement (PDF / CSV / 12 Months)', code: 'BANK_STATEMENT' },
  { id: 4, name: 'Tax & Departmental Notice (ITR / GST / ROC / FTA)', code: 'TAX_NOTICE' },
  { id: 5, name: 'Business Document (Incorporation COI / MOA / Trade License)', code: 'BUSINESS_DOCUMENT' },
  { id: 6, name: 'Form 16 / Salary & TDS Certificate', code: 'FORM_16' },
  { id: 7, name: 'GST Registration Certificate (GSTIN)', code: 'GST_CERTIFICATE' },
  { id: 8, name: 'Audited Financial Statements & Balance Sheet', code: 'FINANCIAL_STATEMENT' },
  { id: 9, name: 'Address Proof (Utility Bill / Lease Deed / Ejari)', code: 'ADDRESS_PROOF' },
  { id: 10, name: 'Other Regulatory & Compliance Document', code: 'OTHER' },
];

export const ClientDocuments: React.FC = () => {
  const [applications, setApplications] = useState<ClientApplication[]>([]);
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);
  const [docTypes, setDocTypes] = useState<any[]>(DEFAULT_DOC_TYPES);
  const [selectedAppId, setSelectedAppId] = useState<number | undefined>(undefined);
  const [selectedDocTypeId, setSelectedDocTypeId] = useState<number>(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { showSuccess, showError } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const [appRes, typeRes, myDocsRes] = await Promise.all([
        applicationsApi.listMyApplications().catch(() => ({ success: true, data: [] })),
        documentsApi.listDocumentTypes().catch(() => ({ success: true, data: [] })),
        documentsApi.listMyDocuments().catch(() => ({ success: true, data: [] })),
      ]);

      if (appRes.success && appRes.data?.length) {
        setApplications(appRes.data);
      }

      if (typeRes.success && typeRes.data && typeRes.data.length > 0) {
        setDocTypes(typeRes.data);
        if (!selectedDocTypeId) {
          setSelectedDocTypeId(typeRes.data[0].id);
        }
      }

      if (myDocsRes.success && myDocsRes.data) {
        setDocuments(myDocsRes.data);
      }
    } catch (err) {
      console.error('Failed to load documents data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApplicationFilterChange = async (appId?: number) => {
    setSelectedAppId(appId);
    try {
      setLoading(true);
      if (!appId) {
        const res = await documentsApi.listMyDocuments();
        if (res.success && res.data) setDocuments(res.data);
      } else {
        const targetApp = applications.find((a) => a.id === appId);
        const targetPubId = targetApp?.publicId || targetApp?.public_id || String(appId);
        const res = await documentsApi.listByApplication(targetPubId);
        if (res.success && res.data) setDocuments(res.data);
      }
    } catch (err) {
      console.error('Failed to filter documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (docPublicId: string, fileName?: string) => {
    try {
      await documentsApi.downloadDocument(docPublicId, fileName);
    } catch (err: any) {
      showError(err.response?.data?.message || err.message || 'Failed to download document from AWS S3');
    }
  };

  const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx', '.xls', '.xlsx', '.csv'];

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    // Max file size 15MB
    if (file.size > 15 * 1024 * 1024) {
      showError('File size exceeds maximum allowed limit of 15MB.');
      return;
    }

    const fileNameLower = file.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => fileNameLower.endsWith(ext));
    if (!hasValidExt) {
      showError('Invalid file format. Permitted formats are PDF, JPEG, PNG, WEBP, DOC, DOCX, XLS, XLSX, and CSV.');
      return;
    }

    setSelectedFile(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      showError('Please select a document file to upload.');
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);

      const res = await documentsApi.uploadFile(
        selectedFile,
        {
          applicationId: selectedAppId,
          documentTypeId: Number(selectedDocTypeId) || 1,
        },
        (progress) => {
          setUploadProgress(progress);
        }
      );

      if (res.success) {
        showSuccess(`"${selectedFile.name}" uploaded successfully to secure AWS S3 storage!`);
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';

        // Standardized conversion event: document_upload (Zero PII)
        const targetDocType = docTypes.find((d) => d.id === Number(selectedDocTypeId));
        analytics.documentUpload(targetDocType?.name || 'Tax Document', String(selectedAppId || 'General'));

        // Immediately refresh list
        await loadData();
      }
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to upload document to AWS S3.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Tax Documents &amp; Files</h1>
          <p className="text-xs text-slate-500 mt-1">
            Securely upload PAN cards, identity proofs, bank statements, tax notices, and corporate charters.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Encrypted Private S3 Storage</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <Cloud className="w-3.5 h-3.5 text-amber-600" />
            <span>Anti-Malware Scanned</span>
          </div>
        </div>
      </div>

      {/* Security Assurance Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
              <span>Zero Public URL Exposure &amp; Client Isolation</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px]">AES-256</span>
            </h3>
            <p className="text-[11px] text-slate-300">
              All financial statements, PANs, and tax documents are stored in strict private buckets and accessed only via short-lived, authenticated tokens.
            </p>
          </div>
        </div>
        <span className="text-[11px] text-amber-400 font-bold whitespace-nowrap hidden md:inline">
          Max 15MB • PDF, JPG, PNG, DOCX, XLSX
        </span>
      </div>

      {/* Upload Box */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Upload className="w-4 h-4 text-amber-600" />
          <span>Upload Tax Verification Document</span>
        </h2>

        <form onSubmit={handleUpload} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Assign to Filing Case
              </label>
              <select
                value={selectedAppId || ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  setSelectedAppId(val);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                <option value="">General Client Storage (All Filings)</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.referenceNumber || `ANS-${app.id}`} — {app.serviceName || app.title || 'Tax Service'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Document Category
              </label>
              <select
                value={selectedDocTypeId}
                onChange={(e) => setSelectedDocTypeId(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                {docTypes.map((dt) => (
                  <option key={dt.id} value={dt.id}>
                    {dt.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Drag & Drop File Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`p-6 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-amber-500 bg-amber-50/60 scale-[1.01]'
                : selectedFile
                ? 'border-emerald-400 bg-emerald-50/40'
                : 'border-slate-300 bg-slate-50 hover:bg-slate-100/80'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => handleFileSelect(e.target.files)}
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.csv"
              className="hidden"
            />

            {selectedFile ? (
              <div className="flex flex-col items-center gap-2">
                <FileCheck2 className="w-8 h-8 text-emerald-600" />
                <div className="text-slate-900 font-bold text-sm">{selectedFile.name}</div>
                <div className="text-slate-500 text-xs">{formatFileSize(selectedFile.size)} • Ready to upload to AWS S3</div>
                <span className="text-[11px] text-amber-700 font-semibold underline mt-1">
                  Click or drop another file to change
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-8 h-8 text-slate-400" />
                <div className="text-slate-900 font-bold text-xs">
                  Click to select file or drag &amp; drop here
                </div>
                <p className="text-slate-500 text-[11px]">
                  PDF, JPEG, PNG, DOCX, XLSX up to 15MB
                </p>
              </div>
            )}
          </div>

          {/* Progress bar */}
          {isUploading && (
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                <span>Uploading to AWS S3 Bucket...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isUploading || !selectedFile}
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl shadow-md shadow-amber-500/20 disabled:opacity-50 flex items-center gap-2 cursor-pointer text-xs uppercase tracking-wider"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Uploading to S3...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Upload Document</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Documents Ledger */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <h2 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              Uploaded Documents Ledger
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {applications.length > 0 && (
              <select
                value={selectedAppId || ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  handleApplicationFilterChange(val);
                }}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <option value="">All Documents ({documents.length})</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.referenceNumber || `ANS-${app.id}`}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={() => loadData()}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
              title="Refresh ledger"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">File Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Date Uploaded</th>
                <th className="py-3 px-4">Verification Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-amber-600" />
                    Loading documents...
                  </td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <AlertCircle className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    No documents uploaded yet. Select a file above and click Upload.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => {
                  const fileName = doc.originalFileName || (doc as any).original_file_name || 'Document';
                  const docType = doc.documentTypeName || (doc as any).document_type_name || 'Tax File';
                  const fileSize = doc.fileSize || (doc as any).file_size || 0;
                  const docPubId = doc.publicId || (doc as any).public_id || String(doc.id);
                  const uploadDate = doc.uploadedAt || (doc as any).uploaded_at || doc.createdAt || (doc as any).created_at;

                  return (
                    <tr key={doc.id || docPubId} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewDoc({
                              publicId: docPubId,
                              originalFileName: fileName,
                              documentTypeName: docType,
                              fileSize,
                              mimeType: doc.mimeType || (doc as any).mime_type,
                            })
                          }
                          className="flex items-center gap-2 hover:text-amber-700 transition-colors text-left cursor-pointer group"
                        >
                          <FileText className="w-4 h-4 text-amber-600 shrink-0 group-hover:scale-110 transition-transform" />
                          <span className="truncate max-w-[180px] sm:max-w-[280px] group-hover:underline underline-offset-2">
                            {fileName}
                          </span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                          {docType}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">
                        {formatFileSize(fileSize)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {uploadDate
                            ? new Date(uploadDate).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })
                            : 'Just now'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                            doc.status === 'VERIFIED'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : doc.status === 'REJECTED'
                              ? 'bg-rose-50 text-rose-800 border border-rose-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {doc.status === 'VERIFIED' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                          <span>{(doc.status || 'UPLOADED').replace('_', ' ')}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewDoc({
                                publicId: docPubId,
                                originalFileName: fileName,
                                documentTypeName: docType,
                                fileSize,
                                mimeType: doc.mimeType || (doc as any).mime_type,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 font-bold hover:border-amber-300 transition-colors cursor-pointer"
                            title="Preview file in full page modal"
                          >
                            <Eye className="w-3.5 h-3.5 text-amber-700" />
                            <span>Preview</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownload(docPubId, fileName)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                            title="Download document from AWS S3"
                          >
                            <Download className="w-3.5 h-3.5 text-slate-500" />
                            <span>Download</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Page Document Preview Modal */}
      <DocumentPreviewModal
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        document={previewDoc}
      />
    </div>
  );
};
