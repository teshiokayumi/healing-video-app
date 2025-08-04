import videoData from '../videos.json';

export interface Video {
  id: string;
  url: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  addedAt: string;
}

// 動画データを読み込む
export const loadVideos = (): Video[] => {
  try {
    return videoData.videos;
  } catch (error) {
    console.error('動画データの読み込みに失敗しました:', error);
    return [];
  }
};

// 動画URLの配列を取得（既存のコードとの互換性のため）
export const getVideoUrls = (): string[] => {
  const videos = loadVideos();
  return videos.map(video => video.url);
};

// カテゴリ別に動画をフィルタリング
export const getVideosByCategory = (category: string): Video[] => {
  const videos = loadVideos();
  return videos.filter(video => video.category === category);
};

// ランダムな動画を取得
export const getRandomVideo = (excludeId?: string): Video | null => {
  const videos = loadVideos();
  if (videos.length === 0) return null;
  
  const availableVideos = excludeId 
    ? videos.filter(video => video.id !== excludeId)
    : videos;
  
  if (availableVideos.length === 0) return videos[0];
  
  const randomIndex = Math.floor(Math.random() * availableVideos.length);
  return availableVideos[randomIndex];
};

// 動画データを検証
export const validateVideo = (video: Partial<Video>): boolean => {
  return !!(
    video.url &&
    video.title &&
    video.description &&
    video.category &&
    video.duration &&
    video.duration > 0
  );
};

// 動画データをローカルストレージに保存
export const saveVideosToLocalStorage = (videos: Video[]): void => {
  try {
    localStorage.setItem('healing-videos', JSON.stringify({ videos }));
  } catch (error) {
    console.error('ローカルストレージへの保存に失敗しました:', error);
  }
};

// ローカルストレージから動画データを読み込み
export const loadVideosFromLocalStorage = (): Video[] => {
  try {
    const stored = localStorage.getItem('healing-videos');
    if (stored) {
      const data = JSON.parse(stored);
      return data.videos || [];
    }
  } catch (error) {
    console.error('ローカルストレージからの読み込みに失敗しました:', error);
  }
  return [];
};

// 動画データをファイルにエクスポート
export const exportVideosToFile = (videos: Video[]): void => {
  const dataStr = JSON.stringify({ videos }, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'videos.json';
  link.click();
  URL.revokeObjectURL(url);
}; 