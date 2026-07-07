import client from './client';

/**
 * @param {string|null} cursor - opaque cursor from previous page response
 */
export const getFeed = (cursor = null) => {
  const params = cursor ? { cursor } : {};
  return client.get('/posts', { params });
};

/**
 * @param {FormData} formData - must include body, visibility, and optionally image
 */
export const createPost = (formData) =>
  client.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deletePost = (postId) => client.delete(`/posts/${postId}`);

export const togglePostLike  = (postId)    => client.post(`/posts/${postId}/like`);
export const getPostLikers   = (postId)    => client.get(`/posts/${postId}/likes`);

export const getComments     = (postId)    => client.get(`/posts/${postId}/comments`);
export const createComment   = (postId, data) => client.post(`/posts/${postId}/comments`, data);
export const deleteComment   = (commentId) => client.delete(`/comments/${commentId}`);

export const toggleCommentLike  = (commentId) => client.post(`/comments/${commentId}/like`);
export const getCommentLikers   = (commentId) => client.get(`/comments/${commentId}/likes`);
