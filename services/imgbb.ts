
export const IMGBB_API_KEY = '409b2649b15b266e47f853b65930f55e';

export interface ImgBBResponse {
  data: {
    id: string;
    title: string;
    url_viewer: string;
    url: string;
    display_url: string;
    width: string;
    height: string;
    size: number;
    time: string;
    expiration: string;
    image: {
      filename: string;
      name: string;
      mime: string;
      extension: string;
      url: string;
    };
    thumb: {
      filename: string;
      name: string;
      mime: string;
      extension: string;
      url: string;
    };
    delete_url: string;
  };
  success: boolean;
  status: number;
}

export const uploadScreenshot = async (file: File): Promise<string> => {
  if (!file) throw new Error("No file selected");
  
  // Validate file type
  if (!file.type.match('image.*')) {
    throw new Error("Only image files are allowed");
  }

  // Validate size (5MB limit)
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("File size should be less than 5MB");
  }

  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json() as ImgBBResponse;

    if (result.success) {
      return result.data.url;
    } else {
      throw new Error( 'Image upload failed');
    }
  } catch (error) {
    console.error("Upload error:", error);
    throw new Error("Failed to upload screenshot. Please check your connection.");
  }
};
