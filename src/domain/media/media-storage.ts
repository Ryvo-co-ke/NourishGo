export interface SignedUpload {
  uploadUrl: string;
  fields: Record<string, string>;
}

/** Port for image storage. We only ever persist the resulting URL and public id. */
export interface MediaStorage {
  readonly enabled: boolean;
  signUpload(folder: string): SignedUpload;
  destroy(publicId: string): Promise<void>;
}
