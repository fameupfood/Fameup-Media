
import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export const storageService = {
  /**
   * Uploads a file to Firebase Storage.
   * Enforces 5MB limit and Image types.
   */
  uploadFile: async (file: File, path: string): Promise<string> => {
    // 1. Validation
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("File size exceeds 5MB limit.");
    }
    
    // Check MIME type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error("Invalid file type. Only JPG, PNG, and WebP images are allowed.");
    }

    try {
      // 2. Create Reference
      const storageRef = ref(storage, path);
      
      // 3. Upload
      await uploadBytes(storageRef, file);
      
      // 4. Get URL
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error: any) {
      console.error("Firebase Storage Upload Error:", error);
      throw new Error("Failed to upload file. " + error.message);
    }
  }
};
