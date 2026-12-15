import { createStore } from 'vuex';
import auth from '@/auth';

export default createStore({
  state: {
    posts: []
  },
  mutations: {
    setPosts(state, posts) {
      state.posts = posts.map((row, index) => ({
        id: row.id ?? index + 1,
        author_id: row.author_id,
        author: row.author || `User ${row.author_id}`,
        post: row.body ?? row.post ?? '',
        time_created: row.created_at ?? row.time_created,
        likes: Number(row.likes ?? 0),
        liked: Boolean(row.liked)
      }));
    },
    clearPosts(state) {
      state.posts = [];
    },
    setLike(state, { id, likes, liked }) {
      const post = state.posts.find((p) => p.id === id);
      if (post) {
        post.likes = likes;
        post.liked = liked;
      }
    },
    prependPost(state, row) {
      state.posts.unshift({
        id: row.id,
        author_id: row.author_id,
        author: row.author || `User ${row.author_id}`,
    post: row.body ?? row.post ?? '',
    time_created: row.created_at ?? row.time_created ?? new Date().toISOString(),
    likes: Number(row.likes ?? 0),
    liked: false
      });
    },
    updatePostInState(state, row) {
      const existing = state.posts.find((p) => String(p.id) === String(row.id));
      if (existing) {
        existing.post = row.body ?? row.post ?? existing.post;
      }
    },
    removePost(state, postId) {
      state.posts = state.posts.filter((p) => String(p.id) !== String(postId));
    },
  },
  actions: {
    async fetchPosts({ commit }) {
      const data = await auth.getPosts();
      commit('setPosts', Array.isArray(data) ? data : []);
    },
    async fetchPostById(_, postId) {
      return await auth.getPostById(postId);
    },
    async deleteAllPosts({ commit }) {
      await auth.deleteAllPosts();
      commit('clearPosts');
    },
    async addPost({ commit }, body) {
      const created = await auth.createPost(body);
  commit('prependPost', created);
      return created;
    },
    async updatePost({ commit }, { id, body }) {
      const updated = await auth.updatePost(id, body);
      commit('updatePostInState', updated || { id, body });
      return updated;
    },
    async toggleLike({ commit }, postId) {
      commit('setLike', await auth.likePost(postId));
    },
    async deletePost({ commit }, postId) {
      await auth.deletePost(postId);
      commit('removePost', postId);
    },
  },
});
