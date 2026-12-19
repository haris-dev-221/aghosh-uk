import { APIError, type CollectionBeforeOperationHook } from 'payload';

export function enforceUploadSize(maxBytes: number): CollectionBeforeOperationHook {
  return ({ operation, req }) => {
    if (operation !== 'create' && operation !== 'update') return;

    const files = [
      ...(req.file ? [req.file] : []),
      ...Object.values(req.files ?? {}).flatMap((file) => Array.isArray(file) ? file : [file]),
    ];
    if (files.some((file) => file.size > maxBytes)) {
      throw new APIError('The uploaded file exceeds the allowed size limit.', 413);
    }
  };
}
