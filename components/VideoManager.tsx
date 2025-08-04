import React, { useState, useEffect } from 'react';
import videoData from '../videos.json';

interface Video {
  id: string;
  url: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  addedAt: string;
}

interface VideoManagerProps {
  onClose: () => void;
  onVideosUpdate: (videos: Video[]) => void;
}

const VideoManager: React.FC<VideoManagerProps> = ({ onClose, onVideosUpdate }) => {
  const [videos, setVideos] = useState<Video[]>(videoData.videos);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    url: '',
    title: '',
    description: '',
    category: 'relaxation',
    duration: 60
  });

  const categories = [
    'relaxation',
    'stress-relief',
    'meditation',
    'sleep',
    'focus',
    'nature',
    'music',
    'aromatherapy',
    'yoga'
  ];

  const handleAddVideo = () => {
    const newVideo: Video = {
      id: Date.now().toString(),
      url: formData.url,
      title: formData.title,
      description: formData.description,
      category: formData.category,
      duration: formData.duration,
      addedAt: new Date().toISOString()
    };

    const updatedVideos = [...videos, newVideo];
    setVideos(updatedVideos);
    onVideosUpdate(updatedVideos);
    setShowAddForm(false);
    setFormData({
      url: '',
      title: '',
      description: '',
      category: 'relaxation',
      duration: 60
    });
  };

  const handleEditVideo = () => {
    if (!editingVideo) return;

    const updatedVideos = videos.map(video =>
      video.id === editingVideo.id
        ? { ...editingVideo, ...formData }
        : video
    );

    setVideos(updatedVideos);
    onVideosUpdate(updatedVideos);
    setEditingVideo(null);
    setFormData({
      url: '',
      title: '',
      description: '',
      category: 'relaxation',
      duration: 60
    });
  };

  const handleDeleteVideo = (id: string) => {
    if (videos.length <= 1) {
      alert('最低1つの動画が必要です');
      return;
    }

    const updatedVideos = videos.filter(video => video.id !== id);
    setVideos(updatedVideos);
    onVideosUpdate(updatedVideos);
  };

  const startEdit = (video: Video) => {
    setEditingVideo(video);
    setFormData({
      url: video.url,
      title: video.title,
      description: video.description,
      category: video.category,
      duration: video.duration
    });
  };

  const cancelEdit = () => {
    setEditingVideo(null);
    setShowAddForm(false);
    setFormData({
      url: '',
      title: '',
      description: '',
      category: 'relaxation',
      duration: 60
    });
  };

  const saveToFile = () => {
    const dataStr = JSON.stringify({ videos }, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'videos.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">動画管理</h2>
          <div className="flex gap-2">
            <button
              onClick={saveToFile}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              設定を保存
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
            >
              閉じる
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* 動画追加ボタン */}
          <div className="mb-6">
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              新しい動画を追加
            </button>
          </div>

          {/* 動画追加/編集フォーム */}
          {(showAddForm || editingVideo) && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">
                {editingVideo ? '動画を編集' : '新しい動画を追加'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    動画URL
                  </label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://example.com/video.mp4"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    タイトル
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="動画のタイトル"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    説明
                  </label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="動画の説明"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    カテゴリ
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    再生時間（秒）
                  </label>
                  <input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 60 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={editingVideo ? handleEditVideo : handleAddVideo}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  {editingVideo ? '更新' : '追加'}
                </button>
                <button
                  onClick={cancelEdit}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
                >
                  キャンセル
                </button>
              </div>
            </div>
          )}

          {/* 動画一覧 */}
          <div className="space-y-4">
            {videos.map((video) => (
              <div key={video.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg">{video.title}</h4>
                    <p className="text-gray-600 text-sm mb-2">{video.description}</p>
                    <div className="flex gap-4 text-xs text-gray-500">
                      <span>カテゴリ: {video.category}</span>
                      <span>再生時間: {video.duration}秒</span>
                      <span>追加日: {new Date(video.addedAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 break-all">{video.url}</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => startEdit(video)}
                      className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 transition-colors"
                    >
                      編集
                    </button>
                    <button
                      onClick={() => handleDeleteVideo(video.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
                    >
                      削除
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoManager; 