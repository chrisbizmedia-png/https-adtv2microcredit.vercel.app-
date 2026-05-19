import { getAccessToken } from './firebase';

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink?: string;
}

export const searchDriveFiles = async (query: string): Promise<DriveFile[]> => {
  const token = await getAccessToken();
  if (!token) throw new Error('No access token available. Please sign in.');

  const q = `name contains '${query}' and (mimeType contains 'image/' or mimeType = 'application/vnd.google-apps.folder')`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id, name, mimeType, thumbnailLink, webViewLink)`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to search Drive files');
  }

  const data = await response.json();
  return data.files || [];
};

export const getFileData = async (fileId: string): Promise<string> => {
    const token = await getAccessToken();
    if (!token) throw new Error('No access token available. Please sign in.');
  
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  
    if (!response.ok) {
        throw new Error('Failed to fetch file data');
    }
  
    const blob = await response.blob();
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
    });
  };

export const getFolderImages = async (folderName: string): Promise<DriveFile[]> => {
  const token = await getAccessToken();
  if (!token) throw new Error('No access token available.');

  // 1. Find the folder
  const folderQuery = `name = '${folderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const folderUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(folderQuery)}`;
  const folderRes = await fetch(folderUrl, { headers: { Authorization: `Bearer ${token}` } });
  const folderData = await folderRes.json();
  
  if (!folderData.files || folderData.files.length === 0) {
    return [];
  }

  const folderId = folderData.files[0].id;

  // 2. Fetch images in that folder
  const fileQuery = `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`;
  const fileUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(fileQuery)}&fields=files(id, name, mimeType, thumbnailLink, webViewLink)`;
  const fileRes = await fetch(fileUrl, { headers: { Authorization: `Bearer ${token}` } });
  const fileData = await fileRes.json();

  return fileData.files || [];
};
