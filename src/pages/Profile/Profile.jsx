import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api';
import Navbar from '../../components/Layout/Navbar';
import PostCard from '../../components/Posts/PostCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner, faEnvelope, faBirthdayCake, faMars, faCamera } from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';

export default function Profile() {
  const { setUser: setGlobalUser } = useContext(AuthContext);
  const [profileData, setProfileData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Fetch profile + posts together
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get('/users/profile-data');
        const user = data.data?.user || data.data || data.user || data;
        setProfileData(user);
        if (setGlobalUser) setGlobalUser(user);

        // Now fetch their posts
        if (user?._id) {
          const postsRes = await api.get(`/users/${user._id}/posts`);
          const raw = postsRes.data.data || postsRes.data;
          const postsList = Array.isArray(raw.posts) ? raw.posts
            : Array.isArray(raw) ? raw
            : Array.isArray(postsRes.data.posts) ? postsRes.data.posts
            : [];
          setPosts(postsList);
        }
      } catch (error) {
        toast.error('Failed to load profile');
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLike = async (postId) => {
    try {
      await api.put(`/posts/${postId}/like`);
      setPosts(posts.map(post =>
        post._id === postId || post.id === postId
          ? { ...post, isLiked: !post.isLiked }
          : post
      ));
    } catch {
      toast.error('Failed to like post');
    }
  };

  const handleDeletePost = (postId) => {
    setPosts(posts.filter(post => (post._id || post.id) !== postId));
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);

      await api.put('/users/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Refresh profile data
      const updatedRes = await api.get('/users/profile-data');
      const updated = updatedRes.data.data?.user || updatedRes.data.data || updatedRes.data.user || updatedRes.data;
      if (updated && updated._id) {
        setProfileData(updated);
        setGlobalUser(updated);
      }
      toast.success('Profile photo updated!');
    } catch {
      toast.error('Failed to upload photo');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Profile Header */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          <div className="px-6 pb-6 relative">
            <div className="flex justify-between items-end -mt-12 mb-4">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-white p-1 shadow-md overflow-hidden">
                  <img
                    src={profileData?.photo || 'https://placehold.co/150x150/7c3aed/white?text=U'}
                    alt={profileData?.name || 'Profile'}
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => { e.target.src = 'https://placehold.co/150x150/7c3aed/white?text=U'; }}
                  />
                  {/* Photo Upload Overlay */}
                  <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity rounded-full m-1">
                    {isUploadingPhoto ? (
                      <FontAwesomeIcon icon={faSpinner} spin className="text-white" />
                    ) : (
                      <FontAwesomeIcon icon={faCamera} className="text-white" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                      disabled={isUploadingPhoto}
                    />
                  </label>
                </div>
              </div>
            </div>

            <h1 className="text-2xl font-bold text-gray-900">{profileData?.name || 'Unknown User'}</h1>
            <p className="text-gray-500 text-sm mt-0.5">@{profileData?.username || ''}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
              {profileData?.email && (
                <div className="flex items-center space-x-2">
                  <FontAwesomeIcon icon={faEnvelope} className="text-purple-400" />
                  <span>{profileData.email}</span>
                </div>
              )}
              {profileData?.dateOfBirth && (
                <div className="flex items-center space-x-2">
                  <FontAwesomeIcon icon={faBirthdayCake} className="text-pink-400" />
                  <span>{new Date(profileData.dateOfBirth).toLocaleDateString()}</span>
                </div>
              )}
              {profileData?.gender && (
                <div className="flex items-center space-x-2 capitalize">
                  <FontAwesomeIcon icon={faMars} className="text-indigo-400" />
                  <span>{profileData.gender}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* User Posts */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4 px-2">Timeline</h2>
          {posts.length === 0 ? (
            <div className="text-center text-gray-500 py-10 bg-white rounded-2xl border border-gray-100">
              No posts yet.
            </div>
          ) : (
            posts.map(post => (
              <PostCard
                key={post._id || post.id}
                post={post}
                onLike={handleLike}
                onDelete={handleDeletePost}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
