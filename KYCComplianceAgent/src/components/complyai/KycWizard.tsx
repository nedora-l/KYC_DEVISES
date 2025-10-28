"use client";

import React, { useState, useCallback } from 'react';
import type { UploadedFile } from '@/lib/complyai-types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { useDropzone } from 'react-dropzone';
import { IconUpload, IconPdf, IconImage, IconCsv, IconStatusOk, IconStatusError } from '@/components/complyai/icons';
import { LivenessSelfie } from './LivenessSelfie';
import { detectFacesCountFromDataUri } from '@/ai/biometrics/face-detector-client';
import { X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface KycWizardProps {
  onSubmit: (customerName: string, kycFiles: UploadedFile[], transactionLogs: UploadedFile[]) => Promise<void>;
  isSubmitting: boolean;
}

type WizardStep = 1 | 2 | 3 | 4 | 5; // 1: Identité, 2: Selfie, 3: Logs, 4: Review, 5: Submit

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const readFileAsDataUri = (file: File): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result as string);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

export function KycWizard({ onSubmit, isSubmitting }: KycWizardProps) {
  const [step, setStep] = useState<WizardStep>(1);
  const [customerName, setCustomerName] = useState('');
  const [idFiles, setIdFiles] = useState<UploadedFile[]>([]);
  const [selfieFiles, setSelfieFiles] = useState<UploadedFile[]>([]);
  const [txLogs, setTxLogs] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleFileProcessing = async (
    acceptedFiles: File[],
    fileListSetter: React.Dispatch<React.SetStateAction<UploadedFile[]>>,
    allowedTypes: string[],
    category?: 'id' | 'selfie'
  ) => {
    for (const file of acceptedFiles) {
      const fileId = uuidv4();
      const preliminaryFile: UploadedFile = {
        id: fileId,
        name: file.name,
        type: file.type,
        size: file.size,
        dataUri: '',
        uploadProgress: 0,
        status: 'pending',
      };
      fileListSetter(prev => [...prev, preliminaryFile]);

      if (file.size > MAX_FILE_SIZE_BYTES) {
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, status: 'error', errorMessage: `File exceeds ${MAX_FILE_SIZE_MB}MB limit` } : f));
        continue;
      }

      const isAllowed = allowedTypes.includes(file.type) || allowedTypes.some(type => file.name.toLowerCase().endsWith(type.startsWith('.') ? type : `.${type}`));
      if (!isAllowed) {
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, status: 'error', errorMessage: `Invalid file type. Allowed: ${allowedTypes.join(', ')}` } : f));
        continue;
      }

      try {
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, status: 'uploading', uploadProgress: 30 } : f));
        const dataUri = await readFileAsDataUri(file);
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, dataUri, uploadProgress: 100, status: 'uploaded', metadata: { ...(f.metadata || {}), ...(category ? { category } : {}) } } : f));

        const isImage = file.type.startsWith('image/') || /\.(png|jpg|jpeg)$/i.test(file.name);
        if (isImage) {
          const faces = await detectFacesCountFromDataUri(dataUri);
          if (typeof faces === 'number') {
            fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, metadata: { ...(f.metadata || {}), facesCount: faces, ...(category ? { category } : {}) } } : f));
          }
        }
      } catch (error) {
        console.error('Error reading file:', error);
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, status: 'error', errorMessage: 'Error reading file' } : f));
      }
    }
  };

  const onDropId = useCallback((accepted: File[]) => handleFileProcessing(accepted, setIdFiles, ['application/pdf', 'image/jpeg', 'image/png', '.pdf', '.jpg', '.jpeg', '.png'], 'id'), []);
  const onDropSelfie = useCallback((accepted: File[]) => handleFileProcessing(accepted, setSelfieFiles, ['image/jpeg', 'image/png', '.jpg', '.jpeg', '.png'], 'selfie'), []);
  const onDropTx = useCallback((accepted: File[]) => handleFileProcessing(accepted, setTxLogs, ['text/csv', '.csv']), []);

  const dzBase = "flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md cursor-pointer hover:border-primary transition-colors";
  const { getRootProps: idRootProps, getInputProps: idInputProps, isDragActive: idDrag } = useDropzone({ onDrop: onDropId, multiple: true });
  const { getRootProps: selfieRootProps, getInputProps: selfieInputProps, isDragActive: selfieDrag } = useDropzone({ onDrop: onDropSelfie, multiple: true });
  const { getRootProps: txRootProps, getInputProps: txInputProps, isDragActive: txDrag } = useDropzone({ onDrop: onDropTx, multiple: true });

  const removeFile = (fileId: string, type: 'id' | 'selfie' | 'tx') => {
    if (type === 'id') setIdFiles(prev => prev.filter(f => f.id !== fileId));
    else if (type === 'selfie') setSelfieFiles(prev => prev.filter(f => f.id !== fileId));
    else setTxLogs(prev => prev.filter(f => f.id !== fileId));
  };

  const renderList = (files: UploadedFile[], type: 'id' | 'selfie' | 'tx') => (
    <ScrollArea className="h-40 mt-2 border rounded-md p-2">
      {files.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No files added yet.</p>}
      {files.map(file => (
        <div key={file.id} className="flex items-center justify-between p-2 border-b last:border-b-0">
          <div className="flex items-center gap-2 overflow-hidden">
            {file.type.startsWith('image/') ? <IconImage className="w-5 h-5 text-accent" /> :
            file.type === 'application/pdf' || file.name.endsWith('.pdf') ? <IconPdf className="w-5 h-5 text-accent" /> :
            file.type === 'text/csv' || file.name.endsWith('.csv') ? <IconCsv className="w-5 h-5 text-accent" /> :
            <IconUpload className="w-5 h-5 text-muted-foreground" />}
            <span className="text-sm truncate" title={file.name}>{file.name}</span>
            <span className="text-xs text-muted-foreground whitespace-nowrap">({(file.size / 1024).toFixed(1)} KB)</span>
            {typeof file.metadata?.facesCount === 'number' && (
              <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">faces: {file.metadata?.facesCount}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {file.status === 'uploading' && <Progress value={file.uploadProgress} className="w-20 h-2" />}
            {file.status === 'uploaded' && <IconStatusOk className="w-5 h-5" />}
            {file.status === 'error' && <IconStatusError className="w-5 h-5" title={file.errorMessage} />}
            <Button variant="ghost" size="sm" onClick={() => removeFile(file.id, type)} aria-label={`Remove ${file.name}`}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
      {files.some(f => f.status === 'error') && (
        <p className="text-xs text-destructive mt-1 p-1">One or more files have errors. Hover over error icon for details.</p>
      )}
    </ScrollArea>
  );

  const canProceedFromStep = (s: WizardStep) => {
    if (s === 1) return !!customerName.trim();
    if (s === 2) return idFiles.some(f => f.status === 'uploaded');
    if (s === 3) return selfieFiles.some(f => f.status === 'uploaded');
    if (s === 4) return txLogs.some(f => f.status === 'uploaded');
    return true;
  };

  const next = () => {
    const ok = canProceedFromStep(step);
    if (!ok) {
      const newErrors: Record<string, string> = {};
      if (step === 1 && !customerName.trim()) newErrors.customerName = 'Customer name is required.';
      if (step === 2 && idFiles.filter(f => f.status === 'uploaded').length === 0) newErrors.idFiles = 'Upload at least one ID document.';
      if (step === 3 && selfieFiles.filter(f => f.status === 'uploaded').length === 0) newErrors.selfieFiles = 'Upload at least one selfie.';
      if (step === 4 && txLogs.filter(f => f.status === 'uploaded').length === 0) newErrors.txLogs = 'Upload at least one transaction log.';
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setStep((prev) => Math.min((prev + 1) as WizardStep, 5));
  };
  const back = () => setStep((prev) => Math.max((prev - 1) as WizardStep, 1));

  const submit = async () => {
    const kycFiles: UploadedFile[] = [...idFiles, ...selfieFiles];
    const tx: UploadedFile[] = [...txLogs];
    await onSubmit(customerName, kycFiles, tx);
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">KYC Wizard</CardTitle>
        <CardDescription>Suivez les étapes pour une vérification propre.</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Étape 1: Nom client */}
        {step === 1 && (
          <div className="space-y-4">
            <Label htmlFor="customerName" className="text-base">Customer Name</Label>
            <Input id="customerName" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Enter customer's full name" />
            {errors.customerName && <p className="text-sm text-destructive mt-1">{errors.customerName}</p>}
            <div className="flex justify-end gap-2">
              <Button onClick={next}>Next</Button>
            </div>
          </div>
        )}

        {/* Étape 2: Documents ID */}
        {step === 2 && (
          <div>
            <Label className="text-base">Documents d'identité (PDF, JPG, PNG)</Label>
            <div {...idRootProps()} className={`${dzBase} ${idDrag ? 'border-primary bg-accent/10' : ''}`}>
              <input {...idInputProps()} />
              <IconUpload className="w-10 h-10 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Glissez-déposez les documents d'identité ou cliquez</p>
              <p className="text-xs text-muted-foreground mt-1">Taille max: {MAX_FILE_SIZE_MB}MB par fichier.</p>
            </div>
            {renderList(idFiles, 'id')}
            {errors.idFiles && <p className="text-sm text-destructive mt-1">{errors.idFiles}</p>}
            <div className="flex justify-between gap-2 mt-4">
              <Button variant="secondary" onClick={back}>Back</Button>
              <Button onClick={next}>Next</Button>
            </div>
          </div>
        )}

        {/* Étape 3: Selfie */}
        {step === 3 && (
          <div>
            <Label className="text-base">Selfie (JPG, PNG)</Label>
            <div {...selfieRootProps()} className={`${dzBase} ${selfieDrag ? 'border-primary bg-accent/10' : ''}`}>
              <input {...selfieInputProps()} />
              <IconUpload className="w-10 h-10 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Glissez-déposez votre selfie ou cliquez</p>
              <p className="text-xs text-muted-foreground mt-1">Taille max: {MAX_FILE_SIZE_MB}MB par fichier.</p>
            </div>
            <div className="mt-3">
              <LivenessSelfie onCaptured={(file) => setSelfieFiles(prev => [...prev, file])} />
            </div>
            {renderList(selfieFiles, 'selfie')}
            {errors.selfieFiles && <p className="text-sm text-destructive mt-1">{errors.selfieFiles}</p>}
            <div className="flex justify-between gap-2 mt-4">
              <Button variant="secondary" onClick={back}>Back</Button>
              <Button onClick={next}>Next</Button>
            </div>
          </div>
        )}

        {/* Étape 4: Logs de transactions */}
        {step === 4 && (
          <div>
            <Label className="text-base">Transaction Logs (CSV)</Label>
            <div {...txRootProps()} className={`${dzBase} ${txDrag ? 'border-primary bg-accent/10' : ''}`}>
              <input {...txInputProps()} />
              <IconUpload className="w-10 h-10 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Glissez-déposez les logs ou cliquez</p>
              <p className="text-xs text-muted-foreground mt-1">Taille max: {MAX_FILE_SIZE_MB}MB par fichier.</p>
            </div>
            {renderList(txLogs, 'tx')}
            {errors.txLogs && <p className="text-sm text-destructive mt-1">{errors.txLogs}</p>}
            <div className="flex justify-between gap-2 mt-4">
              <Button variant="secondary" onClick={back}>Back</Button>
              <Button onClick={next}>Next</Button>
            </div>
          </div>
        )}

        {/* Étape 5: Review & Submit */}
        {step === 5 && (
          <div className="space-y-4">
            <p className="text-sm">Vérifiez vos éléments avant soumission.</p>
            <ul className="text-sm list-disc pl-5">
              <li>Nom: <strong>{customerName}</strong></li>
              <li>ID docs: {idFiles.filter(f => f.status === 'uploaded').length} fichier(s)</li>
              <li>Selfie: {selfieFiles.filter(f => f.status === 'uploaded').length} fichier(s)</li>
              <li>Logs: {txLogs.filter(f => f.status === 'uploaded').length} fichier(s)</li>
            </ul>
            <div className="flex justify-between gap-2">
              <Button variant="secondary" onClick={back}>Back</Button>
              <Button className="bg-accent hover:bg-accent/90" disabled={isSubmitting} onClick={submit}>
                {isSubmitting ? 'Processing...' : 'Submit for Analysis'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}