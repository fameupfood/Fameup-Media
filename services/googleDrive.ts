
// THIS SERVICE IS DEPRECATED AND REMOVED.
// WE NOW USE FIREBASE STORAGE (services/storage.ts).

export const driveService = {
  uploadFile: async (): Promise<string> => {
    throw new Error("Google Drive integration has been removed. Use Firebase Storage.");
  }
};
