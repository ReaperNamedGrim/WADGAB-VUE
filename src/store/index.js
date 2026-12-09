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
        likes: Number(row.likes ?? 0)
      }));
    },
    clearPosts(state) {
      state.posts = [];
    },
    incrementLikes(state, postId) {
      const post = state.posts.find((p) => p.id === postId);
      if (post) {
        post.likes += 1;
      }
    },
    resetAllLikes(state) {
      state.posts.forEach((post) => {
        post.likes = 0;
      });
    },
    prependPost(state, row) {
  state.posts.unshift({
    id: row.id,
    author_id: row.author_id,
    author: row.author || `User ${row.author_id}`,
    post: row.body ?? row.post ?? '',
    time_created: row.created_at ?? row.time_created ?? new Date().toISOString(),
    likes: Number(row.likes ?? 0)
      });
    },
  },
  actions: {
    async fetchPosts({ commit }) {
      const data = await auth.getPosts();
      commit('setPosts', Array.isArray(data) ? data : []);
    },
    async deleteAllPosts({ commit }) {
      await auth.deleteAllPosts();
      commit('clearPosts');
    },
    async addPost({ commit }, body) {
  const created = await auth.createPost(body);
  commit('prependPost', created);
  return created;
    }
  }
});